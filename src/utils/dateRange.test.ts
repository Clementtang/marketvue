import { describe, expect, it } from "vitest";
import {
  getPresetDateRange,
  refreshDateRange,
  type DatePresetValue,
} from "./dateRange";

const TODAY = new Date(2026, 11, 27);

describe("getPresetDateRange", () => {
  it.each<[DatePresetValue, string]>([
    ["1d", "2026-12-26"],
    ["5d", "2026-12-22"],
    ["1m", "2026-11-27"],
    ["3m", "2026-09-27"],
    ["6m", "2026-06-27"],
    ["ytd", "2026-01-01"],
    ["1y", "2025-12-27"],
    ["5y", "2021-12-27"],
    ["all", "1976-12-27"],
  ])("should end today when preset is %s", (preset, startDate) => {
    expect(getPresetDateRange(preset, TODAY)).toEqual({
      startDate,
      endDate: "2026-12-27",
      preset,
    });
  });
});

describe("refreshDateRange", () => {
  const stale = { startDate: "2025-06-02", endDate: "2025-12-02" };

  it("should recalculate dates when a preset was saved earlier", () => {
    expect(refreshDateRange({ ...stale, preset: "6m" }, TODAY)).toEqual({
      startDate: "2026-06-27",
      endDate: "2026-12-27",
      preset: "6m",
    });
  });

  it.each(["custom", undefined, "unknown"])(
    "should keep saved dates when preset is %s",
    (preset) => {
      const range = { ...stale, preset };
      expect(refreshDateRange(range, TODAY)).toEqual(range);
    },
  );
});
