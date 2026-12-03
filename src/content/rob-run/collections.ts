/**
 * コレクションテーブルのセット（2026-12-03・R3 前倒し）。コレクション表のツール（/rob-run/tools/collection）がここを読む。
 *
 * 状態（CLAUDE.md ルール6）: 全セット「コミュニティ情報・未確認」。手がかりは robrun-wiki.com のコレクション一覧
 * （robrun-wiki.com 自身も robrun.info の情報で、ゲーム内では未確認としている）。並べ方・日本語の名前・文章はこのサイトで書いた。
 * ゲーム内で確かめたセットは verified に確認日・バージョン・方法を入れる。アップデートで中身が変わったら運営者が直す。
 *
 * 画像: robrun-wiki.com のアイテムの切り抜きを、運営者の許可を得て public/rob-run/items/ に取り込んだもの（CLAUDE.md ルール8 の例外）。
 * 背景・枠はこのサイトで作る。新しい品を足すときは、同じ名前の .webp を置く（scripts/check-collections.mjs が確かめる）。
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
  },
  {
    id: 'special',
    name: '特別',
    en: 'Special',
    crate: 'レアなコレクションの木箱',
    crateEn: 'Rare Collection Crate',
    price: 150_000,
    unlock: 'Shipments での解放が必要',
  },
  {
    id: 'unique',
    name: 'ユニーク',
    en: 'Unique',
    crate: 'ユニークなコレクションの木箱',
    crateEn: 'Unique Collection Crate',
    price: 500_000,
    unlock: 'Shipments での解放が必要',
  },
];

export type CollectionItem = {
  id: string;
  /** ゲームの英語名（ゲームは日本語に対応していないので、探すときはこちら） */
  en: string;
  /** このサイトで付けた日本語名 */
  ja: string;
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
  note: 'robrun-wiki.com も robrun.info の情報としていて、ゲーム内では未確認',
};

/** 画像の出どころ（許可を得て使用） */
export const ITEM_IMAGE_CREDIT = 'アイテム画像: robrun-wiki.com（許可を得て使用）・ゲームのアイコン © Kefir';

export function itemImage(id: string): string {
  return `/rob-run/items/${id}.webp`;
}

export const COLLECTION_ITEMS: CollectionItem[] = [
  { id: "black-pirate-bottle", en: "Black Pirate Bottle", ja: "Black Pirate のボトル" },
  { id: "severka-bottle", en: "Severka Bottle", ja: "Severka のボトル" },
  { id: "happy-forester-bottle", en: "Happy Forester Bottle", ja: "Happy Forester のボトル" },
  { id: "alcohol", en: "Alcohol", ja: "酒類" },
  { id: "spark-plugs", en: "Spark Plugs", ja: "スパークプラグ" },
  { id: "car-headlight", en: "Car Headlight", ja: "車のヘッドライト" },
  { id: "dw-04", en: "DW-04", ja: "DW-04" },
  { id: "car-parts", en: "Car Parts", ja: "車の部品" },
  { id: "field-ration", en: "Field Ration", ja: "携行食" },
  { id: "laser-rangefinder", en: "Laser Rangefinder", ja: "レーザー距離計" },
  { id: "binoculars", en: "Binoculars", ja: "双眼鏡" },
  { id: "carabiner-set", en: "Carabiner Set", ja: "カラビナのセット" },
  { id: "gun-cleaning-kit", en: "Gun Cleaning Kit", ja: "銃の手入れ道具" },
  { id: "gun-grease", en: "Gun Grease", ja: "銃用グリス" },
  { id: "basic-gunpowder-kit", en: "Basic Gunpowder Kit", ja: "火薬キット（初級）" },
  { id: "weapon-parts", en: "Weapon Parts", ja: "銃の部品" },
  { id: "sugi-earrings", en: "SUGI Earrings", ja: "SUGI のピアス" },
  { id: "pegiuet-watch", en: "PEGIUET Watch", ja: "PEGIUET の腕時計" },
  { id: "chipardi-necklace", en: "CHIPARDI Necklace", ja: "CHIPARDI のネックレス" },
  { id: "costume-jewelry", en: "Costume Jewelry", ja: "模造アクセサリー" },
  { id: "vial-with-supplements", en: "Vial With Supplements", ja: "サプリ入りの小瓶" },
  { id: "vial-with-vaccine", en: "Vial With Vaccine", ja: "ワクチン入りの小瓶" },
  { id: "ophthalmoscope", en: "Ophthalmoscope", ja: "検眼鏡" },
  { id: "medications", en: "Medications", ja: "医薬品" },
  { id: "electronics", en: "Electronics", ja: "電子機器" },
  { id: "air-p-laptop", en: "AIR-P Laptop", ja: "AIR-P のノートPC" },
  { id: "g-flow-smartphone", en: "G-FLOW Smartphone", ja: "G-FLOW のスマホ" },
  { id: "airheads-headphones", en: "AIRHEADS Headphones", ja: "AIRHEADS のヘッドホン" },
  { id: "fine-wine-bottle", en: "Fine Wine Bottle", ja: "上等なワインのボトル" },
  { id: "diamond-breeze-bottle", en: "Diamond Breeze Bottle", ja: "Diamond Breeze のボトル" },
  { id: "omega-bottle", en: "Omega Bottle", ja: "Omega のボトル" },
  { id: "cheap-car-stereo", en: "Cheap Car Stereo", ja: "安物のカーステレオ" },
  { id: "affordable-dashcam", en: "Affordable Dashcam", ja: "手頃なドラレコ" },
  { id: "hanging-dice", en: "Hanging Dice", ja: "吊り下げダイス" },
  { id: "camping-stove", en: "Camping Stove", ja: "キャンプ用コンロ" },
  { id: "snap-snap-lighter", en: "Snap-Snap Lighter", ja: "Snap-Snap のライター" },
  { id: "steel-carabiner", en: "Steel Carabiner", ja: "スチールのカラビナ" },
  { id: "gyroscope", en: "Gyroscope", ja: "ジャイロスコープ" },
  { id: "modern-compass", en: "Modern Compass", ja: "新型のコンパス" },
  { id: "imperial-collectible-knife", en: "Imperial Collectible Knife", ja: "Imperial の収集用ナイフ" },
  { id: "maffi-earrings", en: "MAFFI Earrings", ja: "MAFFI のピアス" },
  { id: "alon-gia-ring", en: "ALON GIA Ring", ja: "ALON GIA の指輪" },
  { id: "alon-gia-necklace", en: "ALON GIA Necklace", ja: "ALON GIA のネックレス" },
  { id: "thermometer", en: "Thermometer", ja: "体温計" },
  { id: "vial-with-illegal-drug", en: "Vial With Illegal Drug", ja: "違法薬物入りの小瓶" },
  { id: "burex-condoms", en: "Burex Condoms", ja: "Burex のコンドーム" },
  { id: "key-ten-do-console", en: "Key-Ten-Do Console", ja: "Key-Ten-Do のゲーム機" },
  { id: "ms-mic-headphones", en: "MS MIC Headphones", ja: "MS MIC のヘッドホン" },
  { id: "d-max-smartphone", en: "D-MAX Smartphone", ja: "D-MAX のスマホ" },
  { id: "collectitoy-3-figure", en: "CollectiToy #3 Figure", ja: "CollectiToy #3 のフィギュア" },
  { id: "old-huba-cigars", en: "Old Huba Cigars", ja: "Old Huba の葉巻" },
  { id: "mystic-card-chronicles-deck", en: "Mystic Card Chronicles Deck", ja: "Mystic Card Chronicles のデッキ" },
  { id: "eclipse-bottle", en: "Eclipse Bottle", ja: "Eclipse のボトル" },
  { id: "penarai-watch", en: "PENARAI Watch", ja: "PENARAI の腕時計" },
  { id: "refier-necklace", en: "REFIER Necklace", ja: "REFIER のネックレス" },
  { id: "cyber-collectible-knife", en: "Cyber Collectible Knife", ja: "Cyber の収集用ナイフ" },
  { id: "standard-gunpowder-kit", en: "Standard Gunpowder Kit", ja: "火薬キット（標準）" },
  { id: "reinforced-carabiner", en: "Reinforced Carabiner", ja: "強化カラビナ" },
  { id: "steering-wheel", en: "Steering Wheel", ja: "ハンドル" },
  { id: "dashcam", en: "Dashcam", ja: "ドラレコ" },
  { id: "hubrid-laptop", en: "HUBRID Laptop", ja: "HUBRID のノートPC" },
  { id: "deity-statue", en: "Deity Statue", ja: "神像" },
  { id: "vial-with-liquid", en: "Vial With Liquid", ja: "液体入りの小瓶" },
  { id: "glucometer", en: "Glucometer", ja: "血糖値計" },
  { id: "ztx-console", en: "ZTX Console", ja: "ZTX のゲーム機" },
  { id: "ds-max-headphones", en: "DS MAX Headphones", ja: "DS MAX のヘッドホン" },
  { id: "maffi-ring", en: "MAFFI Ring", ja: "MAFFI の指輪" },
  { id: "digital-soul-comic-book", en: "DIGITAL SOUL Comic Book", ja: "DIGITAL SOUL のコミック" },
  { id: "lacrocas-perfume", en: "LACROCAS Perfume", ja: "LACROCAS の香水" },
  { id: "zipit-condoms", en: "Zipit Condoms", ja: "Zipit のコンドーム" },
  { id: "car-perfume", en: "Car Perfume", ja: "車用の芳香剤" },
  { id: "racer-keychain", en: "Racer Keychain", ja: "レーサーのキーホルダー" },
  { id: "old-pocket-bottle", en: "Old Pocket Bottle", ja: "古いポケット瓶" },
  { id: "premium-multitool", en: "Premium Multitool", ja: "高級マルチツール" },
  { id: "redolive-lighter", en: "RedOlive Lighter", ja: "RedOlive のライター" },
  { id: "professional-gun-cleaning-kit", en: "Professional Gun Cleaning Kit", ja: "銃の手入れ道具（プロ用）" },
  { id: "professional-gun-grease", en: "Professional Gun Grease", ja: "銃用グリス（プロ用）" },
  { id: "ballistic-chronograph", en: "Ballistic Chronograph", ja: "弾速計" },
  { id: "nightfall-collectible-knife", en: "Nightfall Collectible Knife", ja: "Nightfall の収集用ナイフ" },
  { id: "skydragon-lighter", en: "SkyDragon Lighter", ja: "SkyDragon のライター" },
  { id: "duchee-perfume", en: "DUCHEE Perfume", ja: "DUCHEE の香水" },
  { id: "pd-station-laptop", en: "PD STATION Laptop", ja: "PD STATION のノートPC" },
  { id: "pit-bull-bobblehead", en: "Pit Bull Bobblehead", ja: "ピットブルの首振り人形" },
  { id: "pride-ring", en: "PRIDE Ring", ja: "PRIDE の指輪" },
  { id: "high-precision-stove", en: "High-precision Stove", ja: "高精度のコンロ" },
  { id: "joker-s-choice-deck", en: "Joker's Choice Deck", ja: "Joker's Choice のデッキ" },
  { id: "refined-gunpowder-kit", en: "Refined Gunpowder Kit", ja: "火薬キット（精製）" },
  { id: "premium-car-compressor", en: "Premium Car Compressor", ja: "高級カーコンプレッサー" },
  { id: "tuver-phone", en: "Tuver Phone", ja: "Tuver の電話" },
  { id: "modern-tactical-binoculars", en: "Modern Tactical Binoculars", ja: "新型の戦術双眼鏡" },
  { id: "krystal-authority-bottle", en: "Krystal Authority Bottle", ja: "Krystal Authority のボトル" },
  { id: "polex-watch", en: "POLEX Watch", ja: "POLEX の腕時計" },
  { id: "playgirl-condoms", en: "Playgirl Condoms", ja: "Playgirl のコンドーム" },
  { id: "beat-head-headphones", en: "Beat Head Headphones", ja: "Beat Head のヘッドホン" },
  { id: "tactical-carabiner", en: "Tactical Carabiner", ja: "戦術カラビナ" },
  { id: "drone-controller", en: "Drone Controller", ja: "ドローンのコントローラー" },
  { id: "mask-comic-book", en: "MASK Comic Book", ja: "MASK のコミック" },
  { id: "penarai-necklace", en: "PENARAI Necklace", ja: "PENARAI のネックレス" },
  { id: "royal-motors-emblem", en: "Royal Motors Emblem", ja: "Royal Motors のエンブレム" },
  { id: "opaline-magazine", en: "OPALINE Magazine", ja: "OPALINE の雑誌" },
  { id: "amina-earrings", en: "AMINA Earrings", ja: "AMINA のピアス" },
  { id: "cosmetic-ampule", en: "Cosmetic Ampule", ja: "美容液のアンプル" },
  { id: "dental-loupes", en: "Dental Loupes", ja: "歯科用ルーペ" },
  { id: "synthetic-gun-grease", en: "Synthetic Gun Grease", ja: "合成の銃用グリス" },
  { id: "collectible-multitool", en: "Collectible Multitool", ja: "収集用マルチツール" },
  { id: "collectitoy-x-ta", en: "CollectiToy x TA", ja: "CollectiToy × TA" },
  { id: "premium-dashcam", en: "Premium Dashcam", ja: "高級ドラレコ" },
  { id: "eason-mckinley-card", en: "Eason McKinley Card", ja: "Eason McKinley のカード" },
];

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

const byId = new Map(COLLECTION_ITEMS.map((i) => [i.id, i]));
export function findItem(id: string): CollectionItem {
  const i = byId.get(id);
  if (!i) throw new Error(`コレクションの品が見つかりません: ${id}`);
  return i;
}

export function findTier(id: TierId): Tier {
  return TIERS.find((t) => t.id === id)!;
}
