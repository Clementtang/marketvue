/**
 * Data migration utilities for stock list management
 */

import type { StockListState, StockList } from '../types/stockList';
import { STOCK_LIST_CONFIG } from '../config/constants';

/**
 * Migrate from legacy localStorage format ('tracked-stocks') to new format
 *
 * Legacy format: string[] of stock symbols in localStorage['tracked-stocks']
 * New format: StockListState with multiple lists support
 *
 * @param defaultListName - Name for the default list (language-dependent)
 * @returns Migrated StockListState or null if no legacy data exists
 */
export function migrateFromLegacyStorage(defaultListName: string): StockListState | null {
  try {
    const legacyData = localStorage.getItem(STOCK_LIST_CONFIG.LEGACY_STORAGE_KEY);

    if (!legacyData) {
      return null;
    }

    const legacyStocks = JSON.parse(legacyData) as string[];

    // Validate that it's an array of strings
    if (!Array.isArray(legacyStocks) || !legacyStocks.every((s) => typeof s === 'string')) {
      console.warn('Invalid legacy stock data format, skipping migration');
      return null;
    }

    // Filter and limit stocks
    const validStocks = legacyStocks
      .filter((s) => s && typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim().toUpperCase())
      .slice(0, STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST);

    const now = new Date().toISOString();

    const defaultList: StockList = {
      id: STOCK_LIST_CONFIG.DEFAULT_LIST_ID,
      name: defaultListName,
      stocks: validStocks,
      createdAt: now,
      updatedAt: now,
      isDefault: true,
    };

    const migratedState: StockListState = {
      lists: [defaultList],
      activeListId: STOCK_LIST_CONFIG.DEFAULT_LIST_ID,
      version: 1,
    };

    // Remove legacy data after successful migration
    localStorage.removeItem(STOCK_LIST_CONFIG.LEGACY_STORAGE_KEY);

    console.info(
      `Successfully migrated ${validStocks.length} stocks from legacy format`
    );

    return migratedState;
  } catch (error) {
    console.error('Failed to migrate legacy stock data:', error);
    return null;
  }
}

/**
 * localStorage keys written by earlier versions that are no longer read.
 * As of v1.19.0 card arrangement is derived from the watchlist order, so the
 * separate persisted grid layout is obsolete and only takes up space.
 * As of v1.22.11 the free hosting banner is gone, along with its dismiss flag.
 */
const OBSOLETE_STORAGE_KEYS = [
  'dashboard-layout',
  'dashboard-layout-version',
  'marketvue_banner_dismissed',
] as const;

/**
 * Remove obsolete localStorage keys left over from older versions.
 * Safe to call on every startup; it is a no-op once the keys are gone.
 */
export function cleanupObsoleteKeys(): void {
  try {
    for (const key of OBSOLETE_STORAGE_KEYS) {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
      }
    }
  } catch (error) {
    console.error('Failed to clean up obsolete localStorage keys:', error);
  }
}
