# Multi-stage build for Prayer Wall application
# Stage 1: Build React frontend
FROM node:20-alpine AS frontend-builder

# Build frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --quiet
COPY frontend/ .

# Build with Clerk publishable key as build secret
# Usage: fly deploy --build-secret VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key
RUN --mount=type=secret,id=VITE_CLERK_PUBLISHABLE_KEY \
    if [ -f /run/secrets/VITE_CLERK_PUBLISHABLE_KEY ]; then \
        export VITE_CLERK_PUBLISHABLE_KEY=$(cat /run/secrets/VITE_CLERK_PUBLISHABLE_KEY); \
    else \
        echo "WARNING: VITE_CLERK_PUBLISHABLE_KEY build secret not provided"; \
        echo "Usage: fly deploy --build-secret VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key"; \
        exit 1; \
    fi && \
    npm run build

# Stage 2: Python FastAPI backend
FROM python:3.11-slim

# Install only essential runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# Set working directory
WORKDIR /app

# Copy requirements and install Python dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt \
    && pip cache purge

# Copy backend code
COPY backend/ ./backend/

# Copy frontend build from builder stage
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Create directory for database (if using local SQLite)
RUN mkdir -p /data

# Remove unnecessary files to reduce image size
RUN find /usr/local/lib/python3.11 -type d -name tests -exec rm -rf {} + 2>/dev/null || true \
    && find /usr/local/lib/python3.11 -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true \
    && rm -rf /tmp/* /var/tmp/*

# Change working directory to backend
WORKDIR /app/backend

# Expose port
EXPOSE 8080

# Set environment variables for production
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8080

# Health check endpoint
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:8080/prayer/stats || exit 1

# Start the FastAPI application
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
