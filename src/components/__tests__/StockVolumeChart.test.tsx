import type { ReactNode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import StockVolumeChart from "../stock-card/StockVolumeChart";
import { translations } from "../../i18n/translations";
import type { StockDataPoint } from "../../types/stock";

const chartData = vi.hoisted(() => vi.fn());

// jsdom has no layout, so Recharts draws nothing; check what it receives.
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => children,
  BarChart: ({ data }: { data: StockDataPoint[] }) => {
    chartData(data);
    return null;
  },
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}));

function dailyData(days: number): StockDataPoint[] {
  return Array.from({ length: days }, (_, index) => ({
    date: new Date(Date.UTC(2020, 0, 1 + index)).toISOString().slice(0, 10),
    open: 1,
    high: 1,
    low: 1,
    close: 1,
    volume: 10,
  }));
}

function renderedBars(days: number): StockDataPoint[] {
  render(
    <StockVolumeChart
      data={dailyData(days)}
      t={translations["en-US"]}
      isVisible={true}
    />,
  );
  return chartData.mock.lastCall![0];
}

describe("StockVolumeChart", () => {
  beforeEach(() => chartData.mockClear());

  it("should show one bar per day when the range is up to a year", () => {
    expect(renderedBars(366)).toHaveLength(366);
  });

  it("should merge bars without losing volume when the range is longer", () => {
    const bars = renderedBars(1000);

    expect(bars.length).toBeLessThan(40);
    expect(bars.reduce((sum, bar) => sum + bar.volume, 0)).toBe(10_000);
  });
});
