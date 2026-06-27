from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from app.core.database import get_db
from app.routes.deps import get_current_admin
from app.models.user import User
from app.models.asset import Asset
from app.models.job import ConversionJob
from app.repositories.user import UserRepository
from app.repositories.settings import SettingRepository
from app.repositories.asset import AssetRepository
from app.schemas.user import UserOut, UserUpdate
from app.schemas.settings import SettingOut
from app.services.cleanup import CleanupService

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/users", response_model=List[UserOut])
def admin_list_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Get list of users in the platform."""
    return UserRepository.get_all(db, skip=skip, limit=limit)

@router.put("/users/{user_id}", response_model=UserOut)
def admin_update_user(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Update a user's details, role, or active status."""
    db_user = UserRepository.get_by_id(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserRepository.update(db, db_obj=db_user, obj_in=user_in)

@router.delete("/users/{user_id}", status_code=status.HTTP_200_OK)
def admin_delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Delete a user account."""
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Admins cannot delete their own account.")
    success = UserRepository.delete(db, user_id)
    if not success:
         raise HTTPException(status_code=404, detail="User not found")
    return {"status": "success", "message": "User deleted successfully"}

@router.get("/stats/dashboard")
def admin_dashboard_summary(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Get dashboard stats: Total Users, Total Assets, Total Conversions, QR Codes, Storage Usage."""
    total_users = db.query(func.count(User.id)).scalar()
    total_assets = db.query(func.count(Asset.id)).scalar()
    total_conversions = db.query(func.count(ConversionJob.id)).scalar()
    qr_codes_generated = db.query(func.count(Asset.id)).filter(Asset.category == "qr").scalar()
    
    storage_stats = AssetRepository.get_storage_stats(db)
    
    return {
        "total_users": total_users,
        "total_assets": total_assets,
        "total_conversions": total_conversions,
        "qr_codes_generated": qr_codes_generated,
        "storage_usage_bytes": storage_stats.get("total_size", 0),
        "file_count": storage_stats.get("file_count", 0)
    }

@router.get("/stats/charts")
def admin_dashboard_charts(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """
    Get detailed charts:
    - Daily Conversions (last 7 days)
    - Tool Category Usage breakdown
    - User signups growth (last 30 days)
    """
    # 1. Daily Conversions (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    daily_conversions = db.query(
        func.date(ConversionJob.created_at).label("day"),
        func.count(ConversionJob.id).label("count")
    ).filter(ConversionJob.created_at >= seven_days_ago)\
     .group_by(func.date(ConversionJob.created_at))\
     .order_by("day").all()
     
    # 2. Tool Category Usage
    tool_usage = db.query(
        ConversionJob.tool_category,
        func.count(ConversionJob.id).label("count")
    ).group_by(ConversionJob.tool_category).all()
    
    # 3. User Signups (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    user_signups = db.query(
        func.date(User.created_at).label("day"),
        func.count(User.id).label("count")
    ).filter(User.created_at >= thirty_days_ago)\
     .group_by(func.date(User.created_at))\
     .order_by("day").all()
     
    return {
        "daily_conversions": [{"day": str(day), "count": count} for day, count in daily_conversions],
        "tool_usage": [{"category": cat, "count": count} for cat, count in tool_usage],
        "user_growth": [{"day": str(day), "count": count} for day, count in user_signups]
    }

@router.get("/settings", response_model=List[SettingOut])
def admin_get_settings(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Get all system and tool settings."""
    return SettingRepository.get_all(db)

@router.put("/settings/{key}", response_model=SettingOut)
def admin_update_setting(
    key: str,
    value: str = Body(..., embed=True),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Update a specific setting by key."""
    setting = SettingRepository.update(db, key, value)
    if not setting:
        raise HTTPException(status_code=404, detail="Setting not found")
    return setting

@router.post("/cleanup")
def admin_trigger_cleanup(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
) -> Any:
    """Trigger manual system cleanup (deleting orphaned files, old temp uploads)."""
    temp_deleted = CleanupService.cleanup_temp_files(24)
    orphans_deleted = CleanupService.scan_and_remove_orphans(db)
    return {
        "status": "success",
        "temp_files_removed": temp_deleted,
        "orphans_removed": orphans_deleted,
        "message": f"Cleanup executed successfully. Removed {temp_deleted} temp files and {orphans_deleted} orphaned files."
    }
