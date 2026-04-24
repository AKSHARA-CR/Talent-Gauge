"""Job description keyword extraction service.

Producing structure:
{
  'must_have': [...],
  'nice_to_have': [...],
  'role_phrases': [...]
}

Heuristic rules:
- Split JD into sentences; look for 'must have', 'required', 'nice to have', 'preferred'
- Extract noun-ish / skill tokens via simple regex & skill map expansion
"""
from __future__ import annotations
import re
from typing import Dict, List

from pathlib import Path
import json

SKILL_MAP_PATH = Path(__file__).parent.parent / "data" / "skills_map.json"

_DEFAULT_SKILL_SYNONYMS = {
    "nlp": ["natural language processing"],
    "ml": ["machine learning"],
    "ai": ["artificial intelligence"],
    "sql": ["structured query language"],
}

def _load_skill_map() -> Dict[str, List[str]]:
    if SKILL_MAP_PATH.exists():
        try:
            return json.loads(SKILL_MAP_PATH.read_text())
        except Exception:
            return _DEFAULT_SKILL_SYNONYMS
    return _DEFAULT_SKILL_SYNONYMS

SKILL_MAP = _load_skill_map()

TOKEN_REGEX = re.compile(r"[a-zA-Z][a-zA-Z0-9+/#.-]{1,30}")

SECTION_HINTS = {
    "must": "must_have",
    "required": "must_have",
    "nice": "nice_to_have",
    "preferred": "nice_to_have",
}

ROLE_PHRASE_HINTS = [
    "a/b testing", "feature engineering", "experiment design", "stakeholder", "model deployment"
]

def extract_jd_keywords(text: str) -> Dict[str, List[str]]:
    lowered = text.lower()
    sentences = re.split(r"[\n\r.]+", lowered)

    buckets = {"must_have": set(), "nice_to_have": set(), "role_phrases": set()}

    for sent in sentences:
        sent_strip = sent.strip()
        if not sent_strip:
            continue
        category = None
        for hint, cat in SECTION_HINTS.items():
            if hint in sent_strip:
                category = cat
                break

        tokens = TOKEN_REGEX.findall(sent_strip)
        # Normalize & expand synonyms
        for tok in tokens:
            t = tok.lower()
            if len(t) < 2:
                continue
            if category:
                buckets[category].add(t)
            # Role phrase detection
            for phrase in ROLE_PHRASE_HINTS:
                if phrase in sent_strip:
                    buckets["role_phrases"].add(phrase)

            # Expand synonyms
            if t in SKILL_MAP:
                for syn in SKILL_MAP[t]:
                    buckets[category or "must_have"].add(syn.lower())

    # Cleanup, remove trivial tokens
    def _filter(items: set[str]) -> List[str]:
        return sorted({w for w in items if len(w) > 2})

    return {
        "must_have": _filter(buckets["must_have"]),
        "nice_to_have": _filter(buckets["nice_to_have"]),
        "role_phrases": _filter(buckets["role_phrases"]),
    }
