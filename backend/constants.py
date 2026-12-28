"""
Backend application constants.

Centralizes all magic numbers and configuration values to provide a single
source of truth. This makes the codebase more maintainable and easier to
configure globally.
"""

# Cache configuration
CACHE_TIMEOUT_SECONDS = 300  # 5 minutes - How long to cache stock data responses
CACHE_DEFAULT_TIMEOUT = 300  # Default timeout for all cached endpoints

# yfinance fallback configuration
FALLBACK_PERIOD = '3mo'  # Fallback period when date range returns no data

# A price change needs two trading days. Ranges that fall on a weekend or holiday
# are filled from the days before them; 21 days spans the longest market closures,
# such as Lunar New Year.
MIN_TRADING_DAYS = 2
LEAD_IN_DAYS = 21

# Data rounding precision
PRICE_DECIMAL_PLACES = 2  # Number of decimal places for stock prices
PERCENT_DECIMAL_PLACES = 2  # Number of decimal places for percentage changes

# Batch request limits
MAX_BATCH_SYMBOLS = 18  # Maximum number of symbols allowed in single batch request

# Default date range
DEFAULT_DATE_RANGE_DAYS = 30  # Default date range when not specified in request

# Oldest start date accepted. 366 days a year leaves room for leap days and time
# zones, so the site's longest preset (20 years) always fits.
MAX_HISTORY_DAYS = 366 * 20

# HTTP status codes (for code clarity and consistency)
HTTP_OK = 200  # Successful request
HTTP_BAD_REQUEST = 400  # Client error - invalid input
HTTP_NOT_FOUND = 404  # Resource not found
HTTP_TOO_MANY_REQUESTS = 429  # Rate limited
HTTP_INTERNAL_ERROR = 500  # Server error

# News feature configuration
NEWS_CACHE_TIMEOUT = 900  # 15 minutes - How long to cache news responses
NEWS_TIME_WINDOW_HOURS = 72  # Only show news from the past 72 hours
NEWS_REQUEST_TIMEOUT = 10  # Seconds - timeout for external news API requests
NEWS_RETRY_DELAY = 1  # Seconds - wait before asking a rate-limited news source again
NEWS_DATE_FORMAT = '%Y-%m-%dT%H:%M:%SZ'  # ISO 8601 UTC format for news timestamps

# Logging configuration
LOG_FORMAT = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'  # Standard log format
LOG_DATE_FORMAT = '%Y-%m-%d %H:%M:%S'  # Date format for logs
