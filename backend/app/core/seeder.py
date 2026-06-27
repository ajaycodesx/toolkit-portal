import logging
from sqlalchemy.orm import Session
from app.repositories.user import UserRepository
from app.repositories.settings import SettingRepository
from app.schemas.user import UserCreate

logger = logging.getLogger("seeder")

def seed_database(db: Session):
    """
    Seeds default system settings and default Admin/User credentials.
    """
    logger.info("Checking database seed status...")
    
    # 1. Seed System Settings if empty
    settings_to_seed = [
        {"key": "system_name", "value": "MarketBytes Toolkit", "group": "system", "description": "SaaS Platform Name"},
        {"key": "maintenance_mode", "value": "false", "group": "system", "description": "Put system in maintenance read-only mode"},
        {"key": "max_file_size_bytes", "value": "524288000", "group": "system", "description": "Maximum file size upload limit in bytes (500MB)"},
        {"key": "ocr_language", "value": "eng", "group": "pdf", "description": "Default language code for Tesseract OCR"},
        {"key": "watermark_default_text", "value": "MarketBytes", "group": "system", "description": "Default text applied for PDF watermarking"},
        {"key": "image_compression_default_quality", "value": "75", "group": "image", "description": "Default quality factor (1-100) for image conversions"},
        {"key": "video_compression_default_crf", "value": "28", "group": "video", "description": "Default Constant Rate Factor (0-51) for video conversions"}
    ]
    
    for s in settings_to_seed:
        db_setting = SettingRepository.get(db, s["key"])
        if not db_setting:
            SettingRepository.set(db, s["key"], s["value"], s["group"], s["description"])
            logger.info(f"Seeded setting: {s['key']} = {s['value']}")
            
    # 2. Seed Default Admin
    admin_email = "admin@marketbytes.com"
    db_admin = UserRepository.get_by_email(db, admin_email)
    if not db_admin:
        admin_in = UserCreate(
            email=admin_email,
            password="AdminMarketbytes@123",
            full_name="MarketBytes Admin"
        )
        UserRepository.create(db, admin_in, role="admin")
        logger.info(f"Seeded Admin Account: {admin_email}")
        
    # 3. Seed Default User
    user_email = "user@marketbytes.com"
    db_user = UserRepository.get_by_email(db, user_email)
    if not db_user:
        user_in = UserCreate(
            email=user_email,
            password="UserMarketbytes@123",
            full_name="MarketBytes Demo User"
        )
        UserRepository.create(db, user_in, role="user")
        logger.info(f"Seeded Standard User Account: {user_email}")
        
    logger.info("Database seeding complete.")
