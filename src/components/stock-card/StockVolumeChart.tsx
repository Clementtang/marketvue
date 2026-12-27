import React, { memo, useCallback, useMemo } from "react";
import type { TooltipProps } from "recharts";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { StockDataPoint } from "../../types/stock";
import type { Translations } from "../../i18n/translations";
import { CHART_CONFIG } from "../../config/constants";
import ChartTooltip from "../common/ChartTooltip";
import {
  formatAxisDate,
  smartAggregateStockData,
} from "../../utils/dateAggregation";
import { formatLargeNumber } from "../../utils/formatters";

interface StockVolumeChartProps {
  data: StockDataPoint[];
  t: Translations;
  isVisible: boolean;
}

// More daily bars than this are narrower than a pixel, and nine cards of them
// freeze the page. Beyond it, bars are merged like the price chart's points.
const MAX_DAILY_BARS = 366;

/**
 * Volume chart component for StockCard
 * Displays trading volume as a bar chart
 */
const StockVolumeChart = memo(function StockVolumeChart({
  data,
  t,
  isVisible,
}: StockVolumeChartProps) {
  // Memoized tooltip render function (render prop, not a component)
  const renderTooltip = useCallback(
    (props: TooltipProps<number, string>) => {
      // Force tooltip to appear above the cursor
      const wrapperStyle: React.CSSProperties = {
        transform: "translateY(-100%)",
        marginTop: "-10px",
      };

      return (
        <div style={wrapperStyle}>
          <ChartTooltip {...props} t={t} showMovingAverages={false} />
        </div>
      );
    },
    [t],
  );

  const { data: bars, interval } = useMemo(
    () =>
      data.length > MAX_DAILY_BARS
        ? smartAggregateStockData(data)
        : { data, interval: "daily" as const },
    [data],
  );

  if (!isVisible) return null;

  return (
    <div style={{ height: `${CHART_CONFIG.VOLUME_HEIGHT}px` }}>
      <ResponsiveContainer width="100%" height={CHART_CONFIG.VOLUME_HEIGHT}>
        <BarChart data={bars} margin={CHART_CONFIG.MARGINS}>
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10 }}
            tickFormatter={(value: string) => formatAxisDate(value, interval)}
          />
          <YAxis tick={{ fontSize: 10 }} tickFormatter={(value: number) => formatLargeNumber(value)} />
          <Tooltip
            content={renderTooltip}
            wrapperStyle={{ zIndex: 50 }}
            cursor={{ fill: "rgba(148, 163, 184, 0.2)" }}
            isAnimationActive={false}
          />
          <Bar dataKey="volume" fill="#94a3b8" name={t.volume} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});

export default StockVolumeChart;
