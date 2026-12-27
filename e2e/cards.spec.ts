import { test, expect } from "./fixtures";
import { EXPECTED_CHANGE } from "./stocks";

const GREEN = "rgb(22, 163, 74)";
const RED = "rgb(220, 38, 38)";

test("should color number, line and legend by the period change", async ({
  dashboard,
}) => {
  await dashboard.start({ stocks: ["AMD", "AAPL"] });

  for (const { scheme, up, down } of [
    { scheme: "Western", up: GREEN, down: RED },
    { scheme: "Asian", up: RED, down: GREEN },
  ]) {
    const settings = await dashboard.openSettings();
    await settings.getByRole("button", { name: scheme }).click();
    await dashboard.page.keyboard.press("Escape");
    await expect(settings).toBeHidden();

    for (const [symbol, color] of [
      ["AMD", up],
      ["AAPL", down],
    ]) {
      const card = dashboard.card(symbol);
      await expect(dashboard.change(card)).toHaveText(EXPECTED_CHANGE[symbol]);
      await expect(dashboard.change(card)).toHaveCSS("color", color);
      await expect(card.locator(".recharts-line-curve").first()).toHaveCSS(
        "stroke",
        color,
      );
      await expect(
        card.getByText("Close", { exact: true }).locator("xpath=preceding-sibling::*"),
      ).toHaveCSS("background-color", color);
    }
  }
});

for (const { language, label } of [
  { language: "en-US", label: "Avg Vol: 263.2M" },
  { language: "zh-TW", label: "均量: 263.2M" },
] as const) {
  test(`should keep the card footer on one line at any width (${language})`, async ({
    dashboard,
    page,
  }) => {
    // 768px has the narrowest cards: three columns on a tablet.
    for (const width of [360, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await dashboard.start({ stocks: ["NVDA", "AAPL", "AMD"], language });
      const card = dashboard.card("NVDA");
      const volume = card.getByText(label);
      const news = card.getByRole("button", { name: /View News|查看新聞/ });
      await expect(volume).toBeVisible();

      await expect(async () => {
        const [cardBox, volumeBox, newsBox] = await Promise.all(
          [card, volume, news].map(async (part) => (await part.boundingBox())!),
        );
        const cardRight = cardBox.x + cardBox.width;
        // Three columns or one: the grid has settled for this width.
        expect(cardBox.width > width / 2).toBe(width < 768);
        expect(volumeBox.height, `volume height at ${width}px`).toBeLessThan(24);
        expect(volumeBox.y + volumeBox.height).toBeLessThan(cardBox.y + cardBox.height);
        expect(newsBox.x + newsBox.width, `news button at ${width}px`).toBeLessThan(cardRight);
        expect(volumeBox.x + volumeBox.width).toBeLessThanOrEqual(newsBox.x);
      }).toPass({ timeout: 5000 });
    }
  });
}

test("should not replay the entrance animation on theme change or resize", async ({
  dashboard,
  page,
}) => {
  await dashboard.start({ stocks: ["AAPL", "AMD", "INTC"] });
  await expect(dashboard.cards).toHaveCount(3);
  for (const card of await dashboard.cards.all()) {
    await expect(card).toHaveCSS("opacity", "1");
  }

  await page.evaluate(() => {
    const seen = { lowest: 1, frames: 0 };
    Object.assign(window, { cardOpacity: seen });
    const watch = () => {
      seen.frames++;
      for (const card of document.querySelectorAll(".react-grid-item")) {
        seen.lowest = Math.min(seen.lowest, Number(getComputedStyle(card).opacity));
      }
      requestAnimationFrame(watch);
    };
    watch();
  });

  const settings = await dashboard.openSettings();
  await settings.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.keyboard.press("Escape");

  const before = (await dashboard.cards.first().boundingBox())!.width;
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect
    .poll(async () => (await dashboard.cards.first().boundingBox())!.width)
    .toBeLessThan(before - 50);
  // Long enough for a replayed fade to have started.
  await page.waitForTimeout(300);

  const seen = await page.evaluate(
    () =>
      (window as unknown as { cardOpacity: { lowest: number; frames: number } })
        .cardOpacity,
  );
  expect(seen.frames).toBeGreaterThan(10);
  expect(seen.lowest).toBe(1);
});
