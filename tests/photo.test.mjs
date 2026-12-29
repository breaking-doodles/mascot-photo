import { test } from "node:test";
import assert from "node:assert/strict";
import { anchor, crop, formats, ratios, sizes, styles, keepPhoto } from "../frames.js";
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
