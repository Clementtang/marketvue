# Changelog

All notable changes to MarketVue will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Technical

- Added end-to-end tests with Playwright (`npm run test:e2e`), run on every pull request. They cover screenshots, price colors, card footer, card animation, stock management, drag and drop, error recovery, settings, news and phone widths

## [1.24.3] - 2026-12-29

### Fixed

- The dates above the cards in a screenshot were cut off at the right edge on 320px wide phones

## [1.24.2] - 2026-12-29

### Fixed

- **Screenshot showed loading or half-faded cards** — pressing Screenshot or Download right after changing page captured whatever was on screen. Both now wait for the data and the cards, as All already did
- **Screenshot cut off the right side of cards on phones** — the cards were wider than the captured area. The watchlist name in the image is also no longer shortened to a letter or two
- Cards on phones were off center and had an empty space of 90px below each one
- Capturing All no longer requests stocks that already failed again; the image shows their error card

## [1.24.1] - 2026-12-29

### Fixed

- **Page scrolled sideways on phones** — the chart type, screenshot, download and page buttons did not fit next to the title and ran off the right edge, in English and, with more than nine stocks, in Chinese. They now move to the next line
- Cards were 10px too wide on 320px wide phones

## [1.24.0] - 2026-12-28

### Added

- 60 common US ETFs, such as VOO and QQQ, in stock search. Their cards now show a name. They can also be found with Chinese words such as 標普500 or 半導體

### Fixed

- **Missing news for Taiwan, Hong Kong and Japan stocks** — Google returned mostly old articles, which were then filtered out. The search now asks for the past 72 hours only, for example 24 articles instead of 1 for Tencent
- **No news for 15 minutes after a failed request** — an empty result was kept by both the backend and the browser. It is now requested again the next time news is opened
- Google News sometimes refuses a request. The backend now retries once, and sends half as many requests because Google no longer redirects them

## [1.23.0] - 2026-12-28

### Added

- **Company names on more cards** — cards of 1,121 stocks now show a name in both languages. Only 45 had a Chinese name before, so in Chinese 0050 and many others showed the code twice. Other stocks show the English name from Yahoo when there is no Chinese one
- 91 Taiwan ETFs in stock search. Companies are listed before ETFs, so searching 元大 still finds 元大金 first

### Changed

- News for Taiwan stocks is searched by company name and code, which finds more articles about the right company

### Technical

- Stocks with a built-in name no longer need an extra Yahoo request for company info
- `npm run sync:names` copies names from the search list to the backend. A test fails when they differ

## [1.22.20] - 2026-12-28

### Fixed

- **Wrong entries in stock search** — about 80 Taiwan stocks had the wrong market suffix, so picking them gave an error card. Many others showed the name of a different company, for example 3293.TWO (IGS), 6752.TWO and 7182.T. Codes and Taiwan names now match Yahoo
- Removed 50 stocks without prices, mostly delisted or acquired, and merged duplicates. The list has 1,030 stocks instead of 1,116
- Renamed US stocks are found under their current code, such as XYZ (Block), GAP and BRK-B. The old codes SQ, GPS, PSTG and BRK.B still work as search terms
- The built-in names of 6415, 6446 and 6592 used the wrong market suffix and were never shown

### Technical

- Added tests for the stock search list

## [1.22.19] - 2026-12-28

### Fixed

- **Long-range prices of split stocks** — Yahoo only partly adjusted 0050, 0052, 00631L, 00663L, 00715L and 8227.T for their splits, so charts had a sudden step and the change was far off. 0050 showed +337% for ALL instead of about +1,646%. Earlier prices and volumes now match the later ones

### Technical

- The production check now looks for the 0050 price step

## [1.22.18] - 2026-12-28

### Fixed

- **News for Taiwan, Hong Kong and Japan stocks no longer waits forever** — a Google News request that gets no answer is dropped after 10 seconds

### Security

- News links and images are only passed on when they are normal web addresses
- The backend refuses to start in production when `CORS_ORIGINS` is missing or contains localhost. The check existed before but never ran

### Technical

- Removed the `SECRET_KEY` requirement for production, which was never enforced. Nothing in the app uses the key

## [1.22.17] - 2026-12-28

### Fixed

- **First stock failed after every backend restart** — the first price request was refused by Yahoo, so whoever opened the site first saw an error card. The backend now retries once before reporting an error

## [1.22.16] - 2026-12-28

### Fixed

- **1D after weekends and holidays** — 1D compares the last two trading days. It used to show a single dot without a change, or three months of prices still labelled 1D, whenever the market was closed yesterday or today. Custom ranges on closed days are fixed the same way

## [1.22.15] - 2026-12-28

### Fixed

- **Rate limits are now counted per visitor** — the backend saw every request as coming from the hosting proxy, so all visitors shared one allowance. It now uses the visitor address set by Cloudflare, which clients cannot forge

### Security

- The Finnhub key is sent as a request header instead of in the URL, and failed news requests only log the error type and status code

### Technical

- The production check now requests US stock news

## [1.22.14] - 2026-12-28

### Fixed

- **Today's price was missing** — cards always stopped at the previous trading day, because Yahoo leaves out the end date of a request. The current day is now included, and updates during trading hours
- **Retry did nothing for 5 minutes** — when a stock failed to load, the backend cached the failure and repeated it to every retry. Responses with a failed stock are no longer cached
- **Days with incomplete prices** — a day missing any price is skipped, so it can no longer break the whole response

### Changed

- **Fewer requests to Yahoo** — company details are only requested for stocks without a built-in name, which makes rate limiting less likely

### Technical

- The production check now confirms that the end date is included

## [1.22.13] - 2026-12-28

### Fixed

- **No stock prices shortly after midnight** — the backend compared the user's local date with its own UTC date and refused it as a future date, so every card failed from 00:00 to 08:00 in Taiwan. Dates up to one day ahead of UTC are now accepted
- **5Y and ALL ranges** — both always failed: five years with a leap day exceeded the backend limit, and ALL asked for 50 years. The backend now serves up to 20 years, and ALL requests 20 years
- **Volume chart on long ranges** — ranges over a year show merged bars like the price chart, instead of thousands of bars that froze the page

### Technical

- The production check now requests every range with the latest date a browser can send

## [1.22.12] - 2026-12-28

### Fixed

- **Overlapping cards in full-watchlist screenshots on slow devices** — cards now jump into place for the capture instead of relying on a fixed wait for their move animation. Found by the new end-to-end tests

## [1.22.11] - 2026-12-27

### Removed

- **Free hosting banner** — the notice warning of a 30 to 60 second first load is gone. An external monitor keeps the backend awake, so it no longer described what visitors see

### Fixed

- **Window resizing** — the dashboard grid is laid out once after resizing stops instead of on every resize event

### Documentation

- README, ROADMAP and the monitoring documents now describe the keep-alive setup that is actually running

## [1.22.10] - 2026-12-27

### Fixed

- **Chart line color** — the price line and its legend now follow the change over the selected period, like the number in the card header. They used to compare only the last two data points, so a stock up 13% could be drawn in the down color
- **Average volume cut off** — the average volume wrapped onto a second line and was clipped by the card, for nine-digit values on desktop and for every card on phones. The label and value are now shortened (for example "Avg Vol: 263.2M"), with the exact number shown on hover. Cards too narrow for the whole row, such as on tablets, hide the chart legend

## [1.22.9] - 2026-12-27

### Fixed

- **Wrong percentage in full-watchlist screenshots** — cards beyond the current page were captured while their change percentage was still counting up from 0, so the image showed a smaller number than the real one. Screenshots now always use the final value

## [1.22.8] - 2026-12-27

### Changed

- **Screenshot library loads on demand** — `modern-screenshot` is downloaded the first time a screenshot is taken instead of on every visit, removing about 9 kB (gzip) from the initial load

## [1.22.7] - 2026-12-27

### Fixed

- **Card animation replay** — cards no longer fade out and in again when switching theme or chart type, resizing the window, dragging or removing a card. The entrance animation plays on load, page change and watchlist switch; a newly added stock fades in by itself
- **Overlapping cards in full-watchlist screenshots** — the capture now waits for cards to finish moving into place

## [1.22.6] - 2026-12-27

### Fixed

- **List dialogs** — keyboard focus now stays inside the rename and delete list dialogs, and both are announced as dialogs by screen readers

### Technical

- Moving average calculation extracted to `src/utils/movingAverage.ts` and changed from O(n × period) to a sliding window
- Added unit tests for batch stock fetching, stock list reducer, date aggregation, storage migration and moving averages
- `react-resizable` declared as a direct dependency
- Removed unused frontend exports and types, and unused backend imports
- Claude project instructions aligned with the current setup

## [1.22.5] - 2026-12-27

### Fixed

- **Invalid stock requests** — empty or malformed JSON now returns 400 and a wrong content type returns 415, instead of 500
- **Cached errors** — only successful stock responses are cached. Previously an error was kept for 5 minutes, so a temporary upstream failure persisted and one invalid request's error was returned to other invalid requests

### Technical

- Backend CI test count check now reads the real number of collected tests; it previously compared a line of `=` characters and always passed
- Frontend CI runs on Node.js 22, matching the Vercel project

## [1.22.4] - 2026-12-27

### Fixed

- **Stale date range on return visits** — preset ranges (1D to ALL) were restored from localStorage with the dates saved when the preset was clicked, so the dashboard could keep showing old prices. Presets are now recalculated from today's date on load; custom ranges keep their saved dates

### Technical

- Date range presets and calculation moved from `TimeRangeSelector` to `src/utils/dateRange.ts`

## [1.22.3] - 2026-12-27

### Security

- **Backend dependency patches** — soupsieve 2.10.0 → 4.0, pytest 8.4.2 → 9.0.3. No application code changes required
- **Development tooling patches** — in-range updates in `package-lock.json`, including vite 7.3.6 → 7.3.8, vitest 4.1.10 → 4.1.12, typescript-eslint 8.54.0 → 8.77.0, cross-spawn 7.0.6 → 7.1.2 and undici 7.28.0 → 7.30.5. Frontend runtime packages are unchanged
- `npm audit`, `pip-audit` and `osv-scanner` all report 0 known vulnerabilities as of this release

### Changed

- **Production Python** — 3.11.0 → 3.11.18 in `render.yaml`; soupsieve 3.0.2+ requires Python 3.11.5 or later
- **GitHub Actions** — checkout, setup-python, setup-node, upload-artifact and codecov-action updated to v7, replacing versions built on the deprecated Node.js 20 runtime

### Removed

- **happy-dom** — unused development dependency; tests run on jsdom

## [1.22.2] - 2026-12-27

### Security

- **Backend dependency patches** — certifi 2025.10.5 → 2026.10.18, curl_cffi 0.13.0 → 0.15.0, Flask 3.0.0 → 3.1.3, idna 3.11 → 3.15, lxml 6.0.2 → 6.1.0, marshmallow 3.20.1 → 3.26.2, protobuf 6.33.0 → 6.33.5, Pygments 2.19.2 → 2.20.0, python-dotenv 1.0.0 → 1.2.2, requests 2.32.5 → 2.33.0, soupsieve 2.8 → 2.10.0, urllib3 2.5.0 → 2.8.0, Werkzeug 3.0.1 → 3.1.9. No application code changes required
- **Frontend runtime dependency patches** — axios 1.18.1 → 1.22.0, es-toolkit 1.40.0 → 1.53.1, follow-redirects 1.16.0 → 1.16.2 (`package-lock.json` only). `npm audit --omit=dev` now reports 0 vulnerabilities

### Changed

- **Backend Docker base image** — `python:3.9-slim` → `python:3.11-slim`; the patched packages require Python 3.10+, and 3.11 matches production

### Known Limitations

- soupsieve stays on 2.10.0 because 3.0.2+ requires Python 3.11.5 and production is pinned to 3.11.0; the application does not use its CSS selector features

## [1.22.1] - 2026-12-27

### Security

- **Backend dependency patches** — requests 2.31.0 → 2.32.5 (CVE-2024-35195, CVE-2024-47081), gunicorn 21.2.0 → 23.0.0 (CVE-2024-1135, CVE-2024-6827), Flask-Cors 4.0.0 → 6.0.5 (CVE-2024-1681, CVE-2024-6221, CVE-2024-6839, CVE-2024-6844, CVE-2024-6866). No application code changes required
- **Frontend dependency patches** — in-range `npm audit fix` applied to `package-lock.json`, including the runtime dependency axios and its transitive form-data; the rest are mostly development tooling

### Technical

- Refreshed browserslist / caniuse-lite data
- `package-lock.json` version field realigned with `package.json`

## [1.22.0] - 2026-06-14

### Added

- **Self-describing screenshots** — captured images now include a caption baked into the top of the grid: the active watchlist name and the date range (`MarketVue · <start> ～ <end>`). Shared screenshots are now self-explanatory. The caption only appears in the exported image, not in the live UI
- **Consistent export rendering** — the `isExporting` flag is now applied to every screenshot path (single page, download, and capture-all), so charts render in their final state (no entry animation) and the caption is present for all captures. Each capture waits for an actual paint before rasterizing

## [1.21.0] - 2026-06-13

### Added

- **Keyboard & mobile reordering** — each stock tag in the Stock Manager now has "move earlier" / "move later" buttons that reorder the watchlist. This is the first way to arrange cards on mobile (where grid drag is disabled) and a keyboard-accessible alternative to drag-and-drop on desktop; both share the same `reorderStocks` single source of truth
- **i18n keys** — `moveEarlier`, `moveLater` (en-US / zh-TW)

### Changed

- **Bundle code-splitting** — Vite now splits `node_modules` into cacheable vendor chunks (`react-vendor`, `recharts`, `react-grid-layout`, `vendor`) and `ThemeGuide` is lazy-loaded. The main app chunk dropped from ~1,124 KB to ~261 KB and the >500 KB chunk-size warning is gone; large libraries load in parallel and are cached across deploys

### Fixed

- **Reliable "capture all" timing** — the full-watchlist screenshot no longer relies on a fixed 600 ms wait (which was shorter than the line chart's ~1 s entry animation, risking a mid-animation capture). Charts now disable their entry animation during export (new `ChartContext.isExporting` flag) and the capture waits for an actual paint (double `requestAnimationFrame` + a short measure margin) instead of a blind timer

### Tested

- **DashboardGrid drag → reorder integration test** — verifies a grid drag commits the new order to the watchlist (single source of truth) and re-renders, complementing the existing `gridReorder` unit tests
- **Test setup** — added a `matchMedia` stub so components reading `prefers-color-scheme` render in jsdom

### Removed

- **Obsolete `dashboard-layout` localStorage** — a one-time `cleanupObsoleteKeys()` on startup removes the orphaned `dashboard-layout` / `dashboard-layout-version` entries left by pre-1.19.0 versions (arrangement is now derived from the watchlist order)

## [1.20.0] - 2026-06-12

### Added

- **Capture all stocks ("All" button)** — when the watchlist spans more than one page, a new screenshot option captures every stock in a single image instead of just the current page. It pre-warms the React Query cache for all symbols (so no card shows a loading skeleton), renders them on one page, captures, then restores the paginated view
- **`fullCapture` API on ScreenshotButton** — optional `{ prepare, cleanup }` hooks let a parent expand off-page content before capture and restore it afterwards
- **i18n keys** — `screenshotAll`, `screenshotAllTitle` (en-US / zh-TW)

## [1.19.1] - 2026-06-12

### Removed

- **Dead `useRetry` hook** — `src/hooks/useRetry.ts` (353 lines) and its test were unused; React Query handles retry/backoff for stock data
- **Unused `hooks/index.ts` barrel** — every consumer imports hooks directly; the re-export barrel had no importers
- **Unreachable single-fetch path** — `fetchStockData` and its duplicate `calculateMA` in `stockApi.ts` were only reached via the always-true `USE_BATCH_API` flag; `useStockData` now always uses the batched endpoint. `stockApi.ts` keeps only `getStockQueryKey`
- **Stale config blocks in `constants.ts`** — removed unused `TIME_RANGES` (key drift: `1mo`/`3mo` vs the selector's `1m`/`3m`), `STORAGE_KEYS`, `GRID_CONFIG` (12-col, unused), `DEFAULT_STOCKS`, `VALIDATION` (`MAX_STOCK_CARDS: 20` conflicted with `MAX_STOCKS_PER_LIST: 18`), and `APP_METADATA` (duplicated the version; `package.json` is now the single source)

## [1.19.0] - 2026-06-12

### Changed

- **Single source of truth for card arrangement** — the dashboard grid now derives its layout directly from the watchlist order. Dragging a card reorders the watchlist (`reorderStocks`) instead of writing to a separate `dashboard-layout` localStorage map, eliminating the drift between list order and grid position
- **DashboardGrid simplified** — removed the parallel layout persistence, the `snapshot-v20-pagination` versioning, the `?reset=true` handling, the forced-height correction, and the "all cards stacked at x=0" repair hack (~110 lines lighter); cards are now a uniform, non-resizable grid whose order is the only variable

### Added

- **`utils/gridReorder.ts`** — pure `layoutToOrder` / `applyPageReorder` helpers that translate a drag into a new watchlist order, with unit tests (6 cases)

## [1.18.0] - 2026-06-12

### Added

- **Screenshot download fallback** — new `captureAndDownload` / `captureScreenshot` utilities save the dashboard as a PNG file when clipboard image writes are unavailable, so the feature now works in Firefox and Safari (previously the button was hidden entirely)
- **Explicit "Download" button** — alongside the clipboard copy action, the screenshot toolbar always offers a direct PNG download
- **Distinct capture feedback** — UI now confirms whether the screenshot was copied to the clipboard or saved as a file, with bilingual messages and a failure state
- **i18n keys for screenshots** — `screenshot`, `capturing`, `downloadScreenshot`, `screenshotCopied`, `screenshotDownloaded`, `screenshotFailed`, and titles (en-US / zh-TW)

### Changed

- **Predictable screenshot dimensions** — capture now scales by width to the target (default 1920px) preserving the element's true aspect ratio, instead of the misleading `min(scaleX, scaleY)` 16:9 letterbox
- **`isClipboardImageSupported`** — replaces `isClipboardAvailable` (kept as a deprecated alias) and also verifies `clipboard.write` exists

## [1.17.0] - 2026-03-27

### Added

- **Mobile responsive layout** — GridLayout switches to single column on mobile (< 768px), disables drag/resize
- **Shared `useIsMobile` hook** — extracted from NewsPanel for reuse across components
- **ThemeSettings accessibility** — `role="dialog"`, `aria-modal`, ESC key to close, `aria-label` on trigger button
- **NewsCard semantic link** — replaced `<div onClick>` with `<a>` tag for keyboard navigation and screen readers
- **Focus trap support** — added `focus-trap-react` dependency for future modal focus trap implementation

### Changed

- **Header responsive** — padding `py-8` → `py-4 sm:py-8`, title `text-4xl` → `text-2xl sm:text-4xl`
- **SummaryBar mobile** — shows first symbol + count on mobile instead of being hidden
- **StockListSelector touch-friendly** — rename/delete buttons always visible on mobile (opacity-60), hover on desktop
- **StockListSelector** — inline `<style>` keyframes moved to component styles

### Fixed

- **32 ESLint errors resolved** — type safety (`any` → concrete types), unused vars, proper eslint-disable for legitimate patterns
- **CI pipeline strengthened** — ESLint strict (removed continue-on-error), frontend tests added, `tsc -b` matches Vercel, Python 3.11/3.12/3.13
- **VisualThemeContext** — refactored to use shared `usePersistedState` hook (was duplicate localStorage logic)
- **StockListContext** — removed redundant `isInitialized` constant
- **Render cold start retry** — `useStockData` now uses `calculateRetryDelay` for 503 responses (5s/10s/15s vs 2s/4s/8s)
- **DashboardGrid localStorage** — 10 direct localStorage calls replaced with safe util functions (Safari private mode)
- **`.env.production` removed from git** — added `.env.example` for local development reference

## [1.16.2] - 2026-03-25

### Security

- **Backend 500 error no longer leaks `str(e)` to client** — `decorators.py` now returns generic `'Internal server error'` message (OWASP A05)
- **Backend dev secret key randomized** — `config.py` fallback changed from predictable string to `secrets.token_hex(32)`
- **npm audit fix** — resolved 6 vulnerabilities (5 high, 1 moderate) in axios, rollup, undici, minimatch, flatted, ajv

### Fixed

- **`usePersistedState` rewritten with synchronous lazy initializer** — eliminates UI flicker, double API requests on page load, and stale `dateRange.endDate` from localStorage (all preset users affected daily)
- **`batchStockApi` duplicate request Promise leak** — second caller for same symbol now correctly shares the pending Promise instead of hanging forever
- **`StockListContext` double initialization removed** — `useEffect` no longer re-calls `loadStoredState` after `useState` lazy init, preventing data loss on language switch
- **`REORDER_STOCKS` reducer boundary protection** — added dedup (`new Set`) and `slice(0, MAX)` to prevent localStorage pollution from drag-and-drop
- **`NewsPanel` error recovery uses `refetch()` instead of `window.location.reload()`** — no longer clears all React Query cache and app state
- **News `_sort_and_filter` skips unparseable dates** — articles with invalid `published_at` are now excluded instead of bypassing the 72h time window
- **Finnhub/news_service timezone unified to UTC** — `datetime.now()` and `datetime.fromtimestamp()` now use `timezone.utc` consistently
- **`importStocks` skipped count corrected** — uses index-based calculation instead of `indexOf` which miscounted with duplicates and case differences
- **Batch limit constant synchronized** — backend schema now references `MAX_BATCH_SYMBOLS` (18) instead of hardcoded 9; frontend `MAX_BATCH_SIZE` updated to match
- **`NewsResponseSchema` cleaned up** — removed `has_more`, `limit`, `page` fields and `NewsRequestParamsSchema` class left over from v1.15 pagination removal
- **`APP_METADATA.VERSION` corrected** — was stuck at `'1.3.4'`, now `'1.16.2'`
- **`StockCardFooter` removed misleading `cursor-pointer`** — wrapper div had pointer cursor without click handler
- **Toast container responsive** — `max-w-sm` replaced with `max-w-[calc(100vw-2rem)] sm:max-w-sm` to prevent overflow on 375px screens
- **`getErrorMessage` type safety** — parameters changed from `any` to `unknown` and `Record<string, string>`

### Tests

- Added `StockRequestQueue` unit tests (10 tests) — covers enqueue, batch merging, duplicate requests, error handling
- Added `StockListContext` integration tests (26 tests) — covers initialization, import counting, reorder protection, CRUD operations
- Added `news_service._sort_and_filter` unit tests (16 tests) — covers sorting, 72h filtering, date parse failures, boundary conditions
- Frontend: 165 → 201 tests | Backend: 270 → 286 tests (coverage 95.72%)

### Docs

- Updated README.md / README_EN.md test counts (145/215 → 201/286)
- Added News API endpoint documentation to `docs/API.md`
- Updated `docs/ARCHITECTURE.md` with news modules, current hooks/contexts, multi-list architecture
- Added `FINNHUB_API_KEY` to `docs/DEPLOYMENT.md` environment variables
- Updated `ROADMAP.md` timeline from expired 2025 dates to milestone-based format

## [1.16.1] - 2026-03-02

### Technical

- **News Backend Code Simplification**
  - Removed duplicate `_filter_by_time_window()` from `GoogleNewsFetcher` — filtering now handled solely by `NewsService` orchestrator, eliminating double-filtering of Google News articles
  - Merged `_sort_by_date()` and `_filter_by_time_window()` into single `_sort_and_filter()` method in `NewsService`, parsing each article's timestamp once instead of twice per request
  - Extracted `NEWS_DATE_FORMAT` constant in `constants.py` — replaced ~10 hardcoded `'%Y-%m-%dT%H:%M:%SZ'` magic strings across 3 service files
  - Removed redundant `symbol.upper()` call in `_fetch_from_source()` (already uppercased in caller)
  - Fixed stale docstring in `FinnhubNewsFetcher` referencing removed `limit` parameter
  - Fixed time-sensitive test fixture using hardcoded dates outside 72h window

## [1.16.0] - 2026-02-25

### Changed

- **Dependency Updates** (2026-02-03)
  - Updated React ecosystem: react/react-dom 19.2.0 → 19.2.4
  - Updated data fetching: @tanstack/react-query 5.90.10 → 5.90.20
  - Updated HTTP client: axios 1.12.2 → 1.13.4
  - Updated charting: recharts 3.3.0 → 3.7.0
  - Updated icons: lucide-react 0.546.0 → 0.563.0
  - Updated build tools: vite 7.1.11 → 7.3.1
  - Updated testing: jsdom 27.2.0 → 28.0.0, vitest 4.0.13 → 4.0.18
  - Updated types: @types/node 24.9.1 → 25.2.0
  - Updated linting: eslint-plugin-react-hooks 5.2.0 → 7.0.1
  - Updated ESLint config for react-hooks v7 flat config format
  - Note: react-grid-layout kept at 1.5.x (v2 requires significant refactoring)

- **Project Rebranding: stock-dashboard → marketvue**
  - Renamed local project folder from `stock-dashboard` to `marketvue` (matches GitHub repo name)
  - Updated API service name from `stock-dashboard-api` to `marketvue-api`
  - Updated all path references in documentation and configuration files
  - Files updated:
    - `backend/routes/health_routes.py`: Service identifier in health check responses
    - `backend/tests/test_health_routes.py`: Updated test assertions
    - `.claude/instructions.md`: Local path references
    - `.claude-public/CLAUDE.md`: Directory structure documentation
    - `docs/API.md`: API response examples
    - `docs/DEPLOYMENT_CONFIG.md`: Deployment verification examples
    - `docs/security/guides/implementation-guide.md`: Code examples
    - `docs/workflows/branch-management-sop.md`: Path references
    - `.scripts/README.md`: Script documentation
    - `TEST_INSTRUCTIONS.md`: Test file paths
    - `CLAUDE.md`: Project structure
  - Note: `docs/project-history/` files preserved with original names for historical accuracy

### Fixed

- **Documentation Sync**: Updated README news feature description to include 72h time window (v1.15.0)
- **CHANGELOG Structure**: Moved misplaced [Unreleased] section to correct position (top of file)

## [1.15.0] - 2026-02-11

### Improved

- **News Feature — 72h Time Window & Unlimited Articles**
  - Unified 72-hour time window across all news sources
    - Finnhub (US stocks): API date range changed from 7 days to 72 hours
    - Google News RSS (TW/HK/JP): added post-fetch 72h filter (`_filter_by_time_window()`)
    - NewsService: added secondary 72h filter as safety net
  - Removed article limit and pagination
    - Backend: removed `limit`/`page` parameters from API endpoint, service, and fetchers
    - Frontend: simplified `useNewsData` hook to single fetch, removed "Load More" button
    - API response simplified: removed `has_more` field, returns all 72h articles at once
  - New constant `NEWS_TIME_WINDOW_HOURS = 72` in `backend/constants.py`
  - Removed `NEWS_DEFAULT_LIMIT` constant (no longer needed)
  - Updated design doc with Phase 4 implementation details

### Technical

- **Finnhub API Key Configuration**
  - Added `FINNHUB_API_KEY` environment variable on Render production
  - US stock news now operational in production (previously returned empty list)

## [1.14.1] - 2026-02-10

### Improved

- **Stock Card Interaction Redesign — Drag Handle + News Button**
  - Drag handle: full-width invisible bar → compact grip icon (4-dot pattern) at top-left corner
    - Only visible on card hover (`opacity-0` → `opacity-40`), Notion/Trello-style grip pattern
    - Precise 20×20px hit area instead of full header coverage, eliminates cursor conflict with interactive elements
    - Cursor: `cursor-grab` / `active:cursor-grabbing` for clearer drag affordance
  - News button: moved from Header to Footer (chart legend area)
    - Always visible (`opacity-60`, hover `opacity-100`), accessible on mobile without hover dependency
    - Zero conflict with drag handle — Footer is completely outside drag zone
  - Removed `relative z-20` workaround from Header (no longer needed)

### Fixed

- **Stock Card Cursor Behavior**
  - Price/change area: set `cursor-default`, removed unintended `hover:scale-105` zoom effect
  - Footer info row: set `cursor-pointer` on hover for better interactivity cue
- **News Article Sort Order**
  - Articles now sorted by `published_at` descending (newest first)
  - Previously returned in arbitrary order from Google News RSS feed
- **localStorage Legacy String Handling**
  - `usePersistedState` now gracefully handles bare strings (e.g. `candlestick` stored without `JSON.stringify`)
  - Falls back to raw string value instead of crashing with `SyntaxError`
  - Auto-migrates legacy values to valid JSON format on first read

## [1.14.0] - 2026-02-09

### Added

- **Stock News Integration** (v1.14.0)
  - Per-stock news viewing via hover-revealed icon button on each stock card
  - Mixed news sources: Finnhub Company News API (US stocks), Google News RSS (TW/HK/JP stocks)
  - Responsive news panel: right-side slide panel (desktop), full-screen modal (mobile)
  - Bilingual news support: English for US stocks, Traditional Chinese for TW/HK stocks
  - News caching with 15-minute TTL to minimize API calls
  - Skeleton loading animation and empty state handling
  - New backend endpoint: `GET /api/v1/news/<symbol>`
  - 10 new i18n keys for news UI strings
  - 56 new backend tests (277 total, 88.79% coverage)
  - 6 new frontend tests (165 total)

## [1.13.0] - 2025-12-19

### Added

- **Stock Search Database Expansion** (3x+ coverage increase)
  - **Taiwan Listed (TW)**: 97 → 392 stocks (+295 stocks, 4.0x increase)
    - Added major semiconductor companies, financial institutions, electronics manufacturers
    - Covers Taiwan 50, Mid-Cap 100 constituents, and sector leaders
  - **Taiwan OTC (TWO)**: 50 → 156 stocks (+106 stocks, 3.1x increase)
    - Added IC design houses, biotech companies, software providers
    - Expanded coverage of growth-oriented OTC market
  - **Japan (JP)**: 50 → 151 stocks (+101 stocks, 3.0x increase)
    - Full Nikkei 225 coverage with major constituents
    - Added software/SaaS companies: freee, Cybozu, Sansan, Money Forward
    - Added startups/growth stocks: Mercari, ZOZO, BASE, Giftee
    - Added retail brands: Don Quijote, Nitori, ABC-Mart, Shimamura
    - Enhanced gaming sector: Nintendo, Capcom, Square Enix, Konami, SEGA
  - **US Market**: 122 → 379 stocks (+257 stocks, 3.1x increase)
    - Comprehensive S&P 500 and NASDAQ 100 coverage
    - Added fintech: Coinbase, SoFi, Robinhood, Affirm
    - Added Chinese ADRs: Alibaba, JD.com, PDD, NIO, XPeng, Li Auto
    - Added gaming: EA, Take-Two, Roblox, Unity
    - Added healthcare, energy, industrials sector leaders
  - **Hong Kong (HK)**: Unchanged at 50 stocks (per user request)

- **Industry Sector Classification System**
  - New `sector` field added to all TW, TWO, JP, and US stocks
  - 16 sector categories: Semiconductors, Electronics, Software, Internet, Financial, Consumer, Healthcare, Industrial, Energy, Materials, Telecom, Transportation, RealEstate, Gaming, Automotive, Retail
  - TypeScript type: `SectorCode` union type in `src/types/stockSearch.ts`
  - Enables future sector-based filtering and organization features

### Technical

- **Data Structure Updates**:
  - All stock data files updated to version "2.0.0"
  - Added optional `sector?: SectorCode` field to `StockEntry` interface
  - Backward compatible: existing code works without sector field
- **Files Modified**:
  - `src/types/stockSearch.ts`: Added `SectorCode` type definition
  - `src/data/stocks/tw-listed.json`: 97 → 392 stocks + sector field
  - `src/data/stocks/tw-otc.json`: 50 → 156 stocks + sector field
  - `src/data/stocks/jp-popular.json`: 50 → 151 stocks + sector field
  - `src/data/stocks/us-popular.json`: 122 → 379 stocks + sector field
- **Total Stock Coverage**: 374 → 1,128 stocks (+754, 3.0x overall increase)

## [1.12.0] - 2025-12-18

### Added

- **Smart Summary Bar - Collapsible Control Panel**
  - **Space Optimization**: Collapse stock manager and time range selector to maximize dashboard viewing area
  - **Summary Bar**: When collapsed, displays a compact bar showing:
    - List name with stock count badge
    - First 3 stock symbols with "+N" indicator for additional stocks
    - Current time range preset (1M, 3M, 6M, etc.)
    - Expand button with subtle animation
  - **Smooth Transitions**: CSS fade-in animation for seamless expand/collapse experience
  - **State Persistence**: Collapse state saved to localStorage, remembered across sessions
  - **Bilingual Support**: "Expand" / "Collapse" labels in English and Chinese
  - **Theme Support**: Fully styled for both Classic and Warm Minimal themes
  - **Responsive Design**: Adapts gracefully across desktop, tablet, and mobile

- **New Components**:
  - `ControlPanel.tsx`: Wrapper component managing collapse/expand logic
  - `SummaryBar.tsx`: Compact summary display for collapsed state

- **New CSS Animation**:
  - `.animate-fade-in`: Smooth 0.25s fade-in with subtle translateY effect

### Improved

- **Dashboard UX**: Users can now collapse controls to focus on charts
- **Vertical Alignment**: Summary bar elements properly aligned (consistent with StockListSelector)
- **Hover Effects**: Refined button interactions without distracting shadows
  - Border color transitions instead of shadow effects
  - Subtle icon animations (ChevronUp/ChevronDown)

### Technical

- **Files Added**:
  - `src/components/ControlPanel.tsx` - Collapsible panel wrapper
  - `src/components/SummaryBar.tsx` - Collapsed state summary bar
- **Files Modified**:
  - `src/App.tsx` - Integrated ControlPanel wrapper
  - `src/i18n/translations.ts` - Added `expandPanel`, `collapsePanel` keys
  - `src/index.css` - Added `animate-fade-in` keyframe animation

## [1.11.0] - 2025-12-17

### Added

- **Stock Search with Autocomplete** (Phase 2 Complete)
  - **Smart Search**: Search stocks by symbol, company name, or aliases
  - **Autocomplete Suggestions**: Real-time dropdown suggestions as you type
  - **Multi-Market Support**: Covers 5 markets with ~374 popular stocks
    - Taiwan Listed (TW): ~100 stocks
    - Taiwan OTC (TWO): ~54 stocks
    - US Market: ~120 stocks
    - Japan (JP): ~50 stocks
    - Hong Kong (HK): ~50 stocks
  - **Bilingual Stock Names**: Chinese and English names for all stocks
  - **Relevance Scoring**: Results ranked by match quality
    - Exact symbol match: 100 points
    - Symbol starts with: 80 points
    - Symbol contains: 60 points
    - Name starts with: 50 points
    - Alias match: 40 points
    - Name contains: 30 points
  - **Keyboard Navigation**: Arrow keys, Enter, Escape support
  - **Market Badges**: Color-coded market indicators (TW/TWO/US/JP/HK)
  - **Tracked Indicator**: Checkmark icon for already-tracked stocks
  - **Manual Entry Fallback**: Press Enter to add unlisted symbols manually

- **New Components**:
  - `StockSearchInput`: Search input with integrated dropdown suggestions
    - Auto-open dropdown on typing
    - Click-outside to close
    - Keyboard navigation support
    - Clear button for quick reset

- **New Data Files**:
  - `src/data/stocks/tw-listed.json` - Taiwan listed stocks
  - `src/data/stocks/tw-otc.json` - Taiwan OTC stocks
  - `src/data/stocks/us-popular.json` - US popular stocks
  - `src/data/stocks/jp-popular.json` - Japan popular stocks
  - `src/data/stocks/hk-popular.json` - Hong Kong popular stocks
  - `src/data/stocks/index.ts` - Unified data export

- **New Hook**:
  - `useStockSearch`: Search logic with scoring and filtering

- **New Types**:
  - `src/types/stockSearch.ts` - Search-related type definitions
    - `StockEntry`, `SearchResult`, `SearchOptions`
    - `MarketCode`, `BilingualName`, `MarketInfo`
    - `SEARCH_SCORES`, `MARKET_INFO` constants

### Improved

- **Stock Input UX**: Replaced plain text input with smart search component
  - More intuitive stock discovery
  - Reduced typos and invalid symbols
  - Faster stock addition workflow

### Technical

- **Static Data Approach**: Offline-capable, no API cost for search
- **Pre-loaded Data**: All stocks loaded once on app initialization
- **Efficient Search**: O(n) search with early termination
- **Files Added**:
  - `src/types/stockSearch.ts` - Type definitions
  - `src/data/stocks/*.json` - Stock data files (5 files)
  - `src/data/stocks/index.ts` - Data export utilities
  - `src/hooks/useStockSearch.ts` - Search hook
  - `src/components/StockSearchInput.tsx` - Search UI component
- **Files Modified**:
  - `src/components/StockManager.tsx` - Integrated search component
  - `src/i18n/translations.ts` - Added 8 new translation keys

## [1.10.0] - 2025-12-17

### Added

- **Stock List Management System** (Phase 1 Complete)
  - **Multiple Watchlists**: Users can now create up to 5 custom watchlists
  - **List Operations**:
    - Create new lists with custom names
    - Rename existing lists
    - Delete non-default lists with confirmation
    - Save current list as a copy
  - **Seamless List Switching**: Click to switch between watchlists instantly
  - **Per-List Stock Tracking**: Each list supports up to 18 stocks independently
  - **Automatic Data Migration**: Existing users' stocks automatically migrate to default list
  - **Persistent Storage**: All lists saved to localStorage with schema versioning

- **New Components**:
  - `StockListSelector`: Dropdown component for switching between watchlists
    - Inline hover actions (rename/delete buttons appear on hover)
    - Smooth animations for dropdown and action buttons
    - Stock count badge for each list
  - `CreateListModal`: Modal for creating new lists or saving copies
  - `RenameListModal`: Modal for renaming existing lists
  - `DeleteListConfirm`: Confirmation dialog for list deletion

- **New Architecture**:
  - `StockListContext`: React Context for global list state management
  - `useStockListReducer`: Reducer pattern for predictable state updates
  - `migration.ts`: Utility for migrating legacy `tracked-stocks` data
  - Type definitions in `src/types/stockList.ts`
  - Constants in `src/config/constants.ts` (STOCK_LIST_CONFIG)

### Improved

- **UX Enhancement**: Relocated list selector from header to stock list section
  - List selector now positioned above "Tracked Stocks" label
  - Creates clearer visual hierarchy and semantic grouping
  - Header area is now cleaner with only title and import/export buttons

- **Empty State Design**: Improved empty state with subtle background styling

### Technical

- **State Management**: Implemented React Context + Reducer pattern
  - Actions: CREATE_LIST, DELETE_LIST, RENAME_LIST, SWITCH_LIST, ADD_STOCK, REMOVE_STOCK, SET_STOCKS
  - Schema versioning for future migrations
- **Data Structure**:
  ```typescript
  interface StockList {
    id: string;
    name: string;
    stocks: string[];
    createdAt: string;
    updatedAt: string;
    isDefault: boolean;
  }
  ```
- **Storage Key**: `marketvue-stock-lists` (migrates from `tracked-stocks`)
- **Bilingual Support**: 20+ new translation keys for list management UI
- **Files Added**:
  - `src/types/stockList.ts` - Type definitions
  - `src/hooks/useStockListReducer.ts` - State reducer
  - `src/contexts/StockListContext.tsx` - Context provider
  - `src/utils/migration.ts` - Data migration utility
  - `src/components/stock-list/` - UI components (4 files)
- **Files Modified**:
  - `src/App.tsx` - Integrated StockListProvider
  - `src/components/StockManager.tsx` - Integrated list management UI
  - `src/config/constants.ts` - Added STOCK_LIST_CONFIG
  - `src/hooks/index.ts` - Export reducer utilities
  - `src/i18n/translations.ts` - Added translations

## [1.9.1] - 2025-12-12

### Improved

- **Stock Price Display Enhancement**
  - Added negative sign (-) for price decreases to match financial industry standards
  - Added +/- signs to percentage change in parentheses for clarity
  - Removed redundant trending arrow icons for cleaner UI
  - Example: Now displays `-5.20 (-2.50%)` instead of `🔻 5.20 (2.50%)`
  - Improves accessibility for colorblind users by providing explicit sign indicators

### Technical

- Updated `StockCardHeader.tsx` to display explicit +/- signs for both price and percentage changes
- Removed `TrendingUp` and `TrendingDown` icon imports from lucide-react
- Simplified price change display logic while maintaining color-coded indicators

## [1.9.0] - 2025-12-12

### Removed

- **Frontend Keep-Alive Feature**
  - Removed `useKeepAlive` hook and `KeepAliveToggle` component
  - Reason: External monitoring service (UptimeRobot/HetrixTools) provides 100% reliable alternative
  - Browser timer throttling made frontend keep-alive unreliable (30-40% success rate)
  - Simplified UI by removing unnecessary user-facing controls
  - See `docs/KEEP_ALIVE_REMOVAL.md` for detailed explanation and research findings

### Technical

- Removed 10 i18n translation keys related to keep-alive feature
- Removed keep-alive section from ThemeSettings component
- Updated documentation to reflect external monitoring approach
- Reduced codebase by ~300 lines

### Migration

- **No user action required**
- Backend availability maintained by external monitoring service
- Recommended setup: HetrixTools, Exit1.dev, or cron-job.org
- Setup guide: `docs/EXTERNAL_MONITORING_SERVICES.md`

## [1.8.0] - 2025-12-12

### Improved

- **Keep-Alive Mechanism Enhancement**
  - Improved UI: Relative time display ("2 min ago", "剛剛") with auto-update every second
  - Added Page Visibility API: Immediate ping when tab becomes visible after being in background
  - Better UX: Description text now recommends using external monitoring service (UptimeRobot)
  - Fixed: Last ping time now updates automatically in real-time
  - Performance: Optimized with useMemo to reduce unnecessary re-calculations

### Technical

- Added 4 new i18n translation keys: `justNow`, `minutesAgo`, `hoursAgo`, `keepAliveNote`
- Updated `useKeepAlive` hook with visibilitychange event listener
- Refactored `KeepAliveToggle` component with relative time formatting
- Removed debug 5-second test ping (no longer needed)
- Enhanced documentation: Added note about browser throttling limitations

### Fixed

- **Keep Alive Mechanism** (2025-12-10)
  - Fixed critical closure issue in useKeepAlive hook
  - Ping function now uses useRef to avoid stale state capture
  - Added persistence of last ping time to localStorage
  - Restore last ping time on component mount
  - Added debug logging and 5-second test ping for verification
  - Ensures "Last ping" displays correctly in production

### Added

- **Batch Stock API Integration** (2025-12-10)
  - Implemented request queue mechanism to batch individual stock requests
  - Added batchStockApi service to handle multiple stocks efficiently
  - Uses parallel batch endpoint (`/api/v1/batch-stocks-parallel`) for better performance
  - Automatically groups requests by date range and batches them
  - Reduces rate limit issues when loading multiple stocks

### Improved

- **Rate Limit Optimization** (2025-12-10)
  - Enhanced caching strategy: 5 minutes stale time, 30 minutes cache time
  - Increased retry delays for rate limit errors: 2s, 4s, 8s, 16s backoff
  - Batch requests handle up to 9 stocks per request (backend limit)
  - Queues collect requests for 100ms before processing as batch
  - Significantly reduces API calls when loading 18+ stocks

## [1.7.0] - 2025-12-09

### Added

- **Phase 2: Motion & Interaction** (2025-12-09)
  - **Animation System**: Integrated react-spring for physics-based animations
    - Created central animation configuration (`animations.ts`) with presets:
      - gentle, wobbly, stiff, slow spring configurations
      - Common animation presets (fadeInUp, fadeIn, scaleIn, slideInRight)
      - Helper functions (getStaggerDelay, shouldReduceMotion, getAnimationConfig)
  - **Page Load Animations**: Staggered entrance for stock cards
    - Cards fade in from 20px below with spring physics
    - useTrail hook creates sequential animation effect
    - Resets on page navigation for consistent experience
  - **Number Animations**: Smooth counting transitions
    - New `AnimatedNumber` component for value changes
    - Applied to stock price percentage changes (600ms duration)
    - Uses spring physics for natural deceleration
  - **Chart Animations**: Sequential line drawing effects
    - Individual Line components animate with stagger (0ms, 200ms, 400ms)
    - All animations use 1000ms duration with ease-in-out easing
    - Added activeDot for hover interactions on chart data points
  - **Loading State Enhancement**: Skeleton screen with shimmer
    - Replaced Loader2 spinner with content-aware skeleton layout
    - CSS shimmer animation (1.5s infinite cycle, 0.6 → 1 → 0.6 opacity)
    - Skeleton mimics actual card structure (header, chart, footer areas)
    - Theme-aware colors (warm-200/warm-700 for warm theme)
  - **Hover Micro-interactions**: Refined interactive feedback
    - Stock card header: Subtle opacity transitions (80% on hover)
    - Entire header region responds to hover (not just text)
    - Price display: 5% scale increase on hover
    - Chart: activeDot highlights on line hover

- **Unified Design System: Border-Radius Hierarchy** (2025-12-09)
  - **Visual Hierarchy through Rounded Corners** (Warm theme only):
    - Large containers (Dashboard Grid, Stock Cards): `rounded-3xl` (24px)
    - Primary buttons (Chart toggle, Screenshot, Add stock): `rounded-2xl` (16px)
    - Secondary buttons (Page navigation, Import/Export): `rounded-xl` (12px)
    - Classic theme maintains standard `rounded-lg` (8px) throughout
  - **Components Updated for Consistency**:
    - DashboardGrid: Chart type toggle button
    - ScreenshotButton: Screenshot button
    - TimeRangeSelector: Preset buttons, custom button, submit button, input fields
    - PageNavigator: Previous/Next buttons, page indicator
    - StockManager: Import/Export buttons, Add button, input field
    - StockCardError: Retry button
  - **Design Rationale**:
    - Larger radius = more important/frequently used elements
    - Smaller radius = secondary/auxiliary functions
    - Creates clear visual hierarchy without relying solely on color
    - Enhances warm theme's organic, approachable aesthetic

- **Design Enhancement Phase 1: Quick Wins** (2025-12-09)
  - **Typography Upgrade**: Replaced Inter font with DM Sans for improved personality and distinctiveness
    - Added Space Grotesk as display font option for versatile heading styles
    - Maintains Noto Sans TC for proper Chinese character rendering
  - **Atmospheric Backgrounds**: Implemented gradient mesh backgrounds for Warm Minimal theme
    - Radial gradient overlays creating depth and visual interest
    - Different configurations for light and dark modes
    - Subtle transitions between color zones
  - **Texture Enhancement**: Added CSS noise texture overlay
    - SVG-based fractal noise for organic feel
    - Lower opacity (0.03) in light mode, higher (0.05) in dark mode
    - Non-intrusive and performance-optimized
  - **Micro-interactions**: Enhanced stock card hover animations
    - Scale transformation (1.02) with upward translation (-1px)
    - Elevated shadow effects (shadow-2xl for warm, shadow-lg for classic)
    - Border color transitions on hover
    - Smooth cubic-bezier easing (ease-out, 300ms)
  - **Button Enhancements**: Comprehensive button interaction states
    - Hover color transitions and shadow elevation
    - Disabled state with 50% opacity and not-allowed cursor
    - Theme-specific button classes:
      - `.warm-primary-btn`: Terracotta accent with shadow elevation
      - `.warm-secondary-btn`: Beige subtle style with border hover
      - `.classic-primary-btn`: Blue gradient with clean transitions
    - Note: Removed translateY animation per user feedback for more stable interaction

### Improved

- **User Experience & Feedback** (2025-12-09)
  - Loading states: More informative skeleton screens replace generic spinners
  - Hover interactions: Entire clickable regions respond, not just text
  - Animation timing: Carefully tuned durations for natural feel (600-1000ms)
  - Visual hierarchy: Button importance clearly communicated through size and radius
  - Accessibility: Reduced motion support through shouldReduceMotion helper

- **Visual Polish** (2025-12-09)
  - Font personality: Moved away from generic Inter to more distinctive DM Sans
  - Background depth: Added atmospheric gradient meshes replacing flat colors
  - Surface texture: Implemented subtle noise overlay for organic aesthetic
  - Hover feedback: All interactive elements now have refined micro-interactions
  - Button states: Clear visual feedback for hover, active, and disabled states

### Fixed

- **TypeScript Build Errors** (2025-12-09)
  - Removed invalid `animationDuration` and `animationEasing` props from Recharts LineChart
  - Removed unused `getStaggerDelay` import from DashboardGrid
  - Ensured production build compatibility

### Technical

- **Dependencies Added**:
  - `@react-spring/web` (^9.7.5): Physics-based animation library
- **New Files**:
  - `src/utils/animations.ts`: Central animation configuration and utilities
  - `src/components/common/AnimatedNumber.tsx`: Reusable number animation component
- **Modified Components**:
  - DashboardGrid: Added useTrail for stagger animations
  - StockCardChart: Enhanced with activeDot and animation props
  - StockCardHeader: Refined hover areas and opacity transitions
  - StockCardLoading: Replaced with skeleton screen implementation
  - TimeRangeSelector, PageNavigator, StockManager, ScreenshotButton, StockCardError: Unified button styling
- **CSS Enhancements**:
  - `@keyframes shimmer`: Loading animation for skeleton screens
  - `.animate-shimmer`: Utility class for shimmer effect
- Font configuration updated in `index.html` and `src/index.css`
- New CSS classes: `.warm-gradient-bg`, `.noise-texture`, button enhancement classes
- Stock card hover states refined in `src/components/stock-card/StockCard.tsx`
- All changes follow frontend-design principles avoiding generic AI aesthetics

## [1.6.0] - 2025-12-08

### Added

- **Warm Minimal Design Visual Theme System** (2025-12-08)
  - New visual theme system with "Classic" and "Warm Minimal" options in Settings
  - Warm color palette:
    - Neutral beige shades (warm-50 to warm-950): Soft backgrounds and text colors
    - Terracotta accent colors (warm-accent-50 to warm-accent-900): Buttons, highlights, and interactive elements
  - Typography system:
    - Display fonts: Playfair Display (serif) for titles and headings
    - Functional fonts: Inter + Noto Sans TC (sans-serif) for buttons, data, and numbers
    - Hybrid font strategy for optimal readability:
      - English headings: Playfair Display serif for elegant aesthetic
      - Buttons and UI controls: Sans-serif for better alignment with icons
      - Numbers and dates: Sans-serif for improved legibility
      - Chinese text: Noto Sans TC for proper CJK rendering
  - Design features:
    - Large rounded corners (rounded-3xl) for softer, more organic appearance
    - Subtle borders and shadows for refined depth
    - Smooth transitions for theme switching
    - Carefully calibrated dark mode support
  - **Theme Guide Page**:
    - Comprehensive design documentation showcasing Warm Minimal Design system
    - Three sections: Colors, Typography, and Components
    - Accessible via Settings panel → Visual Theme section
    - Interactive examples of buttons, cards, and badges
    - Design principles and color usage guidelines
  - Implementation:
    - Migrated from Tailwind v3 to Tailwind v4 with @theme directive
    - Created `VisualThemeContext` for global theme state management
    - Added `ThemeGuide` component (400+ lines) with bilingual support
    - Theme preferences persisted to localStorage
  - Files added:
    - `src/contexts/VisualThemeContext.tsx` - Visual theme context provider
    - `src/components/ThemeGuide.tsx` - Comprehensive theme documentation page
  - Files modified:
    - `src/index.css` - Added Tailwind v4 @theme configuration with custom colors and fonts
    - `index.html` - Added Google Fonts: Playfair Display, Inter, Noto Sans TC
    - All UI components updated with conditional Warm theme styling

### Fixed

- **Resize Handle Visibility** (2025-12-08)
  - Hidden stock card resize handle icon (bottom-right corner) to prevent visual clutter
  - Element remains functional with `opacity: 0`, maintaining drag-to-resize capability
  - Cursor still changes to `se-resize` on hover for discoverability

- **TypeScript Build Errors for Vercel Deployment** (2025-12-09)
  - Fixed TS6133: Removed unused `useTranslation` import and `t` variable from `ThemeGuide.tsx`
  - Fixed TS6133: Removed unused `React` import from `VisualThemeContext.tsx`
  - Fixed TS1484: Changed `ReactNode` to type-only import in `VisualThemeContext.tsx` to comply with `verbatimModuleSyntax`
  - Resolved 3 TypeScript errors blocking Vercel production deployment

### Improved

- **Font Readability Optimization** (2025-12-08)
  - Identified and fixed readability issues with serif fonts on numbers and dates
  - Resolved CJK text alignment problems in buttons with icon fonts
  - Applied hybrid font strategy:
    - Serif fonts reserved for display text only (h1, h2, h3 titles)
    - Sans-serif fonts for all functional text (buttons, numbers, data)
    - Added Noto Sans TC for proper Chinese character rendering
  - Result: Better legibility across all UI elements while maintaining elegant aesthetic

- **Cursor Interaction Feedback** (2025-12-08)
  - Added global CSS rule ensuring all buttons display pointer cursor
  - All clickable elements in Warm theme now properly indicate interactivity
  - Disabled buttons show `cursor: not-allowed` for clear visual feedback

- **Settings Panel Organization** (2025-12-08)
  - Moved Theme Guide access button from header to Settings panel
  - Positioned next to "Visual Theme" label for logical grouping
  - Only visible when Warm Minimal theme is selected
  - Cleaner header design with reduced visual clutter

### Changed

- **Tailwind CSS Version** (2025-12-08)
  - Upgraded from Tailwind CSS v3 to v4
  - Configuration method changed from `tailwind.config.js` to `@theme` directive in CSS
  - Custom properties now defined as CSS variables (e.g., `--color-warm-50`, `--font-serif`)
  - No breaking changes to existing components

### Technical

- Typography configuration:
  - Primary fonts: Playfair Display (serif), Inter (sans-serif), Noto Sans TC (CJK)
  - Font loading: Google Fonts with `display=swap` for optimal performance
  - Global button cursor rules for consistent UX
- Color system:
  - 20 new color variables (warm + warm-accent scales)
  - oklch color space support via Tailwind v4
  - Dark mode color variants with proper contrast ratios
- Component updates:
  - 15+ components updated with conditional Warm theme styling
  - All cursor interactions verified and optimized
  - Font classes systematically applied based on content type

## [1.5.2] - 2025-12-04

### Added

- **Frontend Keep-Alive Feature** (2025-12-04)
  - Prevents Render Free Tier backend from sleeping after 15 minutes of inactivity
  - New `useKeepAlive` hook with automatic ping mechanism (every 10 minutes)
  - Features:
    - **User-controlled toggle**: Enable/disable in Settings panel
    - **Status indicator**: Shows last ping time and current status
    - **Bilingual support**: Traditional Chinese and English
    - **Non-intrusive**: Failures don't affect main functionality
    - **localStorage persistence**: Remembers user preference
  - Technical implementation:
    - Pings `/api/v1/health` endpoint every 10 minutes
    - Automatic cleanup on component unmount
    - Visual feedback with animated pulse indicator during ping
    - Error handling with console warnings (no user interruption)
  - UI components:
    - New `KeepAliveToggle` component in ThemeSettings panel
    - Toggle switch with status display
    - Descriptive help text explaining functionality
    - Last ping time indicator (formatted by locale)
  - Benefits:
    - ✅ Eliminates cold start delays (30-60 seconds)
    - ✅ Improves first-load experience
    - ✅ Completely free (within Render Free Tier 750 hours/month)
    - ✅ Complies with Render Terms of Service
    - ✅ Optional - users choose to enable it
  - Files added:
    - `src/hooks/useKeepAlive.ts` (95 lines)
    - `src/components/KeepAliveToggle.tsx` (96 lines)
  - Files modified:
    - `src/components/ThemeSettings.tsx` (integrated KeepAliveToggle)
    - `src/i18n/translations.ts` (added 6 new translation keys)

## [1.5.1] - 2025-12-03

### Added

- **Clipboard Import/Export Feature**
  - **Export to Clipboard**: Copy all tracked stocks to clipboard as comma-separated list
  - **Import from Clipboard**: Paste comma-separated stock symbols to batch add stocks
  - Features:
    - Smart handling: Automatically converts `.JP` ↔ `.T` for user-friendly format
    - Export format: User-friendly `.JP` format (e.g., `2330.TW, AAPL, 9983.JP`)
    - Internal format: yfinance-compatible `.T` format maintained internally
    - Duplicate detection: Skips already-added stocks during import
    - Max limit enforcement: Respects 18-stock limit
    - Toast notifications: Clear feedback for success/error/info states
  - UI: Export and Import buttons in `StockManager` header (gray buttons with icons)
  - Use cases:
    - Share your dashboard: Export → send to friend → friend imports
    - Switch devices: Export on laptop → import on desktop
    - Backup watchlist: Export periodically to notes app
  - Bilingual support: Traditional Chinese and English

### Fixed

- **Japanese Stock Symbol Handling**
  - **User-facing format**: `.JP` suffix (e.g., `9983.JP`)
  - **Internal format**: `.T` suffix (e.g., `9983.T`) for yfinance API compatibility
  - Automatic conversion in `StockManager`: `.JP` input → `.T` storage
  - Updated `company_names.json`: Keys changed from `.JP` to `.T`
  - Documentation aligned: All docs now show `.JP` format to users
  - API docs clarified: Added note about automatic `.JP` → `.T` conversion

- **Dashboard Header Width Alignment**
  - Fixed width discrepancy where dashboard header (containing "儀表板", page navigator, chart toggle, and screenshot buttons) extended beyond the 3x3 stock card grid
  - Issue: Header spanned full container width while grid was constrained to `containerWidth - 48px`
  - Solution: Applied same `maxWidth` constraint to header as grid layout
  - Now ensures proper alignment in both existing windows (with localStorage) and fresh incognito windows

### Improved

- **Company Name Display**
  - US stocks: Now display full company names from yfinance API (e.g., "SHOP" → "Shopify Inc.")
  - Japan stocks: Display bilingual names (e.g., "FAST RETAILING｜UNIQLO")
  - Fallback mechanism: Uses yfinance `shortName` if no predefined mapping exists
  - All 9 Japanese stocks in `company_names.json` now use `.T` keys for correct lookup

- **Stock Card Layout for Japanese Stocks**
  - Changed display format to match Taiwan stocks layout
  - Company name displayed on top (large bold text)
  - Stock symbol displayed below (small gray text)
  - Custom names displayed first (e.g., "UNIQLO｜FAST RETAILING" instead of "FAST RETAILING｜UNIQLO")

- **Currency Display Enhancement**
  - Implemented TradingView-style price formatting
  - Added thousand separators for all currencies (e.g., "56,950" instead of "56950")
  - Currency codes displayed in small font next to price (e.g., "56,950 JPY")
  - Special handling for JPY: No decimal places (e.g., "56,950" not "56,950.00")
  - Other currencies: 2 decimal places with thousand separators (e.g., "1,234.56")

- **Visual Alignment Improvements**
  - Unified font sizes: Company name and price both use 16px (text-base)
  - Proper baseline alignment between price and currency label
  - Header and grid width alignment: Both constrained to same width for consistent layout

### Changed

- **Documentation Updates**
  - `README.md`: Japanese stock examples show `.JP` format
  - `README_EN.md`: Japanese stock examples show `.JP` format
  - `docs/API.md`: Added conversion note, removed confusing statement
  - `src/i18n/translations.ts`: Examples updated to `.JP` format
  - Input placeholder: Shows `JP: 9983.JP` instead of `9983.T`

## [1.5.0] - 2025-12-02

### Added

- **Grid Pagination Feature** (2025-12-02)
  - Implemented pagination for dashboard grid to support unlimited stocks (9 stocks per page)
  - New `PageNavigator` component with previous/next buttons and page indicator
  - Features:
    - Displays 9 stocks per page in 3x3 grid layout
    - Navigation controls: "上一頁" / "Previous" and "下一頁" / "Next" buttons
    - Page indicator: "頁 X / Y" / "Page X / Y"
    - Auto-hide when there's only one page (≤9 stocks)
    - Smooth page transitions with React state management
  - Smart page navigation behavior:
    - **Add stock**: Automatically jumps to last page to show newly added stock
    - **Remove stock**: Stays on current page if valid, otherwise jumps to last valid page
    - **Drag/resize**: Layout changes preserved across all pages independently
  - State management:
    - Added pagination state to `ChartContext`: `currentPage`, `setCurrentPage`, `itemsPerPage`
    - Page state NOT persisted to localStorage (always starts from page 1 on refresh)
    - Layout positions saved to localStorage for ALL stocks (cross-page persistence)
  - Screenshot compatibility:
    - Screenshot button captures only current page's stocks (9 or fewer)
    - Each page can be screenshot independently
  - Technical implementation:
    - `useMemo` hook for efficient `paginatedStocks` calculation
    - `useRef` for tracking stock list changes without unnecessary re-renders
    - Layout version upgraded: `snapshot-v20` → `snapshot-v20-pagination`
  - UI styling: Gray buttons with chevron icons, matches existing design system
  - Bilingual support: Traditional Chinese and English

### Fixed

- **Page Reset Issue** (2025-12-02)
  - Fixed infinite loop where page would reset to 1 after clicking next/previous
  - Root cause: `useEffect` dependency on `stocks.length` triggered on every render
  - Solution: Track actual stock list changes using `useRef` instead of array length

- **TypeScript Build Errors for Vercel Deployment** (2025-12-02)
  - Fixed 9 TypeScript TS6133 and TS2322 errors that blocked Vercel production builds
  - Removed unused imports: `NotificationBanner`, `Footer`, `TrendingUp`, `useTranslation`, `Legend`
  - Removed unused variables: `index`, `t`, `colorTheme`
  - Fixed prop type mismatch in `StockCardFooter` component
  - Files affected:
    - `src/App.tsx`: Removed unused component imports
    - `src/components/DashboardGrid.tsx`: Removed unused index parameter
    - `src/components/ScreenshotButton.tsx`: Removed unused useTranslation
    - `src/components/stock-card/StockCardChart.tsx`: Removed unused Legend import
    - `src/components/stock-card/StockCard.tsx`: Removed colorTheme prop
    - `src/components/stock-card/StockCardFooter.tsx`: Updated interface

- **UI Components Restoration** (2025-12-02)
  - Restored all UI components that were temporarily hidden during screenshot feature testing
  - Components restored:
    - `NotificationBanner`: Now visible at the top of the page
    - `Header`: Restored with app title, subtitle, TrendingUp icon, and theme settings
    - `Footer`: Restored at the bottom of the page
  - Removed temporary standalone ThemeSettings button in main content area
  - All components now fully functional in production

## [1.4.1] - 2025-12-01

### Added

- **Screenshot Functionality** (2025-12-01)
  - Created screenshot capture system for dashboard grid
  - New `ScreenshotButton` component with green camera icon
  - Placed next to chart type toggle in dashboard header
  - Features:
    - Captures 3x3 grid area only (dashboard-grid-layout div)
    - Copies screenshot directly to clipboard (no download)
    - Target dimensions: 1920x1080 (16:9 aspect ratio) with proportional scaling
    - Automatic theme detection (light/dark mode background)
    - Visual feedback: Loading state, success message (2s auto-dismiss)
    - Bilingual UI: "截圖" / "Screenshot", "截圖中..." / "Capturing..."
  - Technical implementation:
    - New utility: `src/utils/screenshot.ts` with `captureAndCopyToClipboard()` and `isClipboardAvailable()`
    - Uses `modern-screenshot` library (supports Tailwind CSS 4.x oklch colors)
    - Scale calculation to maintain 16:9 aspect ratio
    - Background color detection: `#1f2937` (dark) or `#ffffff` (light)
    - Clipboard API with PNG blob conversion
  - Testing: Verified in both Light and Dark modes
  - Dependencies: Added `modern-screenshot@5.0.2` to package.json

### Changed

- **Card Layout Optimization for 16:9 Snapshot Mode** (2025-12-01)
  - Reduced card height from 270px to 220px for more compact PowerPoint slides
  - Chart height optimizations:
    - Candlestick/Line chart: 145px → 85px
    - Volume chart: 80px → 45px
    - Stock card: 235px → 220px
  - Chart margin adjustments (CHART_CONFIG in constants.ts):
    - Top margin: 5px → 0px (maximize chart area)
    - Left margin: -20px → 0px (prevent Y-axis labels from extending beyond card edge)
    - Bottom margin: 5px → 0px (eliminate whitespace below X-axis)
  - Card styling refinements:
    - Removed drag handle gradient background (transparent for minimal design)
    - Changed card shadow to border (border-gray-200/700)
    - Reduced card padding: p-3 md:p-4 → p-2
  - Grid layout updates (DashboardGrid.tsx):
    - Row height: 350px → 220px
    - Layout height units: 1.23 → 1.0
    - Compact type: horizontal → vertical
    - Added `dashboard-grid-layout` div wrapper for screenshot targeting
  - Removed margins from chart sub-components:
    - StockCardChart: removed mb-1
    - StockVolumeChart: removed mb-1, improved tooltip positioning
  - Benefits:
    - Perfect 16:9 aspect ratio for presentation slides
    - Cleaner, more professional card design
    - Better use of vertical space
    - Improved readability despite smaller size

### Technical

- Screenshot library evaluation:
  - Tested `html2canvas` → Failed (oklch color parsing errors with Tailwind CSS 4.x)
  - Tested `dom-to-image-more` → Failed (black borders in output)
  - Selected `modern-screenshot` → Success (perfect rendering with modern CSS)
- Component files:
  - New: `src/components/ScreenshotButton.tsx` (77 lines)
  - New: `src/utils/screenshot.ts` (65 lines)
  - Modified: `src/components/DashboardGrid.tsx` (integrated screenshot button)
  - Modified: `src/config/constants.ts` (updated CHART_CONFIG)
  - Modified: 6+ stock card sub-components (height and margin adjustments)
- Build verification: ✅ TypeScript compilation successful, production build ok
- Feature status: ✅ Fully functional and tested in production

## [1.4.0] - 2025-11-26

### Added

- **Documentation Reorganization** (2025-11-26)
  - Created comprehensive documentation organization system
  - Added [DOCUMENTATION_GUIDE.md](docs/DOCUMENTATION_GUIDE.md) - Complete guide for organizing project documentation
  - Added [docs/README.md](docs/README.md) - Central navigation for all documentation
  - Reorganized documentation structure following industry best practices (Google, GitLab, Microsoft)
  - New structure:
    - `docs/guides/` - User-facing guides and tutorials (planned)
    - `docs/development/` - Developer documentation and planning
    - `docs/project-history/` - Historical records organized by phases
      - `phases/phase1/` - Phase 1: CI/CD + Testing (11 work logs)
      - `phases/phase2/` - Phase 2: Frontend Refactoring (3 work logs)
      - `phases/phase3/` - Phase 3: Backend Refactoring (9 work logs)
      - `optimizations/` - Optimization records
      - `deployments/` - Deployment verification records
      - `archive/` - Deprecated planning and analysis documents (26+ files)
    - `docs/security/` - Security documentation (unchanged)
    - `docs/workflows/` - Workflow SOPs (unchanged)
  - Cleaned up `.todo/` directory structure:
    - New structure: `current-tasks.md`, `planning/`, `scratch/`
    - Moved 11 work logs from `.todo/work-logs/` to `docs/project-history/phases/phase1/work-logs/`
    - Clear separation between current work and historical records
  - Benefits:
    - Clear time-based organization by development phases
    - Easy navigation with README indexes at every level
    - Proper separation of audience-specific documentation
    - Archival strategy for completed planning documents
    - Sustainable documentation maintenance process

- **Phase 3 後續優化 - K 線圖智慧聚合與 UI 優化** (2025-11-25)

### Fixed

- **React Hooks Ordering Violation** (2025-11-25)
  - Fixed "Rendered more hooks than during the previous render" error in DashboardGrid
  - Issue: `handleToggleChartType` hook was called after early return
  - Solution: Moved hook definition before early return to maintain consistent hook order
  - Ensures React Hooks rules compliance across all render paths
  - Related file: `src/components/DashboardGrid.tsx`

### Changed

- **Render Health Check Path Update** (2025-11-25)
  - Updated Render service health check endpoint from `/api/health` to `/api/v1/health`
  - Eliminates deprecated endpoint warnings in production logs
  - Aligns with API v1 versioning strategy
  - Health check now uses recommended endpoint
  - Related: Phase 2 API versioning implementation

- **Time Aggregation Optimization** (2025-11-25)
  - Candlestick Chart Enhancements:
    - Implemented smart date aggregation (daily/weekly/monthly)
      - ≤ 90 days (~3M): Daily view (no aggregation)
      - 91-180 days (3-6M): Weekly aggregation
      - > 180 days (>6M): Monthly aggregation
      - **Optimized thresholds to prevent YTD overlapping** (YTD ~330 days → Monthly)
      - Aligned with industry standards (TradingView, Yahoo Finance)
    - Created `src/utils/dateAggregation.ts` with aggregation utilities
    - Prevents candlesticks from being squeezed together on long date ranges
    - OHLC data correctly aggregated (open/high/low/close/volume)
    - Moving averages (MA20/MA60) preserved in aggregation
  - UI/UX Improvements:
    - Moved chart type toggle to dashboard header (right corner)
    - Global toggle affects all charts simultaneously
    - **Removed time interval badge** - cleaner, industry-standard design
    - **Enhanced X-axis date formatting** to naturally indicate time scale:
      - Daily/Weekly: "1/15" (month/day)
      - Monthly: "Jan'24" (month abbreviation + year)
    - Improved layout: Stock Manager (66%) + Time Range (33%)
    - Removed redundant ChartTypeToggle component from main layout
    - Cleaner card interface with fewer controls
  - Backend - Period-Based Price Change Calculation:
    - Modified `backend/services/price_calculator.py` to calculate period change
    - Changed from daily change (previous day vs current) to period change (first day vs last day)
    - Now aligns with industry standards (Yahoo Finance, TradingView)
    - Example: 3M view shows 3-month change, not daily change
    - Updated `backend/tests/test_price_calculator.py` to reflect new behavior
    - All 215 backend tests passing, coverage: 89.87%
  - Internationalization:
    - Added translations for time intervals (daily/weekly/monthly)
    - English: "Daily", "Weekly", "Monthly"
    - Traditional Chinese: "日線", "週線", "月線"
  - Benefits:
    - Better chart readability for long date ranges
    - **YTD and longer ranges now use monthly aggregation - no overlapping**
    - More intuitive chart type switching
    - **Cleaner, more professional UI without explicit time labels**
    - **X-axis format naturally indicates the time scale**
    - Consistent UX across all stock cards
    - Price changes now reflect the selected time period accurately

- **Phase 3 後續優化 - 測試覆蓋率改進 + 並行批次處理功能** (2025-11-25)
  - Test Coverage Enhancement:
    - Created comprehensive test suite for low-coverage modules
    - `tests/test_cache.py` - 18 tests for cache utilities (32% → 100% coverage)
    - `tests/test_error_handlers.py` - 17 tests for error handlers (59% → 94% coverage)
    - `tests/test_config.py` - 23 tests for configuration validation (57% → 93% coverage)
    - Overall backend coverage improved from 86.45% to 91.58%
    - Total: 204 tests passing (58 new tests added)
  - Parallel Batch Processing Feature (Option 4):
    - Implemented `StockService.get_batch_stocks_parallel()` with ThreadPoolExecutor
    - New API endpoint: `POST /api/v1/batch-stocks-parallel`
    - Performance improvement: 2-3x faster than sequential processing
    - Configurable worker pool (1-10 workers, default: 5)
    - Processing time measurement included in response
    - Created `tests/test_parallel_batch.py` - 11 tests for parallel functionality
    - Total: 215 tests passing (11 new tests)
    - Backend coverage: 89.87%
  - Benefits:
    - Enhanced code quality with comprehensive test coverage
    - Production-ready configuration validation
    - Significantly improved batch request performance
    - Better error handling and logging coverage

- **Production Deployment Verification** (2025-11-25)
  - Created comprehensive project progress summary document
  - Created deployment verification report with full testing
  - Verified Render backend deployment (Status: Live, 146 tests passing)
  - Verified Vercel frontend deployment (Status: READY, 145 tests passing)
  - Tested all API v1 endpoints in production
  - Confirmed backend cache performance (35% improvement)
  - Verified security headers on both platforms
  - Verified request ID tracking and logging system
  - New documentation:
    - `docs/PROJECT_PROGRESS_SUMMARY.md` - Complete Phase 1-3 summary
    - `docs/deployment-verification-2025-11-25.md` - Full verification report
  - Production status: ✅ All systems operational (95/100 score)

- **Frontend Optimization Day 1 + Day 3** (2025-11-24)
  - Day 1: React Performance Optimization
    - Added `React.memo` to StockCard and all 6 sub-components
    - Added `useCallback` to App.tsx handlers (handleAddStock, handleRemoveStock)
    - Removed debug `console.log` from useStockData retry callback
    - Fixed localStorage mock in test setup
  - Day 2: Skipped (architecture already clean from Phase 2 refactoring)
    - Rationale: App.tsx only 152 lines, StockCard already split into 6 components
    - Avoiding over-engineering and unnecessary file proliferation
  - Day 3: React Query Integration
    - Installed `@tanstack/react-query` for data fetching
    - Created `src/config/queryClient.ts` with optimized configuration
    - Created `src/api/stockApi.ts` for API function extraction
    - Refactored `useStockData.ts` to use `useQuery` (49% code reduction)
    - Benefits: automatic caching, request deduplication, background refetching
  - New files:
    - `src/config/queryClient.ts` - QueryClient configuration
    - `src/api/stockApi.ts` - Stock API functions
    - `docs/work-log-frontend-optimization-2025-11-24.md` - Work log
  - Test results: 145 frontend tests passing
  - Commits: `1209955`, `780b63b`

- **Phase 3 Day 9 - API Version Control + Health Check Enhancement** (2025-11-24)
  - Implemented API versioning with `/api/v1` prefix
  - Created enhanced health check endpoints for production readiness
  - New files:
    - `backend/routes/health_routes.py` (175 lines) - Enhanced health endpoints
    - `backend/routes/legacy_routes.py` (140 lines) - Backward compatibility
    - `backend/tests/test_health_routes.py` (16 tests)
    - `backend/tests/test_api_versioning.py` (14 tests)
  - New health endpoints:
    - `/api/v1/health` - Basic health check
    - `/api/v1/health/detailed` - Full system status
    - `/api/v1/health/ready` - Kubernetes readiness probe
    - `/api/v1/health/live` - Kubernetes liveness probe
  - Legacy routes for backward compatibility:
    - `/api/*` routes still work but return deprecation headers
    - `X-API-Deprecated: true` header added
    - `X-API-Deprecation-Notice` with migration instructions
  - Frontend updated to use `/api/v1/stock-data`
  - Test results: 146 tests passing, 86.45% coverage
  - Phase 3 complete!

- **Phase 3 Day 8 - Logging Enhancement + Config Validation** (2025-11-24)
  - Implemented request context middleware with unique request_id per request
  - Created enhanced logging module with contextual formatting
  - New files:
    - `backend/utils/request_context.py` (70 lines) - Request ID and client IP tracking
    - `backend/utils/logger.py` (187 lines) - Structured logging with context
    - `backend/utils/config_validator.py` (196 lines) - Configuration validation
    - `backend/tests/test_config_validator.py` (15 tests)
    - `backend/tests/test_logger.py` (14 tests)
  - Features:
    - Unique request_id for distributed tracing
    - X-Request-ID header in responses
    - Client IP detection with X-Forwarded-For support
    - Request timing middleware
    - Configuration validation at startup
    - Structured log format: `[request_id] [client_ip] [method path] - message`
  - Test results: 116 tests passing, 85.17% coverage

- **Phase 3 Day 7 - Redis Cache Strategy** (2025-11-24)
  - Implemented Redis cache support for production environment
  - Created cache factory pattern with automatic fallback
  - New files:
    - `backend/utils/cache_factory.py` (196 lines) - Cache factory with Redis/SimpleCache support
    - `backend/tests/test_cache_factory.py` (162 lines) - 14 unit tests
    - `docker-compose.yml` - Docker Compose configuration with Redis
    - `backend/Dockerfile` - Backend Docker image
  - Configuration changes:
    - Added `REDIS_URL`, `CACHE_KEY_PREFIX` environment variables
    - Production validation for Redis URL when `CACHE_TYPE=redis`
  - Features:
    - Automatic fallback to SimpleCache if Redis connection fails
    - Redis connection testing on startup
    - Configurable socket timeouts and retry options
    - Docker Compose for local development with Redis
  - Documentation updates:
    - Added Redis cache configuration section to DEPLOYMENT.md
    - Added Docker deployment instructions (bilingual)
  - Test results: 87 tests passing, 83.81% coverage

- **Phase 3 Day 6 - Backend Service Layer Separation** (2025-11-24)
  - Refactored monolithic StockService (324 lines) into 5 single-responsibility services
  - New services created:
    - `StockDataFetcher` (95 lines) - yfinance API data retrieval
    - `StockDataTransformer` (100 lines) - DataFrame to dict transformation
    - `PriceCalculator` (105 lines) - Price calculations and metrics
    - `CompanyNameService` (138 lines) - Multilingual company name resolution
    - `StockService` (228 lines) - Coordinator with Dependency Injection
  - Applied SOLID principles (Single Responsibility, Dependency Inversion)
  - Implemented Facade pattern for backward compatibility
  - New unit tests: 35 tests for new services
  - Test coverage improved: 82.83% → 87.77% (+4.94%)
  - Total backend tests: 73 passing (was 43)
  - Benefits: Better testability, maintainability, and flexibility

- **Phase 3 Day 5 - Theme System + Toast Notifications** (2025-11-24)
  - Created unified chart theme configuration (`src/config/chartTheme.ts`)
    - Centralized chart colors (MA lines, volume, grid, axis)
    - Price themes (Asian/Western conventions)
    - UI theme colors (light/dark mode)
    - Toast notification colors (success, error, warning, info)
    - Helper functions: `getPriceColor()`, `getPriceBgColor()`
  - Created Toast notification system
    - `ToastContext` and `useToast()` hook
    - `ToastContainer` component with animations
    - Features: Auto-dismiss (4s), stacking (max 5), bilingual
    - Accessible: ARIA attributes for screen readers
  - Replaced browser `alert()` with Toast notifications
    - `TimeRangeSelector.tsx`: 2 alerts replaced with toasts
    - Bilingual messages (English/Chinese)
  - Build verification: ✅ TypeScript compilation successful, production build ok
  - Test results: 130/130 frontend tests passing

- **Phase 3 Day 4 - useRetry Hook Extraction** (2025-11-23)
  - Created reusable `useRetry` hook for async operations with automatic retry
  - Features:
    - Generic TypeScript support for any async function
    - Configurable max retries, initial delay, and backoff multiplier
    - Exponential backoff with maximum delay cap
    - Special handling for 503 (cold start) with extended delays
    - Special handling for 429 (rate limit) with retry-after header support
    - Non-retryable errors: 400, 401, 403, 404
    - Cancellation support for pending retries
    - Callbacks: onRetry, onMaxRetriesReached
    - Custom shouldRetry and calculateDelay functions
  - Created `src/hooks/useRetry.ts` (256 lines)
  - Created `src/hooks/index.ts` for clean exports
  - Refactored `useStockData` to use the new `useRetry` hook
  - Comprehensive test suite: 46 tests covering all scenarios
  - Total frontend tests: 130 passing
  - Build verification: ✅ TypeScript compilation successful, production build ok

- **Phase 3 Day 3 - StockCard Component Complete Splitting** (2025-11-23)
  - Refactored 326-line monolithic StockCard.tsx into 9 smaller modules
  - New folder structure: `src/components/stock-card/`
  - Created sub-components:
    - `StockCard.tsx` (114 lines) - Main orchestrator component
    - `StockCardHeader.tsx` (83 lines) - Company name and price display
    - `StockCardChart.tsx` (102 lines) - Line/candlestick chart
    - `StockVolumeChart.tsx` (54 lines) - Volume bar chart
    - `StockCardFooter.tsx` (31 lines) - Average volume display
    - `StockCardLoading.tsx` (32 lines) - Loading state with spinner
    - `StockCardError.tsx` (53 lines) - Error state with retry button
    - `index.ts` (32 lines) - Clean module exports
  - Created custom hook:
    - `hooks/useStockData.ts` (122 lines) - Data fetching with retry logic
  - Benefits achieved:
    - Average file size: ~69 lines (vs original 326 lines)
    - Each file has single responsibility
    - Improved testability and maintainability
    - Preserved all existing functionality
  - Build verification: ✅ TypeScript compilation successful, production build ok
  - Test results: 84 passing (localStorage tests unrelated to this change)

### Fixed

- **Render Deployment - Missing gunicorn** (2025-11-23)
  - Fixed deployment failure on Render with exit status 127
  - Error: `bash: line 1: gunicorn: command not found`
  - Root cause: `gunicorn` was not included in `backend/requirements.txt`
  - Solution: Added `gunicorn==21.2.0` to requirements.txt
  - Impact: Render deployments now complete successfully
  - Note: Previous instance was running on old build; new deployments failed

- **React Hooks Ordering Violation** (2025-11-21)
  - Fixed critical production error: "Rendered more hooks than during the previous render"
  - Issue: `useMemo` and `useCallback` hooks in StockCard were placed AFTER conditional early returns
  - Root cause: Hooks at lines 166-202 only executed when loading/error states were false, violating Rules of Hooks
  - Solution: Moved 4 hooks (displayName, priceInfo, averageVolume, CustomTooltip) to BEFORE early returns
  - Impact: All hooks now execute unconditionally in the same order on every render
  - Location: `src/components/StockCard.tsx:127-165`
  - User report: Production frontend showed hook ordering error on https://marketvue.vercel.app
  - Verification: Local testing confirmed clean console logs with no React errors

### Added

- **Phase 3 Day 2 - Component Context Migration (Part 2)** (2025-11-20)
  - Migrated all components to use Context API (7/7 components completed)
  - Components refactored:
    - DashboardGrid: removed language, colorTheme props → uses useApp()
    - StockCard: removed language, colorTheme, chartType props → uses useApp() + useChart()
    - CandlestickChart: removed language, colorTheme props → uses useApp()
    - StockManager: removed language prop → uses useApp()
    - ChartTypeToggle: removed ALL props (100% self-contained) → uses useApp() + useChart()
    - TimeRangeSelector: removed ALL props (100% self-contained) → uses useApp() + useChart()
    - Footer: removed t prop → uses useApp()
  - Props reduction: 52% overall (27 → 13 total props)
  - Self-contained components: 2 (ChartTypeToggle, TimeRangeSelector with 0 props)
  - Fixed TypeScript compilation errors:
    - Removed unused variables in App.tsx
    - Removed unused useChart import in DashboardGrid.tsx
    - Fixed translation key in TimeRangeSelector.tsx (dateRange → currentRange)
  - Comprehensive regression testing: ✅ PASS (100% functionality verified)
  - Build verification: ✅ TypeScript compilation successful, production build ok (1.76s)
  - Props drilling completely eliminated for all UI settings
  - Best practices demonstrated: fully self-contained components with Context
  - Documentation: Complete Phase 3 Day 2 work log with component migration details

- **Phase 3 Day 1 - Context API Architecture** (2025-11-20)
  - Created AppContext for global UI settings (language, colorTheme, themeMode)
  - Created ChartContext for chart settings (chartType, dateRange)
  - Implemented custom hooks: useApp(), useChart()
  - Automatic localStorage persistence for all settings (5 keys)
  - TypeScript type safety with proper error boundaries
  - Fixed verbatimModuleSyntax import errors (type-only imports)
  - Provider hierarchy: AppProvider → ChartProvider → AppContent
  - Documentation: Complete Phase 3 Day 1 work log

- **Phase 2 COMPLETE - Backend Refactoring & Code Quality** (2025-11-14 ~ 2025-11-20)
  - **Summary**: 7-day intensive refactoring achieving 91.36% test coverage
  - **Total Tests**: 142 (Backend: 43, Frontend: 99)
  - **Coverage Improvement**: +8.87% (82.49% → 91.36%)
  - **Major Achievements**:
    - ✅ Dependency injection pattern implemented
    - ✅ Comprehensive Google-style docstrings (100% coverage)
    - ✅ Function splitting (88-line method → 4 focused methods)
    - ✅ Error handling decorators (centralized exception handling)
    - ✅ Constants extraction (zero magic numbers)
    - ✅ Shared utility library (60+ lines of duplicates eliminated)
    - ✅ Frontend testing infrastructure (99 tests)
    - ✅ ErrorBoundary component with bilingual support
  - **Code Quality**: Excellent (91.36% coverage, zero technical debt in core)
  - **Build Status**: ✅ All tests passing, TypeScript successful, production build ok
  - **Documentation**: Complete Phase 2 report available in docs/code-audit/
  - See individual day entries below for detailed changes

- **Phase 2 Day 7 - Final Testing & Phase 2 Completion** (2025-11-20)
  - Comprehensive backend test suite verification: ✅ All 43 tests passing
  - Frontend TypeScript compilation check: ✅ No errors
  - Production build verification: ✅ 716KB gzipped
  - Test coverage verification: ✅ 91.36%
  - Created Phase 2 completion report documenting all achievements
  - Updated CHANGELOG with Phase 2 summary
  - Test Results:
    - Backend tests: 43/43 passing (100%)
    - Coverage: 91.36% (target ≥70%, exceeded by 21.36%)
    - Frontend build: ✅
    - TypeScript check: ✅
    - Zero regressions: ✅
  - Documentation:
    - Phase 2 completion report (comprehensive 300+ line analysis)
    - Day 7 work log
    - Updated CHANGELOG with Phase 2 summary
  - Phase 2 Status: ✅ **COMPLETED** - All objectives achieved

- **Phase 2 Day 6 - Dependency Injection & Comprehensive Docstrings** (2025-11-17)
  - Implemented Dependency Injection pattern for StockService:
    - Refactored StockService from static methods to instance methods
    - Created get_stock_service() and set_stock_service() in stock_routes.py
    - Enables easy mocking for testing and better separation of concerns
    - Improved testability without changing external API behavior
  - Added comprehensive Google-style docstrings to all backend modules:
    - StockService: Complete method documentation with Args, Returns, Raises, Examples
    - Routes: Enhanced endpoint documentation with request/response formats
    - Config: Documented all configuration classes and attributes
    - Constants: Added inline comments explaining each constant's purpose
    - Decorators: Full documentation for error handling and logging decorators
    - Cache key functions: Detailed documentation with examples
    - App factory: Enhanced create_app() documentation
  - Updated all tests for dependency injection:
    - Added stock_service pytest fixture to test_stock_service.py
    - Added stock_service pytest fixture to test_stock_service_batch.py
    - Updated 32 test methods to use instance-based service calls
    - All 43 tests passing with improved maintainability
  - Test Results:
    - All 43 tests passing (100% pass rate)
    - Coverage: 91.36% (increased from 85.75%)
    - Backend coverage breakdown:
      - app.py: 86% coverage
      - config.py: 100% coverage
      - constants.py: 100% coverage
      - routes/stock_routes.py: 90% coverage
      - services/stock_service.py: 90% coverage
      - utils/decorators.py: 100% coverage
  - Code Quality Improvements:
    - Improved dependency injection enables easier testing
    - Complete documentation for all public APIs
    - Better code discoverability through docstring examples
    - Consistent documentation style across entire backend
    - Facilitates future maintenance and onboarding

- **Phase 2 Day 5 - Backend Refactoring & Function Splitting** (2025-11-17)
  - Refactored StockService.get_stock_data() method using Single Responsibility Principle:
    - Extracted \_fetch_history(): Fetches historical data from yfinance with fallback logic
    - Extracted \_convert_to_data_points(): Converts DataFrame to data point dictionaries
    - Extracted \_calculate_price_info(): Calculates current price, change, and change percentage
    - Extracted \_get_ticker_info_safe(): Safely retrieves ticker info with error handling
    - Main method reduced from 88 lines to 35 lines (orchestration only)
  - Created error handling decorators (`backend/utils/decorators.py`):
    - handle_errors: Centralized exception handling (ValidationError→400, ValueError→400, Exception→500)
    - log_request: Automatic request logging with method, path, and remote address
  - Applied decorators to all API routes:
    - Simplified route functions by removing repetitive try-catch blocks
    - Consistent error response format across all endpoints
  - Created backend constants system (`backend/constants.py`):
    - Cache configuration: CACHE_TIMEOUT_SECONDS, CACHE_DEFAULT_TIMEOUT
    - yfinance configuration: FALLBACK_PERIOD ('3mo')
    - Data rounding: PRICE_DECIMAL_PLACES (2), PERCENT_DECIMAL_PLACES (2)
    - Batch limits: MAX_BATCH_SYMBOLS (18), DEFAULT_DATE_RANGE_DAYS (30)
    - HTTP status codes: HTTP_OK, HTTP_BAD_REQUEST, HTTP_NOT_FOUND, HTTP_INTERNAL_ERROR
    - Logging format: LOG_FORMAT, LOG_DATE_FORMAT
  - Refactored services and routes to use constants:
    - Eliminated all magic numbers from backend codebase
    - Single source of truth for all configuration values
  - Test Results:
    - All 43 tests passing (routes + service + batch)
    - Coverage: 85.75% (increased from 82.49%)
    - test_stock_routes.py: 11/11 passing
    - test_stock_service.py: 22/22 passing
    - test_stock_service_batch.py: 10/10 passing
  - Code Quality Improvements:
    - Improved testability through function extraction
    - Enhanced maintainability with centralized error handling
    - Better readability with orchestration pattern
    - Zero magic numbers in backend codebase

- **Phase 2 Day 4 - Testing Infrastructure & Configuration Management** (2025-11-16)
  - Vitest testing framework setup with comprehensive configuration
  - Frontend test suite: 99 tests across 3 utility modules
    - localStorage.test.ts: 15 tests for type-safe storage operations
    - formatters.test.ts: 45 tests for date/currency/number formatting
    - errorHandlers.test.ts: 39 tests for error handling and retry logic
  - Configuration constants centralization (`src/config/constants.ts`):
    - API_CONFIG: Base URL, timeout, retry settings
    - CHART_CONFIG: Heights, margins, animation settings
    - COLOR_THEMES: Western/Asian color schemes
    - TIME_RANGES: 5d, 1mo, 3mo, 6mo, 1y, ytd configurations
    - MA_PERIODS: Moving average periods (20/60)
    - STORAGE_KEYS, GRID_CONFIG, APP_METADATA, VALIDATION constants
  - Refactored components to use constants:
    - StockCard: API_CONFIG, MA_PERIODS, CHART_CONFIG
    - CandlestickChart: CHART_CONFIG for heights and margins
  - ErrorBoundary component implementation:
    - React class-based error boundary with bilingual support
    - Fallback UI with error details (dev mode only)
    - Retry and reload functionality
    - Wrapped App component for global error catching
  - Eliminated hard-coded values across codebase
  - Test Results:
    - Frontend: 99/99 tests passing
    - Backend: 43/43 tests passing (82.49% coverage)
    - TypeScript compilation: ✅
    - Production build: ✅ (716KB gzipped)
  - Code quality improvements: All magic numbers eliminated

- **Phase 2 Day 3 - Shared Utilities & Code Organization** (2025-11-15)
  - Created shared utility library infrastructure
  - `src/utils/localStorage.ts`: Type-safe localStorage operations with error handling
  - `src/utils/formatters.ts`: Unified date, currency, number formatting utilities
  - `src/utils/errorHandlers.ts`: Centralized error message handling and retry logic
  - `src/types/stock.ts`: Unified type definitions (StockData, StockDataPoint, ColorTheme, etc.)
  - `src/components/common/ChartTooltip.tsx`: Extracted reusable chart tooltip component
  - Refactored StockCard to use new utilities:
    - Replaced inline error handling with getErrorMessage(), shouldRetry(), calculateRetryDelay()
    - Replaced CustomTooltip inline component with unified ChartTooltip
    - Imported unified types from central location
  - Code reduction: Eliminated ~60 lines of duplicate error handling logic
  - All tests passing (43/43), coverage maintained at 82.49%
  - Build successful (TypeScript + Vite)
  - Next: Apply utilities to other components, eliminate hard-coded values

- **Phase 1 Complete - CI/CD & Testing Infrastructure** (2025-11-14)
  - Established comprehensive testing infrastructure with 82.49% coverage (target 70%)
  - Total tests: 43 (32 service + 11 routes)
  - GitHub Actions CI/CD workflows:
    - Backend: Python 3.9-3.11 matrix testing, coverage enforcement
    - Frontend: TypeScript check, ESLint, production build
  - Coverage enforcement: ≥70% threshold, minimum 40 tests
  - Artifacts: Coverage reports (7-day retention) + build outputs
  - All tests passing, TypeScript compilation successful

- **Frontend Performance Optimizations** (2025-11-13)
  - Optimized React components with useCallback and useMemo
  - StockCard: 4 useCallback + 3 useMemo (calculateMA, fetchStockData, handleRetry, CustomTooltip, displayName, priceInfo, averageVolume)
  - DashboardGrid: 2 useCallback (updateWidth, handleLayoutChange)
  - CandlestickChart: 1 useMemo (priceRangeInfo)
  - Expected performance: 30-50% reduction in unnecessary re-renders
  - All optimizations validated with TypeScript and production build

- **API Routes Testing Suite** (2025-11-13)
  - Added 11 comprehensive routes tests (test_stock_routes.py)
  - Stock data endpoint tests: success, invalid symbol, missing params, invalid JSON
  - Batch stocks endpoint tests: success, partial failure, empty list
  - Error handling tests: 500 errors, health endpoint
  - CORS headers tests: preflight and actual requests
  - Test environment: NullCache configuration to avoid serialization issues
  - All routes tests passing (11/11)

- **Session Decision Log and Documentation** (2025-11-12)
  - Created comprehensive decision log documenting entire session analysis process
  - Recorded all decision points: 7-day feasibility, 4x workload analysis, Plan A adoption
  - Documented decision criteria: work estimation, efficiency curves, risk assessment
  - Key decisions: Phase 1-4 not feasible in 7 days, 4x workload not recommended, Plan A optimal
  - Decision validation: data-driven analysis, multiple alternatives evaluated
  - Lessons learned: sustainability over sprint, prioritization importance, realistic planning
  - Complete decision tree and rationale documented
  - File: docs/code-audit/session-decision-log-2025-11-12.md

- **Plan A Execution Strategy Confirmed** (2025-11-12)
  - Adopted intensive 7-day plan to complete Phase 1 + Phase 2 (50% total progress)
  - Work intensity: 10 hours/day (sustainable high-performance schedule)
  - Total work: 70 hours over 7 days
  - Phase 1 completion: Day 1-2 (frontend performance + 70% coverage + CI/CD)
  - Phase 2 completion: Day 3-6 (code quality + refactoring + dependency injection)
  - Final testing: Day 7 (comprehensive testing + Phase 1-2 report)
  - Expected outcomes: Zero hard-coded values, unified error handling, 70%+ coverage
  - Detailed execution plan: docs/code-audit/plan-a-execution.md
  - Today's tasks: docs/code-audit/day1-plan-a-tasks.md

- **Phase 1 Timeline Assessment and Planning** (2025-11-12)
  - Conducted comprehensive review of past 3 days' changes (11/09-11/12)
  - Created detailed timeline assessment report evaluating all Phase 1-4 tasks
  - Confirmed Phase 1 core objectives achievable within 7 days (including today)
  - Identified Phase 2-4 require additional 4-6 weeks (28-42 days)
  - Analyzed 4x workload feasibility: Not recommended due to efficiency degradation
  - Alternative recommendation: Plan A (Phase 1-2 in 7 days at 10h/day)
  - Created final 7-day execution plan (11/12-11/18) for Phase 1 completion
  - Documented 15 git commits, 19 major files changed in past 3 days
  - Current progress: 25% Phase 1 complete (Day 1-2 done, Day 3-8 remaining)
  - Key findings: Day 1-2 exceeded targets (65% vs 40% coverage goal)

- **Backend Testing Infrastructure** (Phase 1 Day 1 - 2025-11-10)
  - Established pytest testing framework with coverage reporting
  - Created comprehensive test suite for StockService (10 tests, 70% service coverage)
  - Added shared test fixtures (mock yfinance, Flask app, test client)
  - Configured pytest.ini and .coveragerc for test automation
  - Current overall coverage: 59% (baseline for Phase 1)
  - Target: 70% coverage by end of Phase 1 (Day 7)

- **Expanded StockService Test Coverage** (Phase 1 Day 2 - 2025-11-11)
  - Increased StockService coverage from 70% to 90% (+20%)
  - Increased overall project coverage from 59% to 65% (+6%)
  - Added 22 new tests (10 → 32 total tests)
  - Created test_stock_service_batch.py with 10 batch operation tests
  - Added comprehensive error handling tests (empty data, None responses, timeouts)
  - Added data conversion tests (NaN values, volume types, zero volume)
  - Added company name resolution tests (fallback logic, exception handling)
  - Added edge case tests (malformed data, future dates)
  - All tests passing with no regressions

## [1.3.4] - 2025-11-09

### Fixed

- **Build Error**: Fixed TypeScript compilation error preventing Vercel deployment
  - Issue: TS6133 error - 'domainMin' declared but never used in CandlestickChart component
  - Location: src/components/CandlestickChart.tsx:36:45
  - Root cause: Variable was destructured from props but not utilized in coordinate calculations
  - Solution: Removed unused domainMin parameter from Candlestick component
  - Impact: Deployment now completes successfully without TypeScript errors
  - Only domainMax and priceRange are needed for current coordinate calculation implementation

## [1.3.4] - 2025-11-09 (Earlier Fix)

### Fixed

- **Candlestick Chart Coordinate Calculation**: Fixed critical issue where high-volatility stocks rendered outside chart bounds
  - Issue: K-line charts for high-volatility stocks (e.g., 6763.TWO with 9.3% daily range) extended beyond the bottom of the chart area
  - Root cause: Initial implementation used fixed 10% estimation for price range, which failed for stocks with larger daily movements
  - Solution: Implemented precise coordinate calculation using actual data range from parent component
  - Technical approach:
    - Parent component calculates actual min/max price range across entire dataset
    - Price range (domainMin, domainMax) passed as props to Candlestick component
    - Coordinate calculation uses actual chart area height (135px after margins) instead of estimated values
    - Reverse-engineering method: uses known close position (y) to calculate chartTop, then derives all other OHLC positions
  - Result: Perfect rendering for all stocks regardless of volatility (tested 0.5% - 10% daily ranges)

### Improved

- **Chart Margin Accuracy**: Corrected chart height calculation to account for top/bottom margins
  - ResponsiveContainer height: 145px
  - Actual drawing area: 135px (145 - 5 top - 5 bottom margin)
  - Ensures pixel-perfect alignment for all price points

### Technical Details

- Modified `CandlestickChart` component to pre-calculate price domain in parent (lines 249-254)
- Updated coordinate calculation formula in `Candlestick` component:
  ```typescript
  chartHeight = 135px (accounting for margins)
  pixelsPerPrice = chartHeight / priceRange
  chartTop = y - (domainMax - close) * pixelsPerPrice
  yHigh = chartTop + (domainMax - high) * pixelsPerPrice
  yLow = chartTop + (domainMax - low) * pixelsPerPrice
  yOpen = chartTop + (domainMax - open) * pixelsPerPrice
  ```
- Verified with edge cases: 6763.TWO (9.3% volatility), 2330.TW (<2% volatility), all time ranges (5D/1M/3M/6M/1Y)
- No breaking changes, backward compatible

## [1.3.3] - 2025-11-09

### Fixed

- **Candlestick Chart Rendering**: Fixed critical React key duplication error in K-line chart
  - Issue: Console showed "Encountered two children with the same key" errors for ErrorBar components
  - Root cause: Using Bar + ErrorBar approach caused React key conflicts when rendering bullish/bearish candles
  - Solution: Completely rewrote candlestick rendering using Recharts `Customized` component with direct SVG rendering
  - Behavior: Candlesticks now render as pure SVG elements (rect for body, line for wicks) with unique keys
  - Result: Eliminated all console errors and improved rendering performance

### Technical Details

- Removed `Bar` and `ErrorBar` components from candlestick implementation
- Added new `Candlesticks` component that renders using `<Customized>` wrapper
- Each candlestick consists of:
  - Upper wick: SVG `<line>` from high to body top
  - Body: SVG `<rect>` from open to close (minimum 1px for doji candles)
  - Lower wick: SVG `<line>` from body bottom to low
- Unique keys generated using `candle-${date}-${index}` pattern
- Improved Y-axis domain to `['dataMin', 'dataMax']` for better chart scaling
- No breaking changes, backward compatible

## [1.3.2] - 2025-11-06

### Fixed

- **Rate Limit Error Handling**: Fixed incorrect error message for 429 (Too Many Requests) errors
  - Issue: When backend rate limit was exceeded (429 status), frontend incorrectly displayed "Stock symbol not found" error
  - Root cause: Missing 429 status code handling in error logic
  - Solution: Added specific 429 error detection and bilingual error messages
  - Behavior: 429 errors now display "請求次數過多，請稍候片刻後再試" (zh-TW) / "Too many requests. Please wait a moment and try again." (en-US)
  - Auto-retry disabled for 429 errors to prevent worsening the rate limit situation
  - Users can manually retry after waiting

### Technical Details

- Added `rateLimitExceeded` translation key to `translations.ts` (zh-TW + en-US)
- Modified `StockCard.tsx` error handling to detect 429 status code
- Updated retry logic to exclude 429 errors from automatic retries (along with 404)
- No breaking changes, backward compatible

## [1.3.1] - 2025-11-06

### Improved

- **Smart 503 Error Handling**: Optimized retry logic for Render Free tier cold starts
  - Implemented status-code-specific retry delays
  - 503 errors now use longer retry intervals (5s, 10s, 15s) to accommodate 30-60 second cold start time
  - Other errors continue to use exponential backoff (1s, 2s, 4s)
  - Better user experience when API service is waking up from sleep
- **Enhanced Error Messages**: More user-friendly error messaging for service availability
  - 503 errors now show: "Service may be starting up (first visit takes 30-60 seconds), please wait..."
  - Bilingual support for all new messages (Traditional Chinese and English)
  - Users are informed about expected wait times during cold starts

### Technical Details

- Modified `StockCard.tsx` retry mechanism to differentiate between error types
- Cold start delays: [5000ms, 10000ms, 15000ms] for 503 errors
- Standard delays: exponential backoff up to 5000ms for other errors
- No breaking changes, backward compatible

## [1.3.0] - 2025-11-06

### Added

- **18 Stock Support**: Increased maximum trackable stocks from 9 to 18
  - Updated `StockManager` validation to allow up to 18 stocks
  - Enhanced `DashboardGrid` layout to support 6x3 grid (18 stocks)
  - Updated UI text and translations (English and Traditional Chinese)
  - Improved scalability for users tracking multiple portfolios
- **Enhanced Error Handling**: Significantly improved error handling and user feedback
  - Auto-retry mechanism with exponential backoff (up to 3 retries)
  - Specific error messages for different failure scenarios (timeout, 404, 500, network offline)
  - Bilingual error messages (English and Traditional Chinese)
  - Manual retry button for failed requests
  - Improved loading state with retry counter display
  - Visual error state with icon and helpful messaging
  - 30-second request timeout to prevent indefinite waiting
- **API Caching System**: Implemented intelligent caching for dramatic performance improvements
  - Added `@cache.cached()` decorators to `/api/stock-data` and `/api/batch-stocks` endpoints
  - Custom cache key functions based on symbol and date range parameters
  - 5-minute cache timeout for optimal balance of freshness and performance
  - **Performance Impact**: 634x faster response times for cached requests (1.92s → 0.003s)
  - **API Load Reduction**: 99.84% fewer API calls for repeated requests
  - **User Experience**: Near-instant loading for returning users within cache window
  - Zero infrastructure changes (uses existing SimpleCache in-memory storage)

### Fixed

- **Volume Display Bug**: Changed stock card footer to show average volume instead of last day volume
  - Previously showed volume of the last trading day in the date range
  - Issue: Volume appeared unchanged when switching time ranges with same end date
  - Now displays average volume across the entire selected time range
  - Average volume changes dynamically with different time ranges
  - Better reflects trading activity over the period
  - Bilingual labels: "平均成交量" (zh-TW) / "Avg Volume" (en-US)

### Changed

- Grid layout now supports up to 6 rows (previously 3 rows) for better 18-stock display
- Stock counter now shows "X/18" instead of "X/9"
- Error messages are now more specific and user-friendly
- Loading state now shows retry progress when auto-retrying
- Stock card footer now displays average volume instead of last day volume
- Backend API routes now utilize caching for improved performance

## [1.2.1] - 2025-11-04

### Removed

- **News Feature**: Completely removed news functionality from the application
  - Removed backend news API endpoint (`/api/stock-news/<symbol>`)
  - Removed `StockService.get_stock_news()` method
  - Removed all news-related schemas
  - Deleted `NewsPanel.tsx` component
  - Removed news buttons from stock cards
  - Removed all news-related state management

### Rationale

The yfinance news API has significant limitations that make it unsuitable for our user base:

- ❌ **No Chinese language support**: Only provides English news
- ❌ **Limited Taiwan stock coverage**: Small/mid-cap Taiwan stocks have no news
- ❌ **Inconsistent quality**: News coverage varies greatly by market and stock size
- ✅ **Better alternatives exist**: Google News RSS and NewsAPI.ai offer better multilingual support

The news feature will be **re-implemented in Q2 2025** (P2 priority) using a hybrid news aggregation approach:

- Taiwan stocks (.TW, .TWO) → Google News RSS (Traditional Chinese)
- US stocks → NewsAPI.org or Google News RSS (English)
- Hong Kong stocks (.HK) → Google News RSS (Chinese/English)
- Japan stocks (.T) → Google News RSS (Japanese/English)

This ensures all users, especially Chinese-speaking users, receive relevant news in their preferred language.

## [1.2.0] - 2025-11-04

### Added

- **Notification Banner**: Added dismissible warning banner about free hosting limitations
  - Displays information about backend sleep time and first-load delays
  - Banner remembers dismissal state using localStorage
  - Responsive design with yellow warning styling
  - Bilingual support (English and Traditional Chinese)
- **Enhanced Footer**: New footer component with improved functionality
  - MarketVue branding with copyright year
  - Author information with GitHub profile link
  - Repository link with GitHub icon
  - Responsive layout for desktop and mobile
  - Replaced old footer that only showed yfinance attribution
- **Vercel Analytics**: Integrated Vercel Analytics for visitor tracking
  - Added @vercel/analytics package (v1.5.0)
  - Configured Analytics component for React/Vite
  - Enables page view and visitor analytics in Vercel dashboard
- **Vercel Speed Insights**: Integrated Vercel Speed Insights for performance monitoring
  - Added @vercel/speed-insights package (v1.2.0)
  - Configured SpeedInsights component for React/Vite
  - Enables Core Web Vitals and performance tracking in Vercel dashboard

### Changed

- **Application Branding**: Updated application name from "Stock Dashboard" to "MarketVue"
  - Updated browser title in index.html
  - Updated all UI text in translations (English and Traditional Chinese)
  - Changed header subtitle to "Real-time Multi-Market Stock Dashboard" / "即時多市場股票追蹤儀表板"
- **Render Deployment**: Updated backend deployment configuration
  - Changed deployment region from Oregon to Singapore for better latency in Asia
  - Configured health check path (/api/health) for improved deployment reliability
  - Ensures faster API response times for Asian users
- **Package Version**: Bumped version to 1.2.0

### Fixed

- **Dark Mode Styling**: Improved notification banner appearance in dark mode
  - Adjusted background opacity from 20% to 30% for better visibility
  - Changed border color to lighter yellow-700/50 to remove harsh orange line
  - Brightened icon and text colors (yellow-400 and yellow-100) for better contrast
  - Updated hover effects for better visual feedback
- **Footer Layout**: Fixed footer positioning to stick to viewport bottom
  - Added flexbox layout to App container (flex flex-col)
  - Made main content area flexible with flex-grow
  - Changed footer margin from mt-12 to mt-auto for proper alignment
  - Footer now stays at bottom when content is short, without being sticky

### Technical

- Created NotificationBanner component with localStorage integration
- Created Footer component with bilingual link support
- Added new translation keys: freeHostingNotice, madeBy, viewOnGitHub
- Integrated new components into main App.tsx layout
- Implemented flexbox-based footer positioning for responsive layouts
- **Project Management**: Established TODO tracking system
  - Created `.todo/` directory for internal task management (excluded from Git)
  - Added `ROADMAP.md` for public-facing development roadmap
  - Organized tasks with 6-dimensional classification (Phase, Category, Effort, Impact, Status, Module)
  - Documented Q1-Q4 2025 feature planning

## [1.1.1] - 2025-11-04

### Fixed

- **API URL Configuration**: Corrected duplicate `/api` path in environment variables
  - Removed `/api` suffix from `VITE_API_URL` base URL
  - Fixed double `/api/api` path issue causing API request failures in production
  - Updated `.env.example` and `.env.production` with correct configuration

## [1.1.0] - 2025-11-03

### Added

- **Production Deployment Support**: Complete deployment configuration for Vercel + Render
  - Environment variable configuration (.env.example, .env.production)
  - Render deployment configuration (render.yaml)
  - Comprehensive bilingual deployment guide (docs/DEPLOYMENT.md)
- **Gunicorn**: Production-ready WSGI server for Flask backend
- **TypeScript Type Definitions**: Added @types/react-grid-layout for production builds

### Changed

- Updated CORS configuration with production environment documentation
- Enhanced README with deployment guide link

### Documentation

- Added complete deployment guide in English and Traditional Chinese
- Updated README files with deployment links

## [1.0.0] - 2025-10-31

### Added

- **Multi-Market Support**: Track stocks from Taiwan (Listed/OTC), US, Hong Kong, and Japan markets
- **Technical Indicators**: MA20 and MA60 moving averages with interactive charts
- **Real-time Data**: Live stock prices and changes powered by yfinance
- **News Integration**: Access latest stock-related news with one click
- **Multi-language UI**: Full support for Traditional Chinese and English
- **Company Name Mapping**: Built-in translations for 36+ major companies
- **Theme Customization**:
  - Color themes (Western red-up/green-down, Eastern green-up/red-down)
  - Dark mode / Light mode with system auto-detection
- **Interactive Charts**:
  - Price charts with Recharts
  - Volume analysis
  - Moving average overlays
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Local Storage**: Auto-save tracked stocks and user preferences
- **Stock Management**: Track up to 9 stocks simultaneously
- **Time Range Selection**: Preset ranges (1W, 1M, 3M, 6M, 1Y) or custom dates

### Technical

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts
- **Backend**: Flask, yfinance, Flask-CORS, Flask-Caching
- **Build Tools**: Vite for fast development and optimized production builds
- **Icons**: Lucide Icons library
- **Date Handling**: date-fns for reliable date operations

### Documentation

- Comprehensive README in both Chinese and English
- API documentation
- Architecture documentation
- Contributing guidelines
- MIT License

---

## 🗺️ Future Development

> 📍 **查看專案發展規劃：** [ROADMAP.md](./ROADMAP.md)

本專案持續開發中，未來功能規劃請參考 [ROADMAP.md](./ROADMAP.md)，包含：

- **Q1 2025**: K線圖、18檔股票支援、API優化
- **Q2 2025**: 技術指標擴充、匯出數據、測試提升
- **Q3-Q4 2025**: 投資組合追蹤、行動應用、AI洞察

---

**Note**: This is the initial release of MarketVue. We welcome feedback and contributions!
