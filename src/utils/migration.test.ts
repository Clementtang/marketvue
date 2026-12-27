import { describe, it, expect, beforeEach, vi } from "vitest";
import { migrateFromLegacyStorage } from "./migration";
import { STOCK_LIST_CONFIG } from "../config/constants";

const LEGACY_KEY = STOCK_LIST_CONFIG.LEGACY_STORAGE_KEY;

describe("migrateFromLegacyStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should return null when no legacy data exists", () => {
    expect(migrateFromLegacyStorage("My List")).toBeNull();
  });

  it("should migrate a valid legacy stock array into a StockListState", () => {
    localStorage.setItem(
      LEGACY_KEY,
      JSON.stringify(["aapl", " googl ", "TSLA"]),
    );

    const result = migrateFromLegacyStorage("My List");

    expect(result).not.toBeNull();
    expect(result!.version).toBe(1);
    expect(result!.activeListId).toBe(STOCK_LIST_CONFIG.DEFAULT_LIST_ID);
    expect(result!.lists).toHaveLength(1);

    const list = result!.lists[0];
    expect(list.id).toBe(STOCK_LIST_CONFIG.DEFAULT_LIST_ID);
    expect(list.name).toBe("My List");
    expect(list.isDefault).toBe(true);
    expect(list.stocks).toEqual(["AAPL", "GOOGL", "TSLA"]);
    expect(list.createdAt).toBe(list.updatedAt);
  });

  it("should filter out empty or whitespace-only symbols during migration", () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(["", "   ", "AAPL"]));

    const result = migrateFromLegacyStorage("My List");

    expect(result!.lists[0].stocks).toEqual(["AAPL"]);
  });

  it("should truncate the migrated list to MAX_STOCKS_PER_LIST symbols", () => {
    const symbols = Array.from(
      { length: STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST + 5 },
      (_, i) => `SYM${i}`,
    );
    localStorage.setItem(LEGACY_KEY, JSON.stringify(symbols));

    const result = migrateFromLegacyStorage("My List");

    expect(result!.lists[0].stocks).toHaveLength(
      STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST,
    );
    expect(result!.lists[0].stocks).toEqual(
      symbols
        .slice(0, STOCK_LIST_CONFIG.MAX_STOCKS_PER_LIST)
        .map((s) => s.toUpperCase()),
    );
  });

  it("should return null and skip migration when legacy data is not an array", () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify({ not: "an array" }));
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const result = migrateFromLegacyStorage("My List");

    expect(result).toBeNull();
    expect(localStorage.getItem(LEGACY_KEY)).not.toBeNull();
    warnSpy.mockRestore();
  });

  it("should return null and skip migration when the array contains non-string entries", () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(["AAPL", 123]));
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const result = migrateFromLegacyStorage("My List");

    expect(result).toBeNull();
    expect(localStorage.getItem(LEGACY_KEY)).not.toBeNull();
    warnSpy.mockRestore();
  });

  it("should remove the legacy key after a successful migration", () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(["AAPL"]));

    migrateFromLegacyStorage("My List");

    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
  });

  it("should return null when the legacy data is not valid JSON", () => {
    localStorage.setItem(LEGACY_KEY, "{not valid json");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = migrateFromLegacyStorage("My List");

    expect(result).toBeNull();
    errorSpy.mockRestore();
  });
});
