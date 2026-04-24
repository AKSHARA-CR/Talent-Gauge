from app.services.scoring import aggregate_score

def test_aggregate_score_bounds():
    s = aggregate_score(100, 100, 100, 100, 100)
    assert s <= 100
    s2 = aggregate_score(-10, -10, -10, -10, -10)
    assert s2 >= 0
