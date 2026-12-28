# MarketVue

📊 **即時多市場股票追蹤儀表板** | Real-time Multi-Market Stock Dashboard

[English](./README_EN.md) | 繁體中文

> **🚀 準備部署？** 查看完整的[部署指南](./docs/DEPLOYMENT.md)

---

## 📖 專案簡介

MarketVue 是一個現代化的股票追蹤儀表板，支援多個國際市場的即時股票數據追蹤。透過直覺的介面和強大的圖表功能，讓您輕鬆監控投資組合的表現。

## ✨ 主要特色

- 🌏 **多市場支援**
  - 台灣股市（上市 .TW、上櫃 .TWO）
  - 美國股市
  - 香港股市 (.HK)
  - 日本股市 (.JP)

- 📊 **技術指標**
  - MA20（20 日移動平均線）
  - MA60（60 日移動平均線）
  - 即時價格變化追蹤
  - 成交量分析
  - K 線圖 / 折線圖切換

- 📄 **分頁功能**
  - 支援無限追蹤股票
  - 每頁顯示 9 支股票（3x3 網格）
  - 智慧頁面導航（新增股票時自動跳到最後一頁）
  - 前往上一頁/下一頁按鈕
  - 頁碼指示器

- 📸 **截圖功能**
  - 一鍵複製儀表板截圖到剪貼簿
  - 內建 PNG 下載備援，Firefox / Safari 等不支援圖片剪貼簿的瀏覽器也能使用
  - 輸出尺寸可預測（預設寬度 1920px，保留實際長寬比）
  - 圖片內含清單名稱與日期區間，分享出去也看得懂在看什麼
  - 支援淺色/深色主題
  - 每頁可獨立截圖，或用「全部」一鍵擷取所有分頁的股票

- 🎨 **客製化選項**
  - 視覺主題系統（Classic / Warm Minimal）
    - **Warm Minimal 設計**：溫暖色調、襯線字體、優雅圓角
    - **Classic 設計**：現代藍色、無襯線字體、專業感
  - 漲跌顏色主題（西式紅漲綠跌 / 東式綠漲紅跌）
  - 深色模式 / 淺色模式
  - 系統自動偵測或手動切換
  - 設計指南（Warm Minimal 主題專屬）

- ✨ **流暢動畫與互動**
  - 股票卡片階梯式淡入效果（stagger animation）
  - 價格數字平滑計數動畫
  - 圖表線條依序繪製動畫
  - 骨架屏載入動畫（shimmer effect）
  - 懸停微互動（hover effects）
  - 統一的圓角設計系統（Warm 主題專屬）

- 🌐 **多語言支援**
  - 繁體中文
  - English
  - 公司名稱多語言對照（36+ 家公司）

- 📋 **多清單管理**
  - 最多 5 個自訂觀察清單
  - 每個清單可追蹤 18 支股票
  - 清單建立、重新命名、刪除功能
  - 一鍵切換不同清單
  - 舊資料自動遷移至預設清單

- 🔍 **智慧搜尋建議**
  - 即時搜尋自動完成（代號、公司名稱、別名）
  - 內建 1,181 檔熱門股票資料庫（含產業分類）
  - 雙語股票名稱（中文/英文）
  - 依相關度評分排序結果
  - 彩色市場標籤（台股上市/上櫃/美股/日股/港股）
  - 鍵盤導航支援（上/下箭頭、Enter、Escape）
  - 已追蹤股票顯示勾選標記
  - 手動輸入未收錄的股票代號

- 📐 **可收合控制面板**
  - 一鍵收合股票管理與時間區間選擇器
  - 收合後顯示智慧摘要列（清單名稱、股票數、時間範圍）
  - 最大化儀表板圖表顯示空間
  - 收合狀態自動記憶
  - 流暢的展開/收合動畫效果

- 💾 **本地儲存**
  - 追蹤列表自動保存
  - 使用者偏好設定記憶
  - Schema 版本化支援未來遷移

- ⚡ **效能優化**
  - 智慧批量請求機制（自動將多個請求合併）
  - 請求佇列與去重（100ms 延遲收集）
  - 進階快取策略（5 分鐘 stale time，30 分鐘快取）
  - 平行批次處理（最多支援 18 檔股票）
  - 避免 rate limit 問題（減少 89% API 請求）

- 📰 **股票新聞整合**
  - 每張股票卡片內建新聞按鈕，快速查看個股新聞
  - 混合新聞來源：Finnhub Company News（美股）、Google News RSS（台港日股）
  - 72 小時時間窗口，一次顯示所有近期新聞
  - 響應式新聞面板：桌面右側滑出、手機全螢幕
  - 雙語新聞支援：美股英文、台港股繁體中文
  - 15 分鐘快取機制，減少 API 呼叫

- 🔀 **拖曳排列**
  - 自由拖曳股票卡片調整排列順序
  - 精確的 grip 圖標拖曳把手（左上角）
  - 股票標籤上的前移/後移按鈕（手機與鍵盤皆可操作）
  - 排列順序即觀察清單順序，自動記憶

- 📱 **響應式設計**
  - 支援桌面、平板、手機
  - 流暢的使用體驗

## 🛠️ 技術架構

### 前端

- **React 19** - 現代化前端框架
- **TypeScript** - 型別安全
- **Vite** - 快速建構工具
- **Tailwind CSS v4** - 實用優先的 CSS 框架（@theme 配置、CSS 自訂屬性）
- **TanStack Query** - 強大的伺服器狀態管理與快取
- **Recharts** - 強大的圖表庫
- **react-spring** - 物理動畫庫（流暢的彈簧動畫）
- **Axios** - HTTP 請求客戶端
- **date-fns** - 日期處理工具
- **Lucide Icons** - 美觀的圖示庫
- **modern-screenshot** - 高品質螢幕截圖（支援現代 CSS）
- **Context API** - 全局狀態管理 (AppContext, ChartContext, ToastContext, VisualThemeContext)
- **Custom Hooks** - 可重用邏輯 (useStockData, usePersistedState, useStockSearch, useIsMobile)
- **Animation System** - 統一的動畫配置（animations.ts）
- **Batch API System** - 智慧請求佇列與批量處理（batchStockApi）
- **Google Fonts** - Playfair Display (襯線)、Inter (無襯線)、Noto Sans TC (中文)

### 後端

- **Flask** - 輕量級 Python Web 框架
- **yfinance** - Yahoo Finance 股票數據 API
- **Flask-CORS** - 跨域資源共享支援
- **Flask-Caching** - 資料快取優化（支援 Redis）
- **Flask-Limiter** - API 速率限制
- **Marshmallow** - 請求驗證
- **Gunicorn** - Production WSGI 伺服器
- **SOLID 架構** - 單一職責服務設計
- **API v1** - 版本化 REST API (`/api/v1/*`)

## 📦 安裝步驟

### 前置需求

- Node.js 18+ 和 npm
- Python 3.8+
- Git

### 1. Clone 專案

```bash
git clone https://github.com/Clementtang/marketvue.git
cd marketvue
```

### 2. 前端設定

```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev
```

前端服務將在 `http://localhost:5173` 運行

### 3. 後端設定

```bash
# 進入後端目錄
cd backend

# 建立虛擬環境
python3 -m venv venv

# 啟動虛擬環境
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# 安裝依賴
pip install -r requirements.txt

# 啟動後端服務（使用 Port 5001）
PORT=5001 python app.py
```

後端 API 將在 `http://localhost:5001` 運行

## 🚀 使用說明

1. **添加股票**
   - 在搜尋框中輸入股票代碼或公司名稱
   - 從下拉建議中選擇股票，或按 Enter 手動新增
   - 支援的格式：
     - 台股上市：`2330.TW`（台積電）
     - 台股上櫃：`5904.TWO`（寶雅）
     - 美股：`AAPL`（蘋果）
     - 港股：`0700.HK`（騰訊）
     - 日股：`9983.JP`（FAST RETAILING）
   - 每個清單最多可追蹤 18 支股票

2. **管理觀察清單**
   - 點擊清單選擇器切換不同清單
   - 滑鼠移到清單項目上顯示操作按鈕
   - 點擊「建立新清單」新增清單（最多 5 個）
   - 點擊鉛筆圖示重新命名清單
   - 點擊垃圾桶圖示刪除非預設清單

3. **調整時間範圍**
   - 選擇預設時間範圍（1週、1月、3月、6月、1年）
   - 或自訂開始和結束日期

4. **查看股票資訊**
   - 查看即時價格和漲跌幅
   - 分析移動平均線趨勢（MA20、MA60）
   - 查看成交量走勢
   - 切換 K 線圖 / 折線圖

5. **截圖功能**
   - 點擊右上角綠色「截圖」按鈕：支援的瀏覽器會複製到剪貼簿，否則自動下載 PNG 檔
   - 旁邊的「下載」按鈕可直接存成 PNG 檔
   - 股票超過一頁時，「全部」按鈕可將所有分頁的股票擷取成單張圖片
   - 可直接貼上到簡報、文件或聊天軟體
   - 自動匹配當前主題（淺色/深色）

6. **自訂設定**
   - 點擊右上角設定圖示
   - 調整顏色主題（Western/Eastern）
   - 切換深色/淺色模式
   - 選擇語言（繁中/英文）

## 📊 支援的市場

| 市場     | 代碼格式   | 範例              |
| -------- | ---------- | ----------------- |
| 台灣上市 | `XXXX.TW`  | 2330.TW（台積電） |
| 台灣上櫃 | `XXXX.TWO` | 5904.TWO（寶雅）  |
| 美國     | `SYMBOL`   | AAPL（蘋果）      |
| 香港     | `XXXX.HK`  | 0700.HK（騰訊）   |
| 日本     | `XXXX.JP`  | 9983.JP（UNIQLO） |

## 🌐 多語言公司名稱

MarketVue 內建超過 36 家知名公司的多語言名稱對照，包括：

**台灣股市**

- 台積電 (2330.TW)、鴻海 (2317.TW)、聯發科 (2454.TW)
- 統一超商 (2912.TW)、全家便利商店 (5903.TWO)、寶雅 (5904.TWO)
- 台灣大哥大 (3045.TW)、遠傳電信 (4904.TW)、中華電信 (2412.TW)

**美國股市**

- Apple (AAPL)、Microsoft (MSFT)、Google (GOOGL)
- Tesla (TSLA)、Amazon (AMZN)、NVIDIA (NVDA)

**香港股市**

- 騰訊 (0700.HK)、阿里巴巴 (9988.HK)、友邦保險 (1299.HK)

**日本股市**

- UNIQLO (9983.JP)、MUJI (7453.JP)、LINE Yahoo (4689.JP)

未在對照表中的股票將自動顯示 Yahoo Finance 提供的英文名稱。

## 🗂️ 專案結構

```
marketvue/
├── backend/                       # Flask 後端
│   ├── app.py                    # Flask 主應用
│   ├── config.py                 # 配置檔案
│   ├── constants.py              # 常數定義
│   ├── requirements.txt          # Python 依賴
│   ├── data/
│   │   ├── company_names.json   # 公司名稱多語言對照表
│   │   └── stock_names.json     # 公司名稱（由 npm run sync:names 產生）
│   ├── routes/
│   │   └── stock_routes.py      # API 路由
│   ├── schemas/
│   │   └── stock_schemas.py     # 請求/回應 Schema
│   ├── services/                 # SOLID 架構服務層
│   │   ├── stock_service.py     # 協調器 (Facade)
│   │   ├── stock_data_fetcher.py    # 資料擷取
│   │   ├── split_corrector.py        # 修正 Yahoo 的分割錯誤
│   │   ├── stock_data_transformer.py # 資料轉換
│   │   ├── price_calculator.py      # 價格計算
│   │   └── company_name_service.py  # 公司名稱服務
│   ├── utils/
│   │   ├── decorators.py        # 錯誤處理裝飾器
│   │   └── error_handlers.py    # 錯誤處理器
│   └── tests/                    # 後端測試 (286 tests)
├── src/                          # React 前端
│   ├── components/
│   │   ├── stock-card/          # 股票卡片模組
│   │   │   ├── StockCard.tsx    # 主組件
│   │   │   ├── StockCardHeader.tsx
│   │   │   ├── StockCardChart.tsx
│   │   │   ├── StockVolumeChart.tsx
│   │   │   ├── StockCardFooter.tsx
│   │   │   ├── StockCardLoading.tsx
│   │   │   ├── StockCardError.tsx
│   │   │   └── hooks/useStockData.ts
│   │   ├── stock-list/          # 股票清單管理模組
│   │   │   ├── StockListSelector.tsx  # 清單選擇器
│   │   │   ├── CreateListModal.tsx    # 建立清單 Modal
│   │   │   ├── RenameListModal.tsx    # 重命名 Modal
│   │   │   ├── DeleteListConfirm.tsx  # 刪除確認 Dialog
│   │   │   └── index.ts
│   │   ├── common/
│   │   │   ├── Toast.tsx        # Toast 通知組件
│   │   │   ├── AnimatedNumber.tsx # 數字動畫組件
│   │   │   └── ChartTooltip.tsx # 圖表提示框組件
│   │   ├── StockManager.tsx
│   │   ├── StockSearchInput.tsx  # 股票搜尋輸入元件
│   │   ├── TimeRangeSelector.tsx
│   │   ├── DashboardGrid.tsx
│   │   ├── ScreenshotButton.tsx # 截圖按鈕組件
│   │   ├── ThemeSettings.tsx
│   │   ├── ThemeGuide.tsx       # 主題設計指南
│   │   └── ErrorBoundary.tsx    # 錯誤邊界
│   ├── contexts/                 # React Context
│   │   ├── AppContext.tsx       # 應用設定
│   │   ├── ChartContext.tsx     # 圖表設定
│   │   ├── ToastContext.tsx     # Toast 通知
│   │   ├── VisualThemeContext.tsx # 視覺主題
│   │   └── StockListContext.tsx # 股票清單管理
│   ├── hooks/                    # Custom Hooks
│   │   ├── usePersistedState.ts # localStorage 持久化狀態
│   │   ├── useStockListReducer.ts # 清單狀態 Reducer
│   │   └── useStockSearch.ts    # 股票搜尋 Hook
│   ├── data/
│   │   └── stocks/              # 股票搜尋資料庫
│   │       ├── tw-listed.json   # 台股上市 (477 檔)
│   │       ├── tw-otc.json      # 台股上櫃 (100 檔)
│   │       ├── us-popular.json  # 美股熱門 (415 檔)
│   │       ├── jp-popular.json  # 日股熱門 (140 檔)
│   │       ├── hk-popular.json  # 港股熱門 (49 檔)
│   │       └── index.ts         # 資料匯出
│   ├── types/
│   │   ├── stockList.ts         # 清單型別定義
│   │   └── stockSearch.ts       # 搜尋型別定義
│   ├── utils/
│   │   ├── screenshot.ts        # 截圖工具函式（複製/下載）
│   │   ├── gridReorder.ts       # 拖曳排序對應觀察清單順序
│   │   ├── animations.ts        # 動畫配置與工具
│   │   └── migration.ts         # 資料遷移工具
│   ├── config/
│   │   └── chartTheme.ts        # 統一主題配置
│   ├── i18n/
│   │   └── translations.ts      # 多語言翻譯
│   ├── App.tsx                   # 根組件
│   └── main.tsx                  # 入口點
├── docs/                         # 📚 文件中心
│   ├── README.md                # 文件導航索引
│   ├── DOCUMENTATION_GUIDE.md   # 文件組織指南
│   ├── API.md                   # API 文件
│   ├── ARCHITECTURE.md          # 架構文件
│   ├── DEPLOYMENT.md            # 部署指南
│   ├── DEPLOYMENT_CONFIG.md     # 部署配置
│   ├── guides/                  # 使用指南（規劃中）
│   ├── development/             # 開發文件與規劃
│   ├── project-history/         # 專案歷史（按 Phase 組織）
│   │   ├── phases/              # Phase 1-3 工作日誌
│   │   ├── optimizations/       # 優化記錄
│   │   ├── deployments/         # 部署驗證
│   │   └── archive/             # 歸檔文件
│   ├── security/                # 安全文件
│   └── workflows/               # 工作流程 SOP
├── scripts/
│   └── security-check.sh        # 安全檢查腳本
├── package.json
├── vercel.json                   # Vercel 配置
├── README.md
└── README_EN.md
```

## ⚠️ 注意事項

### 免費託管服務限制

本專案的後端 API 使用 **Render Free Tier** 託管，有以下特性：

- **休眠機制**: 服務在 15 分鐘無活動後會進入睡眠狀態，喚醒需要 30-60 秒
- **維持運作**: 由 UptimeRobot 定時連線健康檢查，平常不會休眠（設定見 [外部監控文件](./docs/EXTERNAL_MONITORING_SERVICES.md)）
- **自動重試**: 前端已實施智能重試機制，會自動處理冷啟動情況
- **用戶體驗**: 後端啟動中時會顯示「服務可能正在啟動中」的友善提示

只有監控中斷或服務剛重啟時，才可能遇到喚醒等待。

## 📚 文件

### 快速導航

- **[📖 文件中心](./docs/README.md)** - 所有文件的中央導航與索引
- **[📋 文件組織指南](./docs/DOCUMENTATION_GUIDE.md)** - 如何組織和維護專案文件

### 技術文件

- **[API 文件](./docs/API.md)** - 完整的 API 端點說明
- **[架構文件](./docs/ARCHITECTURE.md)** - 系統架構與技術選型
- **[部署指南](./docs/DEPLOYMENT.md)** - Vercel + Render 部署設定
- **[部署配置](./docs/DEPLOYMENT_CONFIG.md)** - 環境變數與配置詳情

### 專案管理

- **[專案進度總結](./docs/project-history/PROJECT_PROGRESS_SUMMARY.md)** - Phase 1-3 完整記錄
- **[近期變更時間線](./docs/project-history/recent-changes-timeline.md)** - 最新功能與優化
- **[變更日誌](./CHANGELOG.md)** - 版本變更記錄
- **[開發路線圖](./ROADMAP.md)** - 未來規劃

### 開發資源

- **[開發文件](./docs/development/)** - 技術規劃與會議記錄
- **[專案歷史](./docs/project-history/)** - 按階段組織的工作日誌
  - [Phase 1: CI/CD + 測試基礎](./docs/project-history/phases/phase1/)
  - [Phase 2: 前端重構](./docs/project-history/phases/phase2/)
  - [Phase 3: 後端重構](./docs/project-history/phases/phase3/)
- **[安全文件](./docs/security/README.md)** - 安全審計與實作指南
- **[工作流程](./docs/workflows/)** - 分支管理與快速參考

### 貢獻指南

- **[貢獻指南](./CONTRIBUTING.md)** - 如何參與專案開發（規劃中）

## 🧪 測試

```bash
# 前端測試 (201 tests)
npm test

# 端對端測試（本機需已安裝 Chrome）
npm run test:e2e

# 後端測試 (286 tests)
cd backend && source venv/bin/activate
python -m pytest tests/ -v
```

測試覆蓋率：前端 85%+ / 後端 95.72%

## 🤝 貢獻

歡迎貢獻！請查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解如何參與專案開發。

## 📝 授權

本專案採用 MIT License - 詳見 [LICENSE](./LICENSE) 檔案

## 🙏 致謝

- 股票數據來源：[yfinance](https://pypi.org/project/yfinance/)
- 圖表庫：[Recharts](https://recharts.org/)
- 圖示：[Lucide Icons](https://lucide.dev/)
- 建構工具：[Vite](https://vitejs.dev/)

---

⭐ 如果您覺得這個專案有幫助，歡迎給個 Star！
