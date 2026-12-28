import {
  test as base,
  expect,
  type Locator,
  type Page,
  type Route,
} from "@playwright/test";
import { NOW, stockResponse } from "./stocks";

interface StartOptions {
  stocks?: string[];
  language?: "en-US" | "zh-TW";
}

/** Drives the dashboard against fixed stock data. */
export class Dashboard {
  /** Symbols the fake API should answer as if they were a known one. */
  readonly aliases = new Map<string, string>();
  /** Console errors a test expects, for example a refused clipboard write. */
  readonly expectedErrors: RegExp[] = [];
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Open the app with a saved watchlist and wait for every chart. */
  async start({ stocks = [], language = "en-US" }: StartOptions = {}) {
    // Save the data before the app runs: written afterwards, it can be replaced by
    // the empty watchlist the app stores on its first start.
    await this.page.addInitScript(
      ([symbols, lang]) => {
        // Only on the first load, so a reload keeps what the test changed.
        if (sessionStorage.getItem("e2e-started")) return;
        sessionStorage.setItem("e2e-started", "true");
        const date = "2026-12-01T00:00:00.000Z";
        localStorage.setItem("language", JSON.stringify(lang));
        localStorage.setItem("theme-mode", JSON.stringify("light"));
        localStorage.setItem(
          "marketvue-stock-lists",
          JSON.stringify({
            schemaVersion: 1,
            state: {
              lists: [
                {
                  id: "default",
                  name: "My Watchlist",
                  stocks: symbols,
                  createdAt: date,
                  updatedAt: date,
                  isDefault: true,
                },
              ],
              activeListId: "default",
              version: 1,
            },
          }),
        );
      },
      [stocks, language] as const,
    );
    await this.page.goto("/");
    await this.waitForApp();
  }

  async reload() {
    await this.page.reload();
    await this.waitForApp();
  }

  private async waitForApp() {
    await expect(this.page.locator("#root > *").first()).toBeVisible();
  }

  get cards(): Locator {
    return this.page.locator(".react-grid-item");
  }

  /** The card showing a symbol, found by its title or subtitle. */
  card(symbol: string): Locator {
    return this.cards.filter({
      has: this.page.getByText(symbol, { exact: true }),
    });
  }

  /** The "+56.56 (+13.32%)" element of a card. */
  change(card: Locator): Locator {
    return card.getByText(/^[+-][\d,.]+ \([+-][\d.]+%\)$/);
  }

  async openSettings(): Promise<Locator> {
    await this.page.getByRole("button", { name: /^(Settings|設定)$/ }).click();
    return this.page.getByRole("dialog", { name: /^(Settings|設定)$/ });
  }

  async addStock(symbol: string) {
    const search = this.page.getByPlaceholder(/Search stock symbol/);
    await search.fill(symbol);
    await search.press("Enter");
  }

  /** Symbols in watchlist order, read from the stock manager. */
  trackedSymbols(): Promise<string[]> {
    return this.page
      .getByRole("button", { name: /^Remove / })
      .evaluateAll((buttons) =>
        buttons.map((b) => b.getAttribute("aria-label")!.replace("Remove ", "")),
      );
  }
}

async function answerApi(route: Route, dashboard: Dashboard) {
  const request = route.request();
  const { pathname } = new URL(request.url());

  if (pathname.endsWith("/batch-stocks-parallel")) {
    const { symbols } = request.postDataJSON() as { symbols: string[] };
    const answers = symbols.map((symbol) => {
      const stock = stockResponse(dashboard.aliases.get(symbol) ?? symbol);
      return { symbol, stock: stock && { ...stock, symbol } };
    });
    return route.fulfill({
      json: {
        stocks: answers.flatMap(({ stock }) => stock ?? []),
        errors: answers
          .filter(({ stock }) => !stock)
          .map(({ symbol }) => ({ symbol, error: "No data found" })),
        processing_time_ms: 1,
      },
    });
  }

  if (pathname.includes("/news/")) {
    const symbol = decodeURIComponent(pathname.split("/").pop()!);
    return route.fulfill({
      json: {
        symbol,
        news: [
          {
            id: "1",
            headline: `${symbol} headline`,
            summary: "Summary",
            source: "Example News",
            url: "https://example.com/article",
            image: null,
            published_at: "2026-12-27T01:00:00Z",
            language: "en",
          },
        ],
        total: 1,
        cached_at: NOW,
      },
    });
  }

  throw new Error(`Unexpected API request: ${request.url()}`);
}

export const test = base.extend<{ dashboard: Dashboard }>({
  dashboard: async ({ page, baseURL }, provide) => {
    const dashboard = new Dashboard(page);
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(String(error)));

    await page.clock.setFixedTime(new Date(NOW));
    // Fonts and analytics are not under test: keep every request local.
    await page.route(
      (url) => url.protocol.startsWith("http") && url.origin !== baseURL,
      (route) => route.fulfill({ body: "", contentType: "text/css" }),
    );
    await page.route("**/_vercel/**", (route) =>
      route.fulfill({ body: "", contentType: "text/javascript" }),
    );
    await page.route("**/api/v1/**", (route) => answerApi(route, dashboard));

    await provide(dashboard);

    const unexpected = errors.filter(
      (text) => !dashboard.expectedErrors.some((known) => known.test(text)),
    );
    expect(unexpected, "console errors").toEqual([]);
  },
});

export { expect };
