"""Pydantic models for ATS Analyzer API."""
from __future__ import annotations

from pydantic import BaseModel, Field
from typing import List, Dict, Optional

class Resume(BaseModel):
    text: str
    filename: Optional[str] = None
    meta: Dict[str, str] = Field(default_factory=dict)

class JobDescription(BaseModel):
    text: str
    filename: Optional[str] = None

class AnalysisRequest(BaseModel):
    jd_text: Optional[str] = None
    use_embeddings: bool = True
    provider: Optional[str] = Field(default="none", description="openai|hf|none")

    class Config:
        protected_namespaces = ()

class ScoreBreakdown(BaseModel):
    keywords: float
    formatting: float
    readability: float
    experience_relevance: float
    extras: float

class GrammarIssue(BaseModel):
    text: str
    suggestion: str
    offset: Optional[int] = None

class ReadabilityMetrics(BaseModel):
    flesch: float
    grade_level: float

class Recommendations(BaseModel):
    keyword_additions: List[str]
    section_fixes: List[str]
    bullet_rewrites: List[str]

class AnalysisResult(BaseModel):
    overall_score: float
    breakdown: ScoreBreakdown
    found_keywords: List[str]
    missing_keywords_must: List[str]
    missing_keywords_nice: List[str]
    format_alerts: List[str]
    readability: ReadabilityMetrics
    grammar: Dict[str, List[GrammarIssue]]
    section_map: Dict[str, str]
    recommendations: Recommendations

class BatchItemResult(AnalysisResult):
    resume_filename: str

class BatchAnalysisResult(BaseModel):
    results: List[BatchItemResult]
    average_score: float
    common_missing_must: List[str]
    common_missing_nice: List[str]
