from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..seed import seed_defaults
from ..schemas import MessageResponse

router = APIRouter(prefix="/api/system", tags=["System & Health"])

@router.get("/health", response_model=MessageResponse)
def health_check():
    return MessageResponse(success=True, message="Divinity Pictures FastAPI backend is online and running.")

@router.post("/reset", response_model=MessageResponse)
def reset_database(db: Session = Depends(get_db)):
    seed_defaults(db, force=True)
    return MessageResponse(success=True, message="Database successfully reset to initial studio records.")
