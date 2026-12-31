// app.js 控制 index.html 的首頁、相機和結果頁。鏡頭交給 camera.js，照片和貼圖交給 frames.js。
// 目錄：畫面狀態與位置選單、縮圖與預覽、切換畫面、拍照與讀圖、按鈕事件、暫停與恢復。
import { camera } from "./camera.js";
import { drawFrame, crop, formats, sizes, styles, keepPhoto, loadArt } from "./frames.js";
import { tapSnack, SNACK_TEXT } from "./snack.js";

const $ = selector => document.querySelector(selector);
const video = $("video");
const lens = camera(video);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
// 這張畫布不顯示在頁面上。保留未裁切、未加貼圖的照片，換版型時才能重新取景。
const original = document.createElement("canvas");
let format = formats.post;
const status = $("[role=status]");
const fileInput = $("input");
const photo = $("#photo");
const save = $("#save");
const share = $("#share");
const duo = $(".duo");
const snack = $(".snack");
// LINE、Facebook、Instagram 的內建瀏覽器不能下載，點了反而會離開頁面，只能長按儲存。
const inApp = /\bLine\/|FBA[NV]|Instagram/i.test(navigator.userAgent);
function homeHint() {
  if (!inApp || status.textContent) return;
  if (!/\bLine\//i.test(navigator.userAgent)) {
    status.textContent = "想直接分享或下載，請用 Safari、Chrome 開啟。";
    return;
  }
  const link = document.createElement("a");
  const url = new URL(location.href);
  url.searchParams.set("openExternalBrowser", "1");
  link.href = url.href;
  link.textContent = "用瀏覽器開啟，才能分享和下載";
  status.append(link);
}

let page = "home";
let facing = "user";
let frame = 0;
let tagged = false;
let size = 1; // 預設「中」，太大容易擋到旁邊的人
const picked = new Map(); // 兩種版型各自記住字標位置
// 每次呼叫 show 都會換編號。等鏡頭或照片準備好時，先核對編號，避免舊結果蓋掉新畫面。
let revision = 0;
let files, canShare;
let ready = false;
// 首頁乖乖彩蛋的連點紀錄、顯示狀態，以及收回時要還原的原狀態節點。
let snackTaps = [];
let snackShown = false;
let savedStatus = [];

function label() {
  return picked.get(format) ?? 0;
}

function press(buttons, index) {
  buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
}

// 主角用構圖編號分開記位置，帳號則在所有構圖共用同一個位置。
const positions = {};
const panel = $("#positions");
const toggle = $("#position");
const corners = $("#corners");
const accounts = $("#accounts");

function setPanel(open) {
  panel.hidden = !open;
  toggle.setAttribute("aria-expanded", open);
  // 先恢復向下展開再量高度，橫拿時才知道下方還放不放得下。
  panel.classList.remove("above");
  if (open && matchMedia("(orientation: landscape)").matches && panel.getBoundingClientRect().bottom > innerHeight) {
    panel.classList.add("above");
  }
}

toggle.onclick = () => setPanel(panel.hidden);
document.addEventListener("click", event => {
  if (!panel.hidden && event.target !== toggle && !panel.contains(event.target)) setPanel(false);
});
document.addEventListener("keydown", event => {
  if (!panel.hidden && event.key === "Escape") {
    setPanel(false);
    toggle.focus();
  }
});

for (const group of [corners, accounts]) {
  for (const [value, name] of Object.entries({ tl: "左上", tc: "中上", tr: "右上", bl: "左下", bc: "中下", br: "右下" })) {
    if (group === corners && value.endsWith("c")) continue;
    const button = document.createElement("button");
    button.className = "kit-option";
    button.value = value;
    button.setAttribute("aria-label", name);
    button.onclick = () => {
      positions[group === corners ? frame : "account"] = value;
      page === "result" ? result() : preview();
    };
    group.append(button);
  }
}

// 同步按鈕的選取狀態並重畫整排縮圖。只有結果頁的縮圖會帶入照片。
function options() {
  const { corner, group = "Logo" } = styles[frame];
  corners.hidden = !corner;
  corners.querySelector("span").textContent = group;
  corners.setAttribute("aria-label", group);
  // 字標開著時，帳號跟著字標走，不能單獨移動。
  accounts.hidden = page !== "result" || !tagged || format.labels[label()].y !== null;
  $("#positions p").hidden = !corners.hidden || !accounts.hidden;
  for (const group of [corners, accounts]) {
    const selected = group === corners ? positions[frame] ?? styles[frame].corner : positions.account ?? "bc";
    for (const button of group.querySelectorAll("button")) button.setAttribute("aria-pressed", button.value === selected);
  }
  press([...$("#frames").children], frame);
  press([...$("#sizes").children], size);
  const names = format.labels.map(({ name }) => name);
  if ($("#labels").textContent !== names.join("")) {
    $("#labels").replaceChildren(...names.map((name, i) => {
      const button = document.createElement("button");
      button.className = "kit-option";
      button.textContent = name;
      button.onclick = () => {
        if (label() === i) return;
        picked.set(format, i);
        result();
      };
      return button;
    }));
  }
  press([...$("#labels").children], label());
  // 照片只縮一次，再分給每張縮圖，構圖多也不會卡。
  const base = document.createElement("canvas");
  // 照螢幕實際像素畫，不讓瀏覽器再放大或縮小，手機和電腦才都不會糊。
  base.height = Math.round(($("#frames canvas").clientHeight || 72) * devicePixelRatio);
  base.width = Math.round(base.height * 1080 / format.height);
  const baseCtx = base.getContext("2d");
  baseCtx.imageSmoothingQuality = "high";
  if (page === "result") baseCtx.drawImage(original, ...crop(original.width, original.height, format.height), 0, 0, base.width, base.height);
  for (const [i, { firstChild: thumb }] of [...$("#frames").children].entries()) {
    thumb.width = base.width;
    thumb.height = base.height;
    const small = thumb.getContext("2d");
    small.imageSmoothingQuality = "high";
    small.drawImage(base, 0, 0);
    small.scale(base.width / 1080, base.height / format.height);
    drawFrame(small, i, format, label(), page === "result" && tagged, sizes[size].scale, positions);
  }
}

// 相機畫面由下層的影片播放，這層畫布只畫貼圖和字標。
function preview() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFrame(ctx, frame, format, label(), false, sizes[size].scale, positions);
  options();
}

// 切換畫面時會關鏡頭、釋放舊照片網址。留在結果頁重做合照也會走這裡。
function show(next, message = "") {
  // 只是換選項時保留按鈕，畫面才不會跳動。
  const again = next === "result" && page === "result";
  revision++;
  if (page !== next) setPanel(false);
  page = next;
  $("main").dataset.page = next;
  $("main").classList.toggle("kit-stage", next === "home");
  lens.close();
  ready = false;
  if (save.href) URL.revokeObjectURL(save.href);
  save.removeAttribute("href");
  files = null;
  share.disabled = true;
  photo.removeAttribute("src");
  photo.hidden = true;
  if (!again) save.hidden = share.hidden = true;
  video.hidden = next !== "camera";
  $("#home").hidden = next !== "home";
  $("#open").hidden = $("#album").hidden = next !== "home";
  $("#bar").hidden = $("#studio").hidden = $("#frames").hidden = $("#size").hidden = next === "home";
  $("#social").hidden = $("#extras").hidden = next !== "result";
  $("#shoot").hidden = next !== "camera";
  $("#shoot").disabled = true;
  $("#switch").hidden = true;
  $("#back span").textContent = next === "result" ? "重拍" : "返回";
  if (!again) status.textContent = message;
  if (next === "home") {
    homeHint();
    if (snackShown && !message) {
      savedStatus = [...status.childNodes];
      status.textContent = SNACK_TEXT;
    }
  } else {
    snackTaps = [];
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (next === "camera") preview();
}

function interrupted() {
  show("home", "相機已中斷，請再開一次或從相簿選。");
}

async function start(target = facing) {
  show("camera", "正在開啟相機…");
  const current = revision;
  const devices = navigator.mediaDevices;
  if (!devices?.getUserMedia) {
    show("home", "這裡無法開相機，請用 Safari、Chrome 開啟或從相簿選。");
    return;
  }
  try {
    const mode = await lens.open(target, interrupted);
    if (!mode || current !== revision) return;
    const switching = target !== facing;
    const unchanged = switching && mode === facing;
    facing = mode;
    ready = true;
    $("#shoot").disabled = false;
    if (document.activeElement === document.body) $("#shoot").focus();
    status.textContent = unchanged ? "這個瀏覽器切不到另一顆鏡頭，請用 Safari、Chrome 開啟。" : "";
    // 手機可能只列出一顆鏡頭。觸控裝置和已經試過切換的人都能再試。
    if (switching || matchMedia("(pointer: coarse)").matches) {
      $("#switch").hidden = false;
      return;
    }
    const list = await devices.enumerateDevices?.().catch(() => []) ?? [];
    if (current !== revision) return;
    $("#switch").hidden = list.filter(device => device.kind === "videoinput").length < 2;
  } catch (error) {
    if (current !== revision) return;
    const reason = {
      NotAllowedError: "未取得相機權限",
      NotFoundError: "找不到相機",
    }[error.name] || "無法開啟相機";
    show("home", reason + "，請從相簿選，或用 Safari、Chrome 再試一次。");
  }
}

function result() {
  show("result", "正在準備照片…");
  const current = revision;
  const rect = crop(original.width, original.height, format.height);
  ctx.drawImage(original, ...rect, 0, 0, canvas.width, canvas.height);
  drawFrame(ctx, frame, format, label(), tagged, sizes[size].scale, positions);
  options();
  // 先把合照轉成檔案，按分享時就能趁瀏覽器還認得這次點擊，立刻叫出分享選單。
  canvas.toBlob(blob => {
    if (current !== revision) return;
    if (!blob) {
      status.textContent = "無法存檔，請換個構圖再試一次。";
      return;
    }
    photo.src = save.href = URL.createObjectURL(blob);
    photo.hidden = false;
    save.hidden = inApp;
    status.textContent = inApp ? "請長按照片儲存。" : "也可以長按照片儲存。";
    files = [new File([blob], save.download, { type: blob.type })];
    share.disabled = false;
    canShare = navigator.share && navigator.canShare?.({ files });
    share.hidden = !canShare && !inApp && !matchMedia("(pointer: coarse)").matches;
    // 原本按的按鈕已經藏起來，把焦點帶到下一步。
    if (document.activeElement === document.body) (save.hidden ? $("#back") : save).focus({ preventScroll: true });
  }, "image/jpeg", .92);
}

// 優先依照片記錄的方向讀圖。瀏覽器無法用這個方式解碼時，改用圖片元素。
async function readPhoto(file) {
  let image, url;
  try {
    try {
      image = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      image = new Image();
      image.src = url = URL.createObjectURL(file);
      await image.decode();
    }
    keepPhoto(original, image);
  } finally {
    image?.close?.();
    if (url) URL.revokeObjectURL(url);
  }
}

function busy(value) {
  $("#album").disabled = $("#open").disabled = value;
}

fileInput.onchange = async () => {
  const [file] = fileInput.files;
  // 清掉欄位，下一次選同一張照片也能觸發變更事件。
  fileInput.value = "";
  if (!file) return;
  if (file.type && !file.type.startsWith("image/")) {
    status.textContent = "請選擇圖片檔。";
    return;
  }
  busy(true);
  status.textContent = "正在讀取照片…";
  try {
    await readPhoto(file);
    result();
  } catch {
    status.textContent = "讀不到這張照片，請換一張 JPG 或 PNG。";
  } finally {
    busy(false);
  }
};

$("#album").onclick = () => fileInput.click();
$("#open").onclick = () => start();
duo.addEventListener("click", () => {
  if (page !== "home") return;
  const next = tapSnack(snackTaps, Date.now());
  snackTaps = next.taps;
  if (!next.triggered) return;
  snackShown = !snackShown;
  snack.hidden = !snackShown;
  if (snackShown) {
    savedStatus = [...status.childNodes];
    status.textContent = SNACK_TEXT;
  } else if (status.textContent === SNACK_TEXT) {
    status.replaceChildren(...savedStatus);
    savedStatus = [];
  }
});
$("#switch").onclick = () => start(facing === "user" ? "environment" : "user");
$("#shoot").onclick = () => {
  if (!ready || !video.videoWidth) return;
  keepPhoto(original, video, facing === "user");
  result();
};
for (const button of document.querySelectorAll("#formats button")) {
  button.onclick = () => {
    if (format === formats[button.value]) return;
    format = formats[button.value];
    press([...$("#formats").children], Object.values(formats).indexOf(format));
    // 改畫布高度會清空畫面。同步取景框比例和檔名後，要依目前頁面重畫。
    canvas.height = format.height;
    $("#studio").style.setProperty("--ratio", canvas.width / format.height);
    save.download = "breaking-doodles-" + button.value + ".jpg";
    if (page === "result") return result();
    preview();
  };
}
$("#tag").onclick = () => {
  tagged = !tagged;
  $("#tag").setAttribute("aria-pressed", tagged);
  result();
};
$("#frames").append(...formats.post.frames.map((_, i) => {
  const button = document.createElement("button");
  button.append(document.createElement("canvas"));
  button.setAttribute("aria-label", `構圖 ${i + 1}：${styles[i].name}`);
  button.title = styles[i].name;
  button.onclick = () => {
    if (frame === i) return;
    frame = i;
    // 選到邊上的縮圖時，把旁邊的也帶進來，看得出還可以滑。
    const list = $("#frames");
    list.scrollTo({ left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    page === "result" ? result() : preview();
  };
  return button;
}));
$("#sizes").append(...sizes.map(({ name }, i) => {
  const button = document.createElement("button");
  button.className = "kit-option";
  button.textContent = name;
  button.onclick = () => {
    if (size === i) return;
    size = i;
    page === "result" ? result() : preview();
  };
  return button;
}));
// 轉向或縮放後，縮圖大小會變，要照新的像素重畫。
let drawn = "";
window.addEventListener("resize", () => {
  if (page !== "camera" && page !== "result") return;
  if (!panel.hidden) setPanel(true);
  const now = $("#frames canvas").clientHeight + "@" + devicePixelRatio;
  if (now !== drawn) options();
  drawn = now;
});
$("#back").onclick = () => {
  original.width = 0;
  show("home");
  $("#open").focus();
};
share.onclick = async () => {
  if (!canShare) {
    status.textContent = inApp
      ? "這裡不能直接分享，請長按照片儲存，或用 Safari、Chrome 開啟這個網頁。"
      : "這個瀏覽器不能直接分享，請先存照片，再到 App 分享。";
    return;
  }
  const current = revision;
  try {
    await navigator.share({ files });
  } catch (error) {
    if (current === revision && !["AbortError", "InvalidStateError"].includes(error.name)) status.textContent = "分享失敗，請先存照片。";
  }
};

// 切到背景時只暫停正在用的相機，回到前景才重新開啟。
function pause() {
  setPanel(false);
  if (page === "camera") show("paused", "相機已暫停");
}
function resume() {
  if (page === "paused" && !document.hidden) start();
}
window.addEventListener("pagehide", pause);
window.addEventListener("pageshow", resume);
document.addEventListener("visibilitychange", () => document.hidden ? pause() : resume());

homeHint();
busy(true);
loadArt().then(() => busy(false)).catch(() => {
  status.textContent = "無法載入貼圖或字型，請重新整理。";
});
