"""Readability & grammar service."""
from __future__ import annotations
from typing import Dict, List
import re
from dataclasses import dataclass
import math
import httpx
from ..config import get_settings  # type: ignore

@dataclass
class GrammarIssue:
    text: str
    suggestion: str
    offset: int | None = None

VOWELS = set("aeiou")

SENTENCE_SPLIT = re.compile(r"[.!?]+\s+")
WORD_REGEX = re.compile(r"[A-Za-z']+")
SYLLABLE_REGEX = re.compile(r"[aeiouyAEIOUY]+")

# Flesch Reading Ease formula:
# 206.835 - 1.015*(words/sentences) - 84.6*(syllables/words)

def flesch_reading_ease(text: str) -> tuple[float, float]:
    sentences = SENTENCE_SPLIT.split(text)
    sentences = [s for s in sentences if s.strip()]
    words = WORD_REGEX.findall(text)
    syllables = 0
    for w in words:
        syl = len(SYLLABLE_REGEX.findall(w))
        if syl == 0:
            syl = 1
        syllables += syl
    if not sentences:
        return 0.0, 0.0
    wps = len(words) / len(sentences) if sentences else 0
    spw = syllables / len(words) if words else 0
    flesch = 206.835 - 1.015 * wps - 84.6 * spw
    # Convert to grade level (approx):
    grade = 0.39 * wps + 11.8 * spw - 15.59
    return flesch, grade

async def grammar_check(text: str) -> List[GrammarIssue]:
    settings = get_settings()
    url = settings.languagetool_url
    if not url:
        return []
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.post(url + "/v2/check", data={"text": text, "language": "en-US"})
            resp.raise_for_status()
            data = resp.json()
            issues: List[GrammarIssue] = []
            for m in data.get("matches", []):
                context = m.get("context", {}).get("text", "")
                repls = m.get("replacements", [])
                suggestion = repls[0]["value"] if repls else ""
                issues.append(GrammarIssue(text=context, suggestion=suggestion))
            return issues
    except Exception:
        return []

def readability_subscore(flesch: float) -> float:
    # Ideal band 50-70 => score 100; degrade outside
    if flesch >= 50 and flesch <= 70:
        return 100.0
    # Linear penalty outside range
    if flesch < 50:
        return max(0.0, 100 - (50 - flesch) * 2)
    if flesch > 70:
        return max(0.0, 100 - (flesch - 70) * 1.5)
    return max(0.0, min(100.0, flesch))
