import { test, expect } from "./fixtures";
import { ELEVEN_STOCKS, EXPECTED_CHANGE } from "./stocks";

test("should add and remove stocks and remember them", async ({
  dashboard,
  page,
}) => {
  await dashboard.start();
  await expect(page.getByText("No stocks added yet").first()).toBeVisible();

  await dashboard.addStock("AAPL");
  await dashboard.addStock("2330.TW");
  await expect(dashboard.change(dashboard.card("AAPL"))).toHaveText(EXPECTED_CHANGE.AAPL);
  await expect(dashboard.change(dashboard.card("2330.TW"))).toHaveText(
    EXPECTED_CHANGE["2330.TW"],
  );

  await page.getByRole("button", { name: "Remove AAPL" }).click();
  await expect(dashboard.cards).toHaveCount(1);

  await dashboard.reload();
  await expect(dashboard.card("2330.TW")).toBeVisible();
  expect(await dashboard.trackedSymbols()).toEqual(["2330.TW"]);
});

test("should split more than nine stocks into pages", async ({
  dashboard,
  page,
}) => {
  await dashboard.start({ stocks: ELEVEN_STOCKS });
  await expect(page.getByText("Page 1 / 2")).toBeVisible();
  await expect(dashboard.cards).toHaveCount(9);

  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByText("Page 2 / 2")).toBeVisible();
  await expect(dashboard.cards).toHaveCount(2);
  await expect(dashboard.change(dashboard.card("AMD"))).toHaveText(EXPECTED_CHANGE.AMD);
});

test("should keep the new order after dragging a card", async ({
  dashboard,
  page,
}) => {
  await dashboard.start({ stocks: ["AAPL", "MSFT", "AMD"] });
  const first = dashboard.card("AAPL");
  const last = dashboard.card("AMD");
  await expect(dashboard.change(last)).toHaveText(EXPECTED_CHANGE.AMD);

  const from = (await first.locator(".drag-handle").boundingBox())!;
  const to = (await last.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 40, from.y + from.height / 2, { steps: 20 });
  await page.mouse.up();

  await expect
    .poll(async () => (await dashboard.trackedSymbols()).indexOf("AAPL"))
    .toBeGreaterThan(0);
  const order = await dashboard.trackedSymbols();
  expect([...order].sort()).toEqual(["AAPL", "AMD", "MSFT"]);

  await dashboard.reload();
  await expect(dashboard.cards).toHaveCount(3);
  expect(await dashboard.trackedSymbols()).toEqual(order);
});

test("should show an error for an unknown symbol and recover on retry", async ({
  dashboard,
}) => {
  await dashboard.start({ stocks: ["AAPL", "NOPE"] });
  const card = dashboard.card("NOPE");
  // The app retries by itself three times (1 + 2 + 4 seconds) before giving up.
  await expect(card.getByText("Failed to fetch stock data")).toBeVisible({
    timeout: 15_000,
  });
  await expect(dashboard.change(dashboard.card("AAPL"))).toHaveText(EXPECTED_CHANGE.AAPL);

  dashboard.aliases.set("NOPE", "AMD");
  await card.getByRole("button", { name: "Retry" }).click();
  await expect(dashboard.change(card)).toHaveText(EXPECTED_CHANGE.AMD);
});
