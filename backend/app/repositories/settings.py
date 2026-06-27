from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.settings import Setting

class SettingRepository:
    @staticmethod
    def get(db: Session, key: str) -> Optional[Setting]:
        return db.query(Setting).filter(Setting.key == key).first()

    @staticmethod
    def get_by_group(db: Session, group: str) -> List[Setting]:
        return db.query(Setting).filter(Setting.group == group).all()

    @staticmethod
    def get_all(db: Session) -> List[Setting]:
        return db.query(Setting).all()

    @staticmethod
    def set(db: Session, key: str, value: str, group: str, description: Optional[str] = None) -> Setting:
        db_setting = db.query(Setting).filter(Setting.key == key).first()
        if db_setting:
            db_setting.value = value
            if description:
                db_setting.description = description
        else:
            db_setting = Setting(
                key=key,
                value=value,
                group=group,
                description=description
            )
            db.add(db_setting)
        db.commit()
        db.refresh(db_setting)
        return db_setting

    @staticmethod
    def update(db: Session, key: str, value: str) -> Optional[Setting]:
        db_setting = db.query(Setting).filter(Setting.key == key).first()
        if not db_setting:
            return None
        db_setting.value = value
        db.commit()
        db.refresh(db_setting)
        return db_setting
