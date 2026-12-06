import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    def __init__(self) -> None:
        self.db_host = os.getenv("DB_HOST", "127.0.0.1")
        self.db_port = int(os.getenv("DB_PORT", "3306"))
        self.db_user = os.getenv("DB_USER", "icebreaker_app")
        self.db_password = os.getenv("DB_PASSWORD", "")
        self.db_name = os.getenv("DB_NAME", "icebreaker")
        self.db_socket = os.getenv("DB_SOCKET", "").strip() or None

        self.jwt_secret = os.getenv("JWT_SECRET", "")
        self.jwt_algorithm = os.getenv("JWT_ALGORITHM", "HS256")
        self.jwt_expires_minutes = int(os.getenv("JWT_EXPIRES_MINUTES", "480"))

        raw_origins = os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        )
        self.cors_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

        if not self.jwt_secret or self.jwt_secret == "replace-with-generated-secret":
            raise RuntimeError(
                "JWT_SECRET is not configured. Copy backend/.env.example to "
                "backend/.env and set a strong random JWT_SECRET."
            )


settings = Settings()
