# 亂入中吉祥物合照

讓 Bezier 和 Clipdrop 亂入你的照片。

網址：https://breaking-doodles.github.io/mascot-photo/

## 怎麼用

按「開相機」並允許使用鏡頭，或按「從相簿選」。前鏡頭會像照鏡子一樣，照片置中裁成直式 3:4。拍照前後都能按「換構圖」。按「重拍」可回首頁重新拍照或選圖。

按「存照片」下載 1080 × 1440 的 JPEG（品質 0.92），手機也能長按成品儲存。支援檔案分享的裝置會顯示「分享」。網頁只在裝置上處理照片，不會上傳。若 LINE 或 Facebook 裡無法開相機，可改用 Safari、Chrome 或從相簿選。

## 本機預覽與檢查

使用 Node.js 20 以上，不用安裝套件或建置。

- 執行 `npm start`，開啟 http://127.0.0.1:4189/mascot-photo/ ，用 Ctrl+C 結束。手機實機測試請用 HTTPS 網址。
- 執行 `npm test` 檢查裁切、構圖、鏡頭切換、站內資源及分享標籤。
- 在主工作目錄執行 `npm run brand:check` 核對素材。在 `.worktrees/app` 請用 `node ../../../doodle-brand/tools/brand-check.mjs`。

## 怎麼改

- 文案和版面在 `index.html`、`styles/tool.css`，色票在 `styles/tokens.css`。
- `frames.js` 的 frames 每款是一組貼圖，依序由底往上畫。每筆填「素材名、中心 x、中心 y、寬度、順時針角度、是否水平翻轉」。以左上角為原點，單位為成品像素。請避開中央臉部區域（水平 25% 到 75%、垂直 18% 到 62%）。新增素材時同步設定 paths、ratios（高除以寬）和 brand-assets.json。品牌 SVG 從 doodle-brand 複製，請勿直接編輯。
- `camera.js` 管鏡頭串流，`app.js` 管畫面切換、讀圖、輸出與分享。
- 本機字型 Sarasa Mono TC 和 GenSekiGothic TW 的 OFL 1.1 授權檔放在 `fonts/`。
