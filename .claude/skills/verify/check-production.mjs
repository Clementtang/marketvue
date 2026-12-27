// Smoke test for the live site. Public endpoints only, no credentials needed.
const SITE = "https://marketvue.vercel.app";
const PAGE_TIMEOUT_MS = 20_000;
const API_TIMEOUT_MS = 90_000; // Render may need to wake up first
const DAY_MS = 86_400_000;

let failures = 0;

async function check(label, run) {
  try {
    console.log(`PASS ${label}: ${await run()}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${label}: ${error.message}`);
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

const load = (url, init = {}, timeout = PAGE_TIMEOUT_MS) =>
  fetch(url, { ...init, signal: AbortSignal.timeout(timeout) });

const daysAgo = (days) =>
  new Date(Date.now() - days * DAY_MS).toISOString().slice(0, 10);

let api;

await check("site", async () => {
  const page = await load(SITE);
  expect(page.ok, `HTTP ${page.status}`);
  const html = await page.text();
  const scripts = [
    ...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g),
  ].map((match) => match[1]);
  expect(scripts.length > 0, "no script found in the page");
  for (const script of scripts) {
    const response = await load(SITE + script);
    expect(response.ok, `${script} returned HTTP ${response.status}`);
    const source = await response.text();
    api ??= source.match(/https:\/\/[a-z0-9-]+\.onrender\.com/)?.[0];
  }
  expect(api, "the bundle does not point to the Render API");
  return `${scripts.length} scripts, API ${api}`;
});

if (api) {
  const callApi = (path, init = {}) =>
    load(
      api + path,
      { ...init, headers: { Origin: SITE, ...init.headers } },
      API_TIMEOUT_MS,
    );
  const requestStocks = (body) =>
    callApi("/api/v1/batch-stocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  await check("health", async () => {
    const response = await callApi("/api/v1/health");
    expect(response.ok, `HTTP ${response.status}`);
    const allowed = response.headers.get("access-control-allow-origin");
    expect(allowed === SITE, `site is not an allowed origin (${allowed})`);
    return `HTTP ${response.status}`;
  });

  await check("other origins are refused", async () => {
    const response = await callApi("/api/v1/health", {
      headers: { Origin: "https://example.com" },
    });
    const allowed = response.headers.get("access-control-allow-origin");
    expect(
      allowed !== "*" && allowed !== "https://example.com",
      `allowed origin is ${allowed}`,
    );
    return "no access granted";
  });

  await check("stock prices", async () => {
    const symbols = ["AAPL", "2330.TW"];
    const response = await requestStocks({
      symbols,
      start_date: daysAgo(20),
      end_date: daysAgo(0),
    });
    expect(response.ok, `HTTP ${response.status}`);
    const { stocks = [] } = await response.json();
    for (const symbol of symbols) {
      const stock = stocks.find((item) => item.symbol === symbol);
      expect(
        stock?.current_price > 0 && stock.data?.length > 0,
        `${symbol} has no price data`,
      );
    }
    return stocks
      .map((stock) => `${stock.symbol} ${stock.current_price}`)
      .join(", ");
  });

  await check("invalid request is rejected", async () => {
    const response = await requestStocks({ symbols: [] });
    expect(response.status === 400, `expected 400, got ${response.status}`);
    return "HTTP 400";
  });
}

console.log(failures === 0 ? "All checks passed" : `${failures} check(s) failed`);
process.exitCode = failures === 0 ? 0 : 1;
