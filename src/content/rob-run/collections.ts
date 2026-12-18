import { operatorCheck } from './facts';
import type { RarityId } from './rarity';
import { findValuable } from './valuables';

/**
 * コレクションテーブルのセット（2026-12-03・R3 前倒し）。コレクションテーブル チェックリストのツール（/rob-run/tools/collection）がここを読む。
 *
 * 2026-12-18 ユーザー決定: ゲームの画面に出る値は「確認済み」（運営者が画面で見て確かめた。確認日は公開した日・バージョンは記録なし）。
 *   出典のサイトは「手がかり」として残す。 全セットの中身が対象（COLLECTION_SOURCE.confirmed）。
 * 手がかりは robrun-wiki.com のコレクション一覧
 * （robrun-wiki.com 自身も robrun.info の情報で、ゲーム内では未確認としている）。並べ方・日本語の名前・文章はこのサイトで書いた。
 * ゲーム内で確かめたセットは verified に確認日・バージョン・方法を入れる。アップデートで中身が変わったら運営者が直す。
 *
 * 画像: robrun-wiki.com のアイテムの切り抜きを、運営者の許可を得て public/rob-run/items/ に取り込んだもの（CLAUDE.md ルール8 の例外）。
 * 背景・枠はこのサイトで作る。品の名前とレア度は valuables.ts から読む。新しい品を足すときは、同じ名前の .webp を置く（scripts/check-collections.mjs が確かめる）。
 */

export type TierId = 'base' | 'extra' | 'special' | 'unique';

export type Tier = {
  id: TierId;
  /** 画面に出す名前（日本語）と、ゲームの表記 */
  name: string;
  en: string;
  /** 完成したセットが変わる箱と、密輸業者（Smuggler）での買い取り額（ドル・ゲーム内通貨） */
  crate: string;
  crateEn: string;
  price: number;
  /** 解放の条件（分かっている範囲） */
  unlock?: string;
  /** 英語版の解放の条件（2026-12-11） */
  unlockEn?: string;
};

export const TIERS: Tier[] = [
  { id: 'base', name: '基本', en: 'Basic', crate: 'コレクションの木箱', crateEn: 'Collection Crate', price: 50_000 },
  {
    id: 'extra',
    name: '追加',
    en: 'Additional',
    crate: 'コレクションの木箱',
    crateEn: 'Collection Crate',
    price: 50_000,
    unlock: 'Shipments での解放が必要',
    unlockEn: 'Unlocked through Shipments',
  },
  {
    id: 'special',
    name: '特別',
    en: 'Special',
    crate: 'レアなコレクションの木箱',
    crateEn: 'Rare Collection Crate',
    price: 150_000,
    unlock: 'Shipments での解放が必要',
    unlockEn: 'Unlocked through Shipments',
  },
  {
    id: 'unique',
    name: 'ユニーク',
    en: 'Unique',
    crate: 'ユニークなコレクションの木箱',
    crateEn: 'Unique Collection Crate',
    price: 500_000,
    unlock: 'Shipments での解放が必要',
    unlockEn: 'Unlocked through Shipments',
  },
];

export type CollectionItem = {
  id: string;
  /** ゲームの英語名（ゲームは日本語に対応していないので、探すときはこちら） */
  en: string;
  /** このサイトで付けた日本語名 */
  ja: string;
  /** レア度（貴重品の一覧に無い品は不明） */
  rarity?: RarityId;
};

export type CollectionSet = {
  /** 例 base-1 */
  id: string;
  tier: TierId;
  no: number;
  needs: { item: string; count: number }[];
  /** ゲーム内で確かめたら入れる（ルール6） */
  verified?: { checkedAt: string; version: string; method: string };
};

/** データの出どころ（ページの「出典と確認日」に出す） */
export const COLLECTION_SOURCE = {
  status: 'community' as const,
  title: 'robrun-wiki.com「Rob Run collections tracker」',
  url: 'https://robrun-wiki.com/en/tools/collection-tracker/',
  checkedAt: '2026-12-03',
  note: 'robrun-wiki.com も robrun.info の情報としている',
  noteEn: 'robrun-wiki.com credits robrun.info for this data',
  /** 全セットの中身を運営者が画面で確かめた（2026-12-18 決定・確認日は公開日） */
  confirmed: operatorCheck('2026-12-03'),
};

/** 画像の出どころ（許可を得て使用） */
export const ITEM_IMAGE_CREDIT = 'アイテム画像: robrun-wiki.com（許可を得て使用）・ゲームのアイコン © Kefir';
/** 英語版の画像の表示（2026-12-11） */
export const ITEM_IMAGE_CREDIT_EN = 'Item images: robrun-wiki.com (used with permission). Game icons © Kefir';

export function itemImageCredit(lang: 'ja' | 'en'): string {
  return lang === 'en' ? ITEM_IMAGE_CREDIT_EN : ITEM_IMAGE_CREDIT;
}

export function itemImage(id: string): string {
  return `/rob-run/items/${id}.webp`;
}

/**
 * 品の名前とレア度は貴重品の一覧（valuables.ts）から読む（二重に持たない）。
 * 貴重品の一覧に無い品（故買屋に売る品ではないもの）だけをここに置く。
 */
const OTHER_ITEMS: CollectionItem[] = [{ id: 'field-ration', en: 'Field Ration', ja: '携行食' }];

const S = (id: string, needs: [string, number][]): CollectionSet => {
  const [tier, no] = id.split('-');
  return { id, tier: tier as TierId, no: Number(no), needs: needs.map(([item, count]) => ({ item, count })) };
};

export const COLLECTION_SETS: CollectionSet[] = [
  S("base-1", [["black-pirate-bottle", 1], ["severka-bottle", 1], ["happy-forester-bottle", 1], ["alcohol", 10]]),
  S("base-2", [["spark-plugs", 1], ["car-headlight", 1], ["dw-04", 1], ["car-parts", 10]]),
  S("base-3", [["field-ration", 1], ["laser-rangefinder", 1], ["binoculars", 1], ["carabiner-set", 10]]),
  S("base-4", [["gun-cleaning-kit", 1], ["gun-grease", 1], ["basic-gunpowder-kit", 1], ["weapon-parts", 10]]),
  S("base-5", [["sugi-earrings", 1], ["pegiuet-watch", 1], ["chipardi-necklace", 1], ["costume-jewelry", 10]]),
  S("base-6", [["vial-with-supplements", 1], ["vial-with-vaccine", 1], ["ophthalmoscope", 1], ["medications", 10]]),
  S("base-7", [["air-p-laptop", 1], ["g-flow-smartphone", 1], ["airheads-headphones", 1], ["electronics", 10]]),
  S("extra-1", [["fine-wine-bottle", 1], ["diamond-breeze-bottle", 1], ["omega-bottle", 1], ["alcohol", 10]]),
  S("extra-2", [["cheap-car-stereo", 1], ["affordable-dashcam", 1], ["hanging-dice", 1], ["car-parts", 10]]),
  S("extra-3", [["camping-stove", 1], ["snap-snap-lighter", 1], ["steel-carabiner", 1], ["carabiner-set", 10]]),
  S("extra-4", [["gyroscope", 1], ["modern-compass", 1], ["imperial-collectible-knife", 1], ["weapon-parts", 10]]),
  S("extra-5", [["maffi-earrings", 1], ["alon-gia-ring", 1], ["alon-gia-necklace", 1], ["costume-jewelry", 10]]),
  S("extra-6", [["thermometer", 1], ["vial-with-illegal-drug", 1], ["burex-condoms", 1], ["medications", 10]]),
  S("extra-7", [["key-ten-do-console", 1], ["ms-mic-headphones", 1], ["d-max-smartphone", 1], ["electronics", 10]]),
  S("special-1", [["collectitoy-3-figure", 1], ["old-huba-cigars", 1], ["mystic-card-chronicles-deck", 1]]),
  S("special-2", [["eclipse-bottle", 1], ["penarai-watch", 1], ["refier-necklace", 1]]),
  S("special-3", [["cyber-collectible-knife", 1], ["standard-gunpowder-kit", 1], ["reinforced-carabiner", 1]]),
  S("special-4", [["steering-wheel", 1], ["dashcam", 1], ["hubrid-laptop", 1]]),
  S("special-5", [["deity-statue", 1], ["vial-with-liquid", 1], ["glucometer", 1]]),
  S("special-6", [["ztx-console", 1], ["ds-max-headphones", 1], ["maffi-ring", 1]]),
  S("special-7", [["digital-soul-comic-book", 1], ["lacrocas-perfume", 1], ["zipit-condoms", 1]]),
  S("special-8", [["deity-statue", 1], ["car-perfume", 1], ["racer-keychain", 1]]),
  S("special-9", [["old-pocket-bottle", 4], ["premium-multitool", 1], ["redolive-lighter", 2]]),
  S("special-10", [["professional-gun-cleaning-kit", 1], ["professional-gun-grease", 1], ["ballistic-chronograph", 1]]),
  S("unique-1", [["nightfall-collectible-knife", 1], ["skydragon-lighter", 1], ["duchee-perfume", 1]]),
  S("unique-2", [["pd-station-laptop", 1], ["pit-bull-bobblehead", 1], ["pride-ring", 1]]),
  S("unique-3", [["high-precision-stove", 1], ["joker-s-choice-deck", 1], ["refined-gunpowder-kit", 1]]),
  S("unique-4", [["premium-car-compressor", 1], ["tuver-phone", 1], ["modern-tactical-binoculars", 1]]),
  S("unique-5", [["krystal-authority-bottle", 1], ["polex-watch", 1], ["playgirl-condoms", 1]]),
  S("unique-6", [["beat-head-headphones", 1], ["tactical-carabiner", 1], ["drone-controller", 1]]),
  S("unique-7", [["mask-comic-book", 1], ["penarai-necklace", 1], ["royal-motors-emblem", 1]]),
  S("unique-8", [["opaline-magazine", 1], ["amina-earrings", 1], ["cosmetic-ampule", 1]]),
  S("unique-9", [["dental-loupes", 1], ["synthetic-gun-grease", 1], ["collectible-multitool", 1]]),
  S("unique-10", [["collectitoy-x-ta", 1], ["premium-dashcam", 1], ["eason-mckinley-card", 1]]),
];

export function findItem(id: string): CollectionItem {
  const v = findValuable(id) ?? OTHER_ITEMS.find((i) => i.id === id);
  if (!v) throw new Error(`コレクションの品が見つかりません: ${id}`);
  return { id: v.id, en: v.en, ja: v.ja, rarity: 'rarity' in v ? v.rarity : undefined };
}

export function findTier(id: TierId): Tier {
  return TIERS.find((t) => t.id === id)!;
}
