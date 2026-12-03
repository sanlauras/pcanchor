/**
 * コレクション表と貴重品の一覧のデータの自己点検（2026-12-03）。npm run lint から呼ぶ。
 * - コレクションのセットの数が 34（基本7・追加7・特別10・ユニーク10）
 * - 貴重品とコレクションの品すべてに画像（public/rob-run/items/<id>.webp）がある
 * - 貴重品のレア度が5段階のどれか、売値の高い順に並んでいる
 * - セットが使う品が、貴重品の一覧かコレクションだけの品にある
 * セットの数がアップデートで変わったら、EXPECTED を直す。
 */
import { existsSync, readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const col = read('src/content/rob-run/collections.ts');
const val = read('src/content/rob-run/valuables.ts');
const EXPECTED = { base: 7, extra: 7, special: 10, unique: 10 };
const RARITIES = new Set(['exotic', 'legendary', 'epic', 'uncommon', 'common']);

const valuables = [...val.matchAll(/\{ id: "([a-z0-9-]+)", en: .*?price: (\d+),.*?rarity: "([a-z]+)" \}/g)].map((m) => ({
  id: m[1],
  price: Number(m[2]),
  rarity: m[3],
}));
const others = [...col.matchAll(/\{ id: '([a-z0-9-]+)', en:/g)].map((m) => m[1]);
const sets = [...col.matchAll(/S\("([a-z]+)-(\d+)", (\[.*\])\),/g)].map((m) => ({
  tier: m[1],
  needs: JSON.parse(m[3]).map(([id]) => id),
}));

const errors = [];
for (const [tier, n] of Object.entries(EXPECTED)) {
  const got = sets.filter((s) => s.tier === tier).length;
  if (got !== n) errors.push(`${tier} のセットが ${got}（${n} のはず）`);
}
for (const id of [...valuables.map((v) => v.id), ...others]) {
  if (!existsSync(new URL(`../public/rob-run/items/${id}.webp`, import.meta.url))) errors.push(`画像が無い: ${id}`);
}
valuables.forEach((v, i) => {
  if (!RARITIES.has(v.rarity)) errors.push(`レア度が不明: ${v.id} ${v.rarity}`);
  if (i > 0 && v.price > valuables[i - 1].price) errors.push(`売値の高い順になっていない: ${v.id}`);
});
const known = new Set([...valuables.map((v) => v.id), ...others]);
for (const s of sets) for (const id of s.needs) if (!known.has(id)) errors.push(`品の一覧に無い: ${id}`);

if (errors.length) {
  console.error('ROB RUN のデータに問題があります:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`コレクション: ${sets.length} セット／貴重品: ${valuables.length} 件・画像すべてあり`);
