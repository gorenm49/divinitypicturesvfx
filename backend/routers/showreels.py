import time
import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Showreel
from ..schemas import ShowreelCreate, ShowreelUpdate, ShowreelResponse, MessageResponse

router = APIRouter(prefix="/api/showreels", tags=["Showreels & Breakdown Videos"])

def parse_youtube(url_or_id: str):
    if not url_or_id:
        return "", "", ""
    url_or_id = url_or_id.strip()
    # Check standard youtube patterns
    patterns = [
        r'(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]{11})',
        r'([^#&?]{11})'
    ]
    for pattern in patterns:
        match = re.search(pattern, url_or_id)
        if match:
            vid = match.group(1)
            return vid, f"https://youtu.be/{vid}", f"https://www.youtube.com/embed/{vid}?autoplay=1&rel=0"

    return url_or_id, url_or_id, f"https://www.youtube.com/embed/{url_or_or_id}?autoplay=1&rel=0" if url_or_id else ""

@router.get("", response_model=List[ShowreelResponse])
def list_showreels(db: Session = Depends(get_db)):
    reels = db.query(Showreel).order_by(Showreel.sort_order.asc(), Showreel.created_at.desc()).all()
    return [ShowreelResponse.model_validate(r) for r in reels]

@router.get("/{reel_id}", response_model=ShowreelResponse)
def get_showreel(reel_id: str, db: Session = Depends(get_db)):
    reel = db.query(Showreel).filter(Showreel.id == reel_id).first()
    if not reel:
        raise HTTPException(status_code=404, detail="Showreel not found")
    return ShowreelResponse.model_validate(reel)

@router.post("", response_model=ShowreelResponse, status_code=status.HTTP_201_CREATED)
def create_showreel(payload: ShowreelCreate, db: Session = Depends(get_db)):
    reel_id = payload.id if payload.id else f"reel-{int(time.time() * 1000)}"

    source = payload.youtube_url or payload.video_id or ""
    video_id, yt_url, embed_url = parse_youtube(source)

    new_reel = Showreel(
        id=reel_id,
        title=payload.title.strip(),
        duration=payload.duration or "01:30",
        badge=payload.badge or "Showreel",
        badge_type=payload.badge_type or "accent",
        video_id=video_id,
        youtube_url=payload.youtube_url or yt_url,
        embed_url=payload.embed_url or embed_url,
        image=payload.image or "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80",
        sort_order=payload.sort_order or 0
    )
    db.add(new_reel)
    db.commit()
    db.refresh(new_reel)
    return ShowreelResponse.model_validate(new_reel)

@router.put("/{reel_id}", response_model=ShowreelResponse)
def update_showreel(reel_id: str, payload: ShowreelUpdate, db: Session = Depends(get_db)):
    reel = db.query(Showreel).filter(Showreel.id == reel_id).first()
    if not reel:
        raise HTTPException(status_code=404, detail="Showreel not found")

    if payload.title is not None:
        reel.title = payload.title.strip()
    if payload.duration is not None:
        reel.duration = payload.duration
    if payload.badge is not None:
        reel.badge = payload.badge
    if payload.badge_type is not None:
        reel.badge_type = payload.badge_type
    if payload.image is not None:
        reel.image = payload.image
    if payload.sort_order is not None:
        reel.sort_order = payload.sort_order

    if payload.youtube_url or payload.video_id:
        source = payload.youtube_url or payload.video_id or reel.video_id
        vid, yt, emb = parse_youtube(source)
        reel.video_id = vid
        reel.youtube_url = payload.youtube_url or yt
        reel.embed_url = payload.embed_url or emb

    db.commit()
    db.refresh(reel)
    return ShowreelResponse.model_validate(reel)

@router.delete("/{reel_id}", response_model=MessageResponse)
def delete_showreel(reel_id: str, db: Session = Depends(get_db)):
    reel = db.query(Showreel).filter(Showreel.id == reel_id).first()
    if not reel:
        raise HTTPException(status_code=404, detail="Showreel not found")
    db.delete(reel)
    db.commit()
    return MessageResponse(success=True, message=f"Showreel '{reel_id}' successfully removed.")
