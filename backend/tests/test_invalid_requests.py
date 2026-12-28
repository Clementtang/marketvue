"""
Tests for malformed requests to the stock endpoints

Runs with a real in-memory cache because the shared fixtures disable caching,
which would hide errors being replayed to later requests.
"""
import pytest
from unittest.mock import MagicMock

from flask import Response

from routes.stock_routes import get_stock_service, set_stock_service
from utils.cache import cache

STOCK_ENDPOINTS = [
    '/api/v1/stock-data',
    '/api/v1/batch-stocks',
    '/api/v1/batch-stocks-parallel',
]
VALID_REQUEST = {
    'symbol': 'AAPL',
    'start_date': '2025-11-05',
    'end_date': '2025-11-09',
}


@pytest.fixture
def cached_client(app, monkeypatch):
    """Test client backed by a clean in-memory cache"""
    # pytest-flask swaps in a response class that cannot be pickled for the cache
    monkeypatch.setattr(app, 'response_class', Response)
    cache.init_app(app, config={'CACHE_TYPE': 'SimpleCache'})
    yield app.test_client()
    cache.init_app(app, config={
        'CACHE_TYPE': 'NullCache',
        'CACHE_NO_NULL_WARNING': True
    })


@pytest.fixture
def stock_service():
    """Replace the stock service with a mock and restore it afterwards"""
    original_service = get_stock_service()
    service = MagicMock()
    set_stock_service(service)
    yield service
    set_stock_service(original_service)


@pytest.mark.parametrize('endpoint', STOCK_ENDPOINTS)
@pytest.mark.parametrize('body, content_type, expected_status', [
    ('', 'application/json', 400),
    ('{bad', 'application/json', 400),
    ('null', 'application/json', 400),
    ('[1]', 'application/json', 400),
    ('symbol=AAPL', 'text/plain', 415),
])
def test_should_return_client_error_when_body_is_invalid(
    cached_client, endpoint, body, content_type, expected_status
):
    response = cached_client.post(endpoint, data=body, content_type=content_type)

    assert response.status_code == expected_status
    assert 'error' in response.get_json()


def test_should_not_replay_error_when_next_invalid_request_differs(cached_client):
    first = cached_client.post(
        '/api/v1/stock-data', data='symbol=AAPL', content_type='text/plain'
    )
    second = cached_client.post(
        '/api/v1/stock-data', data='{bad', content_type='application/json'
    )

    assert first.status_code == 415
    assert second.status_code == 400


def test_should_retry_when_previous_response_was_an_error(cached_client, stock_service):
    stock_service.get_stock_data.side_effect = [
        RuntimeError('upstream unavailable'),
        {'symbol': 'AAPL'},
    ]

    first = cached_client.post('/api/v1/stock-data', json=VALID_REQUEST)
    second = cached_client.post('/api/v1/stock-data', json=VALID_REQUEST)

    assert first.status_code == 500
    assert second.status_code == 200


def test_should_serve_from_cache_when_previous_response_succeeded(
    cached_client, stock_service
):
    stock_service.get_stock_data.return_value = {'symbol': 'AAPL'}

    first = cached_client.post('/api/v1/stock-data', json=VALID_REQUEST)
    second = cached_client.post('/api/v1/stock-data', json=VALID_REQUEST)

    assert first.get_json() == second.get_json() == {'symbol': 'AAPL'}
    assert stock_service.get_stock_data.call_count == 1


@pytest.mark.parametrize('endpoint, method', [
    ('/api/v1/batch-stocks', 'get_batch_stocks'),
    ('/api/v1/batch-stocks-parallel', 'get_batch_stocks_parallel'),
])
class TestBatchCaching:
    REQUEST = {
        'symbols': ['AAPL', 'MSFT'],
        'start_date': '2025-11-05',
        'end_date': '2025-11-09',
    }
    COMPLETE = {'stocks': [{'symbol': 'AAPL'}, {'symbol': 'MSFT'}], 'errors': None}
    PARTIAL = {
        'stocks': [{'symbol': 'MSFT'}],
        'errors': [{'symbol': 'AAPL', 'error': 'Too Many Requests'}],
    }

    def test_should_fetch_again_when_a_stock_failed(
        self, cached_client, stock_service, endpoint, method
    ):
        fetch = getattr(stock_service, method)
        fetch.side_effect = [self.PARTIAL, self.COMPLETE]

        first = cached_client.post(endpoint, json=self.REQUEST)
        second = cached_client.post(endpoint, json=self.REQUEST)

        assert first.get_json() == self.PARTIAL
        assert second.get_json() == self.COMPLETE

    def test_should_serve_from_cache_when_every_stock_succeeded(
        self, cached_client, stock_service, endpoint, method
    ):
        fetch = getattr(stock_service, method)
        fetch.side_effect = [self.COMPLETE]

        first = cached_client.post(endpoint, json=self.REQUEST)
        second = cached_client.post(endpoint, json=self.REQUEST)

        assert first.get_json() == second.get_json() == self.COMPLETE
        assert fetch.call_count == 1
