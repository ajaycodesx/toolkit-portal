from sqlalchemy import Column, String, Text, DateTime, func
from app.core.database import Base

class Setting(Base):
    __tablename__ = "settings"

    key = Column(String(255), primary_key=True, index=True)
    value = Column(Text, nullable=False)
    group = Column(String(50), nullable=False) # "system", "pdf", "image", "video", "audio", "qr"
    description = Column(Text, nullable=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)
