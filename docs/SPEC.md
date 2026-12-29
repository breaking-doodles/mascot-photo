# 吉祥物合照規格

觀眾用手機開，讓 Bezier 和 Clipdrop「亂入」照片，再存檔或分享。**照片只留在手機裡，不上傳。**

## 流程
1. 首頁：一句說明、「開相機」、「從相簿選」，以及清楚的「照片只留在你的手機，不會上傳」。按下才要求相機權限。
2. 拍照：3:4 直式取景，吉祥物即時疊在上面；可切換前後鏡頭（只有一顆鏡頭就藏起來）、換構圖、拍照。前鏡頭預覽是鏡像，**成品和預覽看到的一致**，但吉祥物和字標不能反過來。
3. 結果：1080 × 1440 的 JPEG（品質 0.92）。「存照片」「分享」（支援 `navigator.canShare({files})` 才顯示）、「重拍」。結果頁也能換構圖。

## 構圖
- 至少 4 種，資料寫成清單（素材、位置、寬度、角度、是否翻轉），預覽和成品共用同一支繪圖程式，位置一致。
- 吉祥物從畫面邊緣探頭、疊在下方或角落，像真的亂入；中央臉部區域（x 25%–75%、y 18%–62%）不放圖案。兩隻吉祥物都要出現。可以加星芒、點線圓、對話框、箭頭。
- 下緣放「亂入中」中文字標和 Breaking Doodles 小字，淺底才看得清楚。遵守 Logo 規則：不變形、不改色、不旋轉。

## 必要細節
- `index.html` 加 CSP meta：`default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src 'none'; form-action 'none'`，用瀏覽器規則保證不上傳。
- 相機被拒絕、沒有相機、LINE／Facebook 內建瀏覽器不支援時，顯示看得懂的說明並引導「從相簿選」（`<input type="file" accept="image/*">`）。
- 相簿照片用 `createImageBitmap(file, { imageOrientation: "from-image" })`，失敗改用 `<img>`；置中裁切成 3:4，大照片不要當掉，選到不是圖片的檔案要提示。
- 離開拍照畫面、切到背景時停止鏡頭；回來要能繼續。快速切換鏡頭時舊的串流一定要關掉，不能外洩。
- `<video>` 要 `playsinline muted`。iPhone Safari 要能用。分享要在使用者點擊時立刻呼叫（先把 blob 準備好）。使用者取消分享不是錯誤。
- 320 px 寬到桌機都好用，按鈕至少 44 px，尊重 reduced-motion，狀態用 role=status。

## 檔案
`frames.js`（構圖清單、裁切計算、繪圖）、`camera.js`（鏡頭開關）、`app.js`、`index.html`、`styles/tool.css`、`tests/*.test.mjs`。
