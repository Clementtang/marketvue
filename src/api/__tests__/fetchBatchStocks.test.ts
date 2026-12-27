import { describe, it, expect, vi, beforeEach } from "vitest";
import type { StockData, StockDataPoint } from "../../types/stock";

// Mock axios so no real HTTP requests are made.
// fetchBatchStocks uses axios.post and axios.isAxiosError internally.
vi.mock("axios", () => {
  return {
    default: {
      post: vi.fn(),
      isAxiosError: (error: unknown): boolean =>
        typeof error === "object" &&
        error !== null &&
        (error as { isAxiosError?: boolean }).isAxiosError === true,
    },
  };
});

import axios from "axios";
import { fetchBatchStocks } from "../batchStockApi";

const mockedAxiosPost = vi.mocked(axios.post);

// Helper: build a run of daily data points with sequentially increasing close prices
function makeDataPoints(count: number): StockDataPoint[] {
  return Array.from({ length: count }, (_, i) => ({
    date: `2024-01-${String(i + 1).padStart(2, "0")}`,
    open: i + 1,
    high: i + 1,
    low: i + 1,
    close: i + 1,
    volume: 100,
  }));
}

function makeStockData(symbol: string, data: StockDataPoint[] = []): StockData {
  return {
    symbol,
    data,
    current_price: 100,
    change: 1,
    change_percent: 1,
  };
}

function makeAxiosResponse(
  stocks: StockData[],
  errors: { symbol: string; error: string }[] = [],
) {
  return {
    data: {
      stocks,
      errors,
      processing_time_ms: 5,
    },
  };
}

describe("fetchBatchStocks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return an empty map when symbols is empty", async () => {
    const result = await fetchBatchStocks([], "2024-01-01", "2024-01-31");

    expect(result.size).toBe(0);
    expect(mockedAxiosPost).not.toHaveBeenCalled();
  });

  it("should map a successful response to StockData enriched with ma20/ma60", async () => {
    const points = makeDataPoints(20); // exactly enough for the last point's ma20
    mockedAxiosPost.mockResolvedValueOnce(
      makeAxiosResponse([makeStockData("AAPL", points)]),
    );

    const result = await fetchBatchStocks(["AAPL"], "2024-01-01", "2024-01-20");

    const stock = result.get("AAPL") as StockData;
    expect(stock).toBeDefined();
    expect(stock.symbol).toBe("AAPL");
    // average of closes 1..20
    expect(stock.data[19].ma20).toBeCloseTo(10.5);
    // fewer than 60 points, so ma60 is never assigned
    expect(stock.data[19].ma60).toBeUndefined();
  });

  it("should map error entries in the response to Error instances", async () => {
    mockedAxiosPost.mockResolvedValueOnce(
      makeAxiosResponse([], [{ symbol: "TSLA", error: "Symbol not found" }]),
    );

    const result = await fetchBatchStocks(["TSLA"], "2024-01-01", "2024-01-31");

    const entry = result.get("TSLA");
    expect(entry).toBeInstanceOf(Error);
    expect((entry as Error).message).toBe("Symbol not found");
  });

  it("should map every symbol to an Error when axios.post throws", async () => {
    const axiosError = Object.assign(new Error("Network failure"), {
      isAxiosError: true,
    });
    mockedAxiosPost.mockRejectedValueOnce(axiosError);

    const result = await fetchBatchStocks(
      ["AAPL", "GOOGL"],
      "2024-01-01",
      "2024-01-31",
    );

    expect(result.get("AAPL")).toBeInstanceOf(Error);
    expect((result.get("AAPL") as Error).message).toBe("Network failure");
    expect(result.get("GOOGL")).toBeInstanceOf(Error);
    expect((result.get("GOOGL") as Error).message).toBe("Network failure");
  });

  it("should split symbols exceeding MAX_BATCH_SIZE (18) into multiple batch requests", async () => {
    const symbols = Array.from({ length: 20 }, (_, i) => `SYM${i}`);
    const firstChunk = symbols.slice(0, 18);
    const secondChunk = symbols.slice(18);

    mockedAxiosPost
      .mockResolvedValueOnce(
        makeAxiosResponse(firstChunk.map((s) => makeStockData(s))),
      )
      .mockResolvedValueOnce(
        makeAxiosResponse(secondChunk.map((s) => makeStockData(s))),
      );

    const result = await fetchBatchStocks(symbols, "2024-01-01", "2024-01-31");

    expect(mockedAxiosPost).toHaveBeenCalledTimes(2);
    expect(mockedAxiosPost.mock.calls[0][1]).toMatchObject({
      symbols: firstChunk,
    });
    expect(mockedAxiosPost.mock.calls[1][1]).toMatchObject({
      symbols: secondChunk,
    });
    expect(result.size).toBe(20);
  });
});
