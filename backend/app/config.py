# Reads values from the .env file so we never hard-code secrets.
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    database_url: str = "sqlite:///./maturity.db"
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"  # comma separated
    rate_limit: str = "30/minute"
    auth_secret: str = "maturity-builder-dev-secret-change-in-prod"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
