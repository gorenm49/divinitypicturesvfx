import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import ALLOWED_ORIGINS, UPLOAD_DIR
from .database import engine, Base, SessionLocal
from .seed import seed_defaults
from .routers import (
    auth,
    services,
    projects,
    recommendations,
    showreels,
    contact,
    uploads,
    system,
    hero,
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all database tables on startup
    Base.metadata.create_all(bind=engine)

    # Seed initial studio data if database is fresh
    db = SessionLocal()
    try:
        seed_defaults(db)
    finally:
        db.close()

    yield

app = FastAPI(
    title="Divinity Pictures VFX API",
    description="Full REST API backend for Divinity Pictures portfolio and Admin CMS.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files for poster & video thumbnail uploads
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Mount Routers
app.include_router(auth.router)
app.include_router(services.router)
app.include_router(projects.router)
app.include_router(recommendations.router)
app.include_router(showreels.router)
app.include_router(contact.router)
app.include_router(uploads.router)
app.include_router(system.router)
app.include_router(hero.router)

@app.get("/")
def root():
    return {
        "status": "online",
        "app": "Divinity Pictures VFX Studio API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/system/health"
    }
