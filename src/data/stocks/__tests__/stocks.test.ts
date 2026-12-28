import { describe, it, expect } from "vitest";
import { searchStocks } from "../../../hooks/useStockSearch";
import { getAllStocks, getStocksByMarket } from "../index";
import backendNames from "../../../../backend/data/stock_names.json";

const SYMBOL_FORMATS = {
  // ETF codes start with 00 and can be longer, with a letter for the type
  TW: /^(\d{4}|00\d{2,4}[A-Z]?)\.TW$/,
  TWO: /^(\d{4}|00\d{2,4}[A-Z]?)\.TWO$/,
  US: /^[A-Z]{1,5}(-[A-Z])?$/,
  JP: /^\d{4}\.T$/,
  HK: /^\d{4}\.HK$/,
} as const;

describe("stock search list", () => {
  it("should list every symbol once", () => {
    const symbols = getAllStocks().map((stock) => stock.symbol);
    const repeated = symbols.filter((s, index) => symbols.indexOf(s) !== index);
    expect(repeated).toEqual([]);
  });

  it("should list a Taiwan stock code in one market only", () => {
    const listed = getStocksByMarket("TW").map((s) => s.symbol.split(".")[0]);
    const otc = getStocksByMarket("TWO").map((s) => s.symbol.split(".")[0]);
    expect(otc.filter((code) => listed.includes(code))).toEqual([]);
  });

  it.each(Object.keys(SYMBOL_FORMATS) as (keyof typeof SYMBOL_FORMATS)[])(
    "should use Yahoo's symbol format when the market is %s",
    (market) => {
      const invalid = getStocksByMarket(market).filter(
        (stock) =>
          stock.market !== market || !SYMBOL_FORMATS[market].test(stock.symbol),
      );
      expect(invalid).toEqual([]);
    },
  );

  it("should give every stock both names", () => {
    const unnamed = getAllStocks().filter(
      ({ name }) => !name["zh-TW"].trim() || !name["en-US"].trim(),
    );
    expect(unnamed).toEqual([]);
  });

  it("should give the backend the same names (run `npm run sync:names`)", () => {
    const names = Object.fromEntries(
      getAllStocks().map((stock) => [stock.symbol, stock.name]),
    );
    expect(backendNames).toEqual(names);
  });

  it.each([
    ["元大", "2885.TW"],
    ["富邦", "2881.TW"],
    ["國泰", "2882.TW"],
  ])("should list companies before ETFs when searching %s", (query, symbol) => {
    const [first] = searchStocks(query, { language: "zh-TW" });
    expect(first.stock.symbol).toBe(symbol);
  });

  it.each([
    ["台灣50", "0050.TW"],
    ["00679B", "00679B.TWO"],
    ["標普500", "VOO"],
    ["旭隼", "6409.TW"],
    ["鈊象", "3293.TWO"],
    ["環球晶", "6488.TWO"],
    ["五十鈴", "7202.T"],
    // Former names and codes
    ["開發金", "2883.TW"],
    ["SQ", "XYZ"],
    ["BRK.B", "BRK-B"],
  ])("should find the right stock when searching %s", (query, symbol) => {
    const found = searchStocks(query, { language: "zh-TW" });
    expect(found.map((result) => result.stock.symbol)).toContain(symbol);
  });
});
