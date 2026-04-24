"""Scoring aggregation service."""
from __future__ import annotations
from typing import Dict
from ..config import get_settings

def aggregate_score(keyword_score: float, formatting_score: float, readability_score: float, experience_score: float, extras_score: float) -> float:
    """Combine subscores using configured weights and clamp to [0,100]."""
    settings = get_settings()
    raw = (
        settings.weight_keywords * keyword_score +
        settings.weight_formatting * formatting_score +
        settings.weight_readability * readability_score +
        settings.weight_experience * experience_score +
        settings.weight_extras * extras_score
    )
    return max(0.0, min(100.0, raw))

# Simple placeholder scoring helpers

def experience_relevance(section_map: dict[str, str], jd_keywords: list[str]) -> float:
    exp = section_map.get("Experience") or section_map.get("Summary") or ""
    hits = sum(1 for kw in jd_keywords if kw in exp.lower())
    if not jd_keywords:
        return 50.0
    return min(100.0, (hits / len(jd_keywords)) * 100)

def extras_score(section_map: dict[str, str]) -> float:
    extras = 0
    if "Certifications" in section_map:
        extras += 30
    if "Publications" in section_map:
        extras += 30
    if "Projects" in section_map:
        extras += 40
    return min(100.0, extras)
