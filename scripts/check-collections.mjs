/**
 * コレクション表のデータの自己点検（2026-12-03）。npm run lint から呼ぶ。
 * - セットの数が 34（基本7・追加7・特別10・ユニーク10）
 * - 全部の品に画像（public/rob-run/items/<id>.webp）がある
 * - セットが使う品が、品の一覧にある
 * セットの数がアップデートで変わったら、EXPECTED を直す。
 */
import { existsSync, readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/content/rob-run/collections.ts', import.meta.url), 'utf8');
const EXPECTED = { base: 7, extra: 7, special: 10, unique: 10 };

const items = [...src.matchAll(/\{ id: "([a-z0-9-]+)", en:/g)].map((m) => m[1]);
const sets = [...src.matchAll(/S\("([a-z]+)-(\d+)", (\[.*\])\),/g)].map((m) => ({
  tier: m[1],
  needs: JSON.parse(m[3]).map(([id]) => id),
}));

const errors = [];
for (const [tier, n] of Object.entries(EXPECTED)) {
  const got = sets.filter((s) => s.tier === tier).length;
  if (got !== n) errors.push(`${tier} のセットが ${got}（${n} のはず）`);
}
for (const id of items) {
  if (!existsSync(new URL(`../public/rob-run/items/${id}.webp`, import.meta.url))) errors.push(`画像が無い: ${id}`);
}
const known = new Set(items);
for (const s of sets) for (const id of s.needs) if (!known.has(id)) errors.push(`品の一覧に無い: ${id}`);

if (errors.length) {
  console.error('コレクションのデータに問題があります:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`コレクション: ${sets.length} セット・${items.length} 品・画像すべてあり`);
