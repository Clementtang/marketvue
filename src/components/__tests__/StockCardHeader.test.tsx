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
});
