import time
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import HeroVideo
from ..schemas import HeroVideoCreate, HeroVideoResponse, MessageResponse

router = APIRouter(prefix="/api/hero-video", tags=["Hero Section Video"])

@router.get("", response_model=List[HeroVideoResponse])
def list_hero_videos(db: Session = Depends(get_db)):
    videos = db.query(HeroVideo).order_by(HeroVideo.is_active.desc(), HeroVideo.created_at.desc()).all()
    return [
        HeroVideoResponse(
            id=v.id,
            title=v.title,
            video_url=v.video_url,
            is_active=bool(v.is_active),
            created_at=v.created_at
        )
        for v in videos
    ]

@router.post("", response_model=HeroVideoResponse, status_code=status.HTTP_201_CREATED)
def add_hero_video(payload: HeroVideoCreate, db: Session = Depends(get_db)):
    vid_id = payload.id if payload.id else f"hero-{int(time.time() * 1000)}"
    is_active = 1 if payload.is_active is not False else 0

    # If this new video is active, deactivate previous active ones so only one plays
    if is_active == 1:
        db.query(HeroVideo).update({HeroVideo.is_active: 0})

    new_video = HeroVideo(
        id=vid_id,
        title=payload.title.strip() or "Hero Background Clip",
        video_url=payload.video_url.strip(),
        is_active=is_active
    )
    db.add(new_video)
    db.commit()
    db.refresh(new_video)

    return HeroVideoResponse(
        id=new_video.id,
        title=new_video.title,
        video_url=new_video.video_url,
        is_active=bool(new_video.is_active),
        created_at=new_video.created_at
    )

@router.patch("/{video_id}/activate", response_model=HeroVideoResponse)
def activate_hero_video(video_id: str, db: Session = Depends(get_db)):
    video = db.query(HeroVideo).filter(HeroVideo.id == video_id).first()
    if not video:
        raise HTTPException(status_code=404, detail="Hero video not found")

    db.query(HeroVideo).update({HeroVideo.is_active: 0})
    video.is_active = 1
    db.commit()
    db.refresh(video)

    return HeroVideoResponse(
        id=video.id,
        title=video.title,
        video_url=video.video_url,
        is_active=bool(video.is_active),
        created_at=video.created_at
    )

@router.delete("/{video_id}", response_model=MessageResponse)
def delete_hero_video(video_id: str, db: Session = Depends(get_db)):
    video = db.query(HeroVideo).filter(HeroVideo.id == video_id).first()
    if not video:
        raise HTTPException(status_code=404, detail="Hero video not found")

    was_active = bool(video.is_active)
    db.delete(video)
    db.commit()

    # If the deleted video was active, activate the most recent remaining one (if any)
    if was_active:
        next_vid = db.query(HeroVideo).order_by(HeroVideo.created_at.desc()).first()
        if next_vid:
            next_vid.is_active = 1
            db.commit()

    return MessageResponse(success=True, message=f"Hero video '{video_id}' removed.")
