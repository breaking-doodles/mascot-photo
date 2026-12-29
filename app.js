import { camera } from "./camera.js";
import { drawFrame, crop, formats, keepPhoto, loadArt, storyLabels } from "./frames.js";

const $ = selector => document.querySelector(selector);
const video = $("video");
const lens = camera(video);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const original = document.createElement("canvas");
let format = formats.post;
const status = $("[role=status]");
const fileInput = $("input");
const photo = $("#photo");
const save = $("#save");
const share = $("#share");
// LINE、Facebook、Instagram 的內建瀏覽器不能下載，點了反而會離開頁面，只能長按儲存。
const inApp = /\bLine\/|FBA[NV]|Instagram/i.test(navigator.userAgent);
let page = "home";
let facing = "user";
let frame = 0;
let tagged = false;
let label = 0;
let revision = 0;
let files;
let ready = false;
let multiple = false;

function layout() {
  return format === formats.story ? { ...format, labelY: storyLabels[label].y, shift: storyLabels[label].shift } : format;
}

function show(next, message = "") {
  revision++;
  page = next;
  lens.close();
  ready = false;
  if (save.href) URL.revokeObjectURL(save.href);
  save.removeAttribute("href");
  files = null;
  photo.removeAttribute("src");
  photo.hidden = save.hidden = share.hidden = true;
  video.hidden = next !== "camera";
  $("#home").hidden = next !== "home";
  $("#social").hidden = $("#tag").hidden = next !== "result";
  $("#label").hidden = next === "home" || format !== formats.story;
  $("#formats").hidden = $("#studio").hidden = next === "home";
  $("#open").hidden = $("#album").hidden = next !== "home";
  $("#shoot").hidden = next !== "camera";
  $("#shoot").disabled = true;
  $("#switch").hidden = next !== "camera" || !multiple;
  $("#back").hidden = $("#frame").hidden = next === "home";
  $("#back").textContent = next === "result" ? "重拍" : "返回";
  status.textContent = message;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (next === "camera") drawFrame(ctx, frame, layout());
}

function interrupted() {
  show("home", "相機已中斷，請再開一次或從相簿選。");
}

async function start() {
  show("camera", "正在開啟相機…");
  const current = revision;
  const devices = navigator.mediaDevices;
  if (!devices?.getUserMedia) {
    show("home", "這裡無法開相機，請用 Safari、Chrome 開啟或從相簿選。");
    return;
  }
  try {
    const mode = await lens.open(facing, interrupted);
    if (!mode || current !== revision) return;
    facing = mode;
    ready = true;
    $("#shoot").disabled = false;
    if (document.activeElement === document.body) $("#shoot").focus();
    status.textContent = "";
    const list = await devices.enumerateDevices?.().catch(() => []) ?? [];
    if (current !== revision) return;
    multiple = list.filter(device => device.kind === "videoinput").length > 1;
    $("#switch").hidden = !multiple;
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
  drawFrame(ctx, frame, layout(), tagged);
  canvas.toBlob(blob => {
    if (current !== revision) return;
    if (!blob) {
      status.textContent = "無法存檔，請換構圖再試一次。";
      return;
    }
    photo.src = save.href = URL.createObjectURL(blob);
    photo.hidden = false;
    save.hidden = inApp;
    status.textContent = inApp ? "請長按照片儲存。" : "也可以長按照片儲存。";
    files = [new File([blob], save.download, { type: blob.type })];
    share.hidden = !(navigator.share && navigator.canShare?.({ files }));
    // 原本按的按鈕已經藏起來，把焦點帶到下一步。
    if (document.activeElement === document.body) (save.hidden ? $("#back") : save).focus();
  }, "image/jpeg", .92);
}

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
$("#open").onclick = start;
$("#switch").onclick = () => {
  facing = facing === "user" ? "environment" : "user";
  start();
};
$("#shoot").onclick = () => {
  if (!ready || !video.videoWidth) return;
  keepPhoto(original, video, facing === "user");
  result();
};
for (const button of document.querySelectorAll("#formats button")) {
  button.onclick = () => {
    if (format === formats[button.value]) return;
    format = formats[button.value];
    $('#formats [aria-pressed="true"]').setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    canvas.height = format.height;
    $("#label").hidden = format !== formats.story;
    $("#studio").style.setProperty("--ratio", canvas.width / format.height);
    save.download = "breaking-doodles-" + button.value + ".jpg";
    if (page === "result") return result();
    drawFrame(ctx, frame, layout());
  };
}
$("#label").onclick = () => {
  label = (label + 1) % storyLabels.length;
  $("#label").textContent = "字標：" + storyLabels[label].name;
  if (page === "result") return result();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFrame(ctx, frame, layout());
};
$("#tag").onclick = () => {
  tagged = !tagged;
  $("#tag").setAttribute("aria-pressed", tagged);
  result();
};
$("#frame").onclick = () => {
  frame = (frame + 1) % format.frames.length;
  if (page === "result") return result();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFrame(ctx, frame, layout());
  status.textContent = "構圖 " + (frame + 1) + " / " + format.frames.length;
};
$("#back").onclick = () => {
  original.width = 0;
  show("home");
  $("#open").focus();
};
share.onclick = async () => {
  const current = revision;
  try {
    await navigator.share({ files });
  } catch (error) {
    if (current === revision && !["AbortError", "InvalidStateError"].includes(error.name)) status.textContent = "分享失敗，請先存照片。";
  }
};

function pause() {
  if (page === "camera") show("paused", "相機已暫停");
}
function resume() {
  if (page === "paused" && !document.hidden) start();
}
window.addEventListener("pagehide", pause);
window.addEventListener("pageshow", resume);
document.addEventListener("visibilitychange", () => document.hidden ? pause() : resume());

busy(true);
loadArt().then(() => busy(false)).catch(() => {
  status.textContent = "無法載入貼圖或字型，請重新整理。";
});
