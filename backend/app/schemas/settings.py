from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class SettingBase(BaseModel):
    key: str
    value: str
    group: str
    description: Optional[str] = None

class SettingUpdate(BaseModel):
    value: str

class SettingOut(SettingBase):
    updated_at: datetime

    class Config:
        from_attributes = True
