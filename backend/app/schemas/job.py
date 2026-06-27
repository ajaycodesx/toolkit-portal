from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.schemas.asset import AssetOut

class ConversionJobBase(BaseModel):
    tool_category: str
    tool_type: str

class ConversionJobCreate(ConversionJobBase):
    uuid: str
    user_id: int
    source_asset_id: Optional[int] = None
    status: str = "Pending"

class ConversionJobUpdate(BaseModel):
    status: Optional[str] = None
    target_asset_id: Optional[int] = None
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    processing_time: Optional[float] = None

class ConversionJobOut(ConversionJobBase):
    id: int
    uuid: str
    user_id: int
    status: str
    source_asset_id: Optional[int] = None
    target_asset_id: Optional[int] = None
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    processing_time: Optional[float] = None
    created_at: datetime
    
    source_asset: Optional[AssetOut] = None
    target_asset: Optional[AssetOut] = None

    class Config:
        from_attributes = True
