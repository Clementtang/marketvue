import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render } from "@testing-library/react";
import DashboardGrid from "../DashboardGrid";
import { AppProvider } from "../../contexts/AppContext";
import { VisualThemeProvider } from "../../contexts/VisualThemeContext";
import { ChartProvider } from "../../contexts/ChartContext";
import { StockListProvider } from "../../contexts/StockListContext";
import { ToastProvider } from "../../contexts/ToastContext";

const gridWidth = vi.hoisted(() => vi.fn());

vi.mock("react-grid-layout", () => ({
  default: ({ width }: { width: number }) => {
    gridWidth(width);
    return null;
  },
}));
vi.mock("../stock-card", () => ({ default: () => null }));

// The grid is narrower than its container by the desktop padding.
const PADDING = 48;

describe("DashboardGrid resize", () => {
  let containerWidth = 1000;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(
      () => containerWidth,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("should lay out once with the final width when the window is dragged", () => {
    render(
      <AppProvider>
        <VisualThemeProvider>
          <ChartProvider>
            <StockListProvider>
              <ToastProvider>
                <DashboardGrid
                  stocks={["AAPL"]}
                  startDate="2024-01-01"
                  endDate="2024-02-01"
                />
              </ToastProvider>
            </StockListProvider>
          </ChartProvider>
        </VisualThemeProvider>
      </AppProvider>,
    );
    act(() => vi.advanceTimersByTime(500));
    expect(gridWidth).toHaveBeenLastCalledWith(1000 - PADDING);
    gridWidth.mockClear();

    for (const width of [950, 900, 850, 800]) {
      containerWidth = width;
      act(() => {
        window.dispatchEvent(new Event("resize"));
        vi.advanceTimersByTime(50);
      });
    }
    expect(gridWidth).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(500));
    expect(new Set(gridWidth.mock.calls.flat())).toEqual(new Set([800 - PADDING]));
  });
});
