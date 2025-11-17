from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
import logging
import os
from pathlib import Path

from config import settings
from database import db
from routers import auth, warrior, seeker, prayer

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Startup
    logger.info("Starting Prayer Wall API...")

    try:
        # Initialize database connection
        db.connect()
        logger.info("Database connected")

        # Initialize schema
        await db.initialize_schema()
        logger.info("Database schema initialized")

    except Exception as e:
        logger.error(f"Startup failed: {e}")
        raise

    yield

    # Shutdown
    logger.info("Shutting down Prayer Wall API...")
    await db.close()
    logger.info("Database connection closed")


# Create FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    description=settings.API_DESCRIPTION,
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for production (when frontend is built)
# Check if frontend/dist exists (production) or ../frontend/dist (Docker)
frontend_dist = None
possible_paths = [
    Path(__file__).parent.parent / "frontend" / "dist",  # Docker: /app/frontend/dist
    Path(__file__).parent / "frontend" / "dist",         # Alternative
]

for path in possible_paths:
    if path.exists() and path.is_dir():
        frontend_dist = path
        logger.info(f"Found frontend build at: {frontend_dist}")
        break

# Include routers FIRST (they take precedence)
app.include_router(auth.router)
app.include_router(warrior.router)
app.include_router(seeker.router)
app.include_router(prayer.router)


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.get("/api")
async def api_info():
    """API information endpoint"""
    return {
        "message": "Prayer Wall API",
        "version": settings.API_VERSION,
        "docs": "/docs",
    }


# Mount static files AFTER routers (routers take precedence)
if frontend_dist:
    # Serve static assets (JS, CSS, images)
    app.mount(
        "/assets",
        StaticFiles(directory=frontend_dist / "assets"),
        name="assets"
    )

    # Mount frontend at root LAST (serves index.html and SPA routes)
    # API routes defined above will take precedence
    app.mount(
        "/",
        StaticFiles(directory=frontend_dist, html=True),
        name="frontend"
    )
else:
    logger.warning("Frontend build not found. Running in API-only mode.")

    # Fallback root endpoint if no frontend
    @app.get("/")
    async def root():
        """Root endpoint - fallback when no frontend"""
        return {
            "message": "Prayer Wall API",
            "version": settings.API_VERSION,
            "docs": "/docs",
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
