from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict

# ----------------- User & Auth Schemas -----------------
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: Optional[str] = "Admin"
    avatar: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class OAuthLogin(BaseModel):
    provider: str = "google"
    token: Optional[str] = None
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    avatar: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    avatar: Optional[str] = None
    auth_provider: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# ----------------- Service Schemas -----------------
class ServiceBase(BaseModel):
    title: str
    desc: str
    icon: Optional[str] = "auto_awesome"
    sort_order: Optional[int] = 0

class ServiceCreate(ServiceBase):
    id: Optional[str] = None

class ServiceUpdate(BaseModel):
    title: Optional[str] = None
    desc: Optional[str] = None
    icon: Optional[str] = None
    sort_order: Optional[int] = None

class ServiceResponse(ServiceBase):
    id: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# ----------------- Project Schemas -----------------
class ProjectBase(BaseModel):
    name: Optional[str] = "Project Poster"
    year: Optional[str] = "2026"
    type: Optional[str] = "Movie"
    tag: Optional[str] = ""
    image: str
    sort_order: Optional[int] = 0

class ProjectCreate(ProjectBase):
    id: Optional[str] = None

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    year: Optional[str] = None
    type: Optional[str] = None
    tag: Optional[str] = None
    image: Optional[str] = None
    sort_order: Optional[int] = None

class ProjectResponse(ProjectBase):
    id: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# ----------------- Recommendation Schemas -----------------
class RecommendationBase(BaseModel):
    name: Optional[str] = "Recommendation Poster"
    year: Optional[str] = "2026"
    type: Optional[str] = "Movie"
    tag: Optional[str] = ""
    image: str
    modal_heading: Optional[str] = ""
    modal_body: Optional[str] = ""
    modal_footer: Optional[str] = ""
    sort_order: Optional[int] = 0

class RecommendationCreate(RecommendationBase):
    id: Optional[str] = None

class RecommendationUpdate(BaseModel):
    name: Optional[str] = None
    year: Optional[str] = None
    type: Optional[str] = None
    tag: Optional[str] = None
    image: Optional[str] = None
    modal_heading: Optional[str] = None
    modal_body: Optional[str] = None
    modal_footer: Optional[str] = None
    sort_order: Optional[int] = None

class RecommendationResponse(RecommendationBase):
    id: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# ----------------- Showreel Schemas -----------------
class ShowreelBase(BaseModel):
    title: str
    duration: Optional[str] = "01:30"
    badge: Optional[str] = "Showreel"
    badge_type: Optional[str] = "accent"
    video_id: Optional[str] = None
    youtube_url: Optional[str] = None
    embed_url: Optional[str] = None
    image: Optional[str] = None
    sort_order: Optional[int] = 0

class ShowreelCreate(ShowreelBase):
    id: Optional[str] = None

class ShowreelUpdate(BaseModel):
    title: Optional[str] = None
    duration: Optional[str] = None
    badge: Optional[str] = None
    badge_type: Optional[str] = None
    video_id: Optional[str] = None
    youtube_url: Optional[str] = None
    embed_url: Optional[str] = None
    image: Optional[str] = None
    sort_order: Optional[int] = None

class ShowreelResponse(ShowreelBase):
    id: str
    video_id: str
    youtube_url: str
    embed_url: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# ----------------- Contact Inquiry Schemas -----------------
class ContactInquiryCreate(BaseModel):
    name: str
    email: EmailStr
    company: Optional[str] = "Not Specified"
    service: Optional[str] = "Not Specified"
    message: Optional[str] = ""

class ContactInquiryResponse(BaseModel):
    id: str
    name: str
    email: str
    company: str
    service: str
    message: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# ----------------- Generic Responses -----------------
class MessageResponse(BaseModel):
    success: bool
    message: str

class UploadResponse(BaseModel):
    url: str
    filename: str

# ----------------- Hero Video Schemas -----------------
class HeroVideoCreate(BaseModel):
    id: Optional[str] = None
    title: str
    video_url: str
    is_active: Optional[bool] = True

class HeroVideoResponse(BaseModel):
    id: str
    title: str
    video_url: str
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
