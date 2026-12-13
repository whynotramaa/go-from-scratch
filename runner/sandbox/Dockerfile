# syntax=docker/dockerfile:1
# The image every playground run executes in. Pinned to the Go version the
# book is verified against.
FROM golang:1.27.5-bookworm

ENV GOTOOLCHAIN=local GOTELEMETRY=off GOFLAGS=-mod=mod \
    GOCACHE=/opt/gocache GOMODCACHE=/opt/gomod

# Module template: the only third-party module exercises may import.
# Behind a TLS-intercepting proxy, pass its CA bundle as a build secret:
#   docker build --secret id=ca,src=/path/to/ca-bundle.crt ...
WORKDIR /opt/template
RUN --mount=type=secret,id=ca,required=false \
    if [ -f /run/secrets/ca ]; then export SSL_CERT_FILE=/run/secrets/ca; fi \
 && printf 'module play\n\ngo 1.27\n\nrequire golang.org/x/sync v0.25.0\n' > go.mod \
 && printf 'package play\n\nimport _ "golang.org/x/sync/errgroup"\nimport _ "golang.org/x/sync/semaphore"\n' > deps.go \
 && go mod tidy && rm deps.go \
 && printf 'module play\n\ngo 1.27\n\nrequire golang.org/x/sync v0.25.0\n' > go.mod

# Warm the build cache for the standard library, normal and -race, so a
# cold run only compiles the user's own code.
WORKDIR /opt/warm
COPY warm.go warm_test.go ./
RUN cp /opt/template/go.mod /opt/template/go.sum . \
 && go build ./... && go test -c -o /dev/null . \
 && go build -race ./... && go test -race -c -o /dev/null . \
 && rm -rf /opt/warm \
 && chmod -R a+rX /opt/gocache /opt/gomod /opt/template

COPY sandbox-run /usr/local/bin/sandbox-run
RUN chmod 0755 /usr/local/bin/sandbox-run

USER 65534:65534
WORKDIR /tmp
