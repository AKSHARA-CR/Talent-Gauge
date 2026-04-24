from app.services.keywords import match_keywords, DummyProvider

def test_exact_matching():
    resume = "Experienced in Python and SQL for data analysis"
    result = match_keywords(resume, ["Python", "Machine Learning"], ["SQL"], use_embeddings=False)
    assert "python" in result.found
    assert "sql" in result.found
    assert "machine learning" in result.missing_must

def test_semantic_stub():
    resume = "Working with Pythonic data stacks"
    provider = DummyProvider()
    result = match_keywords(resume, ["Python"], [], provider=provider, use_embeddings=True, threshold=0.0)
    assert "python" in result.found
