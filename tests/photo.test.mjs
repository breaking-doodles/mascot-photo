import { test } from "node:test";
import assert from "node:assert/strict";
import { crop, frames, ratios } from "../frames.js";
import { camera } from "../camera.js";

test("橫幅、直幅與原比例都置中裁切", () => {
  assert.deepEqual(crop(4000, 3000), [875, 0, 2250, 3000]);
  assert.deepEqual(crop(900, 1600), [0, 200, 900, 1200]);
  assert.deepEqual(crop(1080, 1440), [0, 0, 1080, 1440]);
});

test("每款都有兩隻吉祥物，旋轉後仍保留中央臉部空間", () => {

  assert.ok(frames.length >= 4);
  for (const frame of frames) {
    for (const mascot of ["clip", "bezier"]) assert.ok(frame.some(([name]) => name === mascot));
    for (const [name, x, y, width, angle] of frame) {
      const radians = angle * Math.PI / 180;
      const c = Math.abs(Math.cos(radians));
      const s = Math.abs(Math.sin(radians));
      const height = width * ratios[name];
      const dx = (c * width + s * height) / 2;
      const dy = (s * width + c * height) / 2;
      assert.ok(x + dx <= 270 || x - dx >= 810 ||
        y + dy <= 1440 * .18 || y - dy >= 1440 * .62, name + " " + x);
    }
  }
});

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
