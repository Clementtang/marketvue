"""
Tests for Google News RSS Fetcher

Tests cover:
- Successful RSS feed parsing
- Empty feed handling
- Invalid entry handling
- Rate limiting behavior
- Language determination
- Source extraction
"""

import socket
import threading
import time

import pytest
import requests
from urllib.parse import parse_qs, urlparse
from unittest.mock import patch, MagicMock

from services.google_news_fetcher import GoogleNewsFetcher

RSS_BODY = """<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>news</title><item>
<title>台積電股價創新高</title>
<link>https://news.google.com/articles/abc123</link>
<pubDate>Mon, 09 Feb 2026 10:00:00 GMT</pubDate>
<source url="https://example.com">經濟日報</source>
</item></channel></rss>""".encode('utf-8')


@pytest.fixture(autouse=True)
def mock_get(request):
    """Keep tests off the network unless they are marked otherwise."""
    if 'real_http' in request.fixturenames:
        yield None
        return
    with patch('services.google_news_fetcher.requests.get') as get:
        get.return_value.content = RSS_BODY
        yield get


@pytest.fixture
def real_http():
    """Opt out of mock_get."""


class TestGoogleNewsFetcher:
    """Tests for GoogleNewsFetcher"""

    @pytest.fixture
    def fetcher(self):
        """Create a fetcher with no delay for testing."""
        return GoogleNewsFetcher(request_delay=0)

    @pytest.fixture
    def sample_feed(self):
        """Sample parsed RSS feed."""
        feed = MagicMock()
        feed.bozo = False
        feed.entries = [
            MagicMock(
                title='台積電股價創新高',
                link='https://news.google.com/articles/abc123',
                published='Mon, 09 Feb 2026 10:00:00 GMT',
                source={'title': '經濟日報'}
            ),
            MagicMock(
                title='半導體產業展望',
                link='https://news.google.com/articles/def456',
                published='Mon, 09 Feb 2026 08:00:00 GMT',
                source={'title': '工商時報'}
            ),
        ]
        # Set up get() for entries
        for entry in feed.entries:
            entry.get = lambda key, default='', _e=entry: getattr(_e, key, default)
        return feed

    @pytest.fixture
    def empty_feed(self):
        """Empty RSS feed."""
        feed = MagicMock()
        feed.bozo = False
        feed.entries = []
        return feed

    @pytest.fixture
    def error_feed(self):
        """RSS feed with parse error and no entries."""
        feed = MagicMock()
        feed.bozo = True
        feed.bozo_exception = Exception("Parse error")
        feed.entries = []
        return feed

    def test_fetch_success(self, fetcher, sample_feed):
        """should return transformed articles from RSS feed"""
        with patch('services.google_news_fetcher.feedparser.parse', return_value=sample_feed):
            articles = fetcher.fetch(
                query='台積電+股票',
                symbol='2330.TW',
                hl='zh-TW',
                gl='TW'
            )

        assert len(articles) == 2
        assert articles[0]['id'] == 'google_2330.TW_0'
        assert articles[0]['headline'] == '台積電股價創新高'
        assert articles[0]['language'] == 'zh-TW'
        assert articles[0]['image'] is None
        assert articles[0]['summary'] is None

    def test_fetch_returns_all_entries(self, fetcher, sample_feed):
        """should return all valid entries without truncation"""
        with patch('services.google_news_fetcher.feedparser.parse', return_value=sample_feed):
            articles = fetcher.fetch(
                query='台積電+股票',
                symbol='2330.TW',
                hl='zh-TW',
                gl='TW'
            )

        assert len(articles) == 2

    def test_fetch_empty_feed(self, fetcher, empty_feed):
        """should return empty list for empty feed"""
        with patch('services.google_news_fetcher.feedparser.parse', return_value=empty_feed):
            articles = fetcher.fetch(
                query='test',
                symbol='TEST'
            )

        assert articles == []

    def test_fetch_parse_error_no_entries(self, fetcher, error_feed):
        """should return empty list when feed has parse error and no entries"""
        with patch('services.google_news_fetcher.feedparser.parse', return_value=error_feed):
            articles = fetcher.fetch(
                query='test',
                symbol='TEST'
            )

        assert articles == []

    def test_fetch_parse_error_with_entries(self, fetcher):
        """should return articles even when feed has minor parse errors"""
        feed = MagicMock()
        feed.bozo = True
        feed.bozo_exception = Exception("Minor parse warning")
        entry = MagicMock()
        entry.get = lambda key, default='': {
            'title': 'Article with parse warning',
            'link': 'https://example.com/article',
            'published': 'Mon, 09 Feb 2026 10:00:00 GMT',
            'source': {'title': 'Test Source'}
        }.get(key, default)
        feed.entries = [entry]

        with patch('services.google_news_fetcher.feedparser.parse', return_value=feed):
            articles = fetcher.fetch(
                query='test',
                symbol='TEST'
            )

        assert len(articles) == 1

    def test_fetch_exception(self, fetcher):
        """should return empty list when unexpected error occurs"""
        with patch('services.google_news_fetcher.feedparser.parse', side_effect=Exception("Network error")):
            articles = fetcher.fetch(
                query='test',
                symbol='TEST'
            )

        assert articles == []

    def test_language_determination_zh_tw(self, fetcher):
        """should determine zh-TW language correctly"""
        result = fetcher._determine_language('zh-TW')
        assert result == 'zh-TW'

    def test_language_determination_en(self, fetcher):
        """should determine en-US language correctly"""
        result = fetcher._determine_language('en')
        assert result == 'en-US'

    def test_language_determination_unknown(self, fetcher):
        """should default to en-US for unknown language"""
        result = fetcher._determine_language('unknown')
        assert result == 'en-US'

    def test_extract_source_with_title(self, fetcher):
        """should extract source title from RSS entry"""
        entry = {'source': {'title': 'Reuters'}}
        result = fetcher._extract_source(entry)
        assert result == 'Reuters'

    def test_extract_source_no_source(self, fetcher):
        """should return None when source is missing"""
        entry = {}
        result = fetcher._extract_source(entry)
        assert result is None

    def test_transform_entry_missing_title(self, fetcher):
        """should return None for entry with empty title"""
        entry = MagicMock()
        entry.get = lambda key, default='': {
            'title': '',
            'link': 'https://example.com'
        }.get(key, default)

        result = fetcher._transform_entry(entry, 'TEST', 0, 'en-US')
        assert result is None

    def test_transform_entry_missing_link(self, fetcher):
        """should return None for entry with empty link"""
        entry = MagicMock()
        entry.get = lambda key, default='': {
            'title': 'Test Title',
            'link': ''
        }.get(key, default)

        result = fetcher._transform_entry(entry, 'TEST', 0, 'en-US')
        assert result is None

    def test_article_id_format(self, fetcher, sample_feed):
        """should generate correct article ID format"""
        with patch('services.google_news_fetcher.feedparser.parse', return_value=sample_feed):
            articles = fetcher.fetch(
                query='test',
                symbol='2330.TW',
                hl='zh-TW',
                gl='TW'
            )

        assert articles[0]['id'] == 'google_2330.TW_0'
        assert articles[1]['id'] == 'google_2330.TW_1'

    def test_rate_limiting(self):
        """should enforce delay between requests"""
        fetcher = GoogleNewsFetcher(request_delay=0.1)

        empty_feed = MagicMock()
        empty_feed.bozo = False
        empty_feed.entries = []

        with patch('services.google_news_fetcher.feedparser.parse', return_value=empty_feed):
            start = time.time()
            fetcher.fetch(query='test1', symbol='T1')
            fetcher.fetch(query='test2', symbol='T2')
            elapsed = time.time() - start

        assert elapsed >= 0.1


class TestGoogleNewsRequest:
    """Tests for how the feed is downloaded"""

    def test_parses_downloaded_feed(self, mock_get):
        """should parse the response body with the configured timeout"""
        articles = GoogleNewsFetcher(request_delay=0, timeout=7).fetch(query='台積電', symbol='2330.TW')

        assert [a['headline'] for a in articles] == ['台積電股價創新高']
        assert articles[0]['source'] == '經濟日報'
        assert mock_get.call_args.kwargs['timeout'] == 7

    def test_asks_for_recent_news_only(self, mock_get):
        """should limit the search to the time window when requesting the feed"""
        GoogleNewsFetcher(request_delay=0).fetch(query='元大S&P500 00646', symbol='00646.TW')

        url = mock_get.call_args.args[0]
        assert parse_qs(urlparse(url).query)['q'] == ['元大S&P500 00646 when:72h']

    @pytest.mark.parametrize('hl, gl, edition', [
        ('zh-TW', 'TW', 'TW:zh-Hant'),
        ('zh-TW', 'HK', 'HK:zh-Hant'),
        ('en', 'JP', 'US:en'),
    ])
    def test_names_the_edition(self, mock_get, hl, gl, edition):
        """should name the full edition so Google does not redirect the request"""
        GoogleNewsFetcher(request_delay=0).fetch(query='test', symbol='TEST', hl=hl, gl=gl)

        url = mock_get.call_args.args[0]
        assert parse_qs(urlparse(url).query)['ceid'] == [edition]

    def test_retries_once_when_rate_limited(self, mock_get):
        """should return the news when only the first request is refused"""
        mock_get.side_effect = [MagicMock(status_code=429), mock_get.return_value]

        articles = GoogleNewsFetcher(request_delay=0, retry_delay=0).fetch(query='台積電', symbol='2330.TW')

        assert len(articles) == 1
        assert mock_get.call_count == 2

    def test_gives_up_when_still_rate_limited(self, mock_get, caplog):
        """should return an empty list when the retry is refused as well"""
        refused = MagicMock(status_code=429)
        refused.raise_for_status.side_effect = requests.exceptions.HTTPError(response=refused)
        mock_get.side_effect = [refused, refused]

        articles = GoogleNewsFetcher(request_delay=0, retry_delay=0).fetch(query='test', symbol='TEST')

        assert articles == []
        assert mock_get.call_count == 2
        assert '429' in caplog.text

    def test_http_error_returns_empty(self, mock_get, caplog):
        """should return empty list and log the status when Google refuses"""
        response = MagicMock(status_code=503)
        mock_get.return_value.raise_for_status.side_effect = requests.exceptions.HTTPError(response=response)

        assert GoogleNewsFetcher(request_delay=0).fetch(query='test', symbol='TEST') == []
        assert '503' in caplog.text

    def test_gives_up_when_server_never_answers(self, real_http, caplog):
        """should stop waiting when the server accepts but never responds"""
        with socket.create_server(('127.0.0.1', 0)) as server:
            url = f"http://127.0.0.1:{server.getsockname()[1]}/rss"
            fetcher = GoogleNewsFetcher(base_url=url, request_delay=0, timeout=0.3)
            result = []
            worker = threading.Thread(
                target=lambda: result.append(fetcher.fetch(query='test', symbol='TEST')), daemon=True
            )
            worker.start()
            worker.join(timeout=5)

            assert result == [[]]
        assert 'timed out' in caplog.text
