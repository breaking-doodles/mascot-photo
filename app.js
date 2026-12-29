import { camera } from "./camera.js";
import { drawFrame, drawPhoto, frames, loadArt } from "./frames.js";

const $ = selector => document.querySelector(selector);
const video = $("video");
const lens = camera(video);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const original = document.createElement("canvas");
original.width = canvas.width;
original.height = canvas.height;
const status = $("[role=status]");
const fileInput = $("input");
const photo = $("#photo");
const save = $("#save");
const share = $("#share");
let page = "home";
let facing = "user";
let frame = 0;
let revision = 0;
let files;
let ready = false;
let multiple = false;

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
  $("#home").hidden = next !== "home";
  $("#studio").hidden = next === "home";
  $("#open").hidden = $("#album").hidden = next !== "home";
  $("#shoot").hidden = next !== "camera";
  $("#shoot").disabled = true;
  $("#switch").hidden = next !== "camera" || !multiple;
  $("#back").hidden = $("#frame").hidden = next === "home";
  $("#back").textContent = next === "result" ? "重拍" : "返回";
  status.textContent = message;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (next !== "home") drawFrame(ctx, frame);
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
  // 保留沒有貼圖的底片，換構圖時不必重新解碼。
  ctx.drawImage(original, 0, 0);
  drawFrame(ctx, frame);
  canvas.toBlob(blob => {
    if (current !== revision) return;
    if (!blob) {
      status.textContent = "無法存檔，請換構圖再試一次。";
      return;
    }
    photo.src = save.href = URL.createObjectURL(blob);
    photo.hidden = save.hidden = false;
    status.textContent = "也可以長按照片儲存。";
    files = [new File([blob], save.download, { type: blob.type })];
    share.hidden = !(navigator.share && navigator.canShare?.({ files }));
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
    drawPhoto(original.getContext("2d"), image);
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
  drawPhoto(original.getContext("2d"), video, facing === "user");
  result();
};
$("#frame").onclick = () => {
  frame = (frame + 1) % frames.length;
  if (page === "result") return result();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFrame(ctx, frame);
  status.textContent = "構圖 " + (frame + 1) + " / " + frames.length;
};
$("#back").onclick = () => {
  original.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  show("home");
  $("#open").focus();
};
share.onclick = async () => {
  try {
    await navigator.share({ files });
  } catch (error) {
    if (error.name !== "AbortError") status.textContent = "分享失敗，請先存照片。";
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
