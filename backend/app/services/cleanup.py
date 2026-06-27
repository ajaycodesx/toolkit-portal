import os
import time
import logging
from pathlib import Path
from sqlalchemy.orm import Session
from typing import List, Set
from app.core.config import settings
from app.models.asset import Asset, AssetRelation
from app.core.database import SessionLocal

logger = logging.getLogger("cleanup")
# Setup cleanup log handler to write to storage/logs/cleanup.log
log_dir = Path(settings.UPLOAD_PATH) / "logs"
log_dir.mkdir(parents=True, exist_ok=True)
cleanup_log_file = log_dir / "cleanup.log"

file_handler = logging.FileHandler(cleanup_log_file, encoding="utf-8")
file_handler.setFormatter(logging.Formatter('%(asctime)s - %(levelname)s - %(message)s'))
logger.addHandler(file_handler)
logger.setLevel(logging.INFO)

class CleanupService:
    @staticmethod
    def log_cleanup(message: str):
        logger.info(message)
        print(f"[Cleanup] {message}")

    @classmethod
    def delete_asset_recursive(cls, db: Session, asset_id: int) -> bool:
        """
        Recursively deletes an asset, all its child assets, and their physical files.
        Ensures no orphan files or DB relations remain.
        """
        asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not asset:
            return False

        cls.log_cleanup(f"Starting recursive delete for Asset ID={asset.id}, UUID={asset.uuid}, File={asset.file_name}")

        # Get all child relations
        child_relations = db.query(AssetRelation).filter(AssetRelation.parent_id == asset.id).all()
        for rel in child_relations:
            cls.log_cleanup(f"Found child relation: Parent ID={asset.id} -> Child ID={rel.child_id} (Type: {rel.relation_type})")
            # Recursively delete the child asset
            cls.delete_asset_recursive(db, rel.child_id)

        # Remove physical file
        if asset.file_path and os.path.exists(asset.file_path):
            try:
                os.remove(asset.file_path)
                cls.log_cleanup(f"Deleted physical file: {asset.file_path}")
            except Exception as e:
                logger.error(f"Failed to delete file {asset.file_path}: {e}")
        else:
            cls.log_cleanup(f"Physical file not found or already deleted: {asset.file_path}")

        # Remove any thumbnail if it exists in storage/thumbnails
        thumb_name = f"thumb_{asset.uuid}.jpg"
        thumb_path = Path(settings.UPLOAD_PATH) / "thumbnails" / thumb_name
        if thumb_path.exists():
            try:
                os.remove(thumb_path)
                cls.log_cleanup(f"Deleted thumbnail: {thumb_path}")
            except Exception as e:
                logger.error(f"Failed to delete thumbnail {thumb_path}: {e}")

        # Delete database asset record (cascade will handle child/parent relations in MySQL,
        # but SQLAlchemy relations also clean up model instances).
        db.delete(asset)
        db.commit()
        cls.log_cleanup(f"Deleted asset record from database: ID={asset.id}, UUID={asset.uuid}")
        return True

    @classmethod
    def cleanup_temp_files(cls, max_age_hours: int = 24) -> int:
        """
        Deletes files in temp folder older than max_age_hours.
        """
        temp_dir = Path(settings.UPLOAD_PATH) / "temp"
        if not temp_dir.exists():
            return 0

        cls.log_cleanup(f"Scanning temp files older than {max_age_hours} hours...")
        now = time.time()
        deleted_count = 0

        for file_path in temp_dir.glob("**/*"):
            if file_path.is_file():
                file_age = now - file_path.stat().st_mtime
                if file_age > (max_age_hours * 3600):
                    try:
                        file_path.unlink()
                        cls.log_cleanup(f"Deleted expired temp file: {file_path}")
                        deleted_count += 1
                    except Exception as e:
                        logger.error(f"Failed to delete temp file {file_path}: {e}")

        return deleted_count

    @classmethod
    def scan_and_remove_orphans(cls, db: Session) -> int:
        """
        Scans all files in the storage/ directory and compares them with the database.
        Deletes any file in storage/ that is not registered in the assets table,
        excluding system files (logs, config, temp folder contents less than 24h, etc.).
        """
        cls.log_cleanup("Starting orphan file scan...")
        
        # 1. Fetch all file paths registered in the database
        db_paths: Set[str] = set()
        assets = db.query(Asset.file_path).all()
        for (path,) in assets:
            if path:
                # Normalise to absolute path or relative path consistent with OS
                db_paths.add(os.path.normpath(path))

        # 2. Traverse the storage/ folder
        storage_base = Path(settings.UPLOAD_PATH).resolve()
        temp_dir = (storage_base / "temp").resolve()
        logs_dir = (storage_base / "logs").resolve()
        
        deleted_count = 0
        
        for file_path in storage_base.glob("**/*"):
            if file_path.is_file():
                resolved_path = file_path.resolve()
                
                # Skip log files and temp files
                if logs_dir in resolved_path.parents or resolved_path == cleanup_log_file.resolve():
                    continue
                if temp_dir in resolved_path.parents:
                    # Let cleanup_temp_files handle the temp folder based on expiration
                    continue
                
                # Check if this file path is registered in database
                relative_file_path = os.path.relpath(resolved_path, os.getcwd())
                norm_file_path = os.path.normpath(relative_file_path)
                
                # Check normalise of resolution
                norm_resolved_path = os.path.normpath(resolved_path)
                
                is_registered = False
                for db_p in db_paths:
                    db_abs = os.path.abspath(db_p)
                    if db_abs == norm_resolved_path or os.path.normpath(db_p) == norm_file_path:
                        is_registered = True
                        break
                
                # If file is not registered, delete it
                if not is_registered:
                    try:
                        resolved_path.unlink()
                        cls.log_cleanup(f"Removed orphaned file: {resolved_path}")
                        deleted_count += 1
                    except Exception as e:
                        logger.error(f"Failed to delete orphaned file {resolved_path}: {e}")
                        
        cls.log_cleanup(f"Orphan file scan complete. Removed {deleted_count} files.")
        return deleted_count

def run_scheduled_cleanup():
    """Triggered periodically to perform cleanups."""
    db = SessionLocal()
    try:
        CleanupService.log_cleanup("--- Running Scheduled System Cleanup ---")
        temp_deleted = CleanupService.cleanup_temp_files(24)
        orphans_deleted = CleanupService.scan_and_remove_orphans(db)
        CleanupService.log_cleanup(f"Scheduled Cleanup Completed. Temp: {temp_deleted}, Orphans: {orphans_deleted}")
    except Exception as e:
        logger.error(f"Error during scheduled cleanup: {e}")
    finally:
        db.close()
