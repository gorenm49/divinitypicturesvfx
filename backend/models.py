from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Integer, DateTime
from .database import Base

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(128), nullable=False)
    email = Column(String(128), unique=True, index=True, nullable=False)
    hashed_password = Column(String(256), nullable=False)
    role = Column(String(64), default="Admin")
    avatar = Column(Text, nullable=True)
    auth_provider = Column(String(32), default="local")
    created_at = Column(DateTime, default=utc_now)

class Service(Base):
    __tablename__ = "services"

    id = Column(String(64), primary_key=True, index=True)
    icon = Column(String(64), default="auto_awesome")
    title = Column(String(128), nullable=False)
    desc = Column(Text, nullable=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

class Project(Base):
    __tablename__ = "projects"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(128), nullable=False)
    year = Column(String(16), default="2026")
    type = Column(String(64), default="Movie")
    tag = Column(String(128), default="Visual Effects")
    image = Column(Text, nullable=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(128), nullable=False)
    year = Column(String(16), default="2026")
    type = Column(String(64), default="Movie")
    tag = Column(String(128), default="Featured Highlight")
    image = Column(Text, nullable=False)
    modal_heading = Column(Text, default="")
    modal_body = Column(Text, default="")
    modal_footer = Column(Text, default="")
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

class Showreel(Base):
    __tablename__ = "showreels"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(160), nullable=False)
    duration = Column(String(32), default="01:30")
    badge = Column(String(64), default="Showreel")
    badge_type = Column(String(32), default="accent")  # accent | surface
    video_id = Column(String(64), nullable=False)
    youtube_url = Column(Text, nullable=False)
    embed_url = Column(Text, nullable=False)
    image = Column(Text, nullable=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

class ContactInquiry(Base):
    __tablename__ = "contact_inquiries"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(128), nullable=False)
    email = Column(String(128), nullable=False)
    company = Column(String(128), default="Not Specified")
    service = Column(String(128), default="Not Specified")
    message = Column(Text, default="")
    status = Column(String(32), default="new")  # new | read | replied | archived
    created_at = Column(DateTime, default=utc_now)

class HeroVideo(Base):
    __tablename__ = "hero_videos"

    id = Column(String(64), primary_key=True, index=True)
    title = Column(String(160), nullable=False)
    video_url = Column(Text, nullable=False)
    is_active = Column(Integer, default=1)  # 1 = active, 0 = inactive
    created_at = Column(DateTime, default=utc_now)
