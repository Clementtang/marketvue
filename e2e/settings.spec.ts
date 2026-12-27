import { test, expect } from "./fixtures";

test("should switch language and dark mode and remember both", async ({
  dashboard,
  page,
}) => {
  await dashboard.start({ stocks: ["2330.TW"] });
  await expect(page.locator("html")).not.toHaveClass(/dark/);

  const settings = await dashboard.openSettings();
  await settings.getByRole("button", { name: "繁中" }).click();
  await settings.getByRole("button", { name: "深色" }).click();
  await page.keyboard.press("Escape");

  await dashboard.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(dashboard.card("2330.TW").getByRole("heading")).toHaveText("台積電");
});

test("should switch to the candlestick chart and back", async ({
  dashboard,
  page,
}) => {
  await dashboard.start({ stocks: ["AAPL"] });
  const line = dashboard.card("AAPL").locator(".recharts-line-curve");
  await expect(line.first()).toBeVisible();

  await page.getByRole("button", { name: "Candlestick Chart" }).click();
  await expect(page.getByRole("button", { name: "Line Chart" })).toBeVisible();
  await expect(dashboard.card("AAPL").locator("svg.recharts-surface").first()).toBeVisible();

  await page.getByRole("button", { name: "Line Chart" }).click();
  await expect(line.first()).toBeVisible();
});

test("should open the news for a stock and close it with Escape", async ({
  dashboard,
  page,
}) => {
  await dashboard.start({ stocks: ["AAPL"] });
  await dashboard.card("AAPL").getByRole("button", { name: "View News" }).click();

  const panel = page.getByRole("dialog", { name: "News for AAPL" });
  await expect(panel.getByRole("link", { name: "AAPL headline" })).toHaveAttribute(
    "href",
    "https://example.com/article",
  );

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});
