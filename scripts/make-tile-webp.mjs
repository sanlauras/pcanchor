/**
 * ツールと一覧の表紙（public/rob-run/tiles/*.png）を、画面で使う軽い WebP にする（2026-12-26）。
 * ホームの1画面目で全部の表紙を読み込むようになったため。大きさは 960×540 のまま。
 * PNG は元の絵として残す（make-og.mjs などがここから共有画像を作る）。
 * 表紙の PNG を作り直したり足したりしたら、手で実行する: node scripts/make-tile-webp.mjs
 */
import { readdirSync, statSync } from 'node:fs';
import sharp from 'sharp';

const DIR = 'public/rob-run/tiles';
const kb = (f) => Math.round(statSync(f).size / 1024);

for (const name of readdirSync(DIR).filter((f) => f.endsWith('.png'))) {
  const src = `${DIR}/${name}`;
  const out = src.replace(/\.png$/, '.webp');
  await sharp(src).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(out);
  console.log(`${out}  ${kb(src)}KB → ${kb(out)}KB`);
}
