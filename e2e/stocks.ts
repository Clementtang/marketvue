/**
 * Fixed stock data for the end-to-end tests.
 *
 * Every series ends with a move against its period change, so a test can tell
 * "change over the period" apart from "change since the previous day".
 */

/** The tests' "now": a Sunday, so the last trading day is 2026-12-25. */
export const NOW = "2026-12-27T04:00:00Z";

const TRADING_DAYS = 21;

interface Quote {
  name: string;
  nameZh: string;
  first: number;
  last: number;
  volume: number;
}

const QUOTES: Record<string, Quote> = {
  AAPL: { name: "Apple", nameZh: "蘋果", first: 358.54, last: 345.67, volume: 43_168_245 },
  "2330.TW": { name: "TSMC", nameZh: "台積電", first: 2172.8, last: 2120, volume: 31_055_128 },
  MSFT: { name: "Microsoft", nameZh: "微軟", first: 492.85, last: 466.63, volume: 27_101_280 },
  NVDA: { name: "NVIDIA", nameZh: "輝達", first: 150.25, last: 141.83, volume: 263_208_845 },
  GOOGL: { name: "Google", nameZh: "谷歌", first: 274.75, last: 292.91, volume: 34_209_410 },
  AMZN: { name: "Amazon", nameZh: "亞馬遜", first: 254.12, last: 274.21, volume: 40_123_795 },
  META: { name: "Meta", nameZh: "Meta", first: 628.48, last: 736.89, volume: 14_092_345 },
  TSLA: { name: "Tesla", nameZh: "特斯拉", first: 400, last: 393.52, volume: 33_767_985 },
  "0050.TW": { name: "Yuanta Taiwan Top 50 ETF", nameZh: "元大台灣50", first: 92.4, last: 89.25, volume: 145_903_610 },
  AMD: { name: "Advanced Micro Devices, Inc.", nameZh: "超微", first: 424.54, last: 481.1, volume: 24_849_740 },
  INTC: { name: "Intel Corporation", nameZh: "英特爾", first: 57.4, last: 57.07, volume: 92_359_980 },
};

/** Eleven stocks: one full page of nine, plus two. */
export const ELEVEN_STOCKS = Object.keys(QUOTES);

/** Change text shown on each card, e.g. "+56.56 (+13.32%)". */
export const EXPECTED_CHANGE: Record<string, string> = {
  AAPL: "-12.87 (-3.59%)",
  "2330.TW": "-52.80 (-2.43%)",
  MSFT: "-26.22 (-5.32%)",
  NVDA: "-8.42 (-5.60%)",
  GOOGL: "+18.16 (+6.61%)",
  AMZN: "+20.09 (+7.91%)",
  META: "+108.41 (+17.25%)",
  TSLA: "-6.48 (-1.62%)",
  "0050.TW": "-3.15 (-3.41%)",
  AMD: "+56.56 (+13.32%)",
  INTC: "-0.33 (-0.57%)",
};

function tradingDates(): string[] {
  const dates: string[] = [];
  const day = new Date(NOW);
  while (dates.length < TRADING_DAYS) {
    if (day.getUTCDay() % 6 !== 0) dates.unshift(day.toISOString().slice(0, 10));
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return dates;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** The stock as the API returns it, or null for an unknown symbol. */
export function stockResponse(symbol: string) {
  const quote = QUOTES[symbol];
  if (!quote) return null;
  const { first, last, volume } = quote;
  const change = round(last - first);

  const data = tradingDates().map((date, index) => {
    let close = first + ((last - first) * index) / (TRADING_DAYS - 1);
    // Overshoot on the second to last day, so the last day moves back.
    if (index === TRADING_DAYS - 2) close = last + (last - first) * 0.2;
    close = round(close);
    return {
      date,
      open: round(close * 0.99),
      high: round(close * 1.02),
      low: round(close * 0.98),
      close,
      volume,
    };
  });

  return {
    symbol,
    company_name: { "zh-TW": quote.nameZh, "en-US": quote.name },
    data,
    current_price: last,
    change,
    change_percent: round((change / first) * 100),
  };
}
