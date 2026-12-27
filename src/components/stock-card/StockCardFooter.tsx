import { memo, useMemo } from "react";
import { Newspaper } from "lucide-react";
import type { StockDataPoint } from "../../types/stock";
import { formatLargeNumber } from "../../utils/formatters";
import type { Language } from "../../i18n/translations";
import type { Translations } from "../../i18n/translations";

interface StockCardFooterProps {
  data: StockDataPoint[];
  language: Language;
  t: Translations;
  priceColor: string;
  symbol?: string;
  onNewsClick?: (symbol: string) => void;
}

/**
 * Footer component for StockCard
 * Displays average volume information and chart legend
 */
const StockCardFooter = memo(function StockCardFooter({
  data,
  language,
  t,
  priceColor,
  symbol,
  onNewsClick,
}: StockCardFooterProps) {
  // Calculate average volume
  const averageVolume = useMemo(() => {
    if (data.length === 0) return null;

    const sum = data.reduce((acc, d) => acc + d.volume, 0);
    return Math.round(sum / data.length);
  }, [data]);

  // Card width depends on the grid, not the viewport: tablets get narrower cards
  // than phones. Container queries keep the row on one line at any card width.
  return (
    <div className="@container mt-1 pt-1 pb-2 border-t border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between whitespace-nowrap text-[11px] @min-[320px]:text-xs text-gray-500 dark:text-gray-400">
        {/* Average volume: abbreviated, exact number on hover */}
        <div title={averageVolume?.toLocaleString()}>
          {language === "zh-TW" ? "均量" : "Avg Vol"}:{" "}
          {formatLargeNumber(averageVolume)}
        </div>

        <div className="flex items-center gap-1 @min-[320px]:gap-2">
          {/* Chart legend, dropped when the card is too narrow for it */}
          <div className="hidden @min-[260px]:flex items-center gap-1 @min-[320px]:gap-2">
            <div className="flex items-center gap-1">
              <div
                className="w-3 h-0.5"
                style={{ backgroundColor: priceColor }}
              ></div>
              <span>{t.close}</span>
            </div>
            <div className="flex items-center gap-1">
              <div
                className="w-3 h-0.5 border-t-2 border-dashed"
                style={{ borderColor: "#3b82f6" }}
              ></div>
              <span>{t.ma20}</span>
            </div>
            <div className="flex items-center gap-1">
              <div
                className="w-3 h-0.5 border-t-2 border-dashed"
                style={{ borderColor: "#a855f7" }}
              ></div>
              <span>{t.ma60}</span>
            </div>
          </div>
          {onNewsClick && symbol && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onNewsClick(symbol);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="ml-1 w-5 h-5 flex items-center justify-center flex-shrink-0 cursor-pointer transition-opacity duration-200 opacity-60 hover:opacity-100 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
              aria-label={language === "zh-TW" ? "查看新聞" : "View News"}
              title={language === "zh-TW" ? "查看新聞" : "View News"}
            >
              <Newspaper size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

export default StockCardFooter;
