import type { StockData, StockDataPoint } from "../types/stock";
import { MA_PERIODS } from "../config/constants";

/**
 * Calculate moving average for stock data.
 *
 * 滑動窗口 O(n)：維護 running sum 進一點出一點，
 * 取代原本每點 slice+reduce 的 O(n×period) 實作。
 * 長區間（一年約 250 個交易日）搭配多股票批次回應時，
 * 這段計算在主執行緒同步執行，複雜度直接影響 UI 卡頓。
 */
export const calculateMA = (
  data: StockDataPoint[],
  period: number,
): StockDataPoint[] => {
  const result: StockDataPoint[] = new Array(data.length);
  let windowSum = 0;

  for (let index = 0; index < data.length; index++) {
    windowSum += data[index].close;
    if (index >= period) {
      windowSum -= data[index - period].close;
    }

    result[index] =
      index < period - 1
        ? { ...data[index] }
        : { ...data[index], [`ma${period}`]: windowSum / period };
  }

  return result;
};

/**
 * Apply the standard short/long moving averages used across the app.
 */
export const enrichWithMovingAverages = (
  data: StockDataPoint[],
): StockDataPoint[] => {
  return calculateMA(calculateMA(data, MA_PERIODS.SHORT), MA_PERIODS.LONG);
};

/**
 * Return a copy of stock data with moving averages calculated.
 */
export const processStockData = (stockData: StockData): StockData => {
  return {
    ...stockData,
    data: enrichWithMovingAverages(stockData.data || []),
  };
};
