import time
import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Recommendation
from ..schemas import RecommendationCreate, RecommendationUpdate, RecommendationResponse, MessageResponse

router = APIRouter(prefix="/api/recommendations", tags=["Recommended Titles"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[-\s]+', '-', text)

@router.get("", response_model=List[RecommendationResponse])
def list_recommendations(db: Session = Depends(get_db)):
    recs = db.query(Recommendation).order_by(Recommendation.sort_order.asc(), Recommendation.created_at.desc()).all()
    return [RecommendationResponse.model_validate(r) for r in recs]

@router.get("/{rec_id}", response_model=RecommendationResponse)
def get_recommendation(rec_id: str, db: Session = Depends(get_db)):
    rec = db.query(Recommendation).filter(Recommendation.id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    return RecommendationResponse.model_validate(rec)

@router.post("", response_model=RecommendationResponse, status_code=status.HTTP_201_CREATED)
def create_recommendation(payload: RecommendationCreate, db: Session = Depends(get_db)):
    rec_id = payload.id if payload.id else (slugify(payload.name) or f"rec-{int(time.time() * 1000)}")

    existing = db.query(Recommendation).filter(Recommendation.id == rec_id).first()
    if existing:
        rec_id = f"{rec_id}-{int(time.time() % 10000)}"

    new_rec = Recommendation(
        id=rec_id,
        name=(payload.name or "Recommendation Poster").strip(),
        year=payload.year or "2026",
        type=payload.type or "Movie",
        tag=payload.tag if payload.tag is not None else "",
        image=payload.image,
        modal_heading=payload.modal_heading or "",
        modal_body=payload.modal_body or "",
        modal_footer=payload.modal_footer or "",
        sort_order=payload.sort_order or 0
    )
    db.add(new_rec)
    db.commit()
    db.refresh(new_rec)
    return RecommendationResponse.model_validate(new_rec)

@router.put("/{rec_id}", response_model=RecommendationResponse)
def update_recommendation(rec_id: str, payload: RecommendationUpdate, db: Session = Depends(get_db)):
    rec = db.query(Recommendation).filter(Recommendation.id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    if payload.name is not None:
        rec.name = payload.name.strip()
    if payload.year is not None:
        rec.year = payload.year
    if payload.type is not None:
        rec.type = payload.type
    if payload.tag is not None:
        rec.tag = payload.tag
    if payload.image is not None:
        rec.image = payload.image
    if payload.modal_heading is not None:
        rec.modal_heading = payload.modal_heading
    if payload.modal_body is not None:
        rec.modal_body = payload.modal_body
    if payload.modal_footer is not None:
        rec.modal_footer = payload.modal_footer
    if payload.sort_order is not None:
        rec.sort_order = payload.sort_order

    db.commit()
    db.refresh(rec)
    return RecommendationResponse.model_validate(rec)

@router.delete("/{rec_id}", response_model=MessageResponse)
def delete_recommendation(rec_id: str, db: Session = Depends(get_db)):
    rec = db.query(Recommendation).filter(Recommendation.id == rec_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    db.delete(rec)
    db.commit()
    return MessageResponse(success=True, message=f"Recommendation '{rec_id}' successfully removed.")
