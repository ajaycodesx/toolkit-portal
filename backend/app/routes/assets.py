from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional, Any
import os
from app.core.database import get_db
from app.routes.deps import get_current_user, get_current_admin
from app.models.user import User
from app.repositories.asset import AssetRepository
from app.services.asset import AssetService
from app.schemas.asset import AssetOut, StorageStats

router = APIRouter(prefix="/assets", tags=["assets"])

@router.post("/upload", response_model=AssetOut, status_code=status.HTTP_201_CREATED)
def upload_asset(
    file: UploadFile = File(...),
    category: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Upload a file to the SaaS platform storage."""
    try:
        asset = AssetService.save_upload(
            db=db,
            file=file,
            user_id=current_user.id,
            category=category
        )
        return asset
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@router.get("", response_model=List[AssetOut])
def list_assets(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """List assets. Non-admins will only see their own uploads; Admins can see all."""
    user_id = None if current_user.role == "admin" else current_user.id
    return AssetRepository.get_all(db, skip=skip, limit=limit, category=category, user_id=user_id)

@router.get("/stats", response_model=StorageStats)
def get_storage_statistics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Retrieve storage stats. Admin gets overall stats; users get their own summary."""
    if current_user.role == "admin":
        return AssetRepository.get_storage_stats(db)
        
    # Standard user calculation
    user_assets = AssetRepository.get_all(db, skip=0, limit=10000, user_id=current_user.id)
    total_size = sum(a.file_size for a in user_assets)
    by_category = {}
    for a in user_assets:
        if a.category not in by_category:
            by_category[a.category] = {"count": 0, "size": 0}
        by_category[a.category]["count"] += 1
        by_category[a.category]["size"] += a.file_size
        
    return {
        "total_size": total_size,
        "by_category": by_category,
        "file_count": len(user_assets)
    }

@router.get("/{uuid}", response_model=AssetOut)
def get_asset_metadata(
    uuid: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Retrieve metadata details for a specific asset."""
    asset = AssetRepository.get_by_uuid(db, uuid)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    if current_user.role != "admin" and asset.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden access to this asset")
    return asset

@router.get("/{uuid}/download")
def download_asset_file(
    uuid: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Download the physical file linked to an asset."""
    asset = AssetRepository.get_by_uuid(db, uuid)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    if current_user.role != "admin" and asset.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden access to this asset")
        
    if not os.path.exists(asset.file_path):
        raise HTTPException(status_code=404, detail="Physical file missing from storage")
        
    return FileResponse(
        path=asset.file_path,
        media_type=asset.mime_type,
        filename=asset.original_name
    )

@router.delete("/{uuid}", status_code=status.HTTP_200_OK)
def delete_asset_record(
    uuid: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Deletes an asset and recursively cascading deletes all derived assets and physical files."""
    asset = AssetRepository.get_by_uuid(db, uuid)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    if current_user.role != "admin" and asset.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden access to delete this asset")
        
    success = AssetService.delete_asset(db, uuid)
    if not success:
         raise HTTPException(status_code=500, detail="Failed to delete asset")
         
    return {"status": "success", "message": "Asset and derived files deleted successfully."}
