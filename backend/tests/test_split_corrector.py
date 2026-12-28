"""Tests for repairing splits that Yahoo only partly adjusted"""
from unittest.mock import MagicMock, patch

import pandas as pd
import pytest

from services.split_corrector import KNOWN_SPLIT_ERRORS, SplitCorrector
from services.stock_service import StockService


def make_history(days, closes, volume=100, timezone='Asia/Taipei'):
    return pd.DataFrame(
        {'Open': closes, 'High': closes, 'Low': closes, 'Close': closes, 'Volume': volume},
        index=pd.to_datetime(days).tz_localize(timezone),
    )


@pytest.mark.parametrize('symbol', sorted(KNOWN_SPLIT_ERRORS))
def test_should_join_prices_and_volume_when_the_break_is_present(symbol):
    first_day, ratio = KNOWN_SPLIT_ERRORS[symbol]
    before = pd.Timestamp(first_day) - pd.Timedelta(days=1)
    history = make_history([before, pd.Timestamp(first_day)], [100.0 * ratio, 101.0])

    result = SplitCorrector().correct(history, symbol)

    for column in ('Open', 'High', 'Low', 'Close'):
        assert result[column].tolist() == pytest.approx([100.0, 101.0])
    assert result['Volume'].tolist() == [100 * ratio, 100]
    assert history['Close'].iloc[0] == 100.0 * ratio


@pytest.mark.parametrize('symbol, days, closes', [
    # Yahoo has repaired the break
    ('0050.TW', ['2013-12-31', '2014-01-02'], [14.68, 14.64]),
    # Repaired, with a 10% move on the same day
    ('00715L.TW', ['2025-11-28', '2025-12-01'], [20.0, 22.0]),
    # Only days after the break
    ('0050.TW', ['2014-01-02', '2014-01-03'], [14.64, 14.46]),
    # Only days before the break, so there is nothing to compare with
    ('0050.TW', ['2013-12-30', '2013-12-31'], [58.8, 58.7]),
    # A real crash of a stock without a known error
    ('AAPL', ['2013-12-31', '2014-01-02'], [58.7, 14.64]),
])
def test_should_keep_prices_when_there_is_no_known_break(symbol, days, closes):
    result = SplitCorrector().correct(make_history(days, closes), symbol)

    assert result['Close'].tolist() == closes
    assert result['Volume'].tolist() == [100, 100]


def test_should_use_the_nearest_valid_prices_when_a_close_is_missing():
    history = make_history(
        ['2013-12-30', '2013-12-31', '2014-01-02'], [58.8, float('nan'), 14.64]
    )

    result = SplitCorrector().correct(history, '0050.TW')

    assert result['Close'].iloc[0] == pytest.approx(14.7)


@pytest.mark.parametrize('start_date, expected_days', [
    ('2013-12-30', 3),
    # The range starts on the break itself, which is only visible in the lead-in
    ('2014-01-02', 2),
])
def test_should_return_corrected_change_when_the_range_crosses_the_break(
    start_date, expected_days
):
    ticker = MagicMock()
    ticker.history.return_value = make_history(
        ['2013-12-31', '2014-01-02', '2014-01-03'], [58.7, 14.64, 14.46]
    )

    with patch('yfinance.Ticker', return_value=ticker):
        result = StockService().get_stock_data('0050.tw', start_date, '2014-01-03')

    assert len(result['data']) == expected_days
    assert -2 < result['change_percent'] < 0
