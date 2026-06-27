from sqlalchemy import Column, Integer, String, BigInteger, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    uuid = Column(String(36), unique=True, index=True, nullable=False)
    file_name = Column(String(255), nullable=False)
    original_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    mime_type = Column(String(100), nullable=False)
    file_size = Column(BigInteger, nullable=False)
    category = Column(String(50), nullable=False) # "pdf", "image", "video", "audio", "qr"
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    creator = relationship("User", back_populates="assets")
    
    # Asset relations where this asset is the parent
    child_relations = relationship(
        "AssetRelation",
        foreign_keys="AssetRelation.parent_id",
        back_populates="parent_asset",
        cascade="all, delete-orphan"
    )
    
    # Asset relations where this asset is the child
    parent_relations = relationship(
        "AssetRelation",
        foreign_keys="AssetRelation.child_id",
        back_populates="child_asset",
        cascade="all, delete-orphan"
    )

class AssetRelation(Base):
    __tablename__ = "asset_relations"

    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    child_id = Column(Integer, ForeignKey("assets.id", ondelete="CASCADE"), nullable=False)
    relation_type = Column(String(50), nullable=False) # e.g. "converted", "compressed", "extracted_audio", etc.
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    parent_asset = relationship("Asset", foreign_keys=[parent_id], back_populates="child_relations")
    child_asset = relationship("Asset", foreign_keys=[child_id], back_populates="parent_relations")
