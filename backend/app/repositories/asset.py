from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional, Tuple, Dict
from app.models.asset import Asset, AssetRelation
from app.schemas.asset import AssetCreate

class AssetRepository:
    @staticmethod
    def get_by_id(db: Session, asset_id: int) -> Optional[Asset]:
        return db.query(Asset).filter(Asset.id == asset_id).first()

    @staticmethod
    def get_by_uuid(db: Session, uuid: str) -> Optional[Asset]:
        return db.query(Asset).filter(Asset.uuid == uuid).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100, category: Optional[str] = None, user_id: Optional[int] = None) -> List[Asset]:
        query = db.query(Asset)
        if category:
            query = query.filter(Asset.category == category)
        if user_id is not None:
            query = query.filter(Asset.created_by == user_id)
        return query.order_by(Asset.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, obj_in: AssetCreate) -> Asset:
        db_asset = Asset(
            uuid=obj_in.uuid,
            file_name=obj_in.file_name,
            original_name=obj_in.original_name,
            file_path=obj_in.file_path,
            mime_type=obj_in.mime_type,
            file_size=obj_in.file_size,
            category=obj_in.category,
            created_by=obj_in.created_by
        )
        db.add(db_asset)
        db.commit()
        db.refresh(db_asset)
        return db_asset

    @staticmethod
    def create_relation(db: Session, parent_id: int, child_id: int, relation_type: str) -> AssetRelation:
        db_relation = AssetRelation(
            parent_id=parent_id,
            child_id=child_id,
            relation_type=relation_type
        )
        db.add(db_relation)
        db.commit()
        db.refresh(db_relation)
        return db_relation

    @staticmethod
    def delete(db: Session, asset_id: int) -> Optional[Tuple[str, List[int]]]:
        """
        Deletes asset from database, returns (file_path, child_asset_ids) to assist physical and cascade deletion.
        """
        db_asset = db.query(Asset).filter(Asset.id == asset_id).first()
        if not db_asset:
            return None
            
        file_path = db_asset.file_path
        
        # Identify children to delete physically as well
        child_ids = []
        for rel in db_asset.child_relations:
            child_ids.append(rel.child_id)
            
        db.delete(db_asset)
        db.commit()
        return file_path, child_ids

    @staticmethod
    def get_storage_stats(db: Session) -> Dict[str, any]:
        stats = db.query(
            Asset.category, 
            func.count(Asset.id).label("count"), 
            func.sum(Asset.file_size).label("total_size")
        ).group_by(Asset.category).all()
        
        by_category = {}
        total_size = 0
        file_count = 0
        for cat, count, size in stats:
            size_val = int(size) if size else 0
            by_category[cat] = {
                "count": count,
                "size": size_val
            }
            total_size += size_val
            file_count += count
            
        return {
            "total_size": total_size,
            "by_category": by_category,
            "file_count": file_count
        }
