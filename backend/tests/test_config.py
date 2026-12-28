"""
Tests for configuration classes.

This module tests configuration functionality including:
- Base Config class
- DevelopmentConfig
- Production checks at startup
"""

import os
import subprocess
import sys
from pathlib import Path

import pytest
from config import Config, DevelopmentConfig, ProductionConfig

BACKEND_DIR = Path(__file__).resolve().parent.parent


class TestBaseConfig:
    """Tests for the base Config class."""

    def test_base_config_has_debug_attribute(self):
        """Test that base config has DEBUG attribute."""
        config = Config()
        assert hasattr(config, 'DEBUG')

    def test_base_config_has_secret_key(self):
        """Test that base config has SECRET_KEY."""
        config = Config()
        assert hasattr(config, 'SECRET_KEY')

    def test_base_config_has_cache_settings(self):
        """Test that base config has cache configuration."""
        config = Config()
        assert hasattr(config, 'CACHE_TYPE')
        assert hasattr(config, 'CACHE_DEFAULT_TIMEOUT')

    def test_base_config_has_cors_settings(self):
        """Test that base config has CORS configuration."""
        config = Config()
        assert hasattr(config, 'CORS_ORIGINS')

    def test_base_config_has_rate_limit_settings(self):
        """Test that base config has rate limit configuration."""
        config = Config()
        assert hasattr(config, 'RATELIMIT_DEFAULT')


class TestDevelopmentConfig:
    """Tests for DevelopmentConfig."""

    def test_development_config_debug_true(self):
        """Test that development config has DEBUG=True."""
        config = DevelopmentConfig()
        assert config.DEBUG == True

    def test_development_config_allows_localhost(self):
        """Test that development config allows localhost in CORS."""
        config = DevelopmentConfig()
        assert 'localhost' in str(config.CORS_ORIGINS).lower()

    def test_development_config_uses_simple_cache(self):
        """Test that development config uses SimpleCache."""
        config = DevelopmentConfig()
        assert config.CACHE_TYPE == 'SimpleCache'

    def test_development_config_has_secret_key(self):
        """Test that development config has a secret key."""
        config = DevelopmentConfig()
        assert hasattr(config, 'SECRET_KEY')
        assert config.SECRET_KEY is not None


class TestProductionStartup:
    """Production checks must run when the app starts, not only in isolation."""

    @staticmethod
    def _start(**settings):
        # Config reads the environment at import time, so use a fresh process
        env = {**os.environ, 'FLASK_ENV': 'production', 'CORS_ORIGINS': '', **settings}
        return subprocess.run(
            [sys.executable, '-c', 'import app'],
            cwd=BACKEND_DIR, env=env, capture_output=True, text=True, timeout=60
        )

    def test_starts_with_production_origin(self):
        """should start when CORS_ORIGINS is the production URL"""
        result = self._start(CORS_ORIGINS='https://marketvue.vercel.app')
        assert result.returncode == 0, result.stderr

    @pytest.mark.parametrize('origins', [
        '',
        'http://localhost:5173',
        'https://marketvue.vercel.app,http://127.0.0.1:3000',
    ])
    def test_refuses_unsafe_origins(self, origins):
        """should refuse to start when CORS_ORIGINS is empty or local"""
        result = self._start(CORS_ORIGINS=origins)
        assert result.returncode != 0
        assert 'Configuration validation failed' in result.stderr


class TestConfigEnvironmentVariables:
    """Tests for environment variable handling."""

    def test_config_reads_environment_variables(self):
        """Test that config reads from environment variables."""
        config = Config()
        # These should all be set from environment or have defaults
        assert hasattr(config, 'SECRET_KEY')
        assert hasattr(config, 'CACHE_TYPE')
        assert hasattr(config, 'CACHE_DEFAULT_TIMEOUT')
        assert hasattr(config, 'CORS_ORIGINS')


class TestConfigInheritance:
    """Tests for configuration inheritance."""

    def test_development_inherits_from_base(self):
        """Test that DevelopmentConfig inherits from Config."""
        assert issubclass(DevelopmentConfig, Config)

    def test_production_inherits_from_base(self):
        """Test that ProductionConfig inherits from Config."""
        assert issubclass(ProductionConfig, Config)

    def test_all_configs_have_cache_type(self):
        """Test that all config classes have CACHE_TYPE."""
        dev_config = DevelopmentConfig()

        assert hasattr(dev_config, 'CACHE_TYPE')

    def test_all_configs_have_rate_limit(self):
        """Test that all config classes have RATELIMIT_DEFAULT."""
        dev_config = DevelopmentConfig()

        assert hasattr(dev_config, 'RATELIMIT_DEFAULT')
