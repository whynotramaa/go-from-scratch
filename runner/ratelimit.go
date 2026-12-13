package main

import (
	"sync"
	"time"
)

// limiter is a per-key token bucket: each client gets `rate` runs per
// `per`, refilled continuously, with bursts up to the same amount.
type limiter struct {
	mu      sync.Mutex
	rate    float64
	per     time.Duration
	buckets map[string]*bucket
}

type bucket struct {
	tokens float64
	last   time.Time
}

func newLimiter(rate int, per time.Duration) *limiter {
	l := &limiter{rate: float64(rate), per: per, buckets: map[string]*bucket{}}
	go l.sweep()
	return l
}

func (l *limiter) allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := time.Now()
	b, ok := l.buckets[key]
	if !ok {
		b = &bucket{tokens: l.rate, last: now}
		l.buckets[key] = b
	}
	b.tokens += now.Sub(b.last).Seconds() * l.rate / l.per.Seconds()
	if b.tokens > l.rate {
		b.tokens = l.rate
	}
	b.last = now
	if b.tokens < 1 {
		return false
	}
	b.tokens--
	return true
}

// sweep forgets clients that have been idle long enough to be full again.
func (l *limiter) sweep() {
	for range time.Tick(time.Minute) {
		l.mu.Lock()
		for k, b := range l.buckets {
			if time.Since(b.last) > 2*l.per {
				delete(l.buckets, k)
			}
		}
		l.mu.Unlock()
	}
}
