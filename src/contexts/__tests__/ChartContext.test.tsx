import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChartProvider, useChart } from "../ChartContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ChartProvider>{children}</ChartProvider>
);

const save = (preset: string) =>
  localStorage.setItem(
    "date-range",
    JSON.stringify({
      startDate: "2025-06-02",
      endDate: "2025-12-02",
      preset,
    }),
  );

describe("ChartContext date range", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 27, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("should default to the last month when nothing is saved", () => {
    const { result } = renderHook(() => useChart(), { wrapper });
    expect(result.current.dateRange).toEqual({
      startDate: "2026-11-27",
      endDate: "2026-12-27",
      preset: "1m",
    });
  });

  it("should end today when a preset was saved on an earlier visit", () => {
    save("6m");
    const { result } = renderHook(() => useChart(), { wrapper });
    expect(result.current.dateRange).toEqual({
      startDate: "2026-06-27",
      endDate: "2026-12-27",
      preset: "6m",
    });
  });

  it("should keep the saved dates when the range is custom", () => {
    save("custom");
    const { result } = renderHook(() => useChart(), { wrapper });
    expect(result.current.dateRange).toEqual({
      startDate: "2025-06-02",
      endDate: "2025-12-02",
      preset: "custom",
    });
  });

  it("should apply and persist a newly selected range", () => {
    const { result } = renderHook(() => useChart(), { wrapper });
    const custom = {
      startDate: "2026-01-05",
      endDate: "2026-02-05",
      preset: "custom",
    };
    act(() => result.current.setDateRange(custom));
    expect(result.current.dateRange).toEqual(custom);
    expect(JSON.parse(localStorage.getItem("date-range")!)).toEqual(custom);
  });
});
