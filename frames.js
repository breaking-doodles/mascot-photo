// frames.js 提供構圖和照片處理。app.js 的相機預覽、縮圖和成品共用 drawFrame。
// 目錄：貼文與限動構圖、底圖、版型與定位、照片裁切、素材與白邊、合成。
// frames、storyFrames 和 styles 用同一個編號對應。每組越晚畫的素材越靠上層。
// 每筆依序是素材、中心 x、中心 y、寬度、旋轉角度、是否左右翻轉。位置和寬度用成品像素。
export const frames = [
  [
    ["ring", 160, 1140, 490, 0, false],
    ["star", 920, 1010, 220, 0, false],
    ["bezier", 180, 1160, 470, -12, false],
    ["clip", 760, 1210, 680, 8, false],
  ],
  [
    ["bezier", 81, 335, 310, 70, false],
    ["star", 935, 111, 165, 0, false],
    ["clip", 797, 1170, 690, -15, true],
  ],
  [
    ["ring", 965, 420, 295, 0, false],
    ["clip", 196, 105, 445, 170, false],
    ["bezier", 866, 1150, 456, 14, true],
  ],
  [
    ["star", 145, 790, 184, 0, false],
    ["bezier", 225, 1140, 460, 8, true],
    ["clip", 1000, 405, 565, -90, false],
  ],
  // 相框
  [
    ["star", 935, 150, 170, 0, false],
    ["bezier", 122, 142, 232, -14, false],
    ["cross", 130, 1010, 70, 0, false],
    ["clip", 790, 1190, 600, -8, true],
  ],
  // 網點
  [
    ["beaded", 900, 1040, 250, 0, false],
    ["cross", 90, 960, 80, 0, false],
    ["bezier", 215, 1140, 400, -6, false],
    ["cross", 545, 985, 56, 0, false],
    ["clip", 770, 1200, 590, 5, false],
  ],
  // 箭頭
  [
    ["arrow", 135, 150, 170, 180, false],
    ["arrow", 945, 150, 170, 270, false],
    ["arrow", 110, 600, 130, 135, false],
    ["arrow", 970, 600, 130, 315, false],
    ["bezier", 200, 1130, 380, 12, false],
    ["arrow", 520, 1010, 150, 45, false],
    ["clip", 840, 1180, 560, -10, true],
  ],
  // 對話框
  [
    ["star", 940, 140, 180, 0, false],
    ["clip", 270, 1215, 500, 4, true],
    ["bubble", 385, 985, 460, 0, false],
    ["bezier", 890, 1135, 390, 10, true],
  ],
  // 大亂入
  [
    ["ring", 80, 130, 300, 0, false],
    ["clip", 130, 130, 330, 160, false],
    ["bezier", 968, 122, 246, 160, false],
    ["clip", 40, 640, 420, 80, true],
    ["bezier", 1010, 640, 300, -80, false],
    ["star", 550, 1030, 200, 0, false],
    ["bezier", 180, 1160, 380, -10, false],
    ["clip", 800, 1185, 600, 8, false],
  ],
  // 海報
  [
    ["star", 520, 1060, 210, 0, false],
    ["bezier", 230, 1110, 380, -8, false],
    ["clip", 790, 1130, 540, 6, false],
  ],
  // 只有 Bezier
  [
    ["star", 150, 150, 180, 0, false],
    ["bezier", 770, 1165, 520, 10, true],
  ],
  // 只有 Clipdrop
  [
    ["star", 930, 150, 180, 0, false],
    ["clip", 420, 1140, 740, -6, true],
  ],
  // 只有跑步小人 Logo
  [["mark", 860, 1125, 380, 0, false]],
  // 只有英文塗鴉 Logo
  [["lockup", 350, 1125, 644, 0, false]],
];

// 限動上下各留 250 像素給 IG 介面，貼圖旋轉後也要落在 y 250 到 1670 之間。
const storyFrames = [
  [
    ["ring", 160, 1380, 450, 0, false],
    ["star", 930, 1170, 190, 0, false],
    ["bezier", 175, 1388, 430, -12, false],
    ["clip", 770, 1370, 660, 8, false],
  ],
  [
    ["bezier", 81, 550, 310, 70, false],
    ["star", 935, 365, 165, 0, false],
    ["clip", 797, 1390, 680, -15, true],
  ],
  [
    ["ring", 965, 685, 295, 0, false],
    ["clip", 145, 336, 355, 178, false],
    ["bezier", 866, 1405, 450, 14, true],
  ],
  [
    ["star", 145, 1050, 184, 0, false],
    ["bezier", 200, 1390, 460, 8, true],
    ["clip", 1000, 660, 565, -90, false],
  ],
  // 相框
  [
    ["star", 930, 390, 170, 0, false],
    ["bezier", 124, 520, 230, -14, false],
    ["cross", 130, 1240, 70, 0, false],
    ["clip", 790, 1390, 600, -8, true],
  ],
  // 網點
  [
    ["beaded", 900, 1290, 250, 0, false],
    ["cross", 90, 1200, 80, 0, false],
    ["bezier", 215, 1360, 400, -6, false],
    ["cross", 545, 1230, 56, 0, false],
    ["clip", 770, 1405, 590, 5, false],
  ],
  // 箭頭
  [
    ["arrow", 125, 390, 160, 180, false],
    ["arrow", 955, 390, 160, 270, false],
    ["arrow", 110, 820, 130, 135, false],
    ["arrow", 970, 820, 130, 315, false],
    ["bezier", 200, 1362, 380, 12, false],
    ["arrow", 520, 1270, 150, 45, false],
    ["clip", 840, 1390, 560, -10, true],
  ],
  // 對話框
  [
    ["star", 940, 390, 170, 0, false],
    ["clip", 270, 1430, 500, 4, true],
    ["bubble", 385, 1225, 460, 0, false],
    ["bezier", 890, 1362, 390, 10, true],
  ],
  // 大亂入
  [
    ["ring", 80, 420, 300, 0, false],
    ["clip", 110, 480, 300, 100, false],
    ["bezier", 985, 440, 240, 160, false],
    ["clip", 40, 900, 420, 80, true],
    ["bezier", 1010, 900, 300, -80, false],
    ["star", 550, 1270, 200, 0, false],
    ["bezier", 180, 1370, 380, -10, false],
    ["clip", 800, 1395, 600, 8, false],
  ],
  // 海報
  [
    ["star", 520, 1290, 210, 0, false],
    ["bezier", 230, 1350, 380, -8, false],
    ["clip", 790, 1360, 540, 6, false],
  ],
  // 只有 Bezier
  [
    ["star", 150, 400, 180, 0, false],
    ["bezier", 770, 1405, 480, 10, true],
  ],
  // 只有 Clipdrop
  [
    ["star", 930, 400, 180, 0, false],
    ["clip", 420, 1400, 740, -6, true],
  ],
  // 只有跑步小人 Logo
  [["mark", 860, 1345, 380, 0, false]],
  // 只有英文塗鴉 Logo
  [["lockup", 350, 1345, 644, 0, false]],
];

// 每種構圖的名稱，和（選填）墊在吉祥物下面的底圖；貼文和限動共用。
export const styles = [
  { name: "下方夾擊" },
  { name: "左右探頭" },
  { name: "倒掛偷看" },
  { name: "側邊闖入" },
  { name: "相框", paint: border },
  { name: "網點", paint: halftone },
  { name: "箭頭" },
  { name: "對話框", text: "亂入!" },
  { name: "大亂入" },
  { name: "海報", paint: poster },
  { name: "只有 Bezier", corner: "br", group: "Bezier" },
  { name: "只有 Clipdrop", corner: "bl", group: "Clipdrop" },
  { name: "跑步小人 Logo", corner: "br" },
  { name: "英文塗鴉 Logo", corner: "bl" },
];

const teal = "#40c2c2";

// 青色粗框，裡面一圈白線，像拍貼機的相框。
function border(ctx, { height }, size) {
  const edge = 44 * size;
  const inner = [edge, edge, 1080 - edge * 2, height - edge * 2, 56];
  ctx.fillStyle = teal;
  ctx.beginPath();
  ctx.rect(0, 0, 1080, height);
  ctx.roundRect(...inner);
  // 外框和內框重疊的地方不填色，中央才看得到照片。
  ctx.fill("evenodd");
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 10 * size;
  ctx.beginPath();
  ctx.roundRect(...inner);
  ctx.stroke();
}

// 晶格網點：從上下兩端往中間變小，中央的臉不蓋到。形狀同 assets/shapes/halftone.svg。
function halftone(ctx, { height }, size) {
  const step = 40;
  ctx.fillStyle = teal;
  ctx.beginPath();
  for (let y = step / 2; y < height; y += step) {
    const top = 1 - y / (height * .18 * size);
    const bottom = (y - height * (1 - .38 * size)) / (height * .3 * size);
    const r = Math.min(1, Math.max(top, bottom)) * 30;
    if (r < 3) continue;
    for (let x = step / 2; x < 1080; x += step) {
      const k = r * .16;
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x + k, y - k, x + r, y);
      ctx.quadraticCurveTo(x + k, y + k, x, y + r);
      ctx.quadraticCurveTo(x - k, y + k, x - r, y);
      ctx.quadraticCurveTo(x - k, y - k, x, y - r);
    }
  }
  ctx.fill();
}

// 下方鋸齒青色塊加英文塗鴉，吉祥物站在前面。
function poster(ctx, { height, bottom, posterTop }, size) {
  const top = bottom - (bottom - posterTop) * size;
  const edge = offset => {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i <= 12; i++) ctx.lineTo(i * 90, top + offset + (i % 2 ? 0 : 62 * size));
    ctx.lineTo(1080, height);
    ctx.fill();
  };
  ctx.fillStyle = "#fff";
  edge(-16 * size);
  ctx.fillStyle = teal;
  edge(0);
  ctx.save();
  // 沿用剛畫的青色鋸齒邊界，讓英文塗鴉只出現在色塊裡。
  ctx.clip();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = .7;
  ctx.drawImage(images.letters, -30, top + 30, 1140, 1140 * 296 / 603);
  ctx.restore();
}

// 限動的上方和下方都在 IG 介面不會蓋到的範圍內。
export const formats = {
  post: {
    height: 1440, frames, accountY: 1340, top: 0, bottom: 1330, posterTop: 985,
    labels: [{ name: "下方", y: 1330 }, { name: "關閉", y: null }],
  },
  story: {
    height: 1920, frames: storyFrames, accountY: 1560, rounded: true, top: 250, bottom: 1540, posterTop: 1215,
    labels: [
      { name: "下方", y: 1540 },
      { name: "上方", y: 260, shift: [0, 0, 110, 0] }, // 第三組左上角有吉祥物，往右讓開
      { name: "關閉", y: null },
    ],
  },
};

// 圖案大小：原本的位置是「大」，縮小時往最近的邊或角落收，把中間讓給人。
export const sizes = [{ name: "小", scale: .5 }, { name: "中", scale: .75 }, { name: "大", scale: 1 }];

// 回傳縮放時固定不動的點。圖案中心到這個點的距離會跟著寬度一起縮短。
export function anchor(x, y, { height, top, bottom }) {
  return [
    x < 400 ? 0 : x > 680 ? 1080 : 540,
    y < height * .3 ? top : y > height * .55 ? bottom : y,
  ];
}

// 位置代號先上下（t、b），再左中右（l、c、r）。座標是圖案中心，寬高含白邊。
export function artPosition([key, x, y, width, angle, flip], format, size, corner, labelY) {
  const ratio = ratios[key];
  const radians = angle * Math.PI / 180;
  const c = Math.abs(Math.cos(radians)), s = Math.abs(Math.sin(radians));
  // 原圖每單位寬度，旋轉後的外框寬高。
  const w = c + s * ratio, h = s + c * ratio;
  // 單隻吉祥物換角落時，星芒要留在牠的對角。
  if (corner && key === "star") {
    if ((corner[1] === "l") === (x < 540)) x = 1080 - x;
    if (corner[0] === "t") y = format.top ? 1420 : 1200;
  } else if (corner && (corner[1] === "l") !== (x < 540)) {
    x = 1080 - x;
    if (key === "bezier" || key === "clip") {
      angle = -angle;
      flip = !flip;
    }
  }
  if (corner?.startsWith("t") && key !== "star") {
    // 限動上方字標從 260 開始，高 110，再空 12 像素，所以主角從 382 開始。
    const top = format.top ? (labelY === 260 ? 382 : 260) : 24;
    const face = format.height * (format.top ? .22 : .18);
    // 能放在臉上方就用整段高度，否則收進側邊。
    // 外框寬 246 加上側邊留白 24，剛好到臉部邊界 270。除以 w 換回旋轉前的圖寬。
    width = Math.max(246, Math.min(400, (face - top) / (h / w))) * size / w;
    x = corner === "tl" ? 24 + width * w / 2 : 1056 - width * w / 2;
    y = top + width * h / 2;
  } else {
    const [ax, ay] = anchor(x, y, format);
    x = ax + (x - ax) * size;
    y = ay + (y - ay) * size;
    width *= size;
  }
  return { x, y, width, height: width * ratio, angle, flip, bounds: { x, y, width: width * w, height: width * h } };
}

// 回傳帳號底板的左上角和寬高。若跟主角選到同一個上角，就排在主角外框下方。
export function accountPosition(format, position = "bc", textWidth, corner, logo) {
  const above = position.startsWith("t");
  const belowLogo = above && position === corner;
  const width = Math.min(textWidth + 64, belowLogo ? 210 : 400);
  const x = { l: 60, c: 540 - width / 2, r: 1020 - width }[position[1]];
  let y = above ? (format.top ? 260 : 60) : format.accountY;
  if (belowLogo) y = logo.y + logo.height / 2 + 12;
  return { x, y, width, height: 72 };
}

// 回傳原圖要取用的左上角 x、y 和寬、高，順序可直接傳給 drawImage。
export function crop(width, height, outputHeight = 1440) {
  const w = Math.min(width, height * 1080 / outputHeight);
  const h = w * outputHeight / 1080;
  return [(width - w) / 2, (height - h) / 2, w, h];
}

// 先留完整畫面，換版型才不會裁掉原本能看到的部分。
export function keepPhoto(canvas, source, mirror = false) {
  const width = source.videoWidth || source.naturalWidth || source.width;
  const height = source.videoHeight || source.naturalHeight || source.height;
  // 長邊最多留 2560 像素，減少大照片占用的記憶體。小圖維持原尺寸。
  const scale = Math.min(1, 2560 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 只翻轉前鏡頭拍到的照片。貼圖和字標稍後才畫，文字才不會反過來。
  if (mirror) ctx.setTransform(-1, 0, 0, 1, canvas.width, 0);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  ctx.restore();
}

// 這裡存的是高度除以寬度。Logo 用加白邊後的比例，原圖比例另存在 logoRatios。
export const ratios = { clip: 124/277, bezier: 149/171, star: 190/178, ring: 1, beaded: 1, cross: 1, arrow: 1, bubble: 64/260, mark: .964, lockup: .573 };
// 這兩個 Logo 去背做成貼紙：沿外形留一圈白邊，寬度含白邊。
const logoRatios = { mark: 273/284, lockup: 334/603 };
const paths = {
  bezier: "mascots/bezier-sticker",
  clip: "mascots/clipdrop-sticker",
  ring: "shapes/ring-dotted-pink",
  star: "shapes/starburst",
  beaded: "shapes/ring-beaded",
  cross: "shapes/cross",
  arrow: "shapes/arrow-diagonal",
  bubble: "shapes/bubble",
  mark: "logo/logo-mark",
  lockup: "logo/lockup-en",
  letters: "logo/wordmark-en",
  logo: "logo/wordmark-zh",
};
const caption = "Breaking Doodles";
export const account = "@nyustdmd";
const font = '700 32px "Sarasa Mono TC"';
const images = {};

// Safari 對 SVG 呼叫 decode() 可能失敗，改等 onload。
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("圖案載入失敗：" + src));
    image.src = src;
  });
}

// 沿外形往外長一圈白邊，再把裡面的空隙補白，灰色細線在花的背景上才看得清楚。
function sticker(image, ratio, width) {
  const scale = 2, edge = 14 * scale;
  const w = width * scale - edge * 2, h = w * ratio;
  const canvas = document.createElement("canvas");
  canvas.width = w + edge * 2;
  canvas.height = Math.round(h + edge * 2);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  // 沿圓周往不同方向多畫幾次，再把有圖的地方填白，就能做出一圈白邊。
  for (let i = 0; i < 48; i++) {
    const angle = i * Math.PI / 24;
    ctx.drawImage(image, edge + Math.cos(angle) * (edge - 2), edge + Math.sin(angle) * (edge - 2), w, h);
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 從四邊往內找真正的外面，找不到的透明點就是被包住的空隙。
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width: cols, height: rows } = pixels;
  const outside = new Uint8Array(cols * rows);
  const queue = [];
  const visit = at => {
    // 每個像素有紅、綠、藍、透明度四個值。第四個值超過一半就當作邊界。
    if (outside[at] || data[at * 4 + 3] > 127) return;
    outside[at] = 1;
    queue.push(at);
  };
  for (let x = 0; x < cols; x++) { visit(x); visit((rows - 1) * cols + x); }
  for (let y = 0; y < rows; y++) { visit(y * cols); visit(y * cols + cols - 1); }
  while (queue.length) {
    const at = queue.pop(), x = at % cols;
    if (x) visit(at - 1);
    if (x < cols - 1) visit(at + 1);
    if (at >= cols) visit(at - cols);
    if (at < cols * (rows - 1)) visit(at + cols);
  }
  for (let at = 0; at < outside.length; at++) {
    if (!outside[at] && data[at * 4 + 3] < 128) data.fill(255, at * 4, at * 4 + 4);
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(image, edge, edge, w, h);
  return canvas;
}

// 先等素材載入並做好兩張 Logo 貼紙，app.js 才開放拍照和選圖。
export async function loadArt() {
  const loading = Object.entries(paths).map(async ([key, path]) => {
    images[key] = await loadImage("assets/" + path + ".svg");
  });
  await Promise.all([...loading, document.fonts.load(font, caption + account + "亂入!").catch(() => {})]);
  images.mark = sticker(images.mark, logoRatios.mark, 380);
  images.lockup = sticker(images.lockup, logoRatios.lockup, 644);
}

// 在現有畫面上依序疊底圖、貼圖和字標。label 是選項編號，size 是縮放倍率。
export function drawFrame(ctx, index, format = formats.post, label = 0, tagged = false, size = 1, positions = {}) {
  const { frames, labels, rounded } = format;
  const { y: labelY, shift } = labels[label];
  const { paint, text, corner: initial } = styles[index];
  const corner = positions[index] ?? initial;
  let logo;
  paint?.(ctx, format, size);
  for (const item of frames[index]) {
    const [key, , , width] = item;
    const art = artPosition(item, format, size, corner, labelY);
    if (corner && key !== "star") logo = art.bounds;
    const image = images[key];
    const height = width * ratios[key];
    // 每張貼圖各自儲存和還原座標系統，旋轉或翻轉才不會影響下一張。
    ctx.save();
    ctx.translate(art.x, art.y);
    const scale = art.width / width;
    ctx.scale(scale, scale);
    ctx.rotate(art.angle * Math.PI / 180);
    ctx.scale(art.flip ? -1 : 1, 1);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    if (key === "bubble") {
      // 對話框本體在圖的上半，字要對齊本體而不是尾巴。
      ctx.font = font.replace("32px", "64px");
      ctx.fillStyle = "#414141";
      ctx.fillText(text, -ctx.measureText(text).width / 2, -height / 2 + height * 25 / 64 + 23);
    }
    ctx.restore();
  }
  ctx.font = font;
  if (labelY === null) {
    if (tagged) drawAccount(ctx, accountPosition(format, positions.account, ctx.measureText(account).width, corner, logo));
    return;
  }
  const left = shift?.[index] ?? 0;
  ctx.fillStyle = "#f6f8f7";
  if (rounded) {
    ctx.beginPath();
    ctx.roundRect(245 + left, labelY, 590, 110, 32);
    ctx.fill();
  } else {
    ctx.fillRect(0, labelY, 1080, 110);
  }
  ctx.drawImage(images.logo, 293 + left, labelY + 19, 197, 197 * 151 / 413);
  ctx.fillStyle = "#414141";
  ctx.fillText(caption, 527 + left, labelY + (tagged ? 48 : 67));
  if (tagged) {
    ctx.fillStyle = "#006f73";
    ctx.fillText(account, 527 + left, labelY + 89);
  }
}

// 關掉字標但仍要標記帳號時，只留一塊剛好放得下帳號的底板。
function drawAccount(ctx, { x, y, width, height }) {
  ctx.fillStyle = "#f6f8f7";
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 24);
  ctx.fill();
  ctx.fillStyle = "#006f73";
  ctx.fillText(account, x + 32, y + 47, width - 64);
}
