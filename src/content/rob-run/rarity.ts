/**
 * アイテムのレア度（2026-12-03）。5段階の名前と、画像の背景の色。
 * 色はユーザーの指定（エキゾチック＝赤、レジェンダリー＝金、エピック＝紫、アンコモン＝緑、コモン＝灰）。
 * 夜の地に合うよう少し落とした色にし、実際の色の値は globals.css の --rarity-* に置く（ここでは名前だけ）。
 * 背景の作り（薄く敷いた色＋方眼＋下の線）は globals.css の .loot-mat[data-rarity]。
 */

export type RarityId = 'exotic' | 'legendary' | 'epic' | 'uncommon' | 'common';

export const RARITIES: { id: RarityId; name: string; en: string }[] = [
  { id: 'exotic', name: 'エキゾチック', en: 'Exotic' },
  { id: 'legendary', name: 'レジェンダリー', en: 'Legendary' },
  { id: 'epic', name: 'エピック', en: 'Epic' },
  { id: 'uncommon', name: 'アンコモン', en: 'Uncommon' },
  { id: 'common', name: 'コモン', en: 'Common' },
];

export function rarityName(id: RarityId, lang: 'ja' | 'en' = 'ja'): string {
  const r = RARITIES.find((x) => x.id === id)!;
  return lang === 'en' ? r.en : r.name;
}

/** 文字色のクラス（レア度の名前を色で出すとき） */
export const RARITY_TEXT: Record<RarityId, string> = {
  exotic: 'text-rarity-exotic',
  legendary: 'text-rarity-legendary',
  epic: 'text-rarity-epic',
  uncommon: 'text-rarity-uncommon',
  common: 'text-rarity-common',
};
