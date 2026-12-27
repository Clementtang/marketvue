import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import StockCard from "../stock-card/StockCard";
import type { StockData } from "../../types/stock";

const mocks = vi.hoisted(() => ({
  stockData: null as unknown,
  chartProps: vi.fn(),
}));

const colorTheme = { name: "Western", up: "#16a34a", down: "#dc2626" };

vi.mock("../stock-card/hooks/useStockData", () => ({
  useStockData: () => ({
    stockData: mocks.stockData,
    loading: false,
    error: null,
    retryCount: 0,
    handleRetry: vi.fn(),
  }),
}));
vi.mock("../../contexts/AppContext", () => ({
  useApp: () => ({ language: "en-US", colorTheme }),
}));
vi.mock("../../contexts/ChartContext", () => ({
  useChart: () => ({ chartType: "line", isExporting: true }),
}));
vi.mock("../../contexts/VisualThemeContext", () => ({
  useVisualTheme: () => ({ visualTheme: "classic" }),
}));
// jsdom has no layout, so Recharts draws nothing; check what the chart receives.
vi.mock("../stock-card/StockCardChart", () => ({
  default: (props: unknown) => {
    mocks.chartProps(props);
    return null;
  },
}));
vi.mock("../stock-card/StockVolumeChart", () => ({ default: () => null }));
vi.mock("../news/NewsPanel", () => ({ default: () => null }));

function makeStock(closes: number[], volume = 1000): StockData {
  const change = closes[closes.length - 1] - closes[0];
  return {
    symbol: "TEST",
    company_name: { "zh-TW": "測試", "en-US": "Test Inc." },
    data: closes.map((close, i) => ({
      date: `2026-12-0${i + 1}`,
      open: close,
      high: close,
      low: close,
      close,
      volume,
    })),
    current_price: closes[closes.length - 1],
    change,
    change_percent: (change / closes[0]) * 100,
  };
}

function renderCard(stock: StockData) {
  mocks.stockData = stock;
  render(
    <StockCard symbol="TEST" startDate="2026-12-01" endDate="2026-12-03" />,
  );
}

describe("StockCard", () => {
  beforeEach(() => mocks.chartProps.mockClear());

  it.each([
    ["up", "period is up but the last day fell", [100, 130, 120]],
    ["down", "period is down but the last day rose", [100, 80, 90]],
  ] as const)(
    "should use the %s color for line and legend when the %s",
    (direction, _case, closes) => {
      renderCard(makeStock([...closes]));

      expect(mocks.chartProps).toHaveBeenCalledWith(
        expect.objectContaining({ priceColor: colorTheme[direction] }),
      );
      expect(screen.getByText("Close").previousElementSibling).toHaveStyle({
        backgroundColor: colorTheme[direction],
      });
    },
  );

  it("should abbreviate the average volume and keep the full number on hover", () => {
    renderCard(makeStock([100, 101], 263_208_845));

    expect(screen.getByText("Avg Vol: 263.2M")).toHaveAttribute(
      "title",
      "263,208,845",
    );
  });
});
