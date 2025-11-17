import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()


class Settings(BaseSettings):
    """Application settings"""

    # API Configuration
    API_TITLE: str = "Prayer Wall API"
    API_VERSION: str = "1.0.0"
    API_DESCRIPTION: str = "Connect prayer warriors with those who need prayer"

    # Database
    TURSO_DB_URL: str = os.getenv("TURSO_DB_URL", "")
    TURSO_TOKEN: str = os.getenv("TURSO_TOKEN", "")

    # AI Service
    XAI_API_KEY: str = os.getenv("XAI_API_KEY", "")
    XAI_MODEL: str = "grok-2-latest"

    # Authentication
    CLERK_SECRET_KEY: str = os.getenv("CLERK_SECRET_KEY", "")

    # CORS
    ALLOWED_ORIGINS: list = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

    # Application
    SESSION_COOKIE_NAME: str = "prayer_wall_session"
    ANONYMOUS_SESSION_PREFIX: str = "anon_"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
