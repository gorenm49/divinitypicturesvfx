import time
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ContactInquiry
from ..schemas import ContactInquiryCreate, ContactInquiryResponse, MessageResponse

router = APIRouter(prefix="/api/contact", tags=["Contact & Project Inquiries"])

@router.post("", response_model=ContactInquiryResponse, status_code=status.HTTP_201_CREATED)
def submit_inquiry(payload: ContactInquiryCreate, db: Session = Depends(get_db)):
    inquiry_id = f"inq-{int(time.time() * 1000)}"
    new_inquiry = ContactInquiry(
        id=inquiry_id,
        name=payload.name.strip(),
        email=payload.email.lower().strip(),
        company=payload.company.strip() if payload.company else "Not Specified",
        service=payload.service.strip() if payload.service else "Not Specified",
        message=payload.message.strip() if payload.message else "",
        status="new"
    )
    db.add(new_inquiry)
    db.commit()
    db.refresh(new_inquiry)
    return ContactInquiryResponse.model_validate(new_inquiry)

@router.get("", response_model=List[ContactInquiryResponse])
def list_inquiries(db: Session = Depends(get_db)):
    inquiries = db.query(ContactInquiry).order_by(ContactInquiry.created_at.desc()).all()
    return [ContactInquiryResponse.model_validate(i) for i in inquiries]

@router.patch("/{inquiry_id}/status", response_model=ContactInquiryResponse)
def update_inquiry_status(inquiry_id: str, new_status: str, db: Session = Depends(get_db)):
    inquiry = db.query(ContactInquiry).filter(ContactInquiry.id == inquiry_id).first()
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")

    inquiry.status = new_status
    db.commit()
    db.refresh(inquiry)
    return ContactInquiryResponse.model_validate(inquiry)

@router.delete("/{inquiry_id}", response_model=MessageResponse)
def delete_inquiry(inquiry_id: str, db: Session = Depends(get_db)):
    inquiry = db.query(ContactInquiry).filter(ContactInquiry.id == inquiry_id).first()
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    db.delete(inquiry)
    db.commit()
    return MessageResponse(success=True, message=f"Inquiry '{inquiry_id}' deleted successfully.")
