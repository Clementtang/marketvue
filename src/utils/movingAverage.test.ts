import { describe, it, expect } from "vitest";
import {
  calculateMA,
  enrichWithMovingAverages,
  processStockData,
} from "./movingAverage";
import type { StockData, StockDataPoint } from "../types/stock";

const makePoint = (close: number, index: number): StockDataPoint =>
  ({
    date: `2026-01-${String(index + 1).padStart(2, "0")}`,
    open: close,
    high: close,
    low: close,
    close,
    volume: 1000,
  }) as StockDataPoint;

const makeSeries = (closes: number[]): StockDataPoint[] =>
  closes.map((close, index) => makePoint(close, index));

/** 原本 slice+reduce 的 O(n×period) 實作，作為等價性驗證基準 */
const naiveCalculateMA = (
  data: StockDataPoint[],
  period: number,
): StockDataPoint[] => {
  return data.map((point, index) => {
    if (index < period - 1) {
      return { ...point };
    }
    const sum = data
      .slice(index - period + 1, index + 1)
      .reduce((acc, p) => acc + p.close, 0);
    return { ...point, [`ma${period}`]: sum / period };
  });
};

describe("calculateMA", () => {
  it("should return an empty array when data is empty", () => {
    expect(calculateMA([], 20)).toEqual([]);
  });

  it("should not add MA key for points before the period is reached", () => {
    const result = calculateMA(makeSeries([10, 20, 30]), 5);

    expect(result).toHaveLength(3);
    for (const point of result) {
      expect(point).not.toHaveProperty("ma5");
    }
  });

  it("should compute the arithmetic mean of the window when period is reached", () => {
    const result = calculateMA(makeSeries([10, 20, 30, 40]), 3);

    expect(result[0]).not.toHaveProperty("ma3");
    expect(result[1]).not.toHaveProperty("ma3");
    expect((result[2] as StockDataPoint & { ma3: number }).ma3).toBeCloseTo(20);
    expect((result[3] as StockDataPoint & { ma3: number }).ma3).toBeCloseTo(30);
  });

  it("should not mutate the input data", () => {
    const data = makeSeries([10, 20, 30]);
    const snapshot = JSON.parse(JSON.stringify(data));

    calculateMA(data, 2);

    expect(data).toEqual(snapshot);
  });

  it("should match the previous slice+reduce implementation on realistic price data", () => {
    // 模擬一年份收盤價的隨機漫步（固定種子避免測試不穩定）
    const closes: number[] = [];
    let price = 500;
    let seed = 42;
    const nextRandom = () => {
      // 線性同餘產生器，可重現
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let i = 0; i < 250; i++) {
      price = Math.max(1, price + (nextRandom() - 0.5) * 10);
      closes.push(Number(price.toFixed(2)));
    }
    const data = makeSeries(closes);

    for (const period of [20, 60]) {
      const expected = naiveCalculateMA(data, period);
      const actual = calculateMA(data, period);

      expect(actual).toHaveLength(expected.length);
      actual.forEach((point, index) => {
        const key = `ma${period}` as keyof StockDataPoint;
        const expectedMA = expected[index][key] as number | undefined;
        const actualMA = point[key] as number | undefined;
        if (expectedMA === undefined) {
          expect(actualMA).toBeUndefined();
        } else {
          // 滑動窗口與逐窗加總的浮點誤差在 1e-9 內視為等價
          expect(actualMA).toBeCloseTo(expectedMA, 9);
        }
      });
    }
  });
});

describe("enrichWithMovingAverages", () => {
  it("should add both ma20 and ma60 keys when data is long enough", () => {
    const data = makeSeries(
      Array.from({ length: 80 }, (_, index) => 100 + index),
    );

    const result = enrichWithMovingAverages(data);

    expect(result[18]).not.toHaveProperty("ma20");
    expect(result[19]).toHaveProperty("ma20");
    expect(result[58]).not.toHaveProperty("ma60");
    expect(result[59]).toHaveProperty("ma60");
    expect(result[79]).toHaveProperty("ma20");
    expect(result[79]).toHaveProperty("ma60");
  });
});

describe("processStockData", () => {
  it("should preserve other StockData fields and enrich data points", () => {
    const stockData = {
      symbol: "TEST",
      data: makeSeries(Array.from({ length: 25 }, () => 100)),
    } as unknown as StockData;

    const result = processStockData(stockData);

    expect(result.symbol).toBe("TEST");
    expect(result.data[24]).toHaveProperty("ma20");
  });

  it("should tolerate missing data field without throwing", () => {
    const stockData = { symbol: "EMPTY" } as unknown as StockData;

    const result = processStockData(stockData);

    expect(result.data).toEqual([]);
  });
});
