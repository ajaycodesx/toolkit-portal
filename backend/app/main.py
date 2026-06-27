import logging
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.core.seeder import seed_database
from app.routes import auth, assets, jobs, admin
from app.routes.tools import qr

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("main")

# Initialize FastAPI App
app = FastAPI(
    title=settings.APP_NAME,
    description="MarketBytes Toolkit API - Version 1.0",
    version="1.0.0",
    docs_url="/api/v1/docs",
    openapi_url="/api/v1/openapi.json",
    redoc_url="/api/v1/redoc"
)

# CORS Middleware (Crucial for Next.js communication)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Hostinger URL / localhost:3000
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup Event: Initialize DB Tables & Seed Sample Data
@app.on_event("startup")
def on_startup():
    logger.info("Initializing database schema...")
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database schema synchronized successfully.")
        
        # Seed default database rows (Admin user, basic settings, etc.)
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
    except Exception as e:
        logger.error(f"Error during database initialization: {e}")

# Global Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled exception occurred: {exc}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred. Please try again later."}
    )

# Include API Routers under /api/v1
app.include_router(auth.router, prefix="/api/v1")
app.include_router(assets.router, prefix="/api/v1")
app.include_router(jobs.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(qr.router, prefix="/api/v1")

# Root Endpoint
@app.get("/")
def read_root():
    return {
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "api_docs": "/api/v1/docs",
        "status": "healthy"
    }
