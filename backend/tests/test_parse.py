from fastapi import UploadFile
from app.services.parse import parse_document
from io import BytesIO

def test_parse_plain_text():
    data = b"Experience\nPython developer 2020-2024"
    uf = UploadFile(filename="resume.txt", file=BytesIO(data))  # type: ignore
    parsed = parse_document(uf)
    assert "Python developer" in parsed.text
    assert parsed.meta["filetype"] == "text"
