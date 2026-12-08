/**
 * 運営者が撮ったゲーム画面から鍵の絵を切り抜き、4倍に拡大して輪郭を整える（2026-12-08。北東の家の鍵に使った）。
 * 手で実行する: node scripts/cut-own-key-image.mjs assets/rob-run/keys-own/room-key-weed-room.png public/rob-run/keys/room-key-weed-room.webp
 * 切り抜く範囲（extract）は、この画像のマスの位置に合わせた値。別の画像では直す。
 */
import sharp from 'sharp';

const [, , SRC, OUT] = process.argv;
const { data, info } = await sharp(SRC)
  .extract({ left: 24, top: 29, width: 66, height: 58 })
  .resize({ width: 264, kernel: 'lanczos3' })
  .sharpen({ sigma: 1.2, m1: 1, m2: 2 })
  .modulate({ saturation: 1.1 })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const W = info.width,
  H = info.height;
const px = (p) => [data[p * 4], data[p * 4 + 1], data[p * 4 + 2]];
// 背景になれる画素: 金〜オリーブの地、または暗い画素（上の影・鍵の黒い縁）
const bgLike = (p) => {
  const [r, g, b] = px(p);
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const leaf = g > r + 2 && g > b + 6;
  if (leaf) return false;
  return (r - b > 30 && r >= g - 8) || lum < 58;
};
// 外周から塗りつぶし、つながっている背景だけを消す（鍵の穴の暗い所は残る）
const bg = new Uint8Array(W * H);
const st = [];
for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
while (st.length) {
  const p = st.pop();
  if (bg[p] || !bgLike(p)) continue;
  bg[p] = 1;
  const x = p % W,
    y = (p / W) | 0;
  if (x > 0) st.push(p - 1);
  if (x < W - 1) st.push(p + 1);
  if (y > 0) st.push(p - W);
  if (y < H - 1) st.push(p + W);
}
// 小さなかけらを消す: 5x5 の多数決
const keep = new Uint8Array(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    let s = 0,
      n = 0;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx,
          yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        n++;
        s += bg[yy * W + xx] ? 0 : 1;
      }
    keep[y * W + x] = s * 2 > n ? 1 : 0;
  }
// いちばん大きなかたまり（鍵）だけ残す
{
  const lab = new Int32Array(W * H).fill(-1);
  let best = -1,
    bestN = 0,
    id = 0;
  for (let p0 = 0; p0 < W * H; p0++) {
    if (!keep[p0] || lab[p0] >= 0) continue;
    let n = 0;
    const q = [p0];
    lab[p0] = id;
    while (q.length) {
      const p = q.pop();
      n++;
      const x = p % W,
        y = (p / W) | 0;
      for (const d of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (d >= 0 && keep[d] && lab[d] < 0) {
          lab[d] = id;
          q.push(d);
        }
      }
    }
    if (n > bestN) {
      bestN = n;
      best = id;
    }
    id++;
  }
  for (let p = 0; p < W * H; p++) if (keep[p] && lab[p] !== best) keep[p] = 0;
}
// 消えた黒い縁の代わりに、3px の暗い縁を足す
const out = Buffer.from(data);
for (let p = 0; p < W * H; p++) {
  if (keep[p]) {
    out[p * 4 + 3] = 255;
    continue;
  }
  const x = p % W,
    y = (p / W) | 0;
  let near = false;
  for (let dy = -3; dy <= 3 && !near; dy++)
    for (let dx = -3; dx <= 3; dx++) {
      const xx = x + dx,
        yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= W || yy >= H || dx * dx + dy * dy > 5) continue;
      if (keep[yy * W + xx]) {
        near = true;
        break;
      }
    }
  if (near) {
    out[p * 4] = 22;
    out[p * 4 + 1] = 22;
    out[p * 4 + 2] = 24;
    out[p * 4 + 3] = 255;
  } else out[p * 4 + 3] = 0;
}
const png = await sharp(out, { raw: info }).png().toBuffer();
const tr = await sharp(png).trim({ threshold: 1 }).toBuffer();
await sharp(tr).webp({ lossless: true }).toFile(OUT);
