"""Keyword and semantic matching service."""
from __future__ import annotations

from typing import List, Dict, Tuple
import math

try:
    import numpy as np
except ImportError:  # Fallback minimal vector ops
    np = None  # type: ignore

from dataclasses import dataclass

@dataclass
class MatchResult:
    found: List[str]
    missing_must: List[str]
    missing_nice: List[str]
    confidence: Dict[str, float]

# Simple tokenizer / normalizer
import re
TOKEN_SPLIT = re.compile(r"[^a-zA-Z0-9+/#.-]+")

def _normalize(token: str) -> str:
    return token.lower().strip()

def _tokenize(text: str) -> List[str]:
    return [t for t in TOKEN_SPLIT.split(text.lower()) if t]

# Embeddings provider abstraction (stub)
class EmbeddingsProvider:
    def embed(self, texts: List[str]) -> List[List[float]]:  # pragma: no cover (runtime provider)
        raise NotImplementedError

class DummyProvider(EmbeddingsProvider):  # basic hashing vector
    def embed(self, texts: List[str]) -> List[List[float]]:
        vectors: List[List[float]] = []
        for t in texts:
            h = abs(hash(t))
            # deterministic pseudo vector
            vec = [((h >> i) & 0xFF) / 255.0 for i in range(0, 64, 8)]
            vectors.append(vec)
        return vectors

def cosine(a: List[float], b: List[float]) -> float:
    dot = sum(x*y for x, y in zip(a, b))
    na = math.sqrt(sum(x*x for x in a))
    nb = math.sqrt(sum(x*x for x in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

def match_keywords(resume_text: str, must_have: List[str], nice_to_have: List[str], provider: EmbeddingsProvider | None = None, use_embeddings: bool = False, threshold: float = 0.78) -> MatchResult:
    resume_tokens = set(_tokenize(resume_text))

    found: List[str] = []
    missing_must: List[str] = []
    missing_nice: List[str] = []
    confidence: Dict[str, float] = {}

    if use_embeddings and provider is None:
        provider = DummyProvider()

    for kw in must_have:
        base = _normalize(kw)
        if base in resume_tokens:
            found.append(base)
            confidence[base] = 1.0
        elif use_embeddings and provider:
            score = _semantic_presence(base, resume_tokens, provider)
            if score >= threshold:
                found.append(base)
            else:
                missing_must.append(base)
            confidence[base] = score
        else:
            missing_must.append(base)
            confidence[base] = 0.0

    for kw in nice_to_have:
        base = _normalize(kw)
        if base in resume_tokens:
            found.append(base)
            confidence[base] = 1.0
        elif use_embeddings and provider:
            score = _semantic_presence(base, resume_tokens, provider)
            if score >= threshold:
                found.append(base)
            else:
                missing_nice.append(base)
            confidence[base] = score
        else:
            missing_nice.append(base)
            confidence[base] = 0.0

    return MatchResult(found=sorted(found), missing_must=sorted(missing_must), missing_nice=sorted(missing_nice), confidence=confidence)

def _semantic_presence(keyword: str, resume_tokens: set[str], provider: EmbeddingsProvider) -> float:
    tokens = list(resume_tokens)
    embeddings = provider.embed([keyword] + tokens)
    target = embeddings[0]
    best = 0.0
    for vec in embeddings[1:]:
        c = cosine(target, vec)
        if c > best:
            best = c
    return best
