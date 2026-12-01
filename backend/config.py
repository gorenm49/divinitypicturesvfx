import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'divinity.db'}")

# Security & JWT
SECRET_KEY = os.getenv("SECRET_KEY", "divinity-pictures-secret-jwt-key-2026-vfx-studio")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Uploads directory (saved directly inside frontend/src/assets)
UPLOAD_DIR = ROOT_DIR / "frontend" / "src" / "assets"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# CORS Origins
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "*",
]
