"""Tests for the requests sent to Yahoo through yfinance"""
from unittest.mock import MagicMock, PropertyMock, patch

import pytest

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
        start='2026-12-01', end=expected
    )


@pytest.mark.parametrize('symbol, info_requests, english_name', [
    ('AAPL', 0, 'Apple'),
    ('aapl', 0, 'Apple'),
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
