import { memo, useMemo } from "react";
import { AnimatedNumber } from "../common/AnimatedNumber";
import { useChart } from "../../contexts/ChartContext";
import type { StockData } from "../../types/stock";
import type { Language } from "../../i18n/translations";
import type { ColorTheme } from "../ColorThemeSelector";

interface StockCardHeaderProps {
  stockData: StockData;
  symbol: string;
  language: Language;
  colorTheme: ColorTheme;
}

/**
 * Header component for StockCard
 * Displays company name, current price, and price change
 */
const StockCardHeader = memo(function StockCardHeader({
  stockData,
  symbol,
  language,
  colorTheme,
}: StockCardHeaderProps) {
  // A screenshot must not catch the percentage while it is still counting up.
  const { isExporting } = useChart();

  // Determine if this is a Taiwan or Japan stock (ends with .TW, .TWO, or .T)
  const isAsianStock = useMemo(() => {
    return (
      stockData.symbol.endsWith(".TW") ||
      stockData.symbol.endsWith(".TWO") ||
      stockData.symbol.endsWith(".T")
    );
  }, [stockData.symbol]);

  // Memoized display name (company name only, without symbol)
  const displayName = useMemo(() => {
    if (!stockData.company_name) {
      return stockData.symbol || symbol;
    }

    // Stocks outside our list only have the English name from Yahoo
    const { "zh-TW": nameZh, "en-US": nameEn } = stockData.company_name;
    const names = language === "zh-TW" ? [nameZh, nameEn] : [nameEn, nameZh];

    return names.find(Boolean) || stockData.symbol;
  }, [stockData, language, symbol]);

  // Memoized price info
  const priceInfo = useMemo(() => {
    const isPositive = (stockData.change ?? 0) >= 0;
    const upColor = isPositive ? colorTheme.up : colorTheme.down;
    return { isPositive, upColor };
  }, [stockData, colorTheme]);

  // Get currency code based on symbol
  const getCurrency = (symbol: string): string => {
    if (symbol.endsWith(".TW") || symbol.endsWith(".TWO")) return "TWD";
    if (symbol.endsWith(".T")) return "JPY";
    if (symbol.endsWith(".HK")) return "HKD";
    return "USD"; // Default for US stocks and others
  };

  // Format price with thousand separators
  const formatPrice = (price: number, currency: string): string => {
    if (currency === "JPY") {
      // Japanese Yen: no decimals, with thousand separators
      return price.toLocaleString("en-US", { maximumFractionDigits: 0 });
    }
    // Others: 2 decimals, with thousand separators
    return price.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const currency = getCurrency(stockData.symbol);
  const formattedPrice = stockData.current_price
    ? formatPrice(stockData.current_price, currency)
    : "N/A";

  return (
    <div className="flex items-start justify-between mb-1.5 gap-2">
      {/* Left: Symbol/Company Name (different order based on stock type) */}
      <div className="flex flex-col justify-start min-w-0 overflow-hidden group cursor-default py-0.5 -my-0.5">
        {isAsianStock ? (
          // Taiwan/Japan stock: Company name (top), Symbol (bottom, no parentheses)
          <>
            <h3
              className="text-base font-bold text-gray-800 dark:text-white truncate leading-tight transition-all duration-200 group-hover:opacity-80"
              title={displayName}
            >
              {displayName}
            </h3>
            <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap transition-all duration-200 group-hover:opacity-70">
              {stockData.symbol}
            </span>
          </>
        ) : (
          // US/Other stock: Symbol (top), Company name (bottom)
          <>
            <h3
              className="text-base font-bold text-gray-800 dark:text-white whitespace-nowrap leading-tight transition-all duration-200 group-hover:opacity-80"
              title={stockData.symbol}
            >
              {stockData.symbol}
            </h3>
            <span
              className="text-xs text-gray-500 dark:text-gray-400 truncate transition-all duration-200 group-hover:opacity-70"
              title={displayName}
            >
              {displayName}
            </span>
          </>
        )}
      </div>

      {/* Right: Price (top), Change (bottom) */}
      <div className="flex flex-col items-end justify-start flex-shrink-0 cursor-default">
        <div className="flex items-baseline gap-1">
          <span className="text-base font-bold text-gray-900 dark:text-white whitespace-nowrap leading-tight">
            {formattedPrice}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
            {currency}
          </span>
        </div>
        {stockData.change !== null && stockData.change_percent !== null && (
          <div
            className="flex items-center gap-0.5 text-xs font-medium whitespace-nowrap"
            style={{ color: priceInfo.upColor }}
          >
            <span>
              {priceInfo.isPositive ? "+" : "-"}
              {formatPrice(Math.abs(stockData.change), currency)} (
              {priceInfo.isPositive ? "+" : "-"}
              <AnimatedNumber
                value={Math.abs(stockData.change_percent)}
                decimals={2}
                suffix="%"
                duration={600}
                animate={!isExporting}
              />
              )
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

export default StockCardHeader;
