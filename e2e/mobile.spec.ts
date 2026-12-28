import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { ELEVEN_STOCKS } from "./stocks";

/** How far the page can be scrolled sideways, in pixels. */
const sidewaysScroll = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

// More than nine stocks also show the page buttons and "All": the widest header.
for (const language of ["en-US", "zh-TW"] as const) {
  for (const width of [320, 390]) {
    test(`should fit a ${width}px wide phone in ${language}`, async ({
      dashboard,
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await dashboard.start({ stocks: ELEVEN_STOCKS, language });
      await expect(dashboard.cards).toHaveCount(9);

      // Cards start at the desktop width until the grid has been measured.
      await expect.poll(() => sidewaysScroll(page)).toBe(0);
      const dashboardRight = await page
        .locator("#grid-container")
        .evaluate((element) => element.getBoundingClientRect().right);
      const captureAll = await page
        .getByRole("button", { name: /Capture all stocks|擷取所有分頁/ })
        .boundingBox();
      expect(captureAll!.x + captureAll!.width).toBeLessThan(dashboardRight);

      // Cards are centered in the dashboard and follow each other closely.
      const panel = (await page.locator("#grid-container").boundingBox())!;
      const first = (await dashboard.cards.nth(0).boundingBox())!;
      const second = (await dashboard.cards.nth(1).boundingBox())!;
      const leftGap = first.x - panel.x;
      const rightGap = panel.x + panel.width - (first.x + first.width);
      expect(Math.abs(leftGap - rightGap)).toBeLessThanOrEqual(1);
      const firstContent = (await dashboard.cards
        .nth(0)
        .locator("> .h-full")
        .boundingBox())!;
      expect(second.y - (firstContent.y + firstContent.height)).toBeLessThan(20);
    });
  }
}
