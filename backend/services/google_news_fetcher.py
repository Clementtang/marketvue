"""
Google News RSS Fetcher

Parses Google News RSS feeds for Asian market stocks (TW, HK, JP).
Single responsibility: Retrieve and transform Google News RSS data.
"""

import io
import logging
import time
from datetime import datetime
from email.utils import parsedate_to_datetime
from typing import Dict, List, Optional
from urllib.parse import quote

import feedparser
import requests

from constants import (
    HTTP_TOO_MANY_REQUESTS,
    NEWS_DATE_FORMAT,
    NEWS_REQUEST_TIMEOUT,
    NEWS_RETRY_DELAY,
    NEWS_TIME_WINDOW_HOURS,
)

logger = logging.getLogger(__name__)

# Google redirects a search without the full edition, which doubles the requests.
# There is no English edition for Japan; Google answers with the US one.
EDITIONS = {
    ('zh-TW', 'TW'): 'hl=zh-TW&gl=TW&ceid=TW:zh-Hant',
    ('zh-TW', 'HK'): 'hl=zh-HK&gl=HK&ceid=HK:zh-Hant',
    ('en', 'JP'): 'hl=en-US&gl=US&ceid=US:en',
}


class GoogleNewsFetcher:
    """
    Fetches news from Google News RSS feeds.

    Supports dependency injection for testing.

    Examples:
        >>> fetcher = GoogleNewsFetcher()
        >>> articles = fetcher.fetch('台積電', symbol='2330.TW', hl='zh-TW', gl='TW')
    """

    BASE_URL = "https://news.google.com/rss/search"
    REQUEST_DELAY = 0.2  # 200ms between requests to be respectful

    def __init__(
        self,
        base_url: Optional[str] = None,
        timeout: int = NEWS_REQUEST_TIMEOUT,
        request_delay: float = 0.2,
        retry_delay: float = NEWS_RETRY_DELAY
    ):
        self._base_url = base_url or self.BASE_URL
        self._timeout = timeout
        self._request_delay = request_delay
        self._retry_delay = retry_delay
        self._last_request_time = 0.0

    def fetch(
        self,
        query: str,
        symbol: str,
        hl: str = "zh-TW",
        gl: str = "TW"
    ) -> List[Dict]:
        """
        Fetch news from Google News RSS for a given search query.

        Returns all articles from the past 72 hours.

        Args:
            query: Search query (company name + optional keywords)
            symbol: Stock symbol for ID generation
            hl: Language/locale parameter (e.g., 'zh-TW', 'en')
            gl: Country/region parameter (e.g., 'TW', 'HK', 'JP')

        Returns:
            List of news article dictionaries in unified format
        """
        try:
            self._respect_rate_limit()

            # Google returns at most about 100 articles, mostly old ones, unless
            # the search itself is limited to recent news.
            encoded_query = quote(f"{query} when:{NEWS_TIME_WINDOW_HOURS}h")
            edition = EDITIONS.get((hl, gl), f"hl={hl}&gl={gl}")
            url = f"{self._base_url}?q={encoded_query}&{edition}"

            # feedparser has no timeout of its own, so it only gets the content
            response = requests.get(url, timeout=self._timeout)
            if response.status_code == HTTP_TOO_MANY_REQUESTS:
                # Google refuses single requests now and then, and accepts the next
                logger.warning(f"Google News rate limited '{query}', retrying once")
                time.sleep(self._retry_delay)
                response = requests.get(url, timeout=self._timeout)
            response.raise_for_status()
            feed = feedparser.parse(io.BytesIO(response.content))

            if feed.bozo and not feed.entries:
                logger.warning(f"Google News RSS parse error for '{query}': {feed.bozo_exception}")
                return []

            language = self._determine_language(hl)
            articles = []

            for i, entry in enumerate(feed.entries):
                try:
                    article = self._transform_entry(entry, symbol, i, language)
                    if article:
                        articles.append(article)
                except Exception as e:
                    logger.warning(f"Failed to parse RSS entry for '{query}': {str(e)}")
                    continue

            logger.info(f"Fetched {len(articles)} articles from Google News for '{query}'")
            return articles

        except requests.exceptions.Timeout:
            logger.error(f"Google News request timed out for '{query}'")
            return []
        except requests.exceptions.RequestException as e:
            status = e.response.status_code if e.response is not None else 'no response'
            logger.error(f"Google News request failed for '{query}': {type(e).__name__} ({status})")
            return []
        except Exception as e:
            logger.error(f"Unexpected error fetching Google News for '{query}': {str(e)}")
            return []

    def _respect_rate_limit(self):
        """Enforce minimum delay between requests."""
        now = time.time()
        elapsed = now - self._last_request_time
        if elapsed < self._request_delay:
            time.sleep(self._request_delay - elapsed)
        self._last_request_time = time.time()

    def _transform_entry(
        self,
        entry: Dict,
        symbol: str,
        index: int,
        language: str
    ) -> Optional[Dict]:
        """Transform an RSS feed entry to the unified format."""
        title = entry.get('title', '')
        link = entry.get('link', '')

        if not title or not link:
            return None

        published_at = self._parse_published_date(entry)
        source = self._extract_source(entry)

        return {
            'id': f"google_{symbol}_{index}",
            'headline': title,
            'summary': None,
            'source': source,
            'url': link,
            'image': None,
            'published_at': published_at,
            'language': language
        }

    def _parse_published_date(self, entry: Dict) -> str:
        """Parse the published date from an RSS entry."""
        published = entry.get('published', '')
        if not published:
            return datetime.now().strftime(NEWS_DATE_FORMAT)

        try:
            dt = parsedate_to_datetime(published)
            return dt.strftime(NEWS_DATE_FORMAT)
        except (ValueError, TypeError):
            return datetime.now().strftime(NEWS_DATE_FORMAT)

    def _extract_source(self, entry: Dict) -> Optional[str]:
        """Extract the source name from an RSS entry."""
        source_detail = entry.get('source', {})
        if hasattr(source_detail, 'get'):
            return source_detail.get('title', None)
        return None

    def _determine_language(self, hl: str) -> str:
        """Determine the full language tag from the hl parameter."""
        language_map = {
            'zh-TW': 'zh-TW',
            'en': 'en-US',
            'ja': 'ja-JP',
        }
        return language_map.get(hl, 'en-US')
