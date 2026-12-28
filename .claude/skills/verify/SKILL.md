---
name: verify
description: 端到端確認 MarketVue 的改動真的可用：測試、本機瀏覽器操作、部署後的正式站。修改 src/ 或 backend/ 之後、宣稱完成或開 PR 之前使用；合併到 main 之後也要用它確認上線。
---

# 驗證 MarketVue

依改動範圍選步驟，最後回報每一步的實際結果。沒跑的步驟要明說，不要用「應該沒問題」代替。

| 改動 | 要跑的步驟 |
| --- | --- |
| 只有文件 | 不需要驗證 |
| 前端 `src/` | 1、3 |
| 後端 `backend/` | 2、3 |
| 相依套件 | 1、2、3 |
| 已合併到 main | 4 |

## 1. 前端檢查

與 CI 相同，Node 要 22 以上：

```bash
npm ci
npm run lint
npm test -- --run
npm run build
npm run test:e2e
```

`npm run build` 已包含型別檢查。

`npm run test:e2e` 用固定的假資料操作正式 build，本機使用已安裝的 Chrome；WebKit 與 Firefox 只在 CI 跑。涵蓋截圖、漲跌顏色、卡片底部、卡片動畫、股票管理、拖曳排序、錯誤重試、設定、新聞與手機寬度。失敗時用 `npx playwright show-trace test-results/<資料夾>/trace.zip` 看操作紀錄。

## 2. 後端檢查

正式站是 Python 3.11，macOS 內建的 3.9 裝不起來。虛擬環境放在 repo 外：

```bash
uv venv --allow-existing --python 3.11 /tmp/marketvue-venv
uv pip install --python /tmp/marketvue-venv/bin/python -r backend/requirements.txt pytest-cov
(cd backend && /tmp/marketvue-venv/bin/python -m pytest tests/ -q --cov=. --cov-fail-under=70)
```

## 3. 在瀏覽器實際操作

E2E 只檢查已經寫好的流程，也不連真實後端，所以改到畫面時這一步不能省。新的行為要同時補進 `e2e/`。虛擬環境沿用第 2 步的。兩個程式都從 repo 根目錄在背景啟動，用完要停掉：

```bash
(cd backend && PORT=5001 /tmp/marketvue-venv/bin/python app.py)
npm run dev -- --port 5173 --strictPort
```

前端預設連 `http://localhost:5001`，後端只允許 `http://localhost:5173`，兩個連接埠都不要改。

打開 `http://localhost:5173`，至少做完：

1. 清單有股票時，卡片顯示股價與圖表；沒有就新增 `AAPL` 和 `2330.TW`
2. 操作這次改到的功能，包含一種錯誤情況（例如不存在的代號，卡片要顯示錯誤與重試按鈕）
3. 在 Settings 切換中英文與深淺色，文字都有翻譯、看得清楚
4. 改到版面時，用手機寬度（390px）再看一次
5. console 沒有新的錯誤

容易壞的地方（E2E 已涵蓋，改到相關程式時仍要看一眼）：

- **卡片動畫**：切主題、拖曳、縮放視窗時，既有卡片不可以重新淡入。只有首次載入、換頁、切換清單才播放
- **擷取全部**：連續擷取幾次，卡片不可以重疊。成因是截圖早於版面位移結束，見 `CAPTURE_SETTLE_MS`

Yahoo 偶爾會限流。股價抓不到時先隔一分鐘重試，再判斷是不是程式的問題。

## 4. 確認正式站

合併後 Vercel（前端）與 Render（後端）會各自部署，時間不同。

```bash
gh api 'repos/{owner}/{repo}/deployments?environment=Production&per_page=1' --jq '.[0].sha'
gh run list --branch main --limit 3
node .claude/skills/verify/check-production.mjs
```

1. 第一行要等於 `git rev-parse origin/main`
2. main 的 CI 要成功
3. 腳本要全部 PASS。它只呼叫公開端點，不需要金鑰
4. Render 沒有公開 commit 編號，腳本通過只代表後端正常，不代表新版已上線。改到後端時，要另外確認這次改變的行為，或在 Render 看部署的 commit
5. 用瀏覽器打開 https://marketvue.vercel.app ，確認這次的改動看得到
