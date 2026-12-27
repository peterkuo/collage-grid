# collage-grid 專案交接

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**（嚴守新 App 首發 GH 單線解耦規範，本開發對話未執行 `gh repo create`、未推送 GitHub、未修改 `webApps` 公開清單）。

## 目標與使用情境
- Top 100 公投榜 #039｜攝影設計與繪畫工藝：**極簡相片拼圖與留白排版 Collage Grid**（對標 Layout / PicCollage / Moldiv）。
- 全裝置響應式純靜態工具（桌機雙欄工作室 `1280×800`＋手機分頁抽屜與底部拇指熱區 `390×844`）。
- 80/20 核心：2–9 張彈性網格、自由調整比例／內距／外留白／圓角／背景色（含透明、自訂色與柔陰影）、直接點擊畫布縮放／拖曳構圖／旋轉／翻轉／替換／交換／移除、拖放匯入、復原、一鍵高畫質匯出（PNG/JPEG/WebP, 1×/2×/3×）與分享。
- 開箱即載入 4 張（可切換 2–9 張）本機程序化極簡攝影感範例，0.1 秒即可互動體驗。

## 使用者已確認的偏好、專案例外及原因
- 使用者明確授權本對話一次完成實作、自動化測試驗收、本機 Git 首次提交、填妥多語目錄名稱與交接文件、登記 Local 清單並釋放鎖。
- **Beta 標記**：`version.js` 維持標準三位數 `const RELEASE = 'v001';`，頁首低調顯示 `v001 · Beta by TaiOne`（`dir="ltr"` 純文字不可點擊），供公開清單同步標記 `Beta`。
- **Beta 期語系範圍**：UI 提供完整 `en` 與 `zh-TW`（並附 `de` / `ar` 關鍵標籤供長字與 RTL 檢查），其餘 14 語系暫由英文備援；`tools/directory-names.json` 已填妥全部 **18 語系**公開名稱。
- **R053 分享歸類**：屬於「成果／互動／帶參數設定型」，主頁 Export Dock 旁設「分享」按鈕，優先透過原生 `navigator.share` 分享成品圖檔，降級時複製可讀摘要＋`#` 版型參數連結（絕不含照片資料）。

## 檔案分工、資料保存、版本與快取機制
- `layouts.js`：2–9 張（共 51 種）幾何網格定義、像素級均勻內距／外留白求解器、13 MP 安全畫布面積上限與覆蓋裁切運算。
- `samples.js`：9 組 Muji / Kinfolk 氣質 Canvas 2D 程序化範例場景（微粒質感、零外部素材）。
- `app.js`：狀態管理、iOS Safari 安全降採樣匯入（長邊 ≤ `1800px`）、畫布繪製與拖曳／滾輪互動、復原堆疊、匯出與分享、URL `#` 參數還原、雙語與錯誤逃生出口。
- `localStorage`：僅保存語言（`collage-grid.language`）與排版偏好（`collage-grid.settings`，含 `schemaVersion: 1`），`try/catch` 包裝並驗證欄位範圍；照片只存當次記憶體，不落盤、不上傳。
- `sw.js`：瀏覽器自動查版與主畫面獨立版手動更新快取隔離（完整涵蓋 `layouts.js`、`samples.js`、`icons/`、`offline.html`、`LICENSE`）。

## 單檔離線版產生與驗收、授權和素材來源
- 以 `node tools/prepare-preview.mjs` 準備 `v001` 與內聯單檔 `offline.html`（無外部執行期依賴；僅白名單保留 `#feedback` 與 `#otherApps` 兩個主動點擊才連線的連結）。
- `LICENSE` 為標準 MIT License（`© 2026 TaiOne`），詳細來源見 `docs/RIGHTS.md`。

## 本次更新的通用偏好與範本同步狀態
- 初始化自本機 `webapp-kit`（2026-12-26），保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 規則快照。
- `tools/verify.mjs` 新增重複 `id` 檢查、2–9 張版型零重疊與面積完整度測試、`13 MP` 安全上限測試與 `#otherApps` 精確白名單。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local 清單 (`catalog.mjs`)**：已登記 `collage-grid`（詳見完成回報）。
- **GitHub 公開 `webApps` 目錄**：**尚未登記（待 GH 發布員單線處理）**。
- `tools/directory-names.json`：18 語系已填妥並通過 `validateDirectoryNames` 驗證。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址（待 GH 發布員執行）
- **預定儲存庫**：`peterkuo/collage-grid`（Public，分支 `main`）
- **預定 Pages 來源**：`main` 根目錄
- **預定正式網址**：`https://peterkuo.github.io/collage-grid/`
- **GoatCounter 統計路徑**：`/collage-grid/`（`https://taione.goatcounter.com/count`，僅正式站連線觸發）
- **建議英文 About**：`Minimalist watermark-free 2–9 photo collage grid maker with custom spacing, rounded corners, aspect ratios, and instant high-res export.`
- **公開清單建議分類與標記**：攝影設計／繪畫工藝（無 `data-region` 硬地區標記；加低調 `Beta` 標籤）
- **建議單行簡介草稿**：
  - 繁中：`無廣告零浮水印的 2–9 張相片拼圖，自由調比例、留白、圓角與背景色，一鍵匯出高畫質圖。`
  - EN：`Watermark-free 2–9 photo grid maker with custom ratio, margin, corners, background, and high-res export.`

## 如何查核線上版本與本機待發布內容
- 目前僅完成本機 `main` 首次提交，尚無 `origin` 遠端；待 GH 發布員建倉、推送、啟用 Pages、確認 `version.js` 為 `v001` 並投遞 `directory-queue`。

## 統計、搜尋驗證及索引狀態
- GoatCounter `/collage-grid/` 已嵌入並通過 `verify.mjs` 模擬驗證（排除本機、iframe、離線與私人參數）。
- Google Search Console 尚未設定（待正式發布後逐案決定）。

## 已測項目與結果、實機待測項目
- **已完成自動化驗證（2026-12-26）**：
  - `node --check`（全部 9 支前端 JS）：PASS，零語法錯誤。
  - `node tools/prepare-preview.mjs`：`v001` 與 `offline.html` 建置成功。
  - `node --test tools/verify.mjs`：**21 / 21 PASS**（含 18 語系基礎鍵、`directory-names.json` 18 語系檢查、無重複 `id`、無孤兒控件、`layouts.js` 2–9 張共 51 種版型零重疊／面積完整／13 MP 安全上限、SW 快取隔離、GoatCounter `/collage-grid/` 模擬、離線白名單 `#feedback` + `#otherApps`）。
  - `node ../webapp-kit/tools/stability-lint.mjs collage-grid`：**0 error, 0 warn**。
  - 無頭 Edge（CDP）雙視窗 E2E 與幾何檢核：**PASS** — 桌機 `1280×800` 與手機 `390×844` 零 `console.error` / `pageerror` / 水平溢位 / 遮擋 / 過小觸控鈕；走通 4:5 比例（`1920×2400`）、內距／留白／圓角滑桿、透明背景、柔陰影、單格旋轉／翻轉／縮放／交換／移除／復原、載入 9 張範例、隨機洗牌、PNG 匯出、分享複製摘要與連結、說明彈窗（`v=v001` 回報連結）、損毀 `localStorage` 容錯重載、`en`/`zh-TW`/`de`/`ar`（RTL）及 `file://` 實開 `offline.html`。暫存驗證腳本與截圖已於測後刪除。
- **實機待測項目**：iPhone / iPad Safari（高畫素多圖與 HEIC 匯入、加入主畫面與手動更新、離線單檔開啟、原生檔案分享）、Android Chrome（安裝與分享）。

## 已知限制與下一步
1. **待 GH 發布員單線執行**：建立 `peterkuo/collage-grid`、推送 `main`、啟用 Pages、驗證正式站 `v001` 與 `/collage-grid/` 統計、投遞 `directory-queue`（含 `Beta` 標記）。
2. **轉正前待補**：補齊其餘 14 語系完整 UI 翻譯、iPhone / iPad Safari 與 Android Chrome 實機測試（含高畫素多圖匯入、HEIC 相容性、主畫面安裝與手動更新、離線單檔開啟）、並通過 5 角色黑盒假人驗貨（Persona QA）。
3. **本機預覽服務**若於 4417 埠未啟動，執行 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs` 後再 `--refresh`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:46:24.062Z
- **GitHub 儲存庫**：https://github.com/peterkuo/collage-grid（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/collage-grid/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs collage-grid --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 修繕紀錄（v002，2026-12-27）
- 修復桌機右側 `.inspector-scroll` 內容超出首屏導致 `.export-dock` 遮蔽 `#swatchStrip` 與 `.bg-extras`：最佳化桌機 (`min-width: 861px`) 欄位間距與控件高度並補 `scroll-padding-bottom`，使 8 顆色票、透明/陰影與匯出格式/尺寸全數露出（`swOk: 8/8`, `exportOpts.bottom: 715 < dock.top: 728`）。
- 補齊 `#toast:not(:popover-open) { display: none; }` 修復 R098/R154 `popover-overrides-hidden` ERROR。
- 將 `#language` 收進「？」說明彈窗頂端（R100/R127），修正 `t()` fallback 避免暴露 raw key（R095）。
- 驗收：`tools/prepare-preview.mjs`（v002＋`offline.html`）、`tools/verify.mjs`（21/21 PASS）、`stability-lint.mjs collage-grid`（0 error / 0 warn）、`stability-smoke.mjs collage-grid`（8/8 gates PASS）。
