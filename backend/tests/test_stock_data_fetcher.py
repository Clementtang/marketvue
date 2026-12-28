"""Tests for the requests sent to Yahoo through yfinance"""
from unittest.mock import MagicMock, PropertyMock, patch

import pandas as pd
import pytest
from yfinance.exceptions import YFRateLimitError

from services.stock_data_fetcher import StockDataFetcher
from services.stock_service import StockService


@pytest.mark.parametrize('end_date, expected', [
    ('2026-12-28', '2026-12-29'),
    ('2026-12-31', '2027-01-01'),
    ('2028-02-28', '2028-02-29'),
])
def test_should_include_the_end_date_when_fetching_history(
    mock_yfinance_ticker, end_date, expected
):
    StockDataFetcher().fetch_history(
        mock_yfinance_ticker, 'AAPL', '2026-12-01', end_date
    )

    mock_yfinance_ticker.history.assert_called_once_with(
        start='2026-11-10', end=expected
    )


@pytest.mark.parametrize('symbol, info_requests, english_name', [
    ('AAPL', 0, 'Apple'),
    ('aapl', 0, 'Apple'),
    ('0050.TW', 0, 'Yuanta Taiwan Top 50 ETF'),
    ('UNLISTED', 1, 'Unlisted Corp'),
])
def test_should_request_ticker_info_only_when_the_name_is_unknown(
    mock_yfinance_ticker, symbol, info_requests, english_name
):
    class Ticker(MagicMock):
        pass

    info = PropertyMock(return_value={'shortName': 'Unlisted Corp'})
    Ticker.info = info
    ticker = Ticker()
    ticker.history.return_value = mock_yfinance_ticker.history.return_value

    with patch('yfinance.Ticker', return_value=ticker):
        result = StockService().get_stock_data(symbol, '2025-11-05', '2025-11-09')

    assert info.call_count == info_requests
    assert result['company_name']['en-US'] == english_name


def test_should_skip_the_day_when_a_price_is_missing(mock_yfinance_ticker):
    history = mock_yfinance_ticker.history.return_value
    history.loc[history.index[-1], 'Close'] = float('nan')

    with patch('yfinance.Ticker', return_value=mock_yfinance_ticker):
        result = StockService().get_stock_data('AAPL', '2025-11-05', '2025-11-09')

    assert [point['date'] for point in result['data']][-1] == '2025-11-08'
    assert result['current_price'] == 106.0


@pytest.mark.parametrize('start_date, end_date, trading_days, expected', [
    # Monday: Friday and today
    ('2026-12-27', '2026-12-28', ['12-23', '12-24', '12-28'], ['12-24', '12-28']),
    # Sunday: nothing in the range, so the last two days before it
    ('2026-12-26', '2026-12-27', ['12-22', '12-23', '12-24'], ['12-23', '12-24']),
    # Two days in the range: nothing is added
    ('2026-12-23', '2026-12-24', ['12-21', '12-22', '12-23', '12-24'], ['12-23', '12-24']),
    # Longer range: the lead-in is dropped
    ('2026-12-22', '2026-12-28', ['12-21', '12-22', '12-23', '12-28'], ['12-22', '12-23', '12-28']),
    # First day of a new listing: there is no earlier day to add
    ('2026-12-27', '2026-12-28', ['12-28'], ['12-28']),
])
def test_should_return_two_trading_days_when_the_range_has_fewer(
    start_date, end_date, trading_days, expected
):
    closes = [100.0 + index for index in range(len(trading_days))]
    ticker = MagicMock()
    ticker.history.return_value = pd.DataFrame(
        {'Open': closes, 'High': closes, 'Low': closes, 'Close': closes, 'Volume': 1},
        index=pd.to_datetime([f'2026-{day}' for day in trading_days]),
    )

    with patch('yfinance.Ticker', return_value=ticker):
        result = StockService().get_stock_data('AAPL', start_date, end_date)

    assert [point['date'] for point in result['data']] == [
        f'2026-{day}' for day in expected
    ]
    if len(expected) > 1:
        assert result['change'] == len(expected) - 1
    assert ticker.history.call_count == 1


def test_should_retry_once_when_yahoo_rate_limits_the_first_request(mock_yfinance_ticker):
    history = mock_yfinance_ticker.history.return_value
    mock_yfinance_ticker.history.side_effect = [YFRateLimitError(), history]

    with patch('yfinance.Ticker', return_value=mock_yfinance_ticker):
        result = StockService().get_stock_data('AAPL', '2025-11-05', '2025-11-09')

    assert result['current_price'] == 107.0
    first, second = mock_yfinance_ticker.history.call_args_list
    assert first == second


def test_should_report_the_error_when_yahoo_keeps_rate_limiting(mock_yfinance_ticker):
    mock_yfinance_ticker.history.side_effect = YFRateLimitError()

    with patch('yfinance.Ticker', return_value=mock_yfinance_ticker):
        with pytest.raises(ValueError, match='Rate limited'):
            StockService().get_stock_data('AAPL', '2025-11-05', '2025-11-09')

    assert mock_yfinance_ticker.history.call_count == 2
