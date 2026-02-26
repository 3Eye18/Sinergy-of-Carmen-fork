# syntax=docker/dockerfile:1

# Stage 1: Chef - Install cargo-chef
FROM rust:latest AS chef
RUN cargo install cargo-chef --locked
WORKDIR /app

# Stage 2: Planner - Generate recipe.json
FROM chef AS planner
COPY Cargo.toml Cargo.lock ./
RUN cargo chef prepare --recipe-path recipe.json

# Stage 3: Cacher - Install sccache and mold
FROM chef AS cacher
RUN apt-get update && \
    apt-get install -y mold curl && \
    rm -rf /var/lib/apt/lists/*
# Install sccache - auto-detect platform
# Note: x86_64 uses "sccache-dist-" prefix, aarch64 uses "sccache-" prefix
ARG TARGETARCH
ARG TARGETPLATFORM
RUN export SCCACHE_VERSION="0.13.0" && \
    if [ "$TARGETARCH" = "arm64" ] || [ "$TARGETPLATFORM" = "linux/arm64" ]; then \
        export ARCH="aarch64-unknown-linux-musl"; \
        export FILENAME="sccache-v${SCCACHE_VERSION}-${ARCH}.tar.gz"; \
    else \
        export ARCH="x86_64-unknown-linux-musl"; \
        export FILENAME="sccache-dist-v${SCCACHE_VERSION}-${ARCH}.tar.gz"; \
    fi && \
    (curl -Lf "https://github.com/mozilla/sccache/releases/download/v${SCCACHE_VERSION}/${FILENAME}" | \
    tar -xz -C /tmp && \
    mv /tmp/sccache-v${SCCACHE_VERSION}-${ARCH}/sccache /usr/local/cargo/bin/ 2>/dev/null || \
    mv /tmp/sccache-dist-v${SCCACHE_VERSION}-${ARCH}/sccache /usr/local/cargo/bin/ && \
    chmod +x /usr/local/cargo/bin/sccache && \
    rm -rf /tmp/sccache-*-v${SCCACHE_VERSION}-${ARCH}) || \
    cargo install sccache --locked

# Stage 4: Builder - Build dependencies and app
FROM cacher AS builder
# Copy recipe from planner
COPY --from=planner /app/recipe.json recipe.json
# Build dependencies (cached layer - only rebuilds when Cargo.toml changes)
RUN cargo chef cook --release --recipe-path recipe.json

# Copy source code
COPY . .

# Configure build environment
ENV RUSTFLAGS="-C link-arg=-fuse-ld=mold"
ENV SCCACHE_DIR=/app/.sccache
ENV RUSTC_WRAPPER=sccache

# Build the application (dependencies already compiled)
RUN cargo build --release

# Stage 5: Runtime - Minimal image
FROM debian:bookworm-slim

# Install runtime dependencies
RUN apt-get update && \
    apt-get install -y ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Copy only the binary from builder stage
COPY --from=builder /app/target/release/sinergy-of-carmen-backend /usr/local/bin/app

# Create non-root user for security
RUN useradd -m -u 1001 appuser && \
    chown appuser:appuser /usr/local/bin/app

USER appuser

# Get port from build arg (MUST be passed from docker-compose, no default value)
ARG BACKEND_PORT
EXPOSE ${BACKEND_PORT}

CMD ["app"]
