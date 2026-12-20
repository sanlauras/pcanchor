/**
 * 記事「First Aid Cabinet」の画像を作る（2026-12-20）。
 *
 *   node scripts/make-first-aid-shots.mjs
 *
 * 元: assets/rob-run/guides/first-aid-cabinet/（運営者のスクショ・2026-12-20・バージョン 0.7.4.4084）。
 *     パーティの名前・チャット・Windows の表示が写っているので、元のファイルは GitHub に上げない（コミットしない）
 * 出力: public/rob-run/guides/first-aid-cabinet/<名前>.webp（幅の上限1280）
 * ぼかすもの: パーティの名前（ミニマップの下）・チャットの欄・自分の名前の欄・Windows の表示（CLAUDE.md ルール8）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/first-aid-cabinet';
const OUT = 'public/rob-run/guides/first-aid-cabinet';

const PARTY = [8, 98, 265, 160];
const CHAT = [34, 760, 292, 900];
const NAME = [34, 970, 332, 996];
const WINDOWS = [1495, 935, 1852, 985];

/** 出力名・元のファイル・ぼかす枠（[左, 上, 右, 下]） */
const SHOTS = [
  // アイテムの説明（heal と respawn・PRICE $15.000）。名前は写っていない
  { out: 'description', file: 'description.png', blur: [] },
  // 家の寝室の壁の First Aid Cabinet（E で Heal）
  { out: 'house', file: 'house.webp', blur: [PARTY, CHAT, NAME, WINDOWS] },
  // ほかの建物に置いた First Aid Cabinet
  { out: 'structure', file: 'structure.webp', blur: [PARTY, CHAT, NAME, WINDOWS] },
  // 死んだときの復活先の選択（BEDROOM・GARAGE・RIGHT STRUCTURE・LENNY'S MOTEL）
  { out: 'respawn', file: 'respawn.webp', blur: [PARTY, WINDOWS] },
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
 * 記事の一番上の画像・表紙・共有画像（2026-12-20。ユーザーの指定でアイテムの画像を使う）。
 * 地は家の寝室のスクショ（名前・チャット・Windows の表示は切り抜きの外）を暗くしたもの。真ん中にアイテムの説明の枠（箱の絵と説明）を拡大して置く。文字は足さない
 * - hero.webp（1280×640）: 記事の一番上の画像と、記事の表紙（meta.image）
 * - public/og/rob-run/first-aid-cabinet-cover.jpg（1200×630）: 共有画像
 */
const ROOM = `${SRC}/house.webp`;
const CARD = `${SRC}/description.png`;

async function compose(w, h, cardW, file, fmt) {
  const bg = await sharp(ROOM)
    .extract({ left: 380, top: 120, width: 1100, height: Math.round((1100 * h) / w) })
    .resize(w, h)
    .composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect width="100%" height="100%" fill="#0f0d0b" fill-opacity="0.62"/></svg>`) }])
    .toBuffer();
  const card = await sharp(CARD).resize({ width: cardW, kernel: 'lanczos3' }).png().toBuffer();
  const { height: ch } = await sharp(card).metadata();
  const out = sharp(bg).composite([{ input: card, left: Math.round((w - cardW) / 2), top: Math.round((h - ch) / 2) }]);
  await (fmt === 'jpg' ? out.jpeg({ quality: 88 }) : out.webp({ quality: 88 })).toFile(file);
  console.log(file);
}

await compose(1280, 640, 1040, `${OUT}/hero.webp`, 'webp');
await compose(1200, 630, 1000, 'public/og/rob-run/first-aid-cabinet-cover.jpg', 'jpg');
