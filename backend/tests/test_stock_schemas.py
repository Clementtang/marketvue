"""
Date limits of the stock request schemas.

The browser sends dates in the user's own time zone, so they can be a day ahead
of or behind the server, and must still be accepted.
"""

from datetime import datetime, timedelta, timezone

import pytest
from marshmallow import ValidationError

from schemas.stock_schemas import BatchStocksRequestSchema, StockDataRequestSchema


def utc_day(offset_days=0):
    return datetime.now(timezone.utc).date() + timedelta(days=offset_days)


def years_before(day, years):
    try:
        return day.replace(year=day.year - years)
    except ValueError:  # 29 February
        return day.replace(year=day.year - years, day=28)


@pytest.fixture(params=['single', 'batch'])
def load(request):
    """Load a date range through either schema."""
    def _load(start, end):
        dates = {'start_date': start.isoformat(), 'end_date': end.isoformat()}
        if request.param == 'single':
            return StockDataRequestSchema().load({'symbol': 'AAPL', **dates})
        return BatchStocksRequestSchema().load({'symbols': ['AAPL'], **dates})
    return _load


# The user's "today": behind UTC in the Americas, ahead of it in Asia.
@pytest.mark.parametrize('user_offset', [-1, 0, 1])
@pytest.mark.parametrize('years', [1, 5, 20])
def test_should_accept_preset_range_when_user_is_in_any_time_zone(load, user_offset, years):
    today = utc_day(user_offset)
    load(years_before(today, years), today)


def test_should_accept_start_date_when_it_is_already_tomorrow_for_the_user(load):
    load(utc_day(1), utc_day(1))


def test_should_reject_end_date_when_it_is_in_the_future_everywhere(load):
    with pytest.raises(ValidationError) as error:
        load(utc_day(-30), utc_day(2))
    assert 'end_date' in error.value.messages


def test_should_reject_start_date_when_it_is_in_the_future_everywhere(load):
    with pytest.raises(ValidationError) as error:
        load(utc_day(2), utc_day(2))
    assert 'start_date' in error.value.messages


def test_should_reject_start_date_when_it_is_over_twenty_years_ago(load):
    with pytest.raises(ValidationError) as error:
        load(years_before(utc_day(), 21), utc_day())
    assert 'start_date' in error.value.messages


def test_should_reject_range_when_end_is_before_start(load):
    with pytest.raises(ValidationError) as error:
        load(utc_day(-1), utc_day(-10))
    assert 'end_date' in error.value.messages
