from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from ml.engine import analyze_url

router = APIRouter(prefix="/scan", tags=["scan"])

@router.post("/url", response_model=schemas.ScanResponse)
def scan_url(request: schemas.URLScanRequest, db: Session = Depends(get_db)):
    # Run the AI analysis
    analysis_result = analyze_url(request.url)
    
    # Save the scan history to the database
    # Assuming anonymous scans are allowed for the MVP, user_id is null
    db_scan = models.Scan(
        type="URL",
        content=request.url,
        risk_score=analysis_result["risk_score"],
        threat_level=analysis_result["threat_level"],
        ai_explanation=analysis_result["ai_explanation"]
    )
    db.add(db_scan)
    db.commit()
    db.refresh(db_scan)
    
    return db_scan

@router.post("/email", response_model=schemas.ScanResponse)
def scan_email(request: schemas.EmailScanRequest, db: Session = Depends(get_db)):
    from ml.engine import analyze_email
    
    analysis_result = analyze_email(request.content)
    
    db_scan = models.Scan(
        type="Email",
        content=request.content[:500], # store only a snippet
        risk_score=analysis_result["risk_score"],
        threat_level=analysis_result["threat_level"],
        ai_explanation=analysis_result["ai_explanation"]
    )
    db.add(db_scan)
    db.commit()
    db.refresh(db_scan)
    
    return db_scan

@router.get("/history", response_model=list[schemas.ScanResponse])
def get_scan_history(db: Session = Depends(get_db), skip: int = 0, limit: int = 100):
    scans = db.query(models.Scan).order_by(models.Scan.created_at.desc()).offset(skip).limit(limit).all()
    return scans
