// 用 Node 測試 frames.js 的構圖與裁切，並模擬瀏覽器測試 camera.js，不會開啟實體鏡頭。
import { test } from "node:test";
import assert from "node:assert/strict";
import { drawFrame, accountPosition, artPosition, anchor, crop, formats, ratios, sizes, styles, keepPhoto } from "../frames.js";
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

// top 和 bottom 是臉部區域占照片高度的起訖比例。左右邊界固定在 1080 的四分之一和四分之三。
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
        // 旋轉後的外框可能比原圖寬。用半寬和半高從中心往兩側推算邊界。
        const dx = (c * width + s * height) / 2;
        const dy = (s * width + c * height) / 2;
        assert.ok(x + dx <= 270 || x - dx >= 810 ||
          y + dy <= outputHeight * top || y - dy >= outputHeight * bottom, name + " " + x);
        if (type === "story") assert.ok(y - dy >= 250 && y + dy <= 1670, name);
      }
    }
  });
}

test("四款主角各自有預設角落", () => {
  assert.deepEqual(styles.filter(style => style.corner).map(style => [style.group ?? "Logo", style.corner]),
    [["Bezier", "br"], ["Clipdrop", "bl"], ["Logo", "br"], ["Logo", "bl"]]);
});

for (const format of Object.values(formats)) {
  const story = format === formats.story;
  const faceTop = format.height * (story ? .22 : .18);
  const faceBottom = format.height * (story ? .60 : .62);
  // 旋轉和縮放會有浮點誤差，座標相差不到十億分之一就視為相同。
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + " ≠ " + b);
  // 這裡用外框左上角檢查安全區，傳入主角位置前要先把中心座標換算成左上角。
  function safe(x, y, width, height) {
    assert.ok(x >= 0 && x + width <= 1080);
    assert.ok(y >= format.top && y + height <= (story ? 1670 : 1440));
    assert.ok(x + width <= 270 + 1e-9 || x >= 810 - 1e-9 || y + height <= faceTop + 1e-9 || y >= faceBottom);
  }

  for (const [i, { name, corner: initial }] of styles.entries()) {
    if (!initial) continue;
    const item = format.frames[i].find(([key]) => key !== "star");
    const star = format.frames[i].find(([key]) => key === "star");
    const [key, x, y, width, angle, flip] = item;
    const mascot = key === "bezier" || key === "clip";
    const c = Math.cos(angle * Math.PI / 180), s = Math.abs(Math.sin(angle * Math.PI / 180));
    test(name + " " + format.height + " 各位置、大小與字標都避開臉部和介面", () => {
      assert.equal(initial, key === "mark" || key === "bezier" ? "br" : "bl");
      for (const { y: labelY } of format.labels) for (const corner of ["tl", "tr", "bl", "br"]) {
        const widths = [];
        for (const { scale } of sizes) {
          const art = artPosition(item, format, scale, corner, labelY);
          const mirrored = mascot && corner[1] !== initial[1];
          assert.equal(art.angle, mirrored ? -angle : angle);
          assert.equal(art.flip, mirrored ? !flip : flip);
          const logo = art.bounds;
          near(logo.width, c * art.width + s * art.height);
          near(logo.height, s * art.width + c * art.height);
          const left = logo.x - logo.width / 2, top = logo.y - logo.height / 2;
          safe(left, top, logo.width, logo.height);
          if (mascot) {
            const spark = artPosition(star, format, scale, corner, labelY);
            const sx = mirrored ? 1080 - star[1] : star[1];
            const sy = corner[0] === "b" ? star[2] : story ? 1420 : 1200;
            const [ax, ay] = anchor(sx, sy, format);
            assert.equal(spark.x, ax + (sx - ax) * scale);
            assert.equal(spark.y, ay + (sy - ay) * scale);
            assert.equal(spark.width, star[3] * scale);
            safe(spark.x - spark.width / 2, spark.y - spark.height / 2, spark.width, spark.height);
            assert.ok(Math.abs(spark.y - logo.y) >= (spark.height + logo.height) / 2);
          }
          widths.push(logo.width);
          if (corner.startsWith("b")) {
            const [ax, ay] = anchor(x, y, format);
            const originalX = ax + (x - ax) * scale;
            assert.equal(logo.x, corner === initial ? originalX : 1080 - originalX);
            assert.equal(logo.y, ay + (y - ay) * scale);
            assert.equal(art.width, width * scale);
          } else {
            const margin = corner === "tl" ? left : 1080 - left - logo.width;
            assert.ok(Math.abs(margin - 24) < 1e-9);
            near(top, story ? (labelY === 260 ? 382 : 260) : 24);
            const large = Math.max(246, Math.min(400, (faceTop - top) * (c + s * ratios[key]) / (s + c * ratios[key])));
            assert.ok(Math.abs(logo.width - large * scale) < 1e-9);
          }
          if (labelY !== null) continue;
          for (const pos of ["tl", "tc", "tr", "bl", "bc", "br"]) {
            const tag = accountPosition(format, pos, 144, corner, logo);
            safe(tag.x, tag.y, tag.width, tag.height);
            assert.equal(tag.x, { l: 60, c: 436, r: 812 }[pos[1]]);
            // 下方的標記照選的位置放，可以蓋在吉祥物腳邊。
            assert.ok((mascot && pos[0] === "b") || tag.x + tag.width <= left || tag.x >= left + logo.width ||
              tag.y + tag.height <= top || tag.y >= top + logo.height);
            const same = pos === corner && pos.startsWith("t");
            assert.equal(tag.y, same ? logo.y + logo.height / 2 + 12 :
              pos.startsWith("b") ? format.accountY : story ? 260 : 60);
            if (same) {
              let plate;
              // 只記錄圓角底板的繪圖參數，其他畫布操作交給空函式，確認實際畫的位置跟計算結果一致。
              const ctx = new Proxy({
                measureText: () => ({ width: 144 }),
                roundRect: (...args) => { plate = args; },
              }, { get: (target, key) => target[key] ?? (() => {}) });
              drawFrame(ctx, i, format, format.labels.length - 1, true, scale, { [i]: corner, account: pos });
              assert.deepEqual(plate, [tag.x, tag.y, tag.width, tag.height, 24]);
            }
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
  // 先存下每次請求的完成函式，讓第二次請求先完成，模擬快速切換鏡頭。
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

// 暫時換掉全域的瀏覽器裝置介面，測完再還原。清單刻意放入名稱像後鏡頭的麥克風。
function mockCamera(t, getUserMedia, enumerateDevices = async () => [
  { kind: "audioinput", label: "Back", deviceId: "mic" },
  { kind: "videoinput", label: "Front", deviceId: "1" },
  { kind: "videoinput", label: "後鏡頭", deviceId: "2" },
]) {
  const old = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "navigator", old);
    else delete globalThis.navigator;
  });
  const mediaDevices = { getUserMedia, enumerateDevices };
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { mediaDevices } });
  const video = { classList: { toggle(_, value) { video.mirror = value; } }, play() {} };
  return { lens: camera(video), video };
}

function mockStream(label, facingMode) {
  const track = { label, getSettings: () => ({ facingMode }), stop() { this.stopped = true; } };
  return { getTracks: () => [track], getVideoTracks: () => [track] };
}

test("直接指定方向成功，普通網路攝影機維持鏡像", async t => {
  const { lens, video } = mockCamera(t, async ({ video }) => {
    assert.deepEqual(video.facingMode, { exact: "user" });
    return mockStream("Webcam");
  }, () => assert.fail("不需列舉鏡頭"));
  assert.equal(await lens.open("user"), "user");
  assert.equal(video.mirror, true);
});

test("指定方向失敗，用標籤找到後鏡頭", async t => {
  const calls = [];
  const { lens, video } = mockCamera(t, async ({ video }) => {
    calls.push(video.facingMode ?? video.deviceId);
    if (calls.length === 1) throw new DOMException("", "OverconstrainedError");
    return mockStream("Rear");
  });
  assert.equal(await lens.open("environment"), "environment");
  assert.deepEqual(calls, [{ exact: "environment" }, { exact: "2" }]);
  assert.equal(video.mirror, false);
});

// 第一組讓設定和名稱互相矛盾，第二組拿掉設定，檢查判斷方向的優先順序。
for (const [label, mode] of [["Back", "user"], ["前置鏡頭", undefined]]) {
  test("指定方向和編號都失敗，ideal 依" + (mode ? "設定" : "標籤") + "辨認前鏡頭", async t => {
    const calls = [];
    const { lens, video } = mockCamera(t, async ({ video }) => {
      calls.push(video.facingMode ?? video.deviceId);
      if (calls.length < 3) throw new DOMException("", "NotFoundError");
      return mockStream(label, mode);
    });
    assert.equal(await lens.open("environment"), "user");
    assert.deepEqual(calls, [{ exact: "environment" }, { exact: "2" }, { ideal: "environment" }]);
    assert.equal(video.mirror, true);
  });
}

test("拒絕權限後不再要求相機", async t => {
  let calls = 0;
  const { lens } = mockCamera(t, async () => {
    calls++;
    throw new DOMException("", "NotAllowedError");
  }, () => assert.fail("不應列舉鏡頭"));
  await assert.rejects(lens.open("user"), { name: "NotAllowedError" });
  assert.equal(calls, 1);
});

test("列舉時關閉，不再開鏡頭", async t => {
  let calls = 0;
  const { lens } = mockCamera(t, async () => {
    calls++;
    throw new DOMException("", "NotFoundError");
  }, async () => {
    lens.close();
    return [{ kind: "videoinput", label: "Back", deviceId: "2" }];
  });
  assert.equal(await lens.open("environment"), undefined);
  assert.equal(calls, 1);
});

// 第二次用裝置編號，第三次只指定偏好方向。兩個階段都有可能遇到使用者關閉相機。
for (const step of [2, 3]) {
  test("第 " + step + " 次開鏡頭時關閉，遲到的串流會停止", async t => {
    const stream = mockStream("Back");
    let calls = 0;
    const { lens, video } = mockCamera(t, async () => {
      if (++calls < step) throw new DOMException("", "NotFoundError");
      lens.close();
      return stream;
    });
    assert.equal(await lens.open("environment"), undefined);
    assert.equal(stream.getTracks()[0].stopped, true);
    assert.equal(video.srcObject, null);
    assert.equal(calls, step);
  });
}

test("指定後鏡頭卻拿到前鏡頭時，關掉再依標籤找", async t => {
  const front = mockStream("Front", "user"), back = mockStream("後鏡頭", "environment");
  const { lens, video } = mockCamera(t, async ({ video }) => video.deviceId ? back : front);
  assert.equal(await lens.open("environment"), "environment");
  assert.equal(front.getTracks()[0].stopped, true);
  assert.equal(video.srcObject, back);
});
