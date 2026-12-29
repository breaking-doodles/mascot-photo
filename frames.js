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
];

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
];

// 限動的上方和下方都在 IG 介面不會蓋到的範圍內。
export const formats = {
  post: {
    height: 1440, frames, accountY: 1340,
    labels: [{ name: "下方", y: 1330 }, { name: "關閉", y: null }],
  },
  story: {
    height: 1920, frames: storyFrames, accountY: 1560, rounded: true,
    labels: [
      { name: "下方", y: 1540 },
      { name: "上方", y: 260, shift: [0, 0, 110, 0] }, // 第三組左上角有吉祥物，往右讓開
      { name: "關閉", y: null },
    ],
  },
};

export function crop(width, height, outputHeight = 1440) {
  const w = Math.min(width, height * 1080 / outputHeight);
  const h = w * outputHeight / 1080;
  return [(width - w) / 2, (height - h) / 2, w, h];
}

// 先留完整畫面，換版型才不會裁掉原本能看到的部分。
export function keepPhoto(canvas, source, mirror = false) {
  const width = source.videoWidth || source.naturalWidth || source.width;
  const height = source.videoHeight || source.naturalHeight || source.height;
  const scale = Math.min(1, 2560 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (mirror) ctx.setTransform(-1, 0, 0, 1, canvas.width, 0);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  ctx.restore();
}

export const ratios = { clip: 124/277, bezier: 149/171, star: 190/178, ring: 1 };
const paths = {
  bezier: "mascots/bezier-sticker",
  clip: "mascots/clipdrop-sticker",
  ring: "shapes/ring-dotted-pink",
  star: "shapes/starburst",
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

export async function loadArt() {
  const loading = Object.entries(paths).map(async ([key, path]) => {
    images[key] = await loadImage("assets/" + path + ".svg");
  });
  await Promise.all([...loading, document.fonts.load(font, caption + account).catch(() => {})]);
}

export function drawFrame(ctx, index, { frames, labels, rounded, accountY } = formats.post, label = 0, tagged = false) {
  const { y: labelY, shift } = labels[label];
  for (const [key, x, y, width, angle, flip] of frames[index]) {
    const image = images[key];
    const height = width * ratios[key];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * Math.PI / 180);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();
  }
  ctx.font = font;
  if (labelY === null) {
    if (tagged) drawAccount(ctx, accountY);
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
function drawAccount(ctx, y) {
  const width = ctx.measureText(account).width;
  ctx.fillStyle = "#f6f8f7";
  ctx.beginPath();
  ctx.roundRect(540 - width / 2 - 32, y, width + 64, 72, 24);
  ctx.fill();
  ctx.fillStyle = "#006f73";
  ctx.fillText(account, 540 - width / 2, y + 47);
}
