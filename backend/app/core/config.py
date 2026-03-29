from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    """
    Application settings and configuration
    """
    # Database
    database_url: str = "mysql+pymysql://employee_user:37937911@mysql:3306/employee_data"
    
    # API Configuration
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    debug: bool = True
    
    # Security
    secret_key: str = "your-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # CORS
    allowed_origins: list = ["*"]
    
    # Logging
    log_level: str = "INFO"
    log_file: str = "logs/backend.log"
    
    # Pagination
    default_page_size: int = 20
    max_page_size: int = 1000
    
    class Config:
        env_file = ".env"
        case_sensitive = False

# Create settings instance
settings = Settings()

# Environment-specific configurations
if os.getenv("ENVIRONMENT") == "production":
    settings.debug = False
    settings.allowed_origins = [
        "https://your-frontend-domain.com",
        "https://your-api-domain.com"
    ]
elif os.getenv("ENVIRONMENT") == "testing":
    settings.database_url = "sqlite:///test.db"