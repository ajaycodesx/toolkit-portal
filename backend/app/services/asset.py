import os
import uuid
import shutil
from pathlib import Path
from datetime import datetime
from fastapi import UploadFile
from sqlalchemy.orm import Session
from typing import Optional, List, Tuple
from app.core.config import settings
from app.models.asset import Asset
from app.repositories.asset import AssetRepository
from app.schemas.asset import AssetCreate
from app.services.cleanup import CleanupService

class AssetService:
    @staticmethod
    def get_category_from_mime(mime_type: str) -> str:
        mime_type = mime_type.lower()
        if "pdf" in mime_type:
            return "pdf"
        elif "image" in mime_type:
            return "images"
        elif "video" in mime_type:
            return "videos"
        elif "audio" in mime_type:
            return "audio"
        else:
            return "temp"

    @classmethod
    def save_upload(cls, db: Session, file: UploadFile, user_id: Optional[int] = None, category: Optional[str] = None) -> Asset:
        """
        Saves an uploaded file to date-structured storage and creates database record.
        """
        # Determine category
        if not category:
            category = cls.get_category_from_mime(file.content_type or "")
        
        # Structure path: storage/{category}/{year}/{month}/{day}/
        now = datetime.now()
        date_path = Path(settings.UPLOAD_PATH) / category / now.strftime("%Y/%m/%d")
        date_path.mkdir(parents=True, exist_ok=True)
        
        # Generate unique file name
        file_uuid = str(uuid.uuid4())
        original_name = file.filename or "unknown"
        safe_filename = f"{file_uuid}_{original_name}"
        file_path = date_path / safe_filename
        
        # Write file content
        file_size = 0
        with open(file_path, "wb") as f:
            while chunk := file.file.read(1024 * 1024): # Read in 1MB chunks
                f.write(chunk)
                file_size += len(chunk)
                
        # Validate file size
        if file_size > settings.MAX_UPLOAD_SIZE:
            # Delete file and throw error
            if file_path.exists():
                os.remove(file_path)
            raise ValueError(f"File size exceeds maximum allowed limit of {settings.MAX_UPLOAD_SIZE / (1024*1024)} MB")
            
        # Create database asset
        asset_in = AssetCreate(
            file_name=safe_filename,
            original_name=original_name,
            mime_type=file.content_type or "application/octet-stream",
            file_size=file_size,
            category=category,
            uuid=file_uuid,
            file_path=str(file_path),
            created_by=user_id
        )
        return AssetRepository.create(db, asset_in)

    @classmethod
    def create_derived_asset(
        cls, 
        db: Session, 
        parent_asset: Asset, 
        file_path: str, 
        category: str, 
        relation_type: str, 
        mime_type: str, 
        original_name: str,
        user_id: Optional[int] = None
    ) -> Asset:
        """
        Creates an asset for a converted/compressed output file and links it to the parent asset.
        """
        file_uuid = str(uuid.uuid4())
        file_size = os.path.getsize(file_path)
        
        # Save asset representation
        asset_in = AssetCreate(
            file_name=os.path.basename(file_path),
            original_name=original_name,
            mime_type=mime_type,
            file_size=file_size,
            category=category,
            uuid=file_uuid,
            file_path=file_path,
            created_by=user_id
        )
        child_asset = AssetRepository.create(db, asset_in)
        
        # Register relationship
        AssetRepository.create_relation(db, parent_asset.id, child_asset.id, relation_type)
        return child_asset

    @classmethod
    def delete_asset(cls, db: Session, asset_uuid: str) -> bool:
        """
        Deletes asset and all derived assets recursively.
        """
        asset = AssetRepository.get_by_uuid(db, asset_uuid)
        if not asset:
            return False
            
        return CleanupService.delete_asset_recursive(db, asset.id)
