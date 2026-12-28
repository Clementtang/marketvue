import { useEffect } from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import StockCardHeader from "../stock-card/StockCardHeader";
import { ChartProvider, useChart } from "../../contexts/ChartContext";
import type { StockData } from "../../types/stock";

const stockData: StockData = {
  symbol: "AMD",
  company_name: { "zh-TW": "超微", "en-US": "Advanced Micro Devices, Inc." },
  data: [],
  current_price: 481.1,
  change: 56.56,
  change_percent: 13.32,
};

const colorTheme = { name: "Western", up: "#16a34a", down: "#dc2626" };

/** Mounts the header only once exporting is on, like a full-watchlist capture. */
function ExportingHeader() {
  const { isExporting, setIsExporting } = useChart();
  useEffect(() => setIsExporting(true), [setIsExporting]);
  if (!isExporting) return null;
  return (
    <StockCardHeader
      stockData={stockData}
      symbol="AMD"
      language="en-US"
      colorTheme={colorTheme as never}
    />
  );
}

describe("StockCardHeader", () => {
  it("should show the final percentage immediately when mounted during a screenshot", () => {
    render(
      <ChartProvider>
        <ExportingHeader />
      </ChartProvider>,
    );

    expect(screen.getByText(/56\.56/)).toHaveTextContent("+56.56 (+13.32%)");
  });

  it.each([
    ["the Chinese name", { "zh-TW": "元大台灣50", "en-US": "Yuanta" }, "元大台灣50"],
    ["the English name when there is no Chinese one", { "zh-TW": null, "en-US": "Vanguard S&P 500 ETF" }, "Vanguard S&P 500 ETF"],
    ["the symbol when there is no name", { "zh-TW": null, "en-US": null }, "0050.TW"],
  ])("should title the card with %s", (_, company_name, title) => {
    render(
      <ChartProvider>
        <StockCardHeader
          stockData={{ ...stockData, symbol: "0050.TW", company_name }}
          symbol="0050.TW"
          language="zh-TW"
          colorTheme={colorTheme as never}
        />
      </ChartProvider>,
    );

    expect(screen.getByRole("heading")).toHaveTextContent(title);
  });
});
