import { describe, it, expect } from "vitest";
import {
  determineTimeInterval,
  aggregateStockData,
  formatAxisDate,
  smartAggregateStockData,
} from "./dateAggregation";
import type { StockDataPoint } from "../types/stock";

function makePoint(
  overrides: Partial<StockDataPoint> & { date: string },
): StockDataPoint {
  return {
    open: 100,
    high: 100,
    low: 100,
    close: 100,
    volume: 100,
    ...overrides,
  };
}

describe("determineTimeInterval", () => {
  it("should return daily when dataLength is 90 or fewer", () => {
    expect(determineTimeInterval(0)).toBe("daily");
    expect(determineTimeInterval(1)).toBe("daily");
    expect(determineTimeInterval(90)).toBe("daily");
  });

  it("should return weekly when dataLength is between 91 and 180", () => {
    expect(determineTimeInterval(91)).toBe("weekly");
    expect(determineTimeInterval(180)).toBe("weekly");
  });

  it("should return monthly when dataLength exceeds 180", () => {
    expect(determineTimeInterval(181)).toBe("monthly");
    expect(determineTimeInterval(1000)).toBe("monthly");
  });
});

describe("aggregateStockData - daily passthrough", () => {
  it("should return the same array unchanged when interval is daily", () => {
    const data = [
      makePoint({ date: "2024-01-01" }),
      makePoint({ date: "2024-01-02" }),
    ];

    expect(aggregateStockData(data, "daily")).toBe(data);
  });

  it("should default to daily when no interval is passed", () => {
    const data = [makePoint({ date: "2024-01-01" })];

    expect(aggregateStockData(data)).toBe(data);
  });

  it("should return an empty array when data is empty, regardless of interval", () => {
    expect(aggregateStockData([], "weekly")).toEqual([]);
    expect(aggregateStockData([], "monthly")).toEqual([]);
  });
});

describe("aggregateStockData - weekly aggregation", () => {
  it("should aggregate OHLCV correctly within a single week (Mon-Wed)", () => {
    const data: StockDataPoint[] = [
      makePoint({
        date: "2024-01-01",
        open: 100,
        high: 110,
        low: 95,
        close: 105,
        volume: 1000,
      }),
      makePoint({
        date: "2024-01-02",
        open: 105,
        high: 115,
        low: 100,
        close: 108,
        volume: 1200,
      }),
      makePoint({
        date: "2024-01-03",
        open: 108,
        high: 120,
        low: 105,
        close: 112,
        volume: 900,
      }),
    ];

    const result = aggregateStockData(data, "weekly");

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      date: "2024-01-01", // Monday, start of the week
      open: 100, // first day's open
      close: 112, // last day's close
      high: 120, // max high across the week
      low: 95, // min low across the week
      volume: 3100, // summed volume
    });
  });

  it("should split data into separate weekly buckets", () => {
    const data: StockDataPoint[] = [
      makePoint({ date: "2024-01-01", close: 100 }), // week of 2024-01-01
      makePoint({ date: "2024-01-08", close: 200 }), // week of 2024-01-08
    ];

    const result = aggregateStockData(data, "weekly");

    expect(result).toHaveLength(2);
    expect(result[0].date).toBe("2024-01-01");
    expect(result[1].date).toBe("2024-01-08");
  });

  it("should split correctly across a year boundary", () => {
    const data: StockDataPoint[] = [
      makePoint({ date: "2023-12-31", close: 100 }), // Sunday, week of 2023-12-25
      makePoint({ date: "2024-01-01", close: 200 }), // Monday, week of 2024-01-01
    ];

    const result = aggregateStockData(data, "weekly");

    expect(result).toHaveLength(2);
    expect(result[0].date).toBe("2023-12-25");
    expect(result[1].date).toBe("2024-01-01");
  });

  it("should carry the last day's ma20/ma60 as the week's value", () => {
    const data: StockDataPoint[] = [
      makePoint({ date: "2024-01-01", ma20: 10, ma60: 20 }),
      makePoint({ date: "2024-01-02", ma20: 11, ma60: 21 }),
    ];

    const result = aggregateStockData(data, "weekly");

    expect(result[0].ma20).toBe(11);
    expect(result[0].ma60).toBe(21);
  });

  it("should leave ma20/ma60 undefined when the source data has none", () => {
    const data: StockDataPoint[] = [makePoint({ date: "2024-01-01" })];

    const result = aggregateStockData(data, "weekly");

    expect(result[0].ma20).toBeUndefined();
    expect(result[0].ma60).toBeUndefined();
  });

  it("should return a single aggregated point for a single data point", () => {
    const data: StockDataPoint[] = [
      makePoint({
        date: "2024-03-14",
        open: 50,
        high: 55,
        low: 48,
        close: 52,
        volume: 300,
      }),
    ];

    const result = aggregateStockData(data, "weekly");

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      open: 50,
      high: 55,
      low: 48,
      close: 52,
      volume: 300,
    });
  });
});

describe("aggregateStockData - monthly aggregation", () => {
  it("should aggregate OHLCV correctly within a single month", () => {
    const data: StockDataPoint[] = [
      makePoint({
        date: "2024-01-05",
        open: 50,
        high: 55,
        low: 48,
        close: 52,
        volume: 500,
      }),
      makePoint({
        date: "2024-01-20",
        open: 52,
        high: 60,
        low: 51,
        close: 58,
        volume: 700,
      }),
    ];

    const result = aggregateStockData(data, "monthly");

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      date: "2024-01-01",
      open: 50,
      close: 58,
      high: 60,
      low: 48,
      volume: 1200,
    });
  });

  it("should split data into separate monthly buckets", () => {
    const data: StockDataPoint[] = [
      makePoint({ date: "2024-01-15", close: 100 }),
      makePoint({ date: "2024-02-15", close: 200 }),
    ];

    const result = aggregateStockData(data, "monthly");

    expect(result).toHaveLength(2);
    expect(result[0].date).toBe("2024-01-01");
    expect(result[1].date).toBe("2024-02-01");
  });

  it("should split correctly across a year boundary", () => {
    const data: StockDataPoint[] = [
      makePoint({ date: "2023-12-15", close: 100 }),
      makePoint({ date: "2024-01-15", close: 200 }),
    ];

    const result = aggregateStockData(data, "monthly");

    expect(result).toHaveLength(2);
    expect(result[0].date).toBe("2023-12-01");
    expect(result[1].date).toBe("2024-01-01");
  });

  it("should return a single aggregated point for a single data point", () => {
    const data: StockDataPoint[] = [
      makePoint({
        date: "2024-06-10",
        open: 20,
        high: 25,
        low: 18,
        close: 22,
        volume: 400,
      }),
    ];

    const result = aggregateStockData(data, "monthly");

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      date: "2024-06-01",
      open: 20,
      high: 25,
      low: 18,
      close: 22,
      volume: 400,
    });
  });
});

describe("smartAggregateStockData", () => {
  it("should choose daily interval and return data unchanged for short ranges", () => {
    const data = Array.from({ length: 30 }, (_, i) =>
      makePoint({ date: `2024-01-${String(i + 1).padStart(2, "0")}` }),
    );

    const result = smartAggregateStockData(data);

    expect(result.interval).toBe("daily");
    expect(result.data).toBe(data);
  });

  it("should choose monthly interval and aggregate for long ranges", () => {
    const data = Array.from({ length: 200 }, (_, i) => {
      const day = (i % 28) + 1;
      const month = String(Math.floor(i / 28) + 1).padStart(2, "0");
      return makePoint({
        date: `2024-${month}-${String(day).padStart(2, "0")}`,
      });
    });

    const result = smartAggregateStockData(data);

    expect(result.interval).toBe("monthly");
    expect(result.data.length).toBeLessThan(data.length);
  });

  it("should return empty data and daily interval for an empty array", () => {
    expect(smartAggregateStockData([])).toEqual({
      data: [],
      interval: "daily",
    });
  });
});

describe("formatAxisDate", () => {
  it.each([
    ["monthly", "Jan'24"],
    ["weekly", "1/15"],
    ["daily", "1/15"],
  ] as const)("should format %s data as %s", (interval, label) => {
    expect(formatAxisDate("2024-01-15T12:00:00", interval)).toBe(label);
  });
});
