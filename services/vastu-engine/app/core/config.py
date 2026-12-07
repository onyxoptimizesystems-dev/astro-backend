from functools import lru_cache

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Validated settings from env / .env — the service refuses to start if invalid."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    port: int = 8001
    log_level: str = "INFO"
    internal_api_key: str = Field(min_length=32)

    max_file_mb: int = Field(default=25, ge=1, le=200)

    s3_region: str = "ap-south-1"
    s3_bucket: str = "astro-uploads"
    s3_endpoint: str | None = None
    s3_access_key_id: str | None = None
    s3_secret_access_key: str | None = None

    # ── AI room suggestions (Claude vision) ─────────────
    # Credentials come from the Anthropic SDK's own resolution
    # (ANTHROPIC_API_KEY, ANTHROPIC_AUTH_TOKEN, or an `ant auth login` profile).
    #: Optional: if unset, the SDK's own credential resolution is used.
    anthropic_api_key: SecretStr | None = None
    ai_suggestions_enabled: bool = True
    ai_model: str = "claude-opus-5-5"
    ai_effort: str = Field(default="high", pattern="^(low|medium|high|xhigh|max)$")
    ai_timeout_seconds: float = Field(default=180, ge=10, le=600)
    #: Long side of the image sent to the model, in pixels.
    ai_image_max_side: int = Field(default=1568, ge=512, le=2576)

    @field_validator("anthropic_api_key", mode="before")
    @classmethod
    def _blank_key_is_none(cls, v: object) -> object:
        return None if v == "" else v

    @property
    def max_file_bytes(self) -> int:
        return self.max_file_mb * 1024 * 1024

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
