/**
 * 記事「銀行口座の作り方」の画像を作る（2026-12-15）。
 *
 *   node scripts/make-bank-account-shots.mjs
 *
 * 元: assets/rob-run/guides/bank-account/*.png と confirm.webp（運営者のスクショ・2026-12-15・ゲーム 0.7.3.4079。幅1919）。
 *     Windows のライセンス認証の表示と名前が写っているので .gitignore で GitHub に上げない
 * 出力: public/rob-run/guides/bank-account/{map,entrance,counter,desk,confirm}.webp（幅1280）
 * ぼかすもの: Windows の表示・自分の名前・チャットとミニマップに出たほかのプレイヤーの名前（CLAUDE.md ルール8）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/bank-account';
const OUT = 'public/rob-run/guides/bank-account';
const LAMP = '#d9b98c';

const WINDOWS = [1490, 930, 1870, 992];
const NAME = [36, 966, 330, 1002];
const CHAT = [30, 758, 300, 902];
const MINIMAP_NAMES = [4, 92, 180, 162];

/** 出力名・元のファイル・ぼかす枠（[左, 上, 右, 下]）・上に描く印 */
const SHOTS = [
  {
    out: 'map',
    src: 'image.png',
    blur: [WINDOWS],
    // 銀行の印（Downtown の北・柱と $ の建物）を丸で囲む
    ring: { cx: 1168, cy: 322, r: 62 },
  },
  { out: 'entrance', src: '2image.png', blur: [WINDOWS, NAME, CHAT] },
  { out: 'counter', src: '3image.png', blur: [WINDOWS, NAME, CHAT, MINIMAP_NAMES] },
  { out: 'desk', src: '4image.png', blur: [WINDOWS, NAME, CHAT] },
  // 口座を開く確認の画面（2026-12-15 追加）。名前とチャットが入らない帯だけ切り抜く
  { out: 'confirm', src: 'confirm.webp', blur: [], crop: [0, 252, 1919, 830] },
];

mkdirSync(OUT, { recursive: true });

for (const s of SHOTS) {
  const input = `${SRC}/${s.src}`;
  const layers = [];
  for (const [x0, y0, x1, y1] of s.blur) {
    const patch = await sharp(input)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .blur(16)
      .toBuffer();
    layers.push({ input: patch, left: x0, top: y0 });
  }
  if (s.ring) {
    const { width, height } = await sharp(input).metadata();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><circle cx="${s.ring.cx}" cy="${s.ring.cy}" r="${s.ring.r}" fill="none" stroke="${LAMP}" stroke-width="7"/></svg>`;
    layers.push({ input: Buffer.from(svg), left: 0, top: 0 });
  }
  // sharp は composite を resize のあとに行うので、先に重ねてから縮める
  let flat = await sharp(input).composite(layers).png().toBuffer();
  if (s.crop) {
    const [l, t, r, b] = s.crop;
    flat = await sharp(flat).extract({ left: l, top: t, width: r - l, height: b - t }).png().toBuffer();
  }
  await sharp(flat).resize(1280).webp({ quality: 84 }).toFile(`${OUT}/${s.out}.webp`);
  console.log(`${OUT}/${s.out}.webp`);
}
