"""Application configuration module.

Central place for environment variable loading and feature toggles.
"""
from __future__ import annotations

from functools import lru_cache
from pydantic_settings import BaseSettings
from pydantic import Field
from typing import Literal

class Settings(BaseSettings):
    environment: str = Field("dev", description="Runtime environment")
    embeddings_provider: Literal["openai", "sbert", "none"] = Field("none")
    openai_api_key: str | None = None
    languagetool_url: str | None = Field(default=None, description="Optional LanguageTool server URL")
    log_level: str = "INFO"

    # Scoring weights (0-1, must sum ~1.0; validated at runtime)
    weight_keywords: float = 0.45
    weight_formatting: float = 0.25
    weight_readability: float = 0.15
    weight_experience: float = 0.10
    weight_extras: float = 0.05

    class Config:
        env_file = ".env"
        case_sensitive = False

    def total_weight(self) -> float:
        return (
            self.weight_keywords + self.weight_formatting + self.weight_readability +
            self.weight_experience + self.weight_extras
        )

@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    # Basic sanity check (allow minor float drift)
    if not 0.99 <= settings.total_weight() <= 1.01:
        raise ValueError("Scoring weights must sum to approximately 1.0")
    return settings

settings = get_settings()
