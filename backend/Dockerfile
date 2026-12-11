# ---------------------------------------------------------------
# MTGReferino — backend (Go)
# Multi-stage: compile a statically linked binary, run it on distroless.
# ---------------------------------------------------------------

# ---- Build stage ----
FROM golang:1.22-alpine AS builder
WORKDIR /app

# Go module files first (better layer caching).
COPY go.mod ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /mtgreferino-backend .

# ---- Run stage (distroless) ----
FROM gcr.io/distroless/base-debian12:nonroot
WORKDIR /

COPY --from=builder /mtgreferino-backend /mtgreferino-backend

USER nonroot:nonroot

EXPOSE 8080

ENTRYPOINT ["/mtgreferino-backend"]
