"""FastAPI application entrypoint for ATS Analyzer."""
from __future__ import annotations

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List
from zipfile import ZipFile
from io import BytesIO
import tempfile
import asyncio
import logging

from .models import (
    AnalysisResult,
    ScoreBreakdown,
    ReadabilityMetrics,
    Recommendations,
    AnalysisRequest,
    BatchAnalysisResult,
    BatchItemResult,
)
from .services.parse import parse_document
from .services.sections import detect_sections
from .services.jd_extract import extract_jd_keywords
from .services.keywords import match_keywords
from .services.format_audit import audit_formatting
from .services.readability import flesch_reading_ease, grammar_check, readability_subscore
from .services.scoring import aggregate_score, experience_relevance, extras_score

app = FastAPI(title="ATS Analyzer API", version="0.1.0")
logger = logging.getLogger(__name__)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze", response_model=AnalysisResult)
async def analyze_resume(
    resume_file: UploadFile = File(...),
    jd_text: Optional[str] = Form(default=None),
    jd_file: Optional[UploadFile] = File(default=None),
    use_embeddings: bool = Form(default=True),
    model_provider: str = Form(default="none"),
):
    try:
        parsed = parse_document(resume_file)
        section_map = detect_sections(parsed.text)

        if jd_file is not None:
            jd_parsed = parse_document(jd_file)
            jd_raw_text = jd_parsed.text
        else:
            jd_raw_text = jd_text or ""

        jd_kw = extract_jd_keywords(jd_raw_text) if jd_raw_text else {"must_have": [], "nice_to_have": [], "role_phrases": []}

        match = match_keywords(
            parsed.text,
            jd_kw.get("must_have", []) + jd_kw.get("role_phrases", []),
            jd_kw.get("nice_to_have", []),
            provider=None,
            use_embeddings=use_embeddings,
        )

        formatting_score, format_alerts = audit_formatting(section_map, parsed.text)

        flesch, grade = flesch_reading_ease(parsed.text)
        grammar_issues_raw = await grammar_check(parsed.text)
        grammar_issues = [
            {
                "text": getattr(issue, "text", ""),
                "suggestion": getattr(issue, "suggestion", ""),
                "offset": getattr(issue, "offset", None),
            }
            for issue in grammar_issues_raw
        ]
        readability_score = readability_subscore(flesch)

        exp_score = experience_relevance(section_map, match.found)
        extra_score = extras_score(section_map)

        total_targets = len(match.found) + len(match.missing_must) + len(match.missing_nice)
        keyword_score = (len(match.found) / total_targets * 100) if total_targets else 50

        overall = aggregate_score(keyword_score, formatting_score, readability_score, exp_score, extra_score)

        result = AnalysisResult(
            overall_score=overall,
            breakdown=ScoreBreakdown(
                keywords=keyword_score,
                formatting=formatting_score,
                readability=readability_score,
                experience_relevance=exp_score,
                extras=extra_score,
            ),
            found_keywords=match.found,
            missing_keywords_must=match.missing_must,
            missing_keywords_nice=match.missing_nice,
            format_alerts=format_alerts,
            readability=ReadabilityMetrics(flesch=flesch, grade_level=grade),
            grammar={"issues": grammar_issues},
            section_map=section_map,
            recommendations=_recommendations(match.missing_must, match.missing_nice, section_map),
        )
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Resume analysis failed")
        raise HTTPException(status_code=500, detail=f"Resume analysis failed: {type(e).__name__}: {e}")

def _recommendations(missing_must: List[str], missing_nice: List[str], section_map: dict[str, str]) -> Recommendations:
    keyword_additions = [f"Add '{kw}' explicitly in Skills or Experience." for kw in missing_must[:5]]
    section_fixes = []
    for sec in ["Experience", "Skills", "Education"]:
        if sec not in section_map:
            section_fixes.append(f"Add a clear '{sec}' section header.")
    bullet_rewrites = [
        "Led <ACTION> that achieved <RESULT>% improvement by <METHOD> (tools: Python, SQL)."
    ]
    return Recommendations(
        keyword_additions=keyword_additions,
        section_fixes=section_fixes,
        bullet_rewrites=bullet_rewrites,
    )


@app.post("/batch/analyze", response_model=BatchAnalysisResult)
async def batch_analyze(
    resumes_zip: UploadFile = File(...),
    jd_text: Optional[str] = Form(default=None),
    use_embeddings: bool = Form(default=True),
):
    data = await resumes_zip.read()
    try:
        zf = ZipFile(BytesIO(data))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ZIP file")

    jd_kw = extract_jd_keywords(jd_text or "") if jd_text else {"must_have": [], "nice_to_have": [], "role_phrases": []}

    tasks = []
    filenames: List[str] = []
    for name in zf.namelist():
        if name.endswith("/"):
            continue
        filenames.append(name)
        file_bytes = zf.read(name)
        tasks.append(_analyze_single(name, file_bytes, jd_kw, use_embeddings))

    results_items: List[BatchItemResult] = await asyncio.gather(*tasks)
    if not results_items:
        raise HTTPException(status_code=400, detail="No resumes found in ZIP")

    avg = sum(r.overall_score for r in results_items) / len(results_items)

    # Common missing keywords
    all_missing_must = []
    all_missing_nice = []
    for r in results_items:
        all_missing_must.extend(r.missing_keywords_must)
        all_missing_nice.extend(r.missing_keywords_nice)

    def _top(items: List[str]) -> List[str]:
        from collections import Counter
        c = Counter(items)
        return [k for k, _ in c.most_common(10)]

    return BatchAnalysisResult(
        results=sorted(results_items, key=lambda r: r.overall_score, reverse=True),
        average_score=avg,
        common_missing_must=_top(all_missing_must),
        common_missing_nice=_top(all_missing_nice),
    )


async def _analyze_single(filename: str, data: bytes, jd_kw: dict, use_embeddings: bool) -> BatchItemResult:
    # Create an in-memory UploadFile-like object
    from fastapi import UploadFile
    from io import BytesIO
    uf = UploadFile(filename=filename, file=BytesIO(data))  # type: ignore
    parsed = parse_document(uf)
    section_map = detect_sections(parsed.text)
    match = match_keywords(
        parsed.text,
        jd_kw.get("must_have", []) + jd_kw.get("role_phrases", []),
        jd_kw.get("nice_to_have", []),
        provider=None,
        use_embeddings=use_embeddings,
    )
    formatting_score, format_alerts = audit_formatting(section_map, parsed.text)
    flesch, grade = flesch_reading_ease(parsed.text)
    grammar_issues = []  # Skip grammar for batch to save time
    readability_score = readability_subscore(flesch)
    exp_score = experience_relevance(section_map, match.found)
    extra_score = extras_score(section_map)
    total_targets = len(match.found) + len(match.missing_must) + len(match.missing_nice)
    keyword_score = (len(match.found) / total_targets * 100) if total_targets else 50
    overall = aggregate_score(keyword_score, formatting_score, readability_score, exp_score, extra_score )
    recs = _recommendations(match.missing_must, match.missing_nice, section_map)
    return BatchItemResult(
        resume_filename=filename,
        overall_score=overall,
        breakdown=ScoreBreakdown(
            keywords=keyword_score,
            formatting=formatting_score,
            readability=readability_score,
            experience_relevance=exp_score,
            extras=extra_score,
        ),
        found_keywords=match.found,
        missing_keywords_must=match.missing_must,
        missing_keywords_nice=match.missing_nice,
        format_alerts=format_alerts,
        readability=ReadabilityMetrics(flesch=flesch, grade_level=grade),
        grammar={"issues": grammar_issues},
        section_map=section_map,
        recommendations=recs,
    )
