/**
 * デコーダー計算のデータの自己点検（2026-12-03）。npm run lint から呼ぶ。
 * - 建物11件の「空のとき / 全部レジェンダリーのとき」の防御点が、手がかりにした表（robrun-wiki.com のデコーダー計算）と一致する
 * - デコーダー3種とヒューズの画像（public/rob-run/items/<id>.webp）がある
 * アップデートで建物や点が変わったら、EXPECTED と src/content/rob-run/decoder.ts を一緒に直す。
 */
import { existsSync, readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/content/rob-run/decoder.ts', import.meta.url), 'utf8');

// 建物 id → [空のとき, 全部レジェンダリーのとき]
const EXPECTED = {
  trailer: [5, 50],
  'small-house': [15, 150],
  'grow-room': [5, 50],
  'chemical-laboratory': [3, 33],
  workshop: [5, 50],
  warehouse: [10, 85],
  'car-garage': [4, 34],
  'large-car-garage': [6, 66],
  'mesh-fence': [2, 17],
  'metal-fence': [5, 35],
  'concrete-fence': [10, 55],
};

const structures = [...src.matchAll(/\{ id: '([a-z-]+)', en: .*?base: (\d+), slots: (\d+) \}/g)].map((m) => ({
  id: m[1],
  base: Number(m[2]),
  slots: Number(m[3]),
}));
const legendaryFuse = Number(/legendary: \{ en: 'Electronic Fuse Legendary'.*?points: (\d+)/.exec(src)?.[1]);
const images = [...src.matchAll(/image: '([a-z-]+)'/g)].map((m) => m[1]);
const fuseImage = /FUSE_IMAGE = '([a-z-]+)'/.exec(src)?.[1];

const errors = [];
if (structures.length !== Object.keys(EXPECTED).length) errors.push(`建物が ${structures.length} 件（${Object.keys(EXPECTED).length} のはず）`);
for (const s of structures) {
  const want = EXPECTED[s.id];
  if (!want) {
    errors.push(`知らない建物: ${s.id}`);
    continue;
  }
  const got = [s.base, s.base + s.slots * legendaryFuse];
  if (got[0] !== want[0] || got[1] !== want[1]) errors.push(`${s.id} の防御点が ${got.join('→')}（${want.join('→')} のはず）`);
}
if (images.length !== 3) errors.push(`デコーダーの画像の指定が ${images.length} 件（3 のはず）`);
for (const id of [...images, fuseImage]) {
  if (!id || !existsSync(new URL(`../public/rob-run/items/${id}.webp`, import.meta.url))) errors.push(`画像が無い: ${id}`);
}

if (errors.length) {
  console.error('デコーダー計算のデータに問題があります:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`デコーダー計算: 建物 ${structures.length} 件・画像 ${images.length + 1} 枚を確認しました`);
