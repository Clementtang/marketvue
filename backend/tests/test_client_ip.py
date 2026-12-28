"""
Tests for client IP detection and per-client rate limiting
"""
from unittest.mock import patch

import pytest

from app import create_app
from config import Config
from utils.request_context import get_client_ip

RENDER_PROXY = {'REMOTE_ADDR': '127.0.0.1'}


class TestGetClientIp:
    def test_uses_cloudflare_header(self, app):
        """should return the Cloudflare client IP when behind the proxy"""
        with app.test_request_context(
            headers={'CF-Connecting-IP': '203.0.113.1'}, environ_base=RENDER_PROXY
        ):
            assert get_client_ip() == '203.0.113.1'

    def test_ignores_forwarded_for(self, app):
        """should ignore X-Forwarded-For when the client sends a forged one"""
        with app.test_request_context(
            headers={'X-Forwarded-For': '203.0.113.9', 'CF-Connecting-IP': '203.0.113.1'},
            environ_base=RENDER_PROXY
        ):
            assert get_client_ip() == '203.0.113.1'

    def test_falls_back_to_remote_addr(self, app):
        """should return the socket address when there is no proxy"""
        with app.test_request_context(environ_base={'REMOTE_ADDR': '192.0.2.5'}):
            assert get_client_ip() == '192.0.2.5'


class TestRateLimitPerClient:
    @pytest.fixture
    def limited_client(self):
        with patch.object(Config, 'RATELIMIT_DEFAULT', '2 per hour'):
            yield create_app('development').test_client()

    @staticmethod
    def request_status(client, **headers):
        response = client.get('/api/v1/health', headers=headers, environ_base=RENDER_PROXY)
        return response.status_code

    def test_limits_clients_separately(self, limited_client):
        """should keep serving other clients when one client reaches the limit"""
        first = {'CF-Connecting-IP': '203.0.113.1'}
        statuses = [self.request_status(limited_client, **first) for _ in range(3)]

        assert statuses == [200, 200, 429]
        assert self.request_status(limited_client, **{'CF-Connecting-IP': '203.0.113.2'}) == 200

    def test_forged_forwarded_for_does_not_reset_limit(self, limited_client):
        """should stay limited when the client changes X-Forwarded-For"""
        statuses = [
            self.request_status(limited_client, **{
                'CF-Connecting-IP': '203.0.113.1',
                'X-Forwarded-For': f'198.51.100.{i}'
            })
            for i in range(3)
        ]

        assert statuses == [200, 200, 429]
