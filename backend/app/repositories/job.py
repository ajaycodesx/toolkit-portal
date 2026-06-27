from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.job import ConversionJob
from app.schemas.job import ConversionJobCreate, ConversionJobUpdate

class JobRepository:
    @staticmethod
    def get_by_id(db: Session, job_id: int) -> Optional[ConversionJob]:
        return db.query(ConversionJob).filter(ConversionJob.id == job_id).first()

    @staticmethod
    def get_by_uuid(db: Session, uuid: str) -> Optional[ConversionJob]:
        return db.query(ConversionJob).filter(ConversionJob.uuid == uuid).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100, status: Optional[str] = None, user_id: Optional[int] = None) -> List[ConversionJob]:
        query = db.query(ConversionJob)
        if status:
            query = query.filter(ConversionJob.status == status)
        if user_id is not None:
            query = query.filter(ConversionJob.user_id == user_id)
        return query.order_by(ConversionJob.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, obj_in: ConversionJobCreate) -> ConversionJob:
        db_job = ConversionJob(
            uuid=obj_in.uuid,
            user_id=obj_in.user_id,
            tool_category=obj_in.tool_category,
            tool_type=obj_in.tool_type,
            status=obj_in.status,
            source_asset_id=obj_in.source_asset_id
        )
        db.add(db_job)
        db.commit()
        db.refresh(db_job)
        return db_job

    @staticmethod
    def update(db: Session, db_obj: ConversionJob, obj_in: ConversionJobUpdate) -> ConversionJob:
        update_data = obj_in.dict(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
