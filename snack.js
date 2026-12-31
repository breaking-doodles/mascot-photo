// snack.js 負責首頁乖乖彩蛋的連點計數，給 app.js 使用，也可由測試直接驗證。
export const SNACK_TAPS = 5;
export const SNACK_WINDOW = 3000;
export const SNACK_TEXT = "有乖乖在，相機要乖喔！";

// 保留時間窗內的連點紀錄；達到指定次數就觸發並清空，讓下一次收回重新計算。
export function tapSnack(taps, now, count = SNACK_TAPS, windowMs = SNACK_WINDOW) {
  const recent = taps.filter(time => now - time >= 0 && now - time <= windowMs);
  recent.push(now);
  if (recent.length >= count) return { taps: [], triggered: true };
  return { taps: recent, triggered: false };
}
