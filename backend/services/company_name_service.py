"""
Company Name Service

Responsible for managing company name lookups in multiple languages.
Single responsibility: Company name resolution and caching.
"""

import json
import logging
import os
from typing import Dict, Optional

logger = logging.getLogger(__name__)

# Later files win. stock_names.json is generated from the stock search list by
# `npm run sync:names`; company_names.json holds hand-written display names.
NAME_FILES = ('stock_names.json', 'company_names.json')


class CompanyNameService:
    """
    Service for managing company name lookups.

    This service loads and caches company name mappings from JSON files,
    and provides multilingual company name resolution.

    Examples:
        >>> name_service = CompanyNameService()
        >>> name = name_service.get_company_name('AAPL')
        >>> print(name['en-US'])
        'Apple Inc.'
    """

    def __init__(self, data_dir: Optional[str] = None):
        """
        Initialize the CompanyNameService.

        Args:
            data_dir: Optional directory path for data files.
                     If not provided, defaults to backend/data/
        """
        self._company_names: Optional[Dict] = None
        self._data_dir = data_dir

    def _get_json_path(self, filename: str) -> str:
        """
        Get the path to a names file.

        Args:
            filename: Name of the JSON file in the data directory

        Returns:
            Full path to the file
        """
        if self._data_dir:
            return os.path.join(self._data_dir, filename)

        # Default: relative to this file's location
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        return os.path.join(base_dir, 'data', filename)

    def _load_company_names(self) -> Dict:
        """
        Load company name mappings from the JSON files.

        Returns:
            Dictionary mapping stock symbols to company names in multiple languages
        """
        if self._company_names is None:
            self._company_names = {}
            for filename in NAME_FILES:
                self._company_names.update(self._read_names(filename))
            logger.info(f"Loaded {len(self._company_names)} company name mappings")

        return self._company_names

    def _read_names(self, filename: str) -> Dict:
        """Read one names file. A missing or broken file only costs its names."""
        json_path = self._get_json_path(filename)
        try:
            with open(json_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except FileNotFoundError:
            logger.warning(f"Company names file not found: {json_path}")
        except json.JSONDecodeError as e:
            logger.error(f"Invalid JSON in {filename}: {str(e)}")
        except Exception as e:
            logger.warning(f"Failed to load {filename}: {str(e)}")
        return {}

    def get_company_name(
        self,
        symbol: str,
        ticker_info: Optional[Dict] = None
    ) -> Dict[str, Optional[str]]:
        """
        Get company name in multiple languages.

        Args:
            symbol: Stock ticker symbol
            ticker_info: Optional yfinance ticker info dict for fallback

        Returns:
            Dictionary with 'zh-TW' and 'en-US' company names.
            Values may be None if no name is found.

        Examples:
            >>> service = CompanyNameService()
            >>> name = service.get_company_name('AAPL')
            >>> print(name)
            {'zh-TW': '蘋果公司', 'en-US': 'Apple Inc.'}
        """
        # Normalize symbol to uppercase
        symbol = symbol.upper()

        # Load mappings
        mappings = self._load_company_names()

        # Check if we have a mapping for this symbol
        if symbol in mappings:
            return mappings[symbol]

        # Fallback to yfinance data for English name only
        result: Dict[str, Optional[str]] = {
            'zh-TW': None,
            'en-US': None
        }

        if ticker_info:
            # Try different name fields from yfinance
            result['en-US'] = (
                ticker_info.get('shortName') or
                ticker_info.get('longName') or
                ticker_info.get('displayName')
            )

        return result

    def has_mapping(self, symbol: str) -> bool:
        """
        Check if a symbol has a predefined name mapping.

        Args:
            symbol: Stock ticker symbol

        Returns:
            True if the symbol has a mapping in the JSON files
        """
        mappings = self._load_company_names()
        return symbol.upper() in mappings

    def get_all_mapped_symbols(self) -> list:
        """
        Get all symbols that have name mappings.

        Returns:
            List of stock symbols with predefined name mappings
        """
        mappings = self._load_company_names()
        return list(mappings.keys())
