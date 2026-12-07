/**
 * Shipments のデータの自己点検（2026-12-04）。npm run lint から呼ぶ。
 * - 全部で 171件、分野ごとの件数が手がかりにした表（robrun-wiki.com の Shipments プランナー）と同じ
 * - id が重ならない。前提がすべて実在し、同じ分野にあり、たどっても輪にならない
 * - レア度が5段階のどれか。すべての品に画像（public/rob-run/shipments/<id>.webp）がある
 * アップデートで件数が変わったら、EXPECTED と src/content/rob-run/shipments.ts を一緒に直す。
 */
import { existsSync, readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/content/rob-run/shipments.ts', import.meta.url), 'utf8');
const EXPECTED = { vehicles: 24, weapons: 42, equipment: 20, gadgets: 11, furniture: 29, production: 19, titles: 9, construction: 17 };
const RARITIES = new Set(['exotic', 'legendary', 'epic', 'uncommon', 'common']);

// S('id', 'en', 'ja', 'branch', tier, 'rarity', research, price[, 'pre'[, jail]])
const rows = [
  ...src.matchAll(/^\s*S\('([a-z0-9_]+)', (?:'[^']*'|"[^"]*"), '[^']*', '([a-z]+)', (\d), '([a-z]+)', (\d+), (\d+)(?:, '([a-z0-9_]*)'(?:, (\d+))?)?\),$/gm),
].map((m) => ({ id: m[1], branch: m[2], tier: Number(m[3]), rarity: m[4], pre: m[7] || '' }));

const errors = [];
const total = Object.values(EXPECTED).reduce((a, b) => a + b, 0);
if (rows.length !== total) errors.push(`品が ${rows.length} 件（${total} のはず）`);
for (const [b, n] of Object.entries(EXPECTED)) {
  const got = rows.filter((r) => r.branch === b).length;
  if (got !== n) errors.push(`${b} が ${got} 件（${n} のはず）`);
}
const byId = new Map();
for (const r of rows) {
  if (byId.has(r.id)) errors.push(`id が重なっている: ${r.id}`);
  byId.set(r.id, r);
}
for (const r of rows) {
  if (!RARITIES.has(r.rarity)) errors.push(`レア度が不明: ${r.id} ${r.rarity}`);
  if (r.tier > 3) errors.push(`店のティアが不明: ${r.id} ${r.tier}`);
  if (!existsSync(new URL(`../public/rob-run/shipments/${r.id}.webp`, import.meta.url))) errors.push(`画像が無い: ${r.id}`);
  if (!r.pre) continue;
  const p = byId.get(r.pre);
  if (!p) {
    errors.push(`前提が無い: ${r.id} ← ${r.pre}`);
    continue;
  }
  if (p.branch !== r.branch) errors.push(`前提が別の分野: ${r.id} ← ${r.pre}`);
  const seen = new Set([r.id]);
  for (let c = p; c; c = c.pre ? byId.get(c.pre) : undefined) {
    if (seen.has(c.id)) {
      errors.push(`前提が輪になっている: ${r.id}`);
      break;
    }
    seen.add(c.id);
  }
}

if (errors.length) {
  console.error('Shipments のデータに問題があります:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Shipments: ${rows.length} 件・前提と画像を確認しました`);
