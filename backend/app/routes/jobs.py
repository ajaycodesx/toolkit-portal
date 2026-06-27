from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from typing import List, Optional, Any, Dict
from app.core.database import get_db
from app.routes.deps import get_current_user
from app.models.user import User
from app.repositories.job import JobRepository
from app.repositories.asset import AssetRepository
from app.services.job import JobService
from app.schemas.job import ConversionJobOut

router = APIRouter(prefix="/jobs", tags=["jobs"])

@router.post("/submit", response_model=ConversionJobOut, status_code=status.HTTP_202_ACCEPTED)
def submit_job(
    tool_category: str = Body(...),
    tool_type: str = Body(...),
    source_asset_uuid: Optional[str] = Body(None),
    params: Dict[str, Any] = Body({}),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Submit a background file conversion/manipulation job."""
    source_asset = None
    if source_asset_uuid:
        source_asset = AssetRepository.get_by_uuid(db, source_asset_uuid)
        if not source_asset:
            raise HTTPException(status_code=404, detail="Source asset not found")
        if current_user.role != "admin" and source_asset.created_by != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to use this asset")

    # Create job in database
    job = JobService.create_job(
        db=db,
        user_id=current_user.id,
        tool_category=tool_category,
        tool_type=tool_type,
        source_asset_id=source_asset.id if source_asset else None
    )
    
    # Submit job task to background execution pool
    JobService.start_background_job(job.uuid, params)
    
    return job

@router.get("", response_model=List[ConversionJobOut])
def list_jobs(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """List jobs. Standard users see their own; Admins see all."""
    user_id = None if current_user.role == "admin" else current_user.id
    return JobRepository.get_all(db, skip=skip, limit=limit, status=status, user_id=user_id)

@router.get("/{uuid}", response_model=ConversionJobOut)
def get_job_status(
    uuid: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Check status of a single job. Used for polling progress on the frontend."""
    job = JobRepository.get_by_uuid(db, uuid)
    if not job:
        raise HTTPException(status_code=404, detail="Conversion job not found")
    if current_user.role != "admin" and job.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this job")
    return job
