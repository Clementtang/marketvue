"""
Stock Data Fetcher Service

Responsible for fetching raw stock data from yfinance API.
Single responsibility: Data retrieval from external sources.
"""

import yfinance as yf
from yfinance.exceptions import YFRateLimitError
import logging
from datetime import date, timedelta
from typing import Optional, Dict, Any

from constants import FALLBACK_PERIOD, LEAD_IN_DAYS

logger = logging.getLogger(__name__)


class StockDataFetcher:
    """
    Service for fetching raw stock data from yfinance.

    This service is responsible only for retrieving data from yfinance API.
    It does not transform or calculate any values.

    Examples:
        >>> fetcher = StockDataFetcher()
        >>> ticker = fetcher.create_ticker('AAPL')
        >>> hist = fetcher.fetch_history(ticker, 'AAPL', '2024-01-01', '2024-12-31')
    """

    def create_ticker(self, symbol: str) -> yf.Ticker:
        """
        Create a yfinance Ticker object.

        Args:
            symbol: Stock ticker symbol

        Returns:
            yfinance Ticker object
        """
        return yf.Ticker(symbol)

    def fetch_history(
        self,
        ticker: yf.Ticker,
        symbol: str,
        start_date: str,
        end_date: str
    ) -> Any:
        """
        Fetch historical data from yfinance.

        The result starts LEAD_IN_DAYS early, so callers can fill a range that
        has too few trading days. Trim it before returning it to users.

        Args:
            ticker: yfinance Ticker object
            symbol: Stock ticker symbol (for logging)
            start_date: Start date in YYYY-MM-DD format
            end_date: Last date to include, in YYYY-MM-DD format

        Returns:
            pandas DataFrame with historical data

        Raises:
            ValueError: If no data found for symbol
        """
        logger.debug(f"Fetching history for {symbol} from {start_date} to {end_date}")

        # Yahoo leaves out the end date itself, which would always hide today's price
        day_after_end = date.fromisoformat(end_date) + timedelta(days=1)
        lead_in_start = date.fromisoformat(start_date) - timedelta(days=LEAD_IN_DAYS)
        date_range = {'start': lead_in_start.isoformat(), 'end': day_after_end.isoformat()}
        try:
            hist = ticker.history(**date_range)
        except YFRateLimitError:
            # yfinance first asks Yahoo for a token. On Render that is refused and
            # raises, once per process start, but prices load without the token.
            logger.warning(f"Yahoo rate limited {symbol}, retrying once")
            hist = ticker.history(**date_range)

        if hist.empty:
            logger.warning(f"No data returned for {symbol}, trying with period instead")
            hist = ticker.history(period=FALLBACK_PERIOD)

        if hist.empty:
            raise ValueError(
                f"No data found for symbol {symbol}. "
                "Please verify the symbol is correct."
            )

        logger.debug(f"Fetched {len(hist)} data points for {symbol}")
        return hist

    def fetch_ticker_info(
        self,
        ticker: yf.Ticker,
        symbol: str
    ) -> Optional[Dict]:
        """
        Safely retrieve ticker info from yfinance.

        Args:
            ticker: yfinance Ticker object
            symbol: Stock ticker symbol (for logging)

        Returns:
            Ticker info dict or None if error occurs
        """
        try:
            return ticker.info
        except Exception as e:
            logger.warning(f"Could not fetch ticker info for {symbol}: {str(e)}")
            return None
