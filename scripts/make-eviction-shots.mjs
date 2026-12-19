/**
 * 記事「Eviction Right」の画像を作る（2026-12-19）。
 *
 *   node scripts/make-eviction-shots.mjs
 *
 * 元: assets/rob-run/guides/eviction-right/（運営者のスクショ・2026-12-19）。
 *     Plot Plan の1枚は名前と Windows のライセンス認証の表示が写っているので、元のファイルは GitHub に上げない（コミットしない）
 * 出力: public/rob-run/guides/eviction-right/<名前>.webp（幅の上限1280）
 * ぼかすもの: パーティの名前・クラン名・チャットの欄・Windows の表示（CLAUDE.md ルール8）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/eviction-right';
const OUT = 'public/rob-run/guides/eviction-right';

/** 出力名・元のファイル・ぼかす枠（[左, 上, 右, 下]） */
const SHOTS = [
  // 物々交換の Eviction Right の枠（デコーダー エピック ×50・レジェンダリー ×5）。名前は写っていない
  { out: 'barter', file: 'barter.png', blur: [] },
  // アイテムの説明（Plot Plan に使う・PRICE ~ $4.000）。名前は写っていない
  { out: 'description', file: 'description.png', blur: [] },
  // 区画の Plot Plan（机の上の図面）。チャット欄・パーティの2人の名前とクラン名・Windows の表示をぼかす
  {
    out: 'plot-plan',
    file: 'plot-plan.webp',
    blur: [
      [28, 700, 260, 850],
      [36, 912, 300, 960],
      [36, 968, 335, 1000],
      [1490, 930, 1860, 985],
    ],
  },
];

mkdirSync(OUT, { recursive: true });

for (const s of SHOTS) {
  const input = `${SRC}/${s.file}`;
  const layers = [];
  for (const [x0, y0, x1, y1] of s.blur) {
    const patch = await sharp(input)
      .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
      .blur(16)
      .toBuffer();
    layers.push({ input: patch, left: x0, top: y0 });
  }
  const flat = await sharp(input).composite(layers).png().toBuffer();
  const img = sharp(flat).resize({ width: 1280, withoutEnlargement: true });
  const info = await img.webp({ quality: 86 }).toFile(`${OUT}/${s.out}.webp`);
  console.log(`${OUT}/${s.out}.webp ${info.width}x${info.height}`);
}

/*
 * 記事の一番上の画像・表紙・共有画像（2026-12-19。ユーザーの指定で物々交換の画面を大きく使う）。
 * 地は Plot Plan のスクショを暗くしたもの（チャット・名前・Windows の表示は枠の外）。その真ん中に物々交換の枠を拡大して置く。文字は足さない
 * - hero.webp（1280×640）: 記事の一番上の画像と、記事の表紙（meta.image）
 * - public/og/rob-run/eviction-right-cover.jpg（1200×630）: 共有画像
 */
const PLOT = `${SRC}/plot-plan.webp`;
const BARTER = `${SRC}/barter.png`;

async function compose(w, h, barterW, file, fmt) {
  const bg = await sharp(PLOT)
    .extract({ left: 300, top: 180, width: 1380, height: Math.round((1380 * h) / w) })
    .resize(w, h)
    .composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect width="100%" height="100%" fill="#0f0d0b" fill-opacity="0.62"/></svg>`) }])
    .toBuffer();
  const panel = await sharp(BARTER).resize({ width: barterW, kernel: 'lanczos3' }).png().toBuffer();
  const { height: ph } = await sharp(panel).metadata();
  const out = sharp(bg).composite([{ input: panel, left: Math.round((w - barterW) / 2), top: Math.round((h - ph) / 2) }]);
  await (fmt === 'jpg' ? out.jpeg({ quality: 88 }) : out.webp({ quality: 88 })).toFile(file);
  console.log(file);
}

await compose(1280, 640, 1000, `${OUT}/hero.webp`, 'webp');
await compose(1200, 630, 960, 'public/og/rob-run/eviction-right-cover.jpg', 'jpg');
