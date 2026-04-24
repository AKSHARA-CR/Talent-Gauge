# ATS Analyzer & Resume Scoring (Monorepo Add-on)

This directory adds an Applicant Tracking System (ATS) style resume analyzer alongside the existing Talent Gauge project.

## Components
| Path | Description |
|------|-------------|
| backend/app | FastAPI services & domain logic |
| backend/tests | Pytest suites |
| backend/app/services | Parsing, sections, keywords, audit, scoring, readability |
| frontend/ | React + Vite UI for analysis |

## Quick Start
```bash
docker compose up --build
# Backend: http://localhost:8000/docs
# Frontend: http://localhost:5173
```

## API Endpoints
### POST /analyze
Multipart: resume_file (PDF/DOCX), optional jd_text, optional jd_file.

### POST /batch/analyze
Multipart: resumes_zip (ZIP of PDF/DOCX), jd_text. Returns ranked results.

## Scoring Weights
Configured in `app/config.py` (must sum ~1.0):
```
keywords  : 0.45
formatting: 0.25
readability:0.15
experience: 0.10
extras    : 0.05
```

## Extensibility Hooks
- Embeddings provider abstraction (`services/keywords.py`) for OpenAI / SBERT.
- Add richer PDF/DOCX layout analysis in `format_audit.py`.
- Improve recommendations generation with STAR templates.

## Tests
```bash
cd backend
pytest -q
```

## Environment
```
EMBEDDINGS_PROVIDER=openai|sbert|none
OPENAI_API_KEY=sk-...
LANGUAGETOOL_URL=http://languagetool:8010
```

## Roadmap
- Real embeddings & semantic threshold tuning
- Grammar style categories & severity
- Batch mode metrics (histograms, distribution graphs)
- Frontend theming integration with main app

---
MIT License
