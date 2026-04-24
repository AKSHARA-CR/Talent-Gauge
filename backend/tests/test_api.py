from fastapi.testclient import TestClient
from app.main import app
from io import BytesIO

client = TestClient(app)

def test_analyze_plain_text_resume():
    data = {
        'jd_text': (None, 'We need Python, SQL, statistics'),
        'use_embeddings': (None, 'false'),
    }
    files = {
        'resume_file': ('resume.txt', BytesIO(b'Python developer with SQL experience'), 'text/plain')
    }
    resp = client.post('/analyze', data=data, files=files)
    assert resp.status_code == 200, resp.text
    js = resp.json()
    assert 'overall_score' in js
    assert 'found_keywords' in js