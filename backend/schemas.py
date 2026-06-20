from pydantic import BaseModel, HttpUrl, EmailStr
from typing import List, Optional
from datetime import datetime
from uuid import UUID

# User schemas
class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: UUID
    safety_score: int
    created_at: datetime

    class Config:
        from_attributes = True

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

# Scan schemas
class URLScanRequest(BaseModel):
    url: str # Accepting string rather than HttpUrl to allow scanning bad formats

class EmailScanRequest(BaseModel):
    content: str

class ScanExplanation(BaseModel):
    findings: List[str]
    domain_age: Optional[str] = None
    ssl_status: Optional[str] = None

class ScanResponse(BaseModel):
    id: UUID
    type: str
    content: str
    risk_score: int
    threat_level: str
    ai_explanation: ScanExplanation
    created_at: datetime

    class Config:
        from_attributes = True
