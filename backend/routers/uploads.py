import os
import time
import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException
from ..config import UPLOAD_DIR
from ..schemas import UploadResponse

router = APIRouter(prefix="/api/upload", tags=["File & Poster Uploads"])

ALLOWED_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".webp", ".jfif", ".gif",
    ".mp4", ".webm", ".mov", ".m4v", ".ogg"
}

@router.post("", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename cannot be empty")

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Generate unique safe filename
    base_stem = Path(file.filename).stem
    safe_stem = "".join(c for c in base_stem if c.isalnum() or c in ("-", "_")).lower()
    safe_filename = f"{safe_stem}-{int(time.time() * 1000)}{ext}"
    dest_path = UPLOAD_DIR / safe_filename

    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return UploadResponse(
        url=f"/src/assets/{safe_filename}",
        filename=safe_filename
    )
