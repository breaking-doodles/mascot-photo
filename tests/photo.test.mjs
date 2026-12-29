import { test } from "node:test";
import assert from "node:assert/strict";
import { accountPosition, artPosition, anchor, crop, formats, ratios, sizes, styles, keepPhoto } from "../frames.js";
import { camera } from "../camera.js";

test("橫幅、直幅與原比例都置中裁切", () => {
  assert.deepEqual(crop(4000, 3000), [875, 0, 2250, 3000]);
  assert.deepEqual(crop(900, 1600), [0, 200, 900, 1200]);
  assert.deepEqual(crop(1080, 1440), [0, 0, 1080, 1440]);
});

test("限動橫幅、直幅與原比例都置中裁切", () => {
  assert.deepEqual(crop(4000, 3000, 1920), [1156.25, 0, 1687.5, 3000]);
  assert.deepEqual(crop(900, 2000, 1920), [0, 200, 900, 1600]);
  assert.deepEqual(crop(1080, 1920, 1920), [0, 0, 1080, 1920]);
});

test("底片保留完整比例，長邊最多 2560", () => {
  const ctx = { save() {}, restore() {}, fillRect() {}, drawImage() {} };
  const canvas = { getContext: () => ctx };
  keepPhoto(canvas, { videoWidth: 3840, videoHeight: 2160 });
  assert.deepEqual([canvas.width, canvas.height], [2560, 1440]);
  keepPhoto(canvas, { width: 600, height: 800 });
  assert.deepEqual([canvas.width, canvas.height], [600, 800]);
});

test("兩種版型至少四組，素材一一對應", () => {
  const names = frame => frame.map(([name]) => name);
  assert.ok(formats.post.frames.length >= 4);
  assert.deepEqual(formats.story.frames.map(names), formats.post.frames.map(names));
  assert.equal(styles.length, formats.post.frames.length);
  assert.equal(new Set(styles.map(({ name }) => name)).size, styles.length);
});

for (const [type, top, bottom] of [["post", .18, .62], ["story", .22, .60]]) {
  test(type + " 主角都在，旋轉後仍避開臉部並留在安全區", () => {
    const { frames, height: outputHeight, labels } = formats[type];
    if (type === "story") assert.ok(labels[0].y >= 1152 && labels[0].y + 110 <= 1670);
    // 單隻吉祥物和單一 Logo 的構圖，主角只能有一個；其他構圖兩隻都要在。
    const solo = { "只有 Bezier": "bezier", "只有 Clipdrop": "clip", "跑步小人 Logo": "mark", "英文塗鴉 Logo": "lockup" };
    for (const [i, frame] of frames.entries()) {
      const stars = [...new Set(frame.map(([name]) => name).filter(name => ["bezier", "clip", "mark", "lockup"].includes(name)))].sort();
      assert.deepEqual(stars, solo[styles[i].name] ? [solo[styles[i].name]] : ["bezier", "clip"]);
      for (const { scale } of sizes) for (const [name, x0, y0, width0, angle] of frame) {
        const [ax, ay] = anchor(x0, y0, formats[type]);
        const x = ax + (x0 - ax) * scale, y = ay + (y0 - ay) * scale, width = width0 * scale;
        const radians = angle * Math.PI / 180;
        const c = Math.abs(Math.cos(radians));
        const s = Math.abs(Math.sin(radians));
        const height = width * ratios[name];
        const dx = (c * width + s * height) / 2;
        const dy = (s * width + c * height) / 2;
        assert.ok(x + dx <= 270 || x - dx >= 810 ||
          y + dy <= outputHeight * top || y - dy >= outputHeight * bottom, name + " " + x);
        if (type === "story") assert.ok(y - dy >= 250 && y + dy <= 1670, name);
      }
    }
  });
}

for (const format of Object.values(formats)) {
  const story = format === formats.story;
  const faceTop = format.height * (story ? .22 : .18);
  const faceBottom = format.height * (story ? .60 : .62);
  function safe(x, y, width, height) {
    assert.ok(x >= 0 && x + width <= 1080);
    assert.ok(y >= format.top && y + height <= (story ? 1670 : 1440));
    assert.ok(x + width <= 270 || x >= 810 || y + height <= faceTop || y >= faceBottom);
  }

  for (const [i, { name, corner: initial }] of styles.entries()) {
    if (!initial) continue;
    const item = format.frames[i][0];
    const [key, x, y, width] = item;
    test(name + " " + format.height + " 各位置、大小與字標都避開臉部和介面", () => {
      assert.equal(initial, key === "mark" ? "br" : "bl");
      for (const { y: labelY } of format.labels) for (const corner of ["tl", "tr", "bl", "br"]) {
        const widths = [];
        for (const { scale } of sizes) {
          const logo = artPosition(item, format, scale, corner, labelY);
          const left = logo.x - logo.width / 2, top = logo.y - logo.height / 2;
          safe(left, top, logo.width, logo.height);
          widths.push(logo.width);
          if (corner.startsWith("b")) {
            const [ax, ay] = anchor(x, y, format);
            const originalX = ax + (x - ax) * scale;
            assert.equal(logo.x, corner === initial ? originalX : 1080 - originalX);
            assert.equal(logo.y, ay + (y - ay) * scale);
            assert.equal(logo.width, width * scale);
          } else {
            const margin = corner === "tl" ? left : 1080 - left - logo.width;
            assert.ok(Math.abs(margin - 24) < 1e-9);
            assert.equal(top, story ? (labelY === 260 ? 382 : 260) : 24);
            const large = key === "mark" || labelY === 260 ? 246 : story ? 162.4 / ratios.lockup : 400;
            assert.ok(Math.abs(logo.width - large * scale) < 1e-9);
          }
          if (labelY !== null) continue;
          for (const pos of ["tl", "tc", "tr", "bl", "bc", "br"]) {
            const tag = accountPosition(format, pos, 144, corner, logo);
            safe(tag.x, tag.y, tag.width, tag.height);
            assert.equal(tag.x, { l: 60, c: 436, r: 812 }[pos[1]]);
            assert.ok(tag.x + tag.width <= left || tag.x >= left + logo.width ||
              tag.y + tag.height <= top || tag.y >= top + logo.height);
            const same = pos === corner && pos.startsWith("t");
            assert.equal(tag.y, same ? logo.y + logo.height / 2 + 12 :
              pos.startsWith("b") ? format.accountY : story ? 260 : 60);
            if (pos === "bc") assert.deepEqual(tag, accountPosition(format, undefined, 144));
          }
        }
        assert.equal(new Set(widths).size, 3);
      }
    });
  }
}

test("切換和關閉後才取得的串流也會停止", async t => {
  const pending = [];
  const old = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "navigator", old);
    else delete globalThis.navigator;
  });
  const mediaDevices = { getUserMedia: () => new Promise(resolve => pending.push(resolve)) };
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { mediaDevices } });
  const video = { classList: { toggle() {} }, play() {} };
  const lens = camera(video);
  const stopped = [];
  function stream(id) {
    const track = { stop: () => stopped.push(id), getSettings: () => ({}) };
    return { getTracks: () => [track], getVideoTracks: () => [track] };
  }
  const first = lens.open("user");
  const second = lens.open("environment");
  const active = stream(2);
  pending[1](active);
  await second;
  pending[0](stream(1));
  await first;
  assert.equal(video.srcObject, active);
  const last = lens.open("user");
  lens.close();
  pending[2](stream(3));
  await last;
  assert.deepEqual(stopped, [1, 2, 3]);
  assert.equal(video.srcObject, null);
});

test("字標都能關閉，限動可放上方或下方，且避開 IG 介面和臉", () => {
  const storyLabels = formats.story.labels;
  assert.deepEqual(formats.post.labels.map(({ name }) => name), ["下方", "關閉"]);
  assert.deepEqual(storyLabels.map(({ name }) => name), ["下方", "上方", "關閉"]);
  for (const { y } of storyLabels.filter(({ y }) => y !== null)) {
    assert.ok(y >= 250 && y + 110 <= 1670);
    assert.ok(y + 110 <= 1920 * .22 || y >= 1920 * .6);
  }
});
