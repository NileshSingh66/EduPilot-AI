import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "EduPilot AI"
    API_V1_STR: str = "/api/v1"
    
    # JWT Configuration
    SECRET_KEY: str = "SUPER_SECRET_SECURITY_TOKEN_CHANGE_THIS_IN_PRODUCTION_KEY"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database Configuration
    # Defaults to local SQLite for instant setup, override with Postgres URL in production
    DATABASE_URL: str = "sqlite:///./edupilot.db"
    
    # Cache Configuration
    REDIS_URL: Optional[str] = None
    
    # Gemini LLM API Configuration
    GEMINI_API_KEY: Optional[str] = None
    
    # ML Config
    MODELS_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../ml/models"))
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
