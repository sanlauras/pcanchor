/**
 * 記事「家の買い方」の画像を作る（2026-12-18）。
 *
 *   node scripts/make-house-shots.mjs
 *
 * 元: assets/rob-run/guides/house/*.webp（運営者のスクショ・2026-12-18・ゲーム 0.7.3.4079。幅1919）。
 *     Windows のライセンス認証の表示と名前が写っているので、元のファイルは GitHub に上げない（コミットしない）
 * 出力: public/rob-run/guides/house/<名前>.webp（幅1280。切り抜いたものはその幅のまま上限1280）
 * ぼかすもの: Windows の表示・自分の名前（CLAUDE.md ルール8）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/house';
const OUT = 'public/rob-run/guides/house';

const WINDOWS = [1490, 930, 1870, 992];
const NAME = [36, 966, 330, 1002];

/** 出力名・元のファイル・ぼかす枠（[左, 上, 右, 下]）・切り抜き */
const SHOTS = [
  { out: 'plot-sign', blur: [WINDOWS, NAME] },
  // Black Market の CONSTRUCTION。商品の列と説明の札だけ切り抜く（Windows の表示は入らない）
  { out: 'price-trailer', blur: [], crop: [0, 140, 1180, 990] },
  { out: 'price-small-house', blur: [], crop: [0, 140, 1180, 990] },
  { out: 'trailer-inside', blur: [WINDOWS, NAME] },
  { out: 'panel', blur: [WINDOWS, NAME] },
  // スモールハウスの中（幅1198で撮った別の1枚。2026-12-18 撮り直し）。チャットのほかのプレイヤーの名前・自分の名前・Windows の表示をぼかす
  {
    out: 'small-house-inside',
    blur: [
      [18, 472, 300, 566],
      [18, 604, 205, 624],
      [930, 580, 1180, 618],
    ],
  },
  // SECURITY SYSTEM の画面と持ち物。下の Windows の表示の手前で切る
  { out: 'security-system', blur: [], crop: [590, 140, 1890, 935] },
];

mkdirSync(OUT, { recursive: true });

for (const s of SHOTS) {
  const input = `${SRC}/${s.out}.webp`;
  const layers = [];
  for (const [x0, y0, x1, y1] of s.blur) {
    const patch = await sharp(input)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .blur(16)
      .toBuffer();
    layers.push({ input: patch, left: x0, top: y0 });
  }
  let flat = await sharp(input).composite(layers).png().toBuffer();
  if (s.crop) {
    const [l, t, r, b] = s.crop;
    flat = await sharp(flat).extract({ left: l, top: t, width: r - l, height: b - t }).png().toBuffer();
  }
  const img = sharp(flat).resize({ width: 1280, withoutEnlargement: true });
  const info = await img.webp({ quality: 84 }).toFile(`${OUT}/${s.out}.webp`);
  console.log(`${OUT}/${s.out}.webp ${info.width}x${info.height}`);
}
