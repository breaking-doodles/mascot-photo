<p align="center">
  <img src="assets/logo/logo-mark.svg" alt="亂入中 Breaking Doodles" width="84" />
</p>

<h1 align="center">亂入中 Breaking Doodles｜吉祥物合照</h1>

<p align="center">
  給展覽觀眾用手機開，讓 Bezier 和 Clipdrop 亂入照片。<br />
  <strong>照片只留在手機裡，不會上傳。</strong>
</p>

<p align="center">
  <img alt="No upload" src="https://img.shields.io/badge/Photos-stay_on_device-40c2c2?style=flat-square" />
  <img alt="Vanilla JS" src="https://img.shields.io/badge/Frontend-ES_Modules-40c2c2?style=flat-square&logo=javascript&logoColor=white" />
  <img alt="No build" src="https://img.shields.io/badge/Build-not_needed-e35097?style=flat-square" />
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub_Pages-auto_deploy-2088FF?style=flat-square&logo=githubactions&logoColor=white" />
</p>

<p align="center">
  <a href="https://breaking-doodles.github.io/mascot-photo/"><strong>開啟吉祥物合照</strong></a>　·　
  <a href="#能做什麼">能做什麼</a>　·　
  <a href="#快速開始">快速開始</a>　·　
  <a href="#專案結構">專案結構</a>　·　
  <a href="#維護">維護</a>
</p>

| 首頁 | 貼文 3:4 | 限動 9:16 |
|:---:|:---:|:---:|
| <img src="docs/images/home.jpg" alt="首頁" width="240" /> | <img src="docs/images/post.jpg" alt="貼文版型" width="240" /> | <img src="docs/images/story.jpg" alt="限動版型" width="240" /> |

<p align="center"><sub>照片為示意圖</sub></p>

---

## 能做什麼

在青白漸層首頁按「開相機」或「從相簿選」。手機直拿時，點照片下方的縮圖換構圖，左右滑還有更多；橫拿時，照片在左、按鈕在右。

| | 功能 | 說明 |
|---|---|---|
| 📷 | **現場拍照** | 吉祥物即時疊在畫面上，可以切換前後鏡頭 |
| 🖼️ | **從相簿選** | 依版型自動置中裁切 |
| 📐 | **貼文／限動** | 預設貼文 3:4，也能選限動 9:16，拍完可換，不用重拍 |
| 🔤 | **移動字標** | 「亂入中」字標可以關閉，限動還能移到上方 |
| 🔀 | **14 種構圖** | 點縮圖就能換，拍照前後都可以，圖案避開中央的臉 |
| 📐 | **圖案大小** | 小、中、大三種，圖案往邊角收，不會擋到人 |
| 📍 | **圖案與標記位置** | 單隻 Bezier、單隻 Clipdrop 和兩款 Logo 各自記住選定的角落；關閉字標後，帳號能放在上、下各三個位置 |
| 💾 | **存照片** | 貼文 1080 × 1440、限動 1080 × 1920 的 JPEG，也能長按儲存 |
| 📤 | **分享** | 手機都有分享鈕，支援時直接分享，不支援時提示怎麼存圖再分享 |
| 🏷️ | **標記帳號** | 結果頁可選擇在照片加上 `@nyustdmd`，預設關閉；也附 IG、FB 連結 |
| 🟢 | **乖乖彩蛋** | 在首頁的吉祥物區 3 秒內連點 5 下，綠色乖乖就會跳出來保佑相機；再連點 5 下收回 |
| 🟢 | **404 彩蛋** | 在 404 頁點中間的「0」，它會變成乖乖，再被兩隻吉祥物吃掉。再點一次復原 |

> [!IMPORTANT]
> LINE、Facebook、Instagram 的內建瀏覽器不能下載，請長按照片儲存。手機即使只偵測到一顆鏡頭，也會顯示切換鈕。若切換後仍是原鏡頭，可以繼續拍照、再試一次，或改用 Safari、Chrome 開啟。無法開相機時也能從相簿選。

## 運作方式

```mermaid
flowchart LR
  A[開相機] --> C[疊上吉祥物]
  B[從相簿選] --> C
  C --> D[換構圖]
  D --> E[存在手機]
  D --> F[分享]
```

照片全程在手機的瀏覽器裡處理。頁面的安全設定（CSP `connect-src 'none'`）也禁止程式把資料傳出去。

---

## 快速開始

線上版直接開 https://breaking-doodles.github.io/mascot-photo/ 。要在自己電腦上改，需要 **Node.js 20 以上**，不用安裝套件。

```powershell
npm start    # 本機預覽，開啟 http://127.0.0.1:4189/mascot-photo/
npm test     # 執行檢查
```

---

## 專案結構

有 ★ 的是最常改的檔案。

```text
mascot-photo/
├── frames.js            # ★ 構圖清單、裁切與繪圖
├── camera.js            # 開關與切換鏡頭
├── snack.js             # 首頁乖乖彩蛋的連點計數
├── app.js               # 畫面切換、存檔與分享
├── index.html           # 頁面，含連結分享用的 meta 標籤
├── 404.html             # 找不到頁面
├── styles/              # 共用元件在 kit.css，合照版面在 tool.css
├── assets/              # 從 doodle-brand 複製的素材，不要直接改
├── fonts/               # 字型與授權
├── tests/               # 自動檢查
├── tools/preview.mjs    # 本機預覽
└── docs/SPEC.md         # 規格
```

**加新構圖**：在 `frames.js` 的 `frames`（貼文）、`storyFrames`（限動）和 `styles`（名稱，要墊底圖就加 `paint`）各加一筆，順序和素材要對應。每筆是「素材、中心 x、中心 y、寬度、角度、是否翻轉」，單位是成品像素。請避開中央臉部（水平 25%–75%、垂直貼文 18%–62%、限動 22%–60%）。限動圖案旋轉後也要留在 y 250–1670，避開 IG 介面。

**手機實測**：相機只能在 HTTPS 或本機網址使用，手機要用線上版測試。

---

## 維護

> [!WARNING]
> 合併到 `main` 會直接更新線上。請先開分支，再發 Pull Request。

- 上線前執行 `npm run brand:check`，確認素材和 `doodle-brand` 一致（兩個專案要放在同一層）。不一致時 GitHub 不會部署。
- 每天 09:27 GitHub 會自動同步素材並上線。404 範本有變時要手動改。
- 開發規則在 [`AGENTS.md`](AGENTS.md)。

## 授權

字型 Sarasa Mono TC 與 GenSekiGothic TW 採 SIL Open Font License 1.1，授權檔在 `fonts/`。
