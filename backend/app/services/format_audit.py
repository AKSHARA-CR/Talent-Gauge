"""ATS formatting audit service.

Produces a list of human-readable alerts & a formatting score (0-100, min floor 30).
Heuristics (placeholders for now):
- Detect presence of tables/images markers (PDF parsing would supply meta—future work)
- Detect if too many bullet lines (>80% lines starting with dash/•)
- Detect missing standard sections (Experience, Skills, Education)
- Date consistency (regex YYYY or MMM YYYY patterns)
"""
from __future__ import annotations
import re
from typing import List, Tuple

MIN_SCORE = 30

DATE_REGEX = re.compile(r"\b(\d{4})\b")
BULLET_REGEX = re.compile(r"^\s*(?:[-*•])\s+")

STANDARD_SECTIONS = ["Experience", "Skills", "Education"]

def audit_formatting(section_map: dict[str, str], full_text: str) -> Tuple[int, List[str]]:
    alerts: List[str] = []

    # Missing sections
    for sec in STANDARD_SECTIONS:
        if sec not in section_map:
            alerts.append(f"Missing section: {sec}")

    # Bullet density
    lines = full_text.splitlines()
    if lines:
        bullet_lines = sum(1 for l in lines if BULLET_REGEX.search(l))
        density = bullet_lines / max(1, len(lines))
        if density > 0.8:
            alerts.append("Excessive bullet usage (reduce bullet density)")

    # Date consistency: just check for at least two distinct years
    years = DATE_REGEX.findall(full_text)
    if years and len(set(years)) == 1:
        alerts.append("All dates use a single year – possible missing range details")
    if not years:
        alerts.append("No years detected – add dates for roles")

    # Placeholder: images/tables not detected in stub

    # Score starts at 100, subtract per alert
    score = 100 - len(alerts) * 10
    score = max(MIN_SCORE, min(100, score))
    return score, alerts
