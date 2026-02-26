# Stage 1: Build
FROM node:20-alpine as builder

WORKDIR /app

# Copy package files first (for better layer caching)
COPY package*.json ./

# Install dependencies with production optimizations
RUN npm ci --prefer-offline --no-audit

# Copy source code
COPY . .

# Build args for Vite environment variables (must be available at build time)
ARG VITE_SITE_URL
ARG VITE_API_PROTOCOL
ARG VITE_API_BASE_URL
ARG VITE_MINIO_ENDPOINT
ARG VITE_MINIO_BUCKET

# Export as environment variables for build process
ENV VITE_SITE_URL=${VITE_SITE_URL}
ENV VITE_API_PROTOCOL=${VITE_API_PROTOCOL}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_MINIO_ENDPOINT=${VITE_MINIO_ENDPOINT}
ENV VITE_MINIO_BUCKET=${VITE_MINIO_BUCKET}

# Build the application with production optimizations
# This creates an optimized production bundle
RUN npm run build

# Stage 2: Runtime
FROM nginx:alpine

# Install runtime dependencies and create nginx user
RUN apk add --no-cache ca-certificates

# Copy custom nginx configuration (if exists)
# COPY nginx.conf /etc/nginx/nginx.conf

# Copy built static files from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Add healthcheck (port can be overridden via build arg)
ARG FRONTEND_PORT

# Add healthcheck using build arg
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:${FRONTEND_PORT} || exit 1

# Create non-root user for security
RUN addgroup -g 101 -S nginx && \
    adduser -S -D -H -u 101 -h /var/cache/nginx -s /sbin/nologin -G nginx -g nginx nginx && \
    chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx

# Switch to non-root user
USER nginx

# Expose port using build arg
EXPOSE ${FRONTEND_PORT}

CMD ["nginx", "-g", "daemon off;"]
