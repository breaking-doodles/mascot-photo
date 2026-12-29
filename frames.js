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

export function crop(width, height) {
  const w = Math.min(width, height * .75);
  const h = w * 4 / 3;
  return [(width - w) / 2, (height - h) / 2, w, h];
}

export function drawPhoto(ctx, source, mirror = false) {
  const rect = crop(source.videoWidth || source.naturalWidth || source.width,
                    source.videoHeight || source.naturalHeight || source.height);
  ctx.save();
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1080, 1440);
  if (mirror) ctx.setTransform(-1, 0, 0, 1, 1080, 0);
  ctx.drawImage(source, ...rect, 0, 0, 1080, 1440);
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
  await Promise.all([...loading, document.fonts.load(font, caption).catch(() => {})]);
}

export function drawFrame(ctx, index) {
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
  ctx.fillStyle = "#f6f8f7";
  ctx.fillRect(0, 1330, 1080, 110);
  ctx.drawImage(images.logo, 293, 1349, 197, 197 * 151 / 413);
  ctx.font = font;
  ctx.fillStyle = "#414141";
  ctx.fillText(caption, 527, 1397);
}
