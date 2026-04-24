from app.services.sections import detect_sections

def test_detect_simple_sections():
    text = """Summary\nData scientist.\nExperience\nDid work.\nSkills\nPython, SQL\n"""
    sections = detect_sections(text)
    assert "Summary" in sections
    assert "Experience" in sections
    assert "Skills" in sections
