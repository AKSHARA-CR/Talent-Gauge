"""Section detection service.

Approach:
1. Regex heading detection for canonical sections.
2. Split text by detected headings preserving order.
3. (Future) Optional ML classification fallback (placeholder stub provided).

Public function:
    detect_sections(text: str) -> dict[str, str]
"""
from __future__ import annotations
import re
from typing import Dict, List

SECTION_PATTERNS = [
    r"summary", r"objective", r"experience", r"work experience", r"professional experience",
    r"skills", r"technical skills", r"education", r"projects", r"certifications", r"publications"
]

# Precompile pattern (match heading lines with optional trailing colon)
HEADINGS_REGEX = re.compile(rf"^(?P<h>(?:{'|'.join(SECTION_PATTERNS)}))(?:\s*:?)(?:\s*)$", re.I)

# Loose heading candidate (Title Case short lines)
CANDIDATE_REGEX = re.compile(r"^[A-Z][A-Za-z0-9 &/+-]{1,40}$")

def _ml_heading_fallback(lines: List[str]) -> List[int]:
    """Placeholder ML fallback returning indices of lines likely headings.

    Heuristic: Title case + length < 50 + not ending with a period.
    """
    indices: List[int] = []
    for idx, line in enumerate(lines):
        stripped = line.strip()
        if not stripped:
            continue
        if len(stripped) < 50 and stripped[0].isupper() and not stripped.endswith('.'):
            # Avoid lines with too many words (>8)
            if len(stripped.split()) <= 8:
                indices.append(idx)
    return indices

def detect_sections(text: str) -> Dict[str, str]:
    lines = text.splitlines()
    headings: List[tuple[int, str]] = []

    for i, raw in enumerate(lines):
        stripped = raw.strip()
        if not stripped:
            continue
        if HEADINGS_REGEX.match(stripped.lower()):
            norm = stripped.lower().rstrip(':')
            headings.append((i, norm))
        elif CANDIDATE_REGEX.match(stripped) and stripped.lower() in SECTION_PATTERNS:
            headings.append((i, stripped.lower()))

    if not headings:
        # ML fallback heuristic
        candidate_idxs = _ml_heading_fallback(lines)
        for ci in candidate_idxs:
            norm = lines[ci].strip().lower().rstrip(':')
            if norm in SECTION_PATTERNS:
                headings.append((ci, norm))

    # Deduplicate preserving first occurrence
    seen = set()
    filtered: List[tuple[int, str]] = []
    for idx, name in sorted(headings, key=lambda x: x[0]):
        if name not in seen:
            seen.add(name)
            filtered.append((idx, name))

    if not filtered:
        return {"full_text": text}

    # Build sections by slicing between heading indices
    section_map: Dict[str, str] = {}
    for j, (line_idx, name) in enumerate(filtered):
        start = line_idx + 1
        end = filtered[j + 1][0] if j + 1 < len(filtered) else len(lines)
        content = "\n".join(l.strip() for l in lines[start:end]).strip()
        title_norm = _canonical_name(name)
        if content:
            section_map[title_norm] = content

    return section_map

def _canonical_name(raw: str) -> str:
    raw = raw.lower()
    mapping = {
        "work experience": "Experience",
        "professional experience": "Experience",
        "technical skills": "Skills",
    }
    if raw in mapping:
        return mapping[raw]
    return raw.title()
