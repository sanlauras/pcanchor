/**
 * 記事「序盤の金策」の地図の画像を作る（2026-12-25）。
 *
 *   node scripts/make-early-money-shots.mjs
 *
 * 元: assets/rob-run/guides/early-money/map-frame.png（運営者の動画 2026-12-23 15:32 の 2.5 秒・バージョン 0.7.4.4087）。
 *     左上にパーティの名前が写っているので、元のコマは GitHub に上げない（コミットしない）。
 * 出力: public/rob-run/guides/early-money/map.webp（1280×720）・public/og/rob-run/early-money-cover.jpg（1200×630）
 * 名前・Windows の表示は切り抜きの枠の外。店の名前の札はこのサイトで足したもの（位置は画面の印のとおり）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/guides/early-money/map-frame.png';
const OUT = 'public/rob-run/guides/early-money';

/** 印の位置（元のコマの画素）と札。side は印のどちらに札を出すか。loot = あさる所、shop = 買う所 */
const PINS = [
  { x: 630, y: 483, text: '宝石店', kind: 'loot', side: 'left' },
  { x: 773, y: 304, text: 'グランドホテル', kind: 'loot', side: 'right' },
  { x: 723, y: 696, text: 'リーフホテル', kind: 'loot', side: 'left' },
  { x: 867, y: 700, text: 'シーズンズホテル', kind: 'loot', side: 'right' },
  { x: 833, y: 532, text: '装備店', kind: 'shop', side: 'right' },
  { x: 811, y: 612, text: '銃砲店', kind: 'shop', side: 'left' },
];
const COLOR = { loot: ['#f0a33a', '#12161c'], shop: ['#12161c', '#ffffff'] };

async function make(w, h, left, file) {
  const top = 255;
  const ch = 495;
  const cw = Math.round((ch * w) / h);
  const k = w / cw;
  const fs = 25;
  const tags = PINS.map((p) => {
    const [bg, fg] = COLOR[p.kind];
    const cx = (p.x - left) * k;
    const cy = (p.y - top) * k;
    const bw = p.text.length * fs + 24;
    const bh = 40;
    const gap = p.text === 'グランドホテル' ? 46 : 32;
    const bx = p.side === 'left' ? cx - gap - bw : cx + gap;
    return `<rect x="${bx}" y="${cy - bh / 2}" width="${bw}" height="${bh}" rx="4" fill="${bg}"/>
      <text x="${bx + bw / 2}" y="${cy + 9}" text-anchor="middle" font-family="Yu Gothic UI, Meiryo" font-weight="700" font-size="${fs}" fill="${fg}">${p.text}</text>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${tags.join('')}</svg>`;
  const base = await sharp(SRC).extract({ left, top, width: cw, height: ch }).resize(w, h).png().toBuffer();
  const img = sharp(base).composite([{ input: Buffer.from(svg) }]);
  await (file.endsWith('.jpg') ? img.jpeg({ quality: 88 }) : img.webp({ quality: 88 })).toFile(file);
  console.log(file);
}

mkdirSync(OUT, { recursive: true });
await make(1280, 720, 370, `${OUT}/map.webp`);
await make(1200, 630, 350, 'public/og/rob-run/early-money-cover.jpg');
