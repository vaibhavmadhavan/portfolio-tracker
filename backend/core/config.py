from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_ENV_FILE = Path(__file__).parent.parent / ".env"


class Settings(BaseSettings):
    database_url: str
    api_secret_key: str
    base_currency: str = "USD"
    allowed_origins: str = "http://localhost:3000"
    price_cache_ttl: int = 300
    fx_cache_ttl: int = 3600

    model_config = SettingsConfigDict(env_file=_ENV_FILE, extra="ignore")


settings = Settings()
