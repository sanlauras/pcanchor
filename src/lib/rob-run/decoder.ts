import { DECODERS, FUSES, type FuseTier, INSTALL_SECONDS, type Structure } from '@/content/rob-run/decoder';

/**
 * デコーダー計算（2026-12-03）。ブラウザの中だけで計算する純粋な関数。
 * 防御点 = 建物の基本の点 + 差したヒューズの点。デコーダーを差すたびにその点が減り、0 以下でハッキングできる。
 */

/** 枠1つの中身。null は空 */
export type Slot = FuseTier | null;

export type Bag = Record<FuseTier, number>;

export function defense(s: Structure, slots: Slot[]): number {
  return s.base + slots.reduce((sum, f) => sum + (f ? FUSES[f].points : 0), 0);
}

export const minDefense = (s: Structure) => s.base;
export const maxDefense = (s: Structure) => s.base + s.slots * FUSES.legendary.points;

/** 1種類だけで落とすときの数 */
export function decodersNeeded(def: number, tier: FuseTier): number {
  return Math.ceil(def / DECODERS[tier].points);
}

export function installSeconds(count: number): number {
  return count * INSTALL_SECONDS;
}

/** 12秒 × 個数 を「1分12秒」の形に */
export function formatDuration(sec: number, lang: 'ja' | 'en' = 'ja'): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (lang === 'en') {
    if (m === 0) return `${s}s`;
    return s === 0 ? `${m}m` : `${m}m ${String(s).padStart(2, '0')}s`;
  }
  if (m === 0) return `${s}秒`;
  return s === 0 ? `${m}分` : `${m}分${String(s).padStart(2, '0')}秒`;
}

export type Plan = Bag & { count: number; points: number; value: number };

const planOf = (legendary: number, epic: number, uncommon: number): Plan => ({
  legendary,
  epic,
  uncommon,
  count: legendary + epic + uncommon,
  points: legendary * DECODERS.legendary.points + epic * DECODERS.epic.points + uncommon * DECODERS.uncommon.points,
  value: legendary * DECODERS.legendary.sell + epic * DECODERS.epic.sell + uncommon * DECODERS.uncommon.sell,
});

/**
 * 手持ちで防御点を 0 にできる組み合わせのうち、
 * fastest: 取り付け回数が最少（同じなら買取額の合計が小さい方）
 * cheapest: 使うデコーダーの買取額の合計が最小（同じなら回数が少ない方）
 * 手持ちで足りなければ null。レジェンダリーとエピックの数を全通り試す（数百通り程度）。
 */
export function bestPlans(def: number, bag: Bag): { fastest: Plan; cheapest: Plan } | null {
  if (def <= 0) return { fastest: planOf(0, 0, 0), cheapest: planOf(0, 0, 0) };
  const L = DECODERS.legendary.points;
  const E = DECODERS.epic.points;
  const U = DECODERS.uncommon.points;
  let fastest: Plan | null = null;
  let cheapest: Plan | null = null;
  const maxL = Math.min(bag.legendary, Math.ceil(def / L));
  const maxE = Math.min(bag.epic, Math.ceil(def / E));
  for (let l = 0; l <= maxL; l++) {
    for (let e = 0; e <= maxE; e++) {
      const rest = def - l * L - e * E;
      const u = rest > 0 ? Math.ceil(rest / U) : 0;
      if (u > bag.uncommon) continue;
      const p = planOf(l, e, u);
      if (!fastest || p.count < fastest.count || (p.count === fastest.count && p.value < fastest.value)) fastest = p;
      if (!cheapest || p.value < cheapest.value || (p.value === cheapest.value && p.count < cheapest.count)) cheapest = p;
    }
  }
  return fastest && cheapest ? { fastest, cheapest } : null;
}

/** 手持ちを全部使ったときに減らせる点 */
export function bagPoints(bag: Bag): number {
  return planOf(bag.legendary, bag.epic, bag.uncommon).points;
}

/** 枠の並びを、レジェンダリー → エピック → アンコモン → 空 の順の個数から作る */
export function slotsFromCounts(total: number, counts: Bag): Slot[] {
  const out: Slot[] = [];
  for (const t of ['legendary', 'epic', 'uncommon'] as const) {
    for (let i = 0; i < counts[t] && out.length < total; i++) out.push(t);
  }
  while (out.length < total) out.push(null);
  return out;
}

export function countSlots(slots: Slot[]): Bag {
  const c: Bag = { uncommon: 0, epic: 0, legendary: 0 };
  for (const f of slots) if (f) c[f]++;
  return c;
}
