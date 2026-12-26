import pytest
from fastapi import HTTPException

from app.services.match_service import get_lifelines_count


def test_lifeline_buckets_cover_1_to_11():
    assert get_lifelines_count(1) == 0
    assert get_lifelines_count(2) == 0
    assert get_lifelines_count(3) == 1
    assert get_lifelines_count(4) == 2
    assert get_lifelines_count(5) == 2
    assert get_lifelines_count(6) == 3
    assert get_lifelines_count(11) == 3


def test_lifeline_rejects_out_of_range():
    with pytest.raises(HTTPException) as exc:
        get_lifelines_count(12)
    assert exc.value.status_code == 400
