from functools import lru_cache
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or local .env."""

    mongodb_uri: str = "mongodb://localhost:27017"
    database_name: str = "tennis_cricket"
    cors_origins: str = "http://localhost:5173"
    environment: str = "development"
    host_token_secret: str = "dev-only-change-in-production"
    config_cache_ttl_seconds: int = 3600
    poll_cache_ttl_seconds: int = 300
    match_ttl_days: int = 60
    rate_limit_storage_uri: str = "memory://"
    upi_id: str | None = None
    whatsapp_url: str | None = None
    youtube_url: str | None = None
    instagram_url: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        """Refuse to boot in production with the insecure default host token secret."""
        if self.environment.strip().lower() == "production":
            if (
                self.host_token_secret == "dev-only-change-in-production"
                or len(self.host_token_secret.strip()) < 32
            ):
                raise ValueError(
                    "HOST_TOKEN_SECRET must be set to a random string of at least 32 characters in production."
                )
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        """Split comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()
