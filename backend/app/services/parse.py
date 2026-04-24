"""Document parsing service for PDF and DOCX resumes.

Responsibilities:
- Detect file type by MIME or extension
- Extract raw text via PyMuPDF (PDF) or python-docx (DOCX)
- Remove headers/footers heuristically (repeated top/bottom lines)
- Normalize whitespace, remove duplicate blank lines
- Provide basic metadata (page_count, filetype)

Public function:
    parse_document(upload_file: UploadFile) -> ParsedDoc
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Any
from fastapi import UploadFile
import re
from io import BytesIO

@dataclass
class ParsedDoc:
    text: str
    meta: Dict[str, Any]

PDF_EXTENSIONS = {".pdf"}
DOCX_EXTENSIONS = {".docx"}

# Lazy imports inside functions to keep import time low if not used.

def _read_pdf(data: bytes) -> tuple[str, Dict[str, Any]]:
    """Attempt high-quality PDF extraction; fallback to pdfminer if PyMuPDF unavailable.

    Returns
    -------
    (text, meta)
    """
    try:
        import fitz  # type: ignore
        doc = fitz.open(stream=data, filetype="pdf")
        pages_text: list[str] = []
        for page in doc:
            pages_text.append(page.get_text())
        raw = "\n".join(pages_text)
        meta = {"page_count": doc.page_count, "filetype": "pdf", "backend": "pymupdf"}
        doc.close()
        return raw, meta
    except Exception:
        # Fallback: pdfminer.six pure-python extraction
        try:
            from pdfminer.high_level import extract_text  # type: ignore
            text = extract_text(BytesIO(data)) or ""
            meta = {"filetype": "pdf", "backend": "pdfminer"}
            return text, meta
        except Exception:
            # Last resort: binary decode attempt
            return data.decode(errors="ignore"), {"filetype": "pdf", "backend": "raw-bytes"}

def _read_docx(data: bytes) -> tuple[str, Dict[str, Any]]:
    from docx import Document  # python-docx
    bio = BytesIO(data)
    d = Document(bio)
    paragraphs = [p.text for p in d.paragraphs if p.text.strip()]
    raw = "\n".join(paragraphs)
    meta = {"filetype": "docx", "paragraphs": len(paragraphs)}
    return raw, meta

def _strip_headers_footers(text: str) -> str:
    lines = text.splitlines()
    if len(lines) < 6:
        return text
    top_candidate = lines[0].strip()
    bottom_candidate = lines[-1].strip()
    # If top line reappears frequently, treat as header
    if top_candidate and sum(1 for l in lines if l.strip() == top_candidate) > 2:
        lines = [l for l in lines if l.strip() != top_candidate]
    if bottom_candidate and sum(1 for l in lines if l.strip() == bottom_candidate) > 2:
        lines = [l for l in lines if l.strip() != bottom_candidate]
    return "\n".join(lines)

def _normalize(text: str) -> str:
    # Remove excessive blank lines
    text = re.sub(r"\r", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Collapse repeated spaces
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text.strip()

def parse_document(upload_file: UploadFile) -> ParsedDoc:
    """Parse an uploaded resume file into clean text and metadata.

    Parameters
    ----------
    upload_file: UploadFile
        Incoming FastAPI UploadFile instance (PDF or DOCX)
    """
    filename = upload_file.filename or "uploaded"
    suffix = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
    data = upload_file.file.read()

    if f".{suffix}" in PDF_EXTENSIONS:
        raw_text, meta = _read_pdf(data)
    elif f".{suffix}" in DOCX_EXTENSIONS:
        raw_text, meta = _read_docx(data)
    else:
        # Fallback: treat as plain text
        raw_text = data.decode(errors="ignore")
        meta = {"filetype": "text"}

    stripped = _strip_headers_footers(raw_text)
    cleaned = _normalize(stripped)

    meta["length_chars"] = len(cleaned)
    meta["length_words"] = len(cleaned.split())
    meta["filename"] = filename

    return ParsedDoc(text=cleaned, meta=meta)
