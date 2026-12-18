import type { RarityId } from './rarity';
import { SHIPMENT_BY_ID, SHIPMENTS_SOURCE } from './shipments';

/**
 * 武器の性能比較表（/rob-run/items/weapons）のデータ（2026-12-14）。
 *
 * 状態（CLAUDE.md ルール6）: 2026-12-18 のユーザー決定で、ゲームの画面に出る値（ダメージ・連射・装弾数・リロード・大きさ・値段）は
 * 「確認済み」（運営者が画面で見て確かめた。確認日は表を公開した 2026-12-14・バージョンは記録なし。OPERATOR_CHECK）。
 * 画面に出ない値（構える・取り出す秒・速いリロード・距離・粒の数・頭への倍率）は「コミュニティ情報・未確認」のまま。
 * 手がかりは robrun.info の武器ごとのページ
 * （`https://robrun.info/items/<id>/`、ロシア語のファンサイト）。2026-12-14 に46件を読んで、数字だけを使った。
 * 文章・訳は写していない。種類・弾の日本語の名前はこのサイトで付けた（銃の型名は英語のまま）。
 * 出典にゲームのバージョンは書かれていない（その時点で 12/10 のパッチと 12/11 の修正が出ていた）。
 *
 * - 値段・研究費・店のティアは shipments.ts の値を使う（二重に持たない）。LM 249 と PDW90 は店で買えない
 * - 散弾銃の1発の粒の数は robrun.info に無く、robrun-wiki.com の「8粒」を使う（PELLETS_SOURCE・ユーザー決定 2026-12-14）
 * - 出典の「ダメージが落ちていく段階」は書き方の意味が読み取れないので入れていない。全ダメージが届く距離だけ（単位は出典に無い）
 * - 頭への倍率は46件すべて ×1.5（出典）なので、行ごとには持たない
 *
 * **ゲーム内で確かめたら** その行の checked に項目を足す（例: checked: { damage: { value: 18, date: '2026-12-20', version: '0.x', how: '…' } }）。
 * 足した項目だけ「確認済み」になり、画面にその値・確認日・バージョンが出る。値が違えば checked の値が使われる。
 *
 * 1行: W(id, 英語名, 種類, Mk, レア度, 性能, 射撃の形, 弾, 構え・取り出し・大きさ)
 * 画像は public/rob-run/shipments/<id>.webp（robrun-wiki.com の許可を得た切り抜き。PDW90 と LM 249 も同じ場所に置いた）
 */

export type WeaponClass = 'pistol' | 'smg' | 'rifle' | 'shotgun';

export const WEAPON_CLASSES: { id: WeaponClass; ja: string; en: string; ammoJa: string; ammoEn: string }[] = [
  { id: 'pistol', ja: 'ピストル', en: 'Pistol', ammoJa: 'ピストルの弾', ammoEn: 'Pistol Ammo' },
  { id: 'smg', ja: 'SMG', en: 'SMG', ammoJa: 'SMG の弾', ammoEn: 'SMG Ammo' },
  { id: 'rifle', ja: 'アサルトライフル', en: 'Assault Rifle', ammoJa: 'アサルトライフルの弾', ammoEn: 'Assault Rifle Ammo' },
  { id: 'shotgun', ja: 'ショットガン', en: 'Shotgun', ammoJa: 'ショットガンの弾', ammoEn: 'Shotgun Ammo' },
];

export const weaponClass = (id: WeaponClass) => WEAPON_CLASSES.find((c) => c.id === id)!;

/** 性能の項目。range は全ダメージが届く距離、fastReload は速いリロード（出典の「быстрая」）の秒 */
export type WeaponStats = {
  damage: number;
  rpm: number;
  magazine: number;
  range: number;
  reload: number;
  fastReload?: number;
};

/**
 * 構える時間（出典の Прицеливание・照準をのぞくまで）・取り出す時間（Доставание・その武器に持ち替えるまで）の秒と、
 * バッグでの大きさ（Размер・横x縦のマス）。2026-12-14 追加（ユーザー要望「戦闘で重要なもの」）。
 * 出典の散らばり（Разброс）は、数字から当たり方を想像できないのでユーザー決定で載せない（2026-12-14）
 */
export type WeaponExtra = {
  aim: number;
  draw: number;
  size: string;
};

export type StatKey = keyof WeaponStats | 'pellets' | 'aim' | 'draw';

/** ゲーム内で確かめた値 */
export type CheckedValue = { value: number; date: string; version: string; how: string; howEn?: string };

export type Weapon = {
  id: string;
  en: string;
  cls: WeaponClass;
  mk: 1 | 2 | 3;
  rarity: RarityId;
  stats: WeaponStats;
  mode: 'single' | 'auto';
  ammo: WeaponClass;
  extra: WeaponExtra;
  checked?: Partial<Record<StatKey, CheckedValue>>;
  /** 大きさを、ゲーム内で見て出典の値のとおりだと確かめたとき（値が違えば extra を直す） */
  checkedOther?: Partial<Record<'size', Omit<CheckedValue, 'value'>>>;
};

export const WEAPONS_SOURCE = {
  status: 'コミュニティ情報・未確認' as const,
  title: 'robrun.info の武器のページ（ロシア語のファンサイト）',
  titleEn: 'robrun.info weapon pages (Russian fan site)',
  url: 'https://robrun.info/items/?g=weapons',
  checkedAt: '2026-12-14',
};

/** 武器ごとの出典のページ */
export const weaponSourceUrl = (id: string) => `https://robrun.info/items/${id}/`;

/** 散弾銃の1発の粒の数（robrun-wiki.com の武器一覧。DPS を「8粒が全部当たった場合」で出している） */
export const SHOTGUN_PELLETS = 8;
export const PELLETS_SOURCE = {
  status: 'コミュニティ情報・未確認' as const,
  title: 'robrun-wiki.com の武器一覧',
  titleEn: 'robrun-wiki.com weapons list',
  url: 'https://robrun-wiki.com/ja/wiki/weapons/',
  checkedAt: '2026-12-13',
};

/**
 * 運営者がゲームの画面で見て確かめた値（2026-12-18 ユーザー決定。確認日は表を公開した日）。
 * SCREEN_KEYS の項目と大きさがこの扱いになる。行ごとの checked があればそちらが優先
 */
export const OPERATOR_CHECK: Omit<CheckedValue, 'value'> = {
  date: '2026-12-14',
  version: '記録なし',
  how: '運営者がゲーム内の画面で見て、手がかりのサイトの値と同じか確かめた',
  howEn: 'Checked by eye on the in-game screen against the source values',
};

/** ゲームの画面に出る項目（確認済みにするもの） */
export const SCREEN_KEYS: StatKey[] = ['damage', 'rpm', 'magazine', 'reload'];

/** 値段・研究費の出典（Shipments のデータと同じ） */
export const PRICE_SOURCE = SHIPMENTS_SOURCE;

/** 店で買えない武器の手に入れ方（robrun.info。コミュニティ情報・未確認） */
export const NOT_SOLD: Record<string, { ja: string; en: string }> = {
  lmg_m2: { ja: 'Parkside の警察署の武器庫（IDカードで開く）', en: 'Parkside police station armory (ID card)' },
  pdw90_m1: { ja: '金庫や棚などから拾う', en: 'Found in safes, cabinets and other loot spots' },
  pdw90_m2: { ja: '金庫や棚などから拾う', en: 'Found in safes, cabinets and other loot spots' },
  pdw90_m3: { ja: '金庫や棚などから拾う', en: 'Found in safes, cabinets and other loot spots' },
};

const W = (
  id: string,
  en: string,
  cls: WeaponClass,
  mk: 1 | 2 | 3,
  rarity: RarityId,
  stats: WeaponStats,
  mode: Weapon['mode'],
  ammo: WeaponClass,
  extra: WeaponExtra,
): Weapon => ({ id, en, cls, mk, rarity, stats, mode, ammo, extra });

export const WEAPONS: Weapon[] = [
  // ピストル
  W('dp9_m1', 'DP-9', 'pistol', 1, 'uncommon', { damage: 18, rpm: 333, magazine: 14, range: 20, reload: 2.2, fastReload: 1.9 }, 'single', 'pistol', { aim: 0.2, draw: 0.25, size: '2x1' }),
  W('dp9_m2', 'DP-9 Mk2', 'pistol', 2, 'uncommon', { damage: 18, rpm: 333, magazine: 14, range: 20, reload: 2.2, fastReload: 1.9 }, 'single', 'pistol', { aim: 0.15, draw: 0.25, size: '2x1' }),
  W('lbr44_m1', 'LBR-44', 'pistol', 1, 'epic', { damage: 34, rpm: 200, magazine: 6, range: 35, reload: 2.5, fastReload: 2.2 }, 'single', 'pistol', { aim: 0.2, draw: 0.35, size: '2x1' }),
  W('lbr44_m2', 'LBR-44 Mk2', 'pistol', 2, 'epic', { damage: 34, rpm: 200, magazine: 6, range: 35, reload: 2.5, fastReload: 2 }, 'single', 'pistol', { aim: 0.15, draw: 0.35, size: '2x1' }),
  W('vulture50_m1', 'Vulture 50', 'pistol', 1, 'legendary', { damage: 36, rpm: 240, magazine: 7, range: 40, reload: 2.3, fastReload: 2 }, 'single', 'pistol', { aim: 0.2, draw: 0.25, size: '2x1' }),
  W('vulture50_m2', 'Vulture 50 Mk2', 'pistol', 2, 'legendary', { damage: 36, rpm: 240, magazine: 7, range: 40, reload: 2.3, fastReload: 2 }, 'single', 'pistol', { aim: 0.15, draw: 0.25, size: '2x1' }),
  // SMG
  W('apscalar_m1', 'AP Scalar', 'smg', 1, 'legendary', { damage: 14, rpm: 1000, magazine: 25, range: 30, reload: 2.3, fastReload: 2 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('apscalar_m2', 'AP Scalar Mk2', 'smg', 2, 'legendary', { damage: 14, rpm: 1000, magazine: 25, range: 30, reload: 2.3, fastReload: 2 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('apscalar_m3', 'AP Scalar Mk3', 'smg', 3, 'legendary', { damage: 14, rpm: 1000, magazine: 45, range: 34, reload: 2.3, fastReload: 2 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('cb45_m1', 'CB45', 'smg', 1, 'uncommon', { damage: 14, rpm: 545, magazine: 25, range: 34, reload: 2.4, fastReload: 2 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('cb45_m2', 'CB45 Mk2', 'smg', 2, 'uncommon', { damage: 14, rpm: 545, magazine: 25, range: 34, reload: 2.4, fastReload: 2 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('cb45_m3', 'CB45 Mk3', 'smg', 3, 'uncommon', { damage: 14, rpm: 545, magazine: 40, range: 40, reload: 2.4, fastReload: 2 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('jp7_m1', 'JP-7', 'smg', 1, 'epic', { damage: 15, rpm: 750, magazine: 25, range: 27, reload: 2.2, fastReload: 1.9 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('jp7_m2', 'JP-7 Mk2', 'smg', 2, 'epic', { damage: 15, rpm: 750, magazine: 25, range: 27, reload: 2.2, fastReload: 1.9 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('jp7_m3', 'JP-7 Mk3', 'smg', 3, 'epic', { damage: 15, rpm: 750, magazine: 40, range: 31, reload: 2.2, fastReload: 1.9 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('mc10_m1', 'MC-10', 'smg', 1, 'uncommon', { damage: 12, rpm: 667, magazine: 20, range: 25, reload: 2.4, fastReload: 2.1 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('mc10_m2', 'MC-10 Mk2', 'smg', 2, 'uncommon', { damage: 12, rpm: 667, magazine: 20, range: 25, reload: 2.4, fastReload: 2.1 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('mc10_m3', 'MC-10 Mk3', 'smg', 3, 'uncommon', { damage: 12, rpm: 667, magazine: 40, range: 29, reload: 2.4, fastReload: 2.1 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('pdw90_m1', 'PDW90', 'smg', 1, 'epic', { damage: 13, rpm: 857, magazine: 50, range: 31, reload: 2.6, fastReload: 2.3 }, 'auto', 'smg', { aim: 0.25, draw: 0.35, size: '3x2' }),
  W('pdw90_m2', 'PDW90 Mk2', 'smg', 2, 'epic', { damage: 13, rpm: 857, magazine: 50, range: 31, reload: 2.6, fastReload: 2.3 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  W('pdw90_m3', 'PDW90 Mk3', 'smg', 3, 'epic', { damage: 13, rpm: 857, magazine: 50, range: 35, reload: 2.4, fastReload: 2.2 }, 'auto', 'smg', { aim: 0.2, draw: 0.35, size: '3x2' }),
  // アサルトライフル
  W('drm14_m1', 'DRM-14', 'rifle', 1, 'legendary', { damage: 34, rpm: 240, magazine: 10, range: 95, reload: 2.5, fastReload: 2.2 }, 'single', 'rifle', { aim: 0.3, draw: 0.35, size: '4x2' }),
  W('drm14_m2', 'DRM-14 Mk2', 'rifle', 2, 'legendary', { damage: 34, rpm: 240, magazine: 10, range: 95, reload: 2.5, fastReload: 2.2 }, 'single', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('drm14_m3', 'DRM-14 Mk3', 'rifle', 3, 'legendary', { damage: 34, rpm: 240, magazine: 20, range: 100, reload: 2.5, fastReload: 2.2 }, 'single', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('kl545_m1', 'KL-545', 'rifle', 1, 'uncommon', { damage: 15, rpm: 600, magazine: 30, range: 45, reload: 2.4, fastReload: 2.1 }, 'auto', 'rifle', { aim: 0.3, draw: 0.35, size: '4x2' }),
  W('kl545_m2', 'KL-545 Mk2', 'rifle', 2, 'uncommon', { damage: 15, rpm: 600, magazine: 30, range: 45, reload: 2.4, fastReload: 2.1 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('kl545_m3', 'KL-545 Mk3', 'rifle', 3, 'uncommon', { damage: 15, rpm: 600, magazine: 45, range: 50, reload: 2.4, fastReload: 2.1 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('lmg_m2', 'LM 249 Mk2', 'rifle', 2, 'exotic', { damage: 18, rpm: 706, magazine: 200, range: 75, reload: 5, fastReload: 4.6 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('rc556_m1', 'RC 5.56', 'rifle', 1, 'epic', { damage: 16, rpm: 667, magazine: 30, range: 55, reload: 2.3, fastReload: 2 }, 'auto', 'rifle', { aim: 0.3, draw: 0.35, size: '4x2' }),
  W('rc556_m2', 'RC 5.56 Mk2', 'rifle', 2, 'epic', { damage: 16, rpm: 667, magazine: 30, range: 55, reload: 2.3, fastReload: 2 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('rc556_m3', 'RC 5.56 Mk3', 'rifle', 3, 'epic', { damage: 16, rpm: 667, magazine: 50, range: 60, reload: 2.3, fastReload: 2 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('srreaper_m1', 'SR Reaper', 'rifle', 1, 'legendary', { damage: 17, rpm: 750, magazine: 20, range: 65, reload: 2.3, fastReload: 2 }, 'auto', 'rifle', { aim: 0.3, draw: 0.35, size: '4x2' }),
  W('srreaper_m2', 'SR Reaper Mk2', 'rifle', 2, 'legendary', { damage: 17, rpm: 750, magazine: 20, range: 65, reload: 2.3, fastReload: 2 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('srreaper_m3', 'SR Reaper Mk3', 'rifle', 3, 'legendary', { damage: 17, rpm: 750, magazine: 40, range: 70, reload: 2.3, fastReload: 2 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('starh_m1', 'STAR-H', 'rifle', 1, 'epic', { damage: 21, rpm: 500, magazine: 20, range: 50, reload: 2.4, fastReload: 2.1 }, 'auto', 'rifle', { aim: 0.3, draw: 0.35, size: '4x2' }),
  W('starh_m2', 'STAR-H Mk2', 'rifle', 2, 'epic', { damage: 21, rpm: 500, magazine: 20, range: 50, reload: 2.4, fastReload: 2.1 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  W('starh_m3', 'STAR-H Mk3', 'rifle', 3, 'epic', { damage: 21, rpm: 500, magazine: 40, range: 55, reload: 2.4, fastReload: 2.1 }, 'auto', 'rifle', { aim: 0.25, draw: 0.35, size: '4x2' }),
  // ショットガン（damage は1粒のダメージ。Harris 500 と ORDR-12 は出典に速いリロードが無い）
  W('harris500_m1', 'Harris 500', 'shotgun', 1, 'uncommon', { damage: 9, rpm: 120, magazine: 5, range: 7, reload: 0.35 }, 'single', 'shotgun', { aim: 0.25, draw: 0.35, size: '4x1' }),
  W('harris500_m2', 'Harris 500 Mk2', 'shotgun', 2, 'uncommon', { damage: 9, rpm: 120, magazine: 5, range: 7, reload: 0.35 }, 'single', 'shotgun', { aim: 0.2, draw: 0.35, size: '4x1' }),
  W('harris500_m3', 'Harris 500 Mk3', 'shotgun', 3, 'uncommon', { damage: 9, rpm: 120, magazine: 7, range: 9, reload: 0.35 }, 'single', 'shotgun', { aim: 0.2, draw: 0.35, size: '4x1' }),
  W('ordr12_m1', 'ORDR-12', 'shotgun', 1, 'epic', { damage: 9, rpm: 171, magazine: 6, range: 7, reload: 0.35 }, 'single', 'shotgun', { aim: 0.25, draw: 0.35, size: '4x1' }),
  W('ordr12_m2', 'ORDR-12 Mk2', 'shotgun', 2, 'epic', { damage: 9, rpm: 171, magazine: 6, range: 7, reload: 0.35 }, 'single', 'shotgun', { aim: 0.2, draw: 0.35, size: '4x1' }),
  W('ordr12_m3', 'ORDR-12 Mk3', 'shotgun', 3, 'epic', { damage: 9, rpm: 171, magazine: 8, range: 9, reload: 0.35 }, 'single', 'shotgun', { aim: 0.2, draw: 0.35, size: '4x1' }),
  W('tag12k_m1', 'TAG-12K', 'shotgun', 1, 'legendary', { damage: 9, rpm: 240, magazine: 5, range: 8, reload: 2.3, fastReload: 2 }, 'auto', 'shotgun', { aim: 0.25, draw: 0.5, size: '4x2' }),
  W('tag12k_m2', 'TAG-12K Mk2', 'shotgun', 2, 'legendary', { damage: 9, rpm: 240, magazine: 5, range: 8, reload: 2.3, fastReload: 2 }, 'auto', 'shotgun', { aim: 0.2, draw: 0.35, size: '4x2' }),
  W('tag12k_m3', 'TAG-12K Mk3', 'shotgun', 3, 'legendary', { damage: 9, rpm: 240, magazine: 8, range: 10, reload: 2.3, fastReload: 2 }, 'auto', 'shotgun', { aim: 0.2, draw: 0.35, size: '4x2' }),
];

/* ---- 値の取り出しと計算（表・記事の両方がここを使う。数字を手で書かない） ---- */

export type StatValue = {
  value: number;
  verified: boolean;
  /** 確認済みのときの確認日・バージョン・方法 */
  check?: CheckedValue;
};

/** 項目の値。ゲーム内で確かめた値があればそちらを使う */
export function statOf(w: Weapon, key: StatKey): StatValue | undefined {
  const c = w.checked?.[key];
  if (c) return { value: c.value, verified: true, check: c };
  if (key === 'pellets') return w.cls === 'shotgun' ? { value: SHOTGUN_PELLETS, verified: false } : undefined;
  if (key === 'aim' || key === 'draw') return { value: w.extra[key], verified: false };
  const v = w.stats[key];
  if (v === undefined) return undefined;
  return SCREEN_KEYS.includes(key) ? { value: v, verified: true, check: { value: v, ...OPERATOR_CHECK } } : { value: v, verified: false };
}

/** 大きさの確認（画面に出るので確認済み） */
export function sizeCheck(w: Weapon): Omit<CheckedValue, 'value'> {
  return w.checkedOther?.size ?? OPERATOR_CHECK;
}

/** 1発（散弾銃は全粒）が全部当たったときのダメージ */
export function shotDamage(w: Weapon): number {
  const dmg = statOf(w, 'damage')!.value;
  return w.cls === 'shotgun' ? dmg * statOf(w, 'pellets')!.value : dmg;
}

/** DPS = 1発のダメージ × 連射（発/分）÷ 60。散弾銃は8粒が全部当たった場合。小数1桁 */
export function dps(w: Weapon): number {
  return Math.round((shotDamage(w) * statOf(w, 'rpm')!.value) / 6) / 10;
}

/** 頭への倍率（出典では46件すべて ×1.5。コミュニティ情報・未確認） */
export const HEAD_MULTIPLIER = 1.5;

/** 頭に当て続けたときの DPS（DPS × 頭への倍率。散弾銃は全粒が頭に当たった場合）。小数1桁 */
export function headDps(w: Weapon): number {
  return Math.round((shotDamage(w) * HEAD_MULTIPLIER * statOf(w, 'rpm')!.value) / 6) / 10;
}

/** マガジンを撃ち切るまでの秒（装弾数 ÷ 連射 × 60）。小数1桁 */
export function emptySeconds(w: Weapon): number {
  return Math.round((statOf(w, 'magazine')!.value / statOf(w, 'rpm')!.value) * 600) / 10;
}

/** マガジン1本を全部当てたときのダメージ（散弾銃は全粒） */
export function magDamage(w: Weapon): number {
  return Math.round(shotDamage(w) * statOf(w, 'magazine')!.value);
}

/** リロードの 0.35 秒が1発ずつの時間か全部の時間か出典に無い武器（id の頭） */
export const RELOAD_UNCLEAR = ['harris500_', 'ordr12_'];

/**
 * リロード込みの DPS = マガジン1本のダメージ ÷（撃ち切るまでの秒 ＋ リロードの秒）。小数1桁。
 * リロードは速いリロードでなく、ふつうのリロードの秒を使う。RELOAD_UNCLEAR の武器は出さない（undefined）
 */
export function sustainedDps(w: Weapon): number | undefined {
  if (RELOAD_UNCLEAR.some((p) => w.id.startsWith(p))) return undefined;
  const sec = (statOf(w, 'magazine')!.value / statOf(w, 'rpm')!.value) * 60 + statOf(w, 'reload')!.value;
  return Math.round((magDamage(w) / sec) * 10) / 10;
}

/** 店での値段・研究費・店のティア。買えない武器は undefined */
export function shopOf(w: Weapon) {
  const s = SHIPMENT_BY_ID.get(w.id);
  return s ? { price: s.price, research: s.research, tier: s.tier, pre: s.pre, jail: s.jail } : undefined;
}

export const WEAPON_BY_ID = new Map(WEAPONS.map((w) => [w.id, w]));

export const weaponImage = (id: string) => `/rob-run/shipments/${id}.webp`;

/**
 * 同じ武器の Mk1〜Mk3 のまとまり（表では1行にして、Mk を切り替える）。id は shipments の id から「_m1」などを除いたもの。
 * 名前は「 Mk2」などを除いた英語名。並びは WEAPONS の順
 */
export type WeaponFamily = { id: string; name: string; weapons: Weapon[] };

export const familyId = (w: Weapon) => w.id.replace(/_m\d$/, '');

export const WEAPON_FAMILIES: WeaponFamily[] = (() => {
  const map = new Map<string, WeaponFamily>();
  for (const w of WEAPONS) {
    const id = familyId(w);
    const f = map.get(id) ?? { id, name: w.en.replace(/ Mk\d$/, ''), weapons: [] };
    f.weapons.push(w);
    map.set(id, f);
  }
  for (const f of map.values()) f.weapons.sort((a, b) => a.mk - b.mk);
  return [...map.values()];
})();
