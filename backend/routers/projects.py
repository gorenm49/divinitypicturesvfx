import time
import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Project
from ..schemas import ProjectCreate, ProjectUpdate, ProjectResponse, MessageResponse

router = APIRouter(prefix="/api/projects", tags=["Filmography Projects"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[-\s]+', '-', text)

@router.get("", response_model=List[ProjectResponse])
def list_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).order_by(Project.sort_order.asc(), Project.created_at.desc()).all()
    return [ProjectResponse.model_validate(p) for p in projects]

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: str, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return ProjectResponse.model_validate(project)

@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    proj_id = payload.id if payload.id else (slugify(payload.name) or f"proj-{int(time.time() * 1000)}")

    # Ensure unique ID
    existing = db.query(Project).filter(Project.id == proj_id).first()
    if existing:
        proj_id = f"{proj_id}-{int(time.time() % 10000)}"

    new_project = Project(
        id=proj_id,
        name=payload.name.strip(),
        year=payload.year or "2026",
        type=payload.type or "Movie",
        tag=payload.tag or "Visual Effects",
        image=payload.image,
        sort_order=payload.sort_order or 0
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return ProjectResponse.model_validate(new_project)

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: str, payload: ProjectUpdate, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if payload.name is not None:
        project.name = payload.name.strip()
    if payload.year is not None:
        project.year = payload.year
    if payload.type is not None:
        project.type = payload.type
    if payload.tag is not None:
        project.tag = payload.tag
    if payload.image is not None:
        project.image = payload.image
    if payload.sort_order is not None:
        project.sort_order = payload.sort_order

    db.commit()
    db.refresh(project)
    return ProjectResponse.model_validate(project)

@router.delete("/{project_id}", response_model=MessageResponse)
def delete_project(project_id: str, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(project)
    db.commit()
    return MessageResponse(success=True, message=f"Project '{project_id}' successfully removed.")
