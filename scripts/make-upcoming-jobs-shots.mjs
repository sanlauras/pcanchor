/**
 * ニュース「ROB RUN に追加される職業」の画像を作る（2026-12-25）。
 *
 *   node scripts/make-upcoming-jobs-shots.mjs
 *
 * 元（どちらも運営者の動画 2026-12-23・バージョン 0.7.4.4087 のコマ。名前が写っているので GitHub に上げない）:
 *   - assets/rob-run/guides/vip-room/frames/00-14.png（配達のバン）
 *   - assets/rob-run/guides/early-money/map-frame.png（Looty Bay の地図）
 * 出力: public/rob-run/news/upcoming-jobs/{van,map}.webp（1280×720）・public/og/rob-run/upcoming-jobs-cover.jpg（1200×630）
 * 名前・チャット・Windows の表示は、切り抜きの枠の外。TikTok の動画の画面は使わない（CLAUDE.md ルール8）。
 * 地図の札はこのサイトで足したもの。Media Center と救急車は、運営者がその場で開いた地図（2026-12-25）の自分の印から、
 * 警察署とグランドホテルの印を基準に写した位置。橋だけは動画に映った地図を見て置いた（未確認）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const VAN = 'assets/rob-run/guides/vip-room/frames/00-14.png';
const MAP = 'assets/rob-run/guides/early-money/map-frame.png';
const OUT = 'public/rob-run/news/upcoming-jobs';
mkdirSync(OUT, { recursive: true });

await sharp(VAN).extract({ left: 400, top: 190, width: 1280, height: 720 }).webp({ quality: 88 }).toFile(`${OUT}/van.webp`);
await sharp(VAN)
  .extract({ left: 400, top: 230, width: 1260, height: 661 })
  .resize(1200, 630)
  .jpeg({ quality: 88 })
  .toFile('public/og/rob-run/upcoming-jobs-cover.jpg');

/** x, y: 元のコマの画素。ok: 運営者がその場で確かめた所 */
const PINS = [
  { x: 640, y: 525, text: '配達のバン', ok: true, side: 'left' },
  { x: 1236, y: 652, text: "Officer's Office", ok: true, side: 'left', gap: 50 },
  { x: 1255, y: 482, text: 'Media Center', ok: true, side: 'left', dot: true },
  { x: 1400, y: 714, text: '救急車', ok: true, side: 'left', dot: true },
  { x: 1080, y: 777, text: '橋の Control Room', ok: false, side: 'left', dot: true },
];
/* 救急車と Media Center（運営者のスクショ・2026-12-25・バージョン 0.7.4.4089）。名前・チャット・Windows の表示が入らない範囲を切り抜く */
for (const name of ['ambulance', 'media-center']) {
  await sharp(`assets/rob-run/news/upcoming-jobs/${name}.webp`)
    .extract({ left: 340, top: 195, width: 1280, height: 720 })
    .webp({ quality: 88 })
    .toFile(`${OUT}/${name}.webp`);
}

const box = { left: 440, top: 340, width: 1040, height: 585 };
const k = 1280 / box.width;
const FS = 25;
const widthOf = (t) => [...t].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? FS : FS * 0.56), 0) + 26;
const svg = PINS.map((p) => {
  const cx = (p.x - box.left) * k;
  const cy = (p.y - box.top) * k;
  const w = widthOf(p.text);
  const gap = p.gap ?? 28;
  const bx = p.side === 'left' ? cx - gap - w : cx + gap;
  const [bg, fg] = p.ok ? ['#f0a33a', '#12161c'] : ['#12161c', '#ffffff'];
  return `${p.dot ? `<circle cx="${cx}" cy="${cy}" r="11" fill="${bg}" stroke="#fff" stroke-width="4"/>` : ''}
    <rect x="${bx}" y="${cy - 20}" width="${w}" height="40" rx="4" fill="${bg}"/>
    <text x="${bx + w / 2}" y="${cy + 9}" text-anchor="middle" font-family="Yu Gothic UI, Meiryo" font-weight="700" font-size="${FS}" fill="${fg}">${p.text}</text>`;
}).join('');
const base = await sharp(MAP).extract(box).resize(1280, 720).png().toBuffer();
await sharp(base)
  .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">${svg}</svg>`) }])
  .webp({ quality: 88 })
  .toFile(`${OUT}/map.webp`);
console.log('ok');

/*
 * ゲーム内の追加予定の画面「IN FUTURE UPDATES」（運営者のスクショ2枚・2026-12-25・バージョン 0.7.4.4089）。
 * 左上にパーティの名前、右下に Windows の表示があるので、カードの並びだけを切り抜く。元の2枚は GitHub に上げない
 */
const FUTURE = 'assets/rob-run/news/upcoming-jobs/future-';
const cards = [
  // 仕事の2枚（CIVILIAN JOBS と JOURNALIST）
  ['jobs-cards', 2, { left: 246, top: 276, width: 634, height: 634 }],
  // 1〜5枚目と、6〜9枚目
  ['future-1', 1, { left: 86, top: 276, width: 1588, height: 634 }],
  ['future-2', 2, { left: 564, top: 276, width: 1270, height: 634 }],
];
for (const [out, n, area] of cards) {
  const i = await sharp(`${FUTURE}${n}.webp`).extract(area).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 88 }).toFile(`${OUT}/${out}.webp`);
  console.log(out, i.width, i.height);
}
