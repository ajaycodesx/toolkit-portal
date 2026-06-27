import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "MarketBytes Toolkit"
    
    MYSQL_HOST: str = "localhost"
    MYSQL_PORT: int = 3306
    MYSQL_DATABASE: str = "toolkit_db"
    MYSQL_USER: str = "root"
    MYSQL_PASSWORD: str = "Gatsbymarketbytes@9633"
    
    JWT_SECRET_KEY: str = "9a7c3b2e5f8d1a4c8e7b3a6d9e0f2c5a1b3d6f7e8a9c0b1d2e3f4a5b6c7d8e9f"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    UPLOAD_PATH: str = "storage"
    MAX_UPLOAD_SIZE: int = 524288000 # 500 MB
    
    @property
    def database_url(self) -> str:
        import urllib.parse
        encoded_password = urllib.parse.quote_plus(self.MYSQL_PASSWORD)
        return f"mysql+pymysql://{self.MYSQL_USER}:{encoded_password}@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}"

    class Config:
        env_file = Path(__file__).resolve().parent.parent.parent / ".env"
        env_file_encoding = "utf-8"

settings = Settings()

# Ensure directories are created
storage_base = Path(settings.UPLOAD_PATH)
directories = [
    "pdf",
    "images",
    "videos",
    "audio",
    "qr",
    "temp",
    "logs",
    "thumbnails"
]
for d in directories:
    (storage_base / d).mkdir(parents=True, exist_ok=True)
