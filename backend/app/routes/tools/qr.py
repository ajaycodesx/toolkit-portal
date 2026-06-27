from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from typing import Optional, Dict, Any
from pathlib import Path
from datetime import datetime
import os
import uuid
from app.core.config import settings
from app.core.database import get_db
from app.routes.deps import get_current_user
from app.models.user import User
from app.repositories.asset import AssetRepository
from app.services.asset import AssetService
from app.services.qr import QRService
from app.schemas.asset import AssetOut

router = APIRouter(prefix="/qr", tags=["qr-tools"])

@router.post("/generate", response_model=AssetOut, status_code=status.HTTP_201_CREATED)
def generate_qr(
    qr_type: str = Body(...), # "url", "text", "wifi", etc.
    data: Dict[str, Any] = Body(...), # fields depending on type
    output_format: str = Body("png"), # "png", "svg", "pdf"
    dark_color: str = Body("#000000"),
    light_color: str = Body("#ffffff"),
    style: str = Body("square"), # "square", rounded
    logo_asset_uuid: Optional[str] = Body(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """
    Generates a custom QR code, saves it to date-structured storage/qr, and registers it as a user Asset.
    """
    try:
        # 1. Resolve logo if present
        logo_path = None
        if logo_asset_uuid:
            logo_asset = AssetRepository.get_by_uuid(db, logo_asset_uuid)
            if logo_asset:
                logo_path = logo_asset.file_path
                
        # 2. Formulate string payload
        payload = QRService.generate_qr_data(qr_type, data)
        if not payload:
            raise HTTPException(status_code=400, detail="QR data fields are incomplete or invalid.")
            
        # 3. Generate the file bytes
        qr_bytes = QRService.generate_custom_qr(
            payload=payload,
            output_format=output_format,
            dark_color=dark_color,
            light_color=light_color,
            style=style,
            logo_path=logo_path
        )
        
        # 4. Save to date-structured storage/qr/
        now = datetime.now()
        out_dir = Path(settings.UPLOAD_PATH) / "qr" / now.strftime("%Y/%m/%d")
        out_dir.mkdir(parents=True, exist_ok=True)
        
        file_uuid = str(uuid.uuid4())
        safe_filename = f"{file_uuid}_qrcode.{output_format.lower()}"
        file_path = out_dir / safe_filename
        
        with open(file_path, "wb") as f:
            f.write(qr_bytes)
            
        # 5. Register in Assets database
        mime_map = {
            "png": "image/png",
            "svg": "image/svg+xml",
            "pdf": "application/pdf"
        }
        mime = mime_map.get(output_format.lower(), "image/png")
        
        from app.schemas.asset import AssetCreate
        asset_in = AssetCreate(
            file_name=safe_filename,
            original_name=f"qrcode_{qr_type}.{output_format.lower()}",
            mime_type=mime,
            file_size=len(qr_bytes),
            category="qr",
            uuid=file_uuid,
            file_path=str(file_path),
            created_by=current_user.id
        )
        return AssetRepository.create(db, asset_in)
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"QR Code generation failed: {str(e)}")
