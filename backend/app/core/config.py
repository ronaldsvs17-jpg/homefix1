"""
Configuracion central de la aplicacion. Lee las variables de entorno
desde backend/.env (misma convencion que ya traia el proyecto).
"""
from pathlib import Path
from typing import List
import json

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    DATABASE_URL: str

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    BACKEND_CORS_ORIGINS: str = '["http://localhost:5173"]'

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    def model_post_init(self, __context) -> None:
        # Render y otros proveedores entregan postgres://; SQLAlchemy+psycopg
        # necesita postgresql+psycopg://
        url = self.DATABASE_URL
        if url.startswith("postgres://"):
            object.__setattr__(self, "DATABASE_URL", url.replace("postgres://", "postgresql+psycopg://", 1))
        elif url.startswith("postgresql://") and "+psycopg" not in url:
            object.__setattr__(self, "DATABASE_URL", url.replace("postgresql://", "postgresql+psycopg://", 1))

    @property
    def cors_origins_list(self) -> List[str]:
        try:
            return json.loads(self.BACKEND_CORS_ORIGINS)
        except json.JSONDecodeError:
            return [self.BACKEND_CORS_ORIGINS]


settings = Settings()
