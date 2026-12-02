import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from .config import ALLOWED_ORIGINS, UPLOAD_DIR
from .database import engine, Base, SessionLocal
from .models import Recommendation, HeroVideo
from .seed import seed_defaults, DEFAULT_RECOMMENDATIONS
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

    # Lightweight migration for existing SQLite recommendations table
    with engine.begin() as conn:
        cols = [row[1] for row in conn.execute(text("PRAGMA table_info(recommendations)")).fetchall()]
        for col_name in ("modal_heading", "modal_body", "modal_footer"):
            if col_name not in cols:
                conn.execute(text(f"ALTER TABLE recommendations ADD COLUMN {col_name} TEXT DEFAULT ''"))

    # Seed initial studio data if database is fresh
    db = SessionLocal()
    try:
        seed_defaults(db)
        # Backfill Starbright & Baramulla modal content if empty
        for rec_id in ("starbright", "baramulla"):
            rec = db.query(Recommendation).filter(Recommendation.id == rec_id).first()
            if rec and not (rec.modal_heading or "").strip():
                default_rec = next((r for r in DEFAULT_RECOMMENDATIONS if r["id"] == rec_id), None)
                if default_rec:
                    rec.modal_heading = default_rec["modal_heading"]
                    rec.modal_body = default_rec["modal_body"]
                    rec.modal_footer = default_rec["modal_footer"]
                    db.commit()

        # Ensure default hero video points to /src/assets/
        default_hero = db.query(HeroVideo).filter(HeroVideo.id == "hero-default-bg").first()
        if default_hero and default_hero.video_url == "/uploads/backgroundscreen-1796142343824.mp4":
            default_hero.video_url = "/src/assets/backgroundscreen-1796142343824.mp4"
            db.commit()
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

# Static files for assets & uploads
app.mount("/src/assets", StaticFiles(directory=UPLOAD_DIR), name="src_assets")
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
