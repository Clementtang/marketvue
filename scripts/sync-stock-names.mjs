// Copies the names in the stock search list to the backend, which shows them on
// the cards. Run `npm run sync:names` after editing src/data/stocks/*.json.
import { readFileSync, writeFileSync } from "node:fs";

const SOURCES = ["tw-listed", "tw-otc", "us-popular", "jp-popular", "hk-popular"];
const TARGET = new URL("../backend/data/stock_names.json", import.meta.url);

const entries = SOURCES.flatMap((name) => {
  const source = new URL(`../src/data/stocks/${name}.json`, import.meta.url);
  return JSON.parse(readFileSync(source, "utf8")).stocks;
});

const lines = entries.map(
  ({ symbol, name }) => `  ${JSON.stringify(symbol)}: ${JSON.stringify(name)}`,
);
writeFileSync(TARGET, `{\n${lines.join(",\n")}\n}\n`);
console.log(`Wrote ${lines.length} names`);
