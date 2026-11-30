import time
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Service
from ..schemas import ServiceCreate, ServiceUpdate, ServiceResponse, MessageResponse

router = APIRouter(prefix="/api/services", tags=["Studio Services"])

@router.get("", response_model=List[ServiceResponse])
def list_services(db: Session = Depends(get_db)):
    services = db.query(Service).order_by(Service.sort_order.asc(), Service.created_at.desc()).all()
    return [ServiceResponse.model_validate(s) for s in services]

@router.get("/{service_id}", response_model=ServiceResponse)
def get_service(service_id: str, db: Session = Depends(get_db)):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return ServiceResponse.model_validate(service)

@router.post("", response_model=ServiceResponse, status_code=status.HTTP_201_CREATED)
def create_service(payload: ServiceCreate, db: Session = Depends(get_db)):
    service_id = payload.id if payload.id else f"srv-{int(time.time() * 1000)}"
    new_service = Service(
        id=service_id,
        title=payload.title.strip(),
        desc=payload.desc.strip(),
        icon=payload.icon or "auto_awesome",
        sort_order=payload.sort_order or 0
    )
    db.add(new_service)
    db.commit()
    db.refresh(new_service)
    return ServiceResponse.model_validate(new_service)

@router.put("/{service_id}", response_model=ServiceResponse)
def update_service(service_id: str, payload: ServiceUpdate, db: Session = Depends(get_db)):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    if payload.title is not None:
        service.title = payload.title.strip()
    if payload.desc is not None:
        service.desc = payload.desc.strip()
    if payload.icon is not None:
        service.icon = payload.icon
    if payload.sort_order is not None:
        service.sort_order = payload.sort_order

    db.commit()
    db.refresh(service)
    return ServiceResponse.model_validate(service)

@router.delete("/{service_id}", response_model=MessageResponse)
def delete_service(service_id: str, db: Session = Depends(get_db)):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    db.delete(service)
    db.commit()
    return MessageResponse(success=True, message=f"Service '{service_id}' successfully removed.")
