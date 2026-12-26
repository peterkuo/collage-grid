# collage-grid 專案規則

此為獨立的 GitHub Pages 靜態 Web App「**Collage Grid（極簡相片拼圖與留白排版）**」。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文（台灣）溝通。

- 每次施工先依共用流程檢查規範更新、本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（先讀完第一層與第二層，絕不擅改真人原話與憲法）、`docs/RIGHTS.md` 與 Git 工作區；預設嚴格隔離不讀其他專案。
- **產品定位與 80/20 核心**：無廣告、無版型鎖訂閱、無強制浮水印的 2–9 張彈性網格相片拼圖工具；開箱即有 9 組本機 Canvas 2D 程序化範例場景（預設載入 4 張），支援比例、內距、留白、圓角、背景色（含透明／自訂／柔陰影）、拖曳構圖、縮放、旋轉、翻轉、交換、洗牌、復原、拖放匯入、一鍵高畫質匯出與分享。
- **Beta 階段備註**：版號沿用三位數（`version.js` 為 `v001`），頁首低調顯示 `v001 · Beta by TaiOne`。Beta 期間介面提供完整 `en` + `zh-TW` 雙語（並含 `de` / `ar` 關鍵標籤用於爆版與 RTL 測試），其餘 14 語系暫由英文備援；公開清單 `tools/directory-names.json` 已填齊全部 18 語系名稱。轉正移除 `Beta` 前須補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。
- **技術與 iOS Safari 紅線**：100% 純前端零後端、零執行期 CDN、零大型 AI 模型與 FFmpeg.wasm；匯入圖片自動安全降採樣至長邊 `1800px`，匯出面積上限鎖定 `13 MP`（避開 iOS Safari Canvas 16.7 MP 爆記憶體上限）；所有照片 100% 停留本機記憶體，絕不上傳。
- **分享歸類（R053）**：屬於「成果／互動／帶參數設定型」，主頁右下角常駐「分享」按鈕（支援原生檔案分享，不支援時複製摘要與 `#` 版型參數連結，絕不包含任何照片內容）。
- **版號與發布**：交付內容異動後先執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，跑 `node --test tools/verify.mjs` 驗收；本專案採 GH 發布員單線發布解耦模式，個別開發對話禁止自行 `gh repo create`。
