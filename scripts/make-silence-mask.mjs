/**
 * Silence マスクの切り抜き（2026-12-24）。node scripts/make-silence-mask.mjs
 * 元: assets/rob-run/jail-time/silence-screen.webp（運営者のスクショ・1919×1079。Windows の表示が映っているので git に入れない）
 * 頭の部分だけを切り、端からつながった明るい灰色の背景を透明にする。出力: public/rob-run/jail-time/silence-mask.webp
 */
import sharp from 'sharp';

const L = 1000, T = 105, W = 250, H = 300; // 頭のてっぺんから、あごまで
const { data } = await sharp('assets/rob-run/jail-time/silence-screen.webp')
  .extract({ left: L, top: T, width: W, height: H })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

// 背景: 明るくて色みの無い画素。左右と上の端からたどれる所だけを消す（マスクの中の反射は残る）
const isBg = (i) => {
  const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  return Math.min(r, g, b) > 140 && Math.max(r, g, b) - Math.min(r, g, b) < 26;
};
const alpha = Buffer.alloc(W * H, 255);
const stack = [];
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
for (let x = 0; x < W; x++) stack.push(x);
while (stack.length) {
  const i = stack.pop();
  if (alpha[i] === 0 || !isBg(i)) continue;
  alpha[i] = 0;
  const x = i % W;
  if (x > 0) stack.push(i - 1);
  if (x < W - 1) stack.push(i + 1);
  if (i >= W) stack.push(i - W);
  if (i < W * (H - 1)) stack.push(i + W);
}
// 縁に背景の灰色が残らないよう、少し内側に寄せてなめらかにする
const soft = await sharp(alpha, { raw: { width: W, height: H, channels: 1 } }).blur(1.2).linear(2, -255).extractChannel(0).raw().toBuffer();
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  data.copy(rgba, i * 4, i * 3, i * 3 + 3);
  rgba[i * 4 + 3] = soft[i];
}
const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
await sharp(cut).trim().resize({ height: 176, kernel: 'lanczos3' }).webp({ quality: 88 }).toFile('public/rob-run/jail-time/silence-mask.webp');
console.log('public/rob-run/jail-time/silence-mask.webp');
