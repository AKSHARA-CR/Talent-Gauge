from app.services.format_audit import audit_formatting

def test_formatting_missing_sections():
    section_map = {"Summary": "..."}
    full = "Summary\nWorked 2020\n"
    score, alerts = audit_formatting(section_map, full)
    assert score <= 100
    assert any("Missing section" in a for a in alerts)
