// 測試首頁乖乖彩蛋的連點計數純函式，並檢查頁面與樣式的相關設定。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tapSnack, SNACK_TAPS, SNACK_WINDOW, SNACK_TEXT } from "../snack.js";

const read = name => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

test("3 秒內連點 5 下才觸發，觸發後清空紀錄", () => {
  let state = { taps: [], triggered: false };
  for (const now of [0, 500, 1200, 2000]) {
    state = tapSnack(state.taps, now);
    assert.equal(state.triggered, false);
  }
  assert.equal(state.taps.length, 4);
  state = tapSnack(state.taps, 3000);
  assert.deepEqual(state, { taps: [], triggered: true });
});

test("超過 3 秒的點擊會過期，不計入同一輪連點", () => {
  let state = { taps: [], triggered: false };
  for (const now of [0, 500, 1000, 1500]) state = tapSnack(state.taps, now);
  // 第 5 下已經超過第 1 下 3 秒，第 1 下失效，只剩 4 下。
  state = tapSnack(state.taps, 3001);
  assert.equal(state.triggered, false);
  assert.deepEqual(state.taps, [500, 1000, 1500, 3001]);
  // 再點 1 下仍在 500–3400 的 3 秒內，這才觸發。
  state = tapSnack(state.taps, 3400);
  assert.deepEqual(state, { taps: [], triggered: true });
});

test("收回彩蛋需要重新連點 5 下，不會改動傳入陣列", () => {
  const input = [100, 200, 300, 400];
  const snapshot = [...input];
  const first = tapSnack(input, 500);
  assert.deepEqual(input, snapshot);
  assert.deepEqual(first, { taps: [], triggered: true });

  let state = first;
  for (const now of [600, 700, 800, 900]) {
    state = tapSnack(state.taps, now);
    assert.equal(state.triggered, false);
  }
  state = tapSnack(state.taps, 1000);
  assert.deepEqual(state, { taps: [], triggered: true });
});

test("時間倒退時忽略晚於目前時間的舊紀錄", () => {
  const state = tapSnack([5000, 5100], 1000);
  assert.deepEqual(state, { taps: [1000], triggered: false });
});

test("頁面與樣式符合乖乖彩蛋規格", () => {
  assert.equal(SNACK_TAPS, 5);
  assert.equal(SNACK_WINDOW, 3000);
  assert.equal(SNACK_TEXT, "有乖乖在，相機要乖喔！");

  const html = read("index.html");
  assert.match(html, /<img class="snack" src="assets\/mascots\/snack-bag\.svg" alt="" hidden>/);
  // 網頁畫面上不提示觸發方式。
  assert.doesNotMatch(html, /乖乖|連點/);

  const css = read("styles/tool.css");
  assert.match(css, /\.duo\s*\{[^}]*user-select:\s*none/s);
  assert.match(css, /\.duo\s*\{[^}]*touch-action:\s*manipulation/s);
  assert.match(css, /@keyframes snack-pop\s*\{[^}]*opacity[^}]*transform/s);
});
