import {
  format,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";

export interface DateRange {
  startDate: string;
  endDate: string;
  preset?: string;
}

const DATE_FORMAT = "yyyy-MM-dd";

export const DATE_PRESETS = [
  { label: "1D", value: "1d", getStart: (end: Date) => subDays(end, 1) },
  { label: "5D", value: "5d", getStart: (end: Date) => subDays(end, 5) },
  { label: "1M", value: "1m", getStart: (end: Date) => subMonths(end, 1) },
  { label: "3M", value: "3m", getStart: (end: Date) => subMonths(end, 3) },
  { label: "6M", value: "6m", getStart: (end: Date) => subMonths(end, 6) },
  { label: "YTD", value: "ytd", getStart: startOfYear },
  { label: "1Y", value: "1y", getStart: (end: Date) => subYears(end, 1) },
  { label: "5Y", value: "5y", getStart: (end: Date) => subYears(end, 5) },
  // The API serves at most 20 years: MAX_HISTORY_DAYS in backend/constants.py
  { label: "ALL", value: "all", getStart: (end: Date) => subYears(end, 20) },
] as const;

export type DatePreset = (typeof DATE_PRESETS)[number];
export type DatePresetValue = DatePreset["value"];

function toDateRange(preset: DatePreset, today: Date): DateRange {
  return {
    startDate: format(preset.getStart(today), DATE_FORMAT),
    endDate: format(today, DATE_FORMAT),
    preset: preset.value,
  };
}

export function getPresetDateRange(
  value: DatePresetValue,
  today: Date = new Date(),
): DateRange {
  const preset = DATE_PRESETS.find((item) => item.value === value)!;
  return toDateRange(preset, today);
}

/**
 * Presets are relative to today, so dates saved on an earlier visit go stale.
 * Custom ranges, and saved data without a known preset, keep their dates.
 */
export function refreshDateRange(
  range: DateRange,
  today: Date = new Date(),
): DateRange {
  const preset = DATE_PRESETS.find((item) => item.value === range.preset);
  return preset ? toDateRange(preset, today) : range;
}
