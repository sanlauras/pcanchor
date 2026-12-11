/**
 * 鍵と金庫の地図のデータの自己点検（2026-12-07）。npm run lint から呼ぶ。
 * - 鍵32本（金庫の鍵13・部屋の鍵14・カードキー3・IDカード2）、建物27件（地区ごとの件数も）が手がかりの表と同じ
 * - id が重ならない。鍵の建物がすべて実在する。画像を指定した鍵は、その画像（public/rob-run/keys/<image>.webp）がある
 * - 金庫の数が 0 以上の整数。金庫の鍵にドリルが付いていない。鍵の先の金庫が建物の金庫を超えない
 * - 地図の画像があり、地区の形と建物の印が画像の範囲に収まる。すべての建物に印がある（2026-12-08 に運営者が全件置いた）
 * - 英語版（2026-12-11）: 日本語の「開ける物」「補足」に、英語の文がそろっている（足し忘れると英語のページに日本語が出る）
 * アップデートで数が変わったら、EXPECTED と src/content/rob-run/keys.ts を一緒に直す。
 */
import { existsSync } from 'node:fs';
import {
  BUILDING_NOTE_EN,
  BUILDINGS,
  DISTRICTS,
  DRILL_NOTE_EN,
  KEYS,
  MAP,
  OPENS_EN,
} from '../src/content/rob-run/keys.ts';

const EXPECTED = {
  kinds: { safe: 13, room: 14, keycard: 3, idcard: 2 },
  districts: { 'sunny-beach': 11, downtown: 9, 'loraine-hills': 5, palmside: 2 },
};

const errors = [];
const count = (list, fn) => list.filter(fn).length;

for (const [kind, n] of Object.entries(EXPECTED.kinds)) {
  const got = count(KEYS, (k) => k.kind === kind);
  if (got !== n) errors.push(`${kind} の鍵が ${got} 本（${n} のはず）`);
}
for (const [d, n] of Object.entries(EXPECTED.districts)) {
  const got = count(BUILDINGS, (b) => b.district === d);
  if (got !== n) errors.push(`${d} の建物が ${got} 件（${n} のはず）`);
}
if (DISTRICTS.length !== Object.keys(EXPECTED.districts).length) errors.push('地区の数が違う');

const ids = new Set();
for (const x of [...KEYS, ...BUILDINGS]) {
  if (ids.has(x.id)) errors.push(`id が重なっている: ${x.id}`);
  ids.add(x.id);
}
const buildingIds = new Set(BUILDINGS.map((b) => b.id));
for (const k of KEYS) {
  if (!buildingIds.has(k.building)) errors.push(`鍵の建物が無い: ${k.id} → ${k.building}`);
  if (k.image !== null && !existsSync(new URL(`../public/rob-run/keys/${k.image}.webp`, import.meta.url))) errors.push(`画像が無い: ${k.image}`);
  // フェンスの値は、分からないものだけ null（ゲームで確かめた鍵で、値がまだ取れていないもの）
  if (k.fence !== null && !(k.fence > 0)) errors.push(`フェンスの値がおかしい: ${k.id}`);
  const [lo, hi] = k.drills;
  if (!(Number.isInteger(lo) && Number.isInteger(hi) && 0 <= lo && lo <= hi)) errors.push(`鍵のドリルの数がおかしい: ${k.id}`);
  // 金庫の鍵は小さな金庫を開けるだけ。ドリルは要らない（2026-12-07 ユーザー指摘）
  if (k.kind === 'safe' && hi !== 0) errors.push(`金庫の鍵なのにドリルが付いている: ${k.id}`);
  const b = BUILDINGS.find((x) => x.id === k.building);
  if (b && hi > b.drills) errors.push(`鍵の先の金庫が建物の金庫より多い: ${k.id}`);
  if (k.drillBasis === 'none' && hi !== 0) errors.push(`金庫が無いはずの鍵にドリルが付いている: ${k.id}`);
}
for (const b of BUILDINGS) {
  if (!Number.isInteger(b.drills) || b.drills < 0) errors.push(`金庫の数がおかしい: ${b.id}`);
  if (!b.pin) errors.push(`地図の印が無い: ${b.id}（?pin の道具で置く）`);
  if (b.pin && !(b.pin.x >= 0 && b.pin.x <= MAP.width && b.pin.y >= 0 && b.pin.y <= MAP.height)) errors.push(`地図の印が画像の外: ${b.id}`);
}
for (const d of DISTRICTS) {
  const pts = d.shape.trim().split(' ').map((p) => p.split(',').map(Number));
  if (pts.length < 3 || pts.some(([x, y]) => !(x >= 0 && x <= MAP.width && y >= 0 && y <= MAP.height))) errors.push(`地区の形がおかしい: ${d.id}`);
}
if (!existsSync(new URL(`../public${MAP.src}`, import.meta.url))) errors.push(`地図の画像が無い: ${MAP.src}`);
for (const k of KEYS) {
  if (!OPENS_EN[k.opens]) errors.push(`英語の「開ける物」が無い: ${k.opens}（OPENS_EN に足す）`);
  if (k.drillNote && !DRILL_NOTE_EN[k.id]) errors.push(`英語の補足が無い: ${k.id}（DRILL_NOTE_EN に足す）`);
}
for (const b of BUILDINGS) {
  if (b.note && !BUILDING_NOTE_EN[b.id]) errors.push(`英語の補足が無い: ${b.id}（BUILDING_NOTE_EN に足す）`);
}

if (errors.length) {
  console.error('鍵と金庫の地図のデータに問題があります:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`鍵と金庫の地図: 鍵 ${KEYS.length} 本・建物 ${BUILDINGS.length} 件・金庫 ${BUILDINGS.reduce((n, b) => n + b.drills, 0)} 個を確認しました`);
