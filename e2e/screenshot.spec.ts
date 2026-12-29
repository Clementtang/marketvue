import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import { ELEVEN_STOCKS, EXPECTED_CHANGE } from "./stocks";

// Drawing eleven cards takes about 9 seconds on a CI runner, and twice that when
// the clipboard is refused and the app captures again for the download.
const CAPTURE_TIMEOUT = 60_000;
test.describe.configure({ timeout: 90_000 });

interface CapturedCard {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  /** Right edge of the area drawn in the image. */
  imageRight: number;
  /** Space right of the dates in the caption; its row has 4px of padding. */
  captionRightGap: number;
}

/**
 * The screenshot library copies the page node by node. Record what each card
 * looks like at the moment it is copied: that is what ends up in the image.
 */
async function recordCapturedCards(page: Page) {
  await page.evaluate(() => {
    const cards: CapturedCard[] = [];
    Object.assign(window, { capturedCards: cards });
    const cloneNode = Node.prototype.cloneNode;
    Node.prototype.cloneNode = function (deep) {
      if (this instanceof HTMLElement && this.matches(".react-grid-item")) {
        const { x, y, width, height } = this.getBoundingClientRect();
        const image = document.getElementById("dashboard-grid-layout")!;
        cards.push({
          text: this.innerText,
          x,
          y,
          width,
          height,
          opacity: Number(getComputedStyle(this).opacity),
          imageRight: image.getBoundingClientRect().right,
          captionRightGap:
            image.getBoundingClientRect().right -
            image.querySelector("h3 + span")!.getBoundingClientRect().right,
        });
      }
      return cloneNode.call(this, deep);
    };
  });
  return () =>
    page.evaluate(
      () => (window as unknown as { capturedCards: CapturedCard[] }).capturedCards,
    );
}

function pngSize(png: Buffer) {
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

const overlaps = (a: CapturedCard, b: CapturedCard) =>
  a.x < b.x + b.width - 1 &&
  b.x < a.x + a.width - 1 &&
  a.y < b.y + b.height - 1 &&
  b.y < a.y + a.height - 1;

// From page 2, the cards on screen have to move to a lower row for the capture,
// so this is where one can be caught mid-move on top of another.
for (const startPage of [1, 2]) {
  test(`should capture every page with final numbers and no overlap from page ${startPage}`, async ({
    dashboard,
    page,
    context,
    browserName,
  }) => {
    if (browserName === "chromium") {
      await context.grantPermissions(["clipboard-write"]);
    }
    // Browsers that refuse the clipboard write fall back to a download.
    dashboard.expectedErrors.push(/Failed to copy screenshot to clipboard/);
    await dashboard.start({ stocks: ELEVEN_STOCKS });
    await expect(dashboard.change(dashboard.card("AAPL"))).toHaveText(
      EXPECTED_CHANGE.AAPL,
    );
    if (startPage === 2) {
      await page.getByRole("button", { name: "Next page" }).click();
      await expect(dashboard.change(dashboard.card("AMD"))).toHaveText(
        EXPECTED_CHANGE.AMD,
      );
    }
    const visibleCards = await dashboard.cards.count();
    const capturedCards = await recordCapturedCards(page);

    await page.getByRole("button", { name: /Capture all stocks/ }).click();
    await expect(page.getByRole("status")).toHaveText(
      /Copied to clipboard|Saved as PNG file/,
      { timeout: CAPTURE_TIMEOUT },
    );

    // A fallback download captures again; check every card of every capture.
    const captured = await capturedCards();
    expect(captured.length % ELEVEN_STOCKS.length).toBe(0);
    expect(captured.length).toBeGreaterThan(0);
    while (captured.length > 0) {
      const cards = captured.splice(0, ELEVEN_STOCKS.length);
      expect(
        cards.map(({ text }) => text.match(/[+-][\d,.]+ \(.*%\)/)?.[0]),
      ).toEqual(ELEVEN_STOCKS.map((symbol) => EXPECTED_CHANGE[symbol]));
      const overlapping = cards.flatMap((card, index) =>
        cards.slice(index + 1).filter((other) => overlaps(card, other)),
      );
      expect(overlapping, "cards on top of each other").toEqual([]);
    }

    // The page the user was on is back afterwards.
    await expect(dashboard.cards).toHaveCount(visibleCards);
  });
}

for (const width of [320, 390]) {
  test(`should wait for a page that is still loading, on a ${width}px wide phone`, async ({
    dashboard,
    page,
  }) => {
    dashboard.expectedErrors.push(/Failed to copy screenshot to clipboard/);
    await page.setViewportSize({ width, height: 844 });
    await dashboard.start({ stocks: ELEVEN_STOCKS });
    await expect(dashboard.change(dashboard.card("AAPL"))).toHaveText(
      EXPECTED_CHANGE.AAPL,
    );
    await page.route("**/batch-stocks-parallel", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.fallback();
    });
    const capturedCards = await recordCapturedCards(page);

    await page.getByRole("button", { name: "Next page" }).click();
    await page.getByRole("button", { name: /^(Copy|Download)/ }).first().click();
    await expect(page.getByRole("status")).toHaveText(
      /Copied to clipboard|Saved as PNG file/,
      { timeout: CAPTURE_TIMEOUT },
    );

    const cards = (await capturedCards()).slice(0, 2);
    expect(cards.map(({ text }) => text.match(/[+-][\d,.]+ \(.*%\)/)?.[0])).toEqual(
      ELEVEN_STOCKS.slice(9).map((symbol) => EXPECTED_CHANGE[symbol]),
    );
    for (const card of cards) {
      expect(card.opacity).toBe(1);
      expect(card.x + card.width).toBeLessThanOrEqual(card.imageRight);
      // Digits differ in width, so other dates need the padding as slack.
      expect(card.captionRightGap).toBeGreaterThanOrEqual(4);
    }
  });
}

test("should copy the image to the clipboard", async ({
  dashboard,
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Only Chromium lets a test read the clipboard back",
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await dashboard.start({ stocks: ["AAPL"] });
  await expect(dashboard.change(dashboard.card("AAPL"))).toBeVisible();

  await page.getByRole("button", { name: /^Copy/ }).click();
  await expect(page.getByRole("status")).toHaveText(/Copied to clipboard/, {
    timeout: CAPTURE_TIMEOUT,
  });

  const bytes = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    const blob = await item.getType("image/png");
    return [...new Uint8Array(await blob.arrayBuffer())];
  });
  expect(pngSize(Buffer.from(bytes)).width).toBe(1920);
});

test("should download the image", async ({ dashboard, page }) => {
  await dashboard.start({ stocks: ["AAPL"] });
  await expect(dashboard.change(dashboard.card("AAPL"))).toBeVisible();

  const downloading = page.waitForEvent("download", {
    timeout: CAPTURE_TIMEOUT,
  });
  await page.getByRole("button", { name: /download/i }).click();
  const download = await downloading;

  expect(download.suggestedFilename()).toBe("marketvue-2026-12-27-1200.png");
  expect(pngSize(await readFile(await download.path())).width).toBe(1920);
  await expect(page.getByRole("status")).toHaveText(/Saved as PNG file/);
});
