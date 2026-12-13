// Command runner compiles and runs untrusted Go snippets for the book's
// playground, one throwaway container per request.
//
//	POST /v1/run      {"mode":"run"|"test","race":bool,"files":{"name.go":"..."}}
//	POST /v1/fmt      {"source":"..."}
//	GET  /v1/version
//	GET  /healthz
package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"go/format"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"regexp"
	"runtime"
	"strings"
	"syscall"
	"time"
)

const (
	maxBody   = 64 << 10 // request body
	maxFiles  = 8
	maxOutput = 64 << 10 // per stream, per run
)

var fileName = regexp.MustCompile(`^[a-z][a-z0-9_]{0,40}\.go$`)

type runRequest struct {
	Mode  string            `json:"mode"`
	Race  bool              `json:"race"`
	Files map[string]string `json:"files"`
}

type testCase struct {
	Name    string  `json:"name"`
	Pass    bool    `json:"pass"`
	Output  string  `json:"output"`
	Elapsed float64 `json:"elapsed"`
}

type runResult struct {
	ExitCode    int        `json:"exitCode"`
	Stdout      string     `json:"stdout"`
	Stderr      string     `json:"stderr"`
	Tests       []testCase `json:"tests"`
	DurationMs  int64      `json:"durationMs"`
	TimedOut    bool       `json:"timedOut"`
	Truncated   bool       `json:"truncated"`
	BuildFailed bool       `json:"buildFailed"`
}

type server struct {
	exec    executor
	limiter *limiter
	slots   chan struct{}
	origins []string
	log     *slog.Logger
}

func main() {
	addr := flag.String("addr", ":8088", "listen address")
	mode := flag.String("sandbox", "docker", "docker, or local (UNSAFE: development only)")
	image := flag.String("image", "ggu-sandbox:go1.27.5", "sandbox image for -sandbox=docker")
	concurrency := flag.Int("concurrency", runtime.NumCPU(), "runs allowed at once")
	perMinute := flag.Int("rate", 20, "runs per minute per client IP")
	origins := flag.String("origins", "http://localhost:3000,http://localhost:3100", "comma-separated CORS origins, or *")
	flag.Parse()

	log := slog.New(slog.NewTextHandler(os.Stderr, nil))

	var ex executor
	switch *mode {
	case "docker":
		ex = &dockerExecutor{image: *image}
	case "local":
		log.Warn("sandbox=local runs untrusted code directly on this machine; never expose it")
		ex = &localExecutor{}
	default:
		log.Error("unknown -sandbox", "value", *mode)
		os.Exit(2)
	}

	s := &server{
		exec:    ex,
		limiter: newLimiter(*perMinute, time.Minute),
		slots:   make(chan struct{}, *concurrency),
		origins: strings.Split(*origins, ","),
		log:     log,
	}

	mux := http.NewServeMux()
	mux.HandleFunc("POST /v1/run", s.handleRun)
	mux.HandleFunc("POST /v1/fmt", s.handleFmt)
	mux.HandleFunc("GET /v1/version", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"go": goVersion})
	})
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("ok")) })

	srv := &http.Server{
		Addr:              *addr,
		Handler:           s.cors(mux),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		log.Info("runner listening", "addr", *addr, "sandbox", *mode, "go", goVersion)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("listen", "err", err)
			os.Exit(1)
		}
	}()
	<-ctx.Done()
	shutdown, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdown)
}

func (s *server) cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		for _, o := range s.origins {
			if o == "*" || o == origin {
				w.Header().Set("Access-Control-Allow-Origin", origin)
				w.Header().Set("Vary", "Origin")
				w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
				w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
				w.Header().Set("Access-Control-Max-Age", "600")
				break
			}
		}
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func clientIP(r *http.Request) string {
	// Behind a trusted proxy, set the proxy to overwrite X-Real-IP.
	if ip := r.Header.Get("X-Real-IP"); ip != "" {
		return ip
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func (s *server) handleRun(w http.ResponseWriter, r *http.Request) {
	if !s.limiter.allow(clientIP(r)) {
		http.Error(w, "rate limit exceeded", http.StatusTooManyRequests)
		return
	}
	var req runRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&req); err != nil {
		http.Error(w, "bad request body", http.StatusBadRequest)
		return
	}
	if err := validate(&req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	select {
	case s.slots <- struct{}{}:
		defer func() { <-s.slots }()
	case <-time.After(10 * time.Second):
		http.Error(w, "runner busy, try again", http.StatusServiceUnavailable)
		return
	case <-r.Context().Done():
		return
	}

	start := time.Now()
	res, err := s.exec.run(r.Context(), req)
	if err != nil {
		s.log.Error("run failed", "err", err)
		http.Error(w, "sandbox error", http.StatusInternalServerError)
		return
	}
	res.DurationMs = time.Since(start).Milliseconds()
	s.log.Info("run", "mode", req.Mode, "race", req.Race, "exit", res.ExitCode, "ms", res.DurationMs, "timeout", res.TimedOut)
	writeJSON(w, http.StatusOK, res)
}

func validate(req *runRequest) error {
	if req.Mode != "run" && req.Mode != "test" {
		return errors.New(`mode must be "run" or "test"`)
	}
	if len(req.Files) == 0 || len(req.Files) > maxFiles {
		return errors.New("between 1 and 8 files required")
	}
	for name := range req.Files {
		if !fileName.MatchString(name) {
			return errors.New("invalid file name: " + name)
		}
	}
	return nil
}

func (s *server) handleFmt(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Source string `json:"source"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&req); err != nil {
		http.Error(w, "bad request body", http.StatusBadRequest)
		return
	}
	// go/format parses and prints; it never executes anything, so it runs in-process.
	out, err := format.Source([]byte(req.Source))
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"formatted": string(out)})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
