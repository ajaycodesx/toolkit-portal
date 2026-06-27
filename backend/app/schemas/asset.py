from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class AssetBase(BaseModel):
    file_name: str
    original_name: str
    mime_type: str
    file_size: int
    category: str

class AssetCreate(AssetBase):
    uuid: str
    file_path: str
    created_by: Optional[int] = None

class AssetOut(AssetBase):
    id: int
    uuid: str
    created_by: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AssetRelationCreate(BaseModel):
    parent_id: int
    child_id: int
    relation_type: str

class AssetRelationOut(BaseModel):
    id: int
    parent_id: int
    child_id: int
    relation_type: str
    created_at: datetime

    class Config:
        from_attributes = True

class AssetDetailOut(AssetOut):
    parents: List[AssetOut] = []
    children: List[AssetOut] = []

class StorageStats(BaseModel):
    total_size: int
    by_category: dict
    file_count: int
