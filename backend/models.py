import uuid
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    safety_score = Column(Integer, default=100)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    scans = relationship("Scan", back_populates="user")

class Scan(Base):
    __tablename__ = "scans"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    type = Column(String, index=True) # URL, Email, SMS, Website
    content = Column(Text, nullable=False)
    risk_score = Column(Integer, nullable=False)
    threat_level = Column(String, nullable=False)
    ai_explanation = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="scans")

class ThreatIntel(Base):
    __tablename__ = "threat_intel"

    ioc = Column(String, primary_key=True) # Indicator of compromise
    source = Column(String, nullable=False)
    confidence = Column(Integer, nullable=False)
    last_seen = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
