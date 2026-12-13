# The runner API itself. It starts one sandbox container per request through
# the host's Docker daemon, so it needs the Docker socket mounted.
FROM golang:1.27.5-bookworm AS build
WORKDIR /src
COPY go.mod ./
COPY *.go ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /runner .

FROM docker:29-cli
COPY --from=build /runner /usr/local/bin/runner
EXPOSE 8088
ENTRYPOINT ["runner"]
CMD ["-addr", ":8088", "-sandbox", "docker"]
