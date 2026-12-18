import { operatorCheck } from './facts';
import type { RarityId } from './rarity';

/**
 * 鍵と金庫の地図のデータ（2026-12-07）。
 *
 * 2026-12-18 ユーザー決定: ゲームの画面に出る値は「確認済み」（運営者が画面で見て確かめた。確認日は公開した日・バージョンは記録なし）。
 *   出典のサイトは「手がかり」として残す。 鍵の場所・金庫の数が対象。Mini Drill の本数の推定は推定のまま。
 * 手がかりは robrun-wiki.com の
 * 建物の一覧・鍵の一覧・強盗先のガイドで、その wiki も robrun.info が読んだゲームデータとしている。
 * 日本語の名前と説明はこのサイトで付けたもの。ゲーム内で確かめたら KEYS_SOURCE と該当の行を直す。
 *
 * 鍵の「場所」は、その鍵で開く建物のこと。鍵そのものは金庫や棚からランダムに出て、決まった出現場所は無い。
 *
 * 地図（2026-12-07）: 運営者が撮ったゲーム内のマップのスクリーンショット（public/rob-run/map/looty-bay.webp・1109×877）。
 * 地区の形（shape）と札の位置（badge）、建物の印（pin）は、この画像の画素の座標で、このサイトで描いたもの。
 * robrun.info などの地図のデータ・座標は写さない。建物の印（pin）は、運営者がゲーム内で場所を確かめ、?pin の道具で置いたもの（2026-12-08・全27件）。
 * 地区名はゲームの地図の表記に合わせる（wiki の「Parkside」は、ゲームでは「PALMSIDE」と出る）。
 *
 * 画像は public/rob-run/keys/<image>.webp（robrun-wiki.com の切り抜き。許可を得て使用）。
 * カードキー・IDカードは、ゲームでも同じ絵なので画像を共有する。
 */

export const MAP = { src: '/rob-run/map/looty-bay.webp', width: 1109, height: 877 };

export type DistrictId = 'sunny-beach' | 'downtown' | 'palmside' | 'loraine-hills';

export type District = {
  id: DistrictId;
  en: string;
  ja: string;
  /** 地図の上の地区の形（SVG の polygon の points。島の岸と大通りに沿って、このサイトでなぞったもの） */
  shape: string;
  /** 地図の上で、選んだ数の札を置く位置 */
  badge: { x: number; y: number };
};

export const DISTRICTS: District[] = [
  {
    id: 'sunny-beach',
    en: 'Sunny Beach',
    ja: 'サニービーチ',
    // 西の島の、北の環状道路より南。南の桟橋まで
    shape:
      '160,262 400,262 445,315 440,420 422,520 420,620 415,700 390,750 340,762 336,822 278,822 278,762 160,722 100,680 98,560 102,420 98,330 100,262',
    badge: { x: 267, y: 512 },
  },
  {
    id: 'downtown',
    en: 'Downtown',
    ja: 'ダウンタウン',
    shape:
      '672,330 700,262 760,232 880,198 960,200 972,270 1005,320 1008,640 1000,742 950,752 700,756 690,700 700,600 690,450 670,370',
    badge: { x: 905, y: 625 },
  },
  {
    id: 'loraine-hills',
    en: 'Loraine Hills',
    ja: 'ロレイン・ヒルズ',
    // 西の島の北。北の環状道路から上と、東の丘
    shape: '95,262 90,230 140,150 220,80 330,58 420,64 500,100 545,160 540,240 510,300 445,315 400,262 160,262',
    badge: { x: 225, y: 118 },
  },
  {
    id: 'palmside',
    en: 'Palmside',
    ja: 'パームサイド',
    shape: '460,410 510,398 560,418 650,450 662,520 648,620 636,722 560,748 495,752 468,702 480,660 460,600 455,500',
    badge: { x: 590, y: 470 },
  },
];

export type KeyKind = 'safe' | 'room' | 'keycard' | 'idcard';

export const KEY_KINDS: { id: KeyKind; ja: string; what: string; en: string; whatEn: string }[] = [
  { id: 'room', ja: '部屋の鍵', what: '鍵のかかった扉を開ける（Room Key）', en: 'Room Keys', whatEn: 'Open a locked door' },
  {
    id: 'keycard',
    ja: 'カードキー・IDカード',
    what: '大きな建物の奥の扉を開ける（Keycard / ID Card）',
    en: 'Keycards and ID Cards',
    whatEn: 'Open the back rooms of the big buildings',
  },
  {
    id: 'safe',
    ja: '金庫の鍵',
    what: '小さな金庫を1つ開ける。ドリルは要らない（Safe Key）',
    en: 'Safe Keys',
    whatEn: 'Open one small safe, no drill needed',
  },
];

/** 英語版（2026-12-11）: 鍵で開ける物（RobKey.opens の日本語）の英語。このサイトで書いたもの */
export const OPENS_EN: Record<string, string> = {
  鍵のかかった部屋: 'locked room',
  'VIP ルーム': 'VIP room',
  左の隠し部屋: 'left hidden room',
  右の隠し部屋: 'right hidden room',
  地下の大麻部屋: 'basement weed room',
  隠し倉庫: 'hidden storeroom',
  証拠品室: 'evidence room',
  金庫室: 'vault room',
  武器庫: 'armory',
  金塊の部屋: 'gold vault',
  小さな金庫: 'small safe',
};

/** 英語版（2026-12-11）: 鍵の先の補足（RobKey.drillNote）の英語。鍵の id ごと。このサイトで書いたもの */
export const DRILL_NOTE_EN: Record<string, string> = {
  'room-key-vip-strip-club': 'Two large safes inside the VIP room.',
  'room-key-left-room-gas-station-downtown': 'One large safe in the room.',
  'room-key-right-room-gas-station-downtown': 'Two large safes in the room.',
  'room-key-weed-room':
    'Two large safes in the basement weed room (I checked this in-game on Dec 8, 2026). It looks like a gold key with a leaf on it.',
  'keycard-grand-hotel': 'Two large safes inside the hidden storeroom (I checked this in-game on Dec 16, 2026).',
  'keycard-police': 'Three safes inside the evidence room.',
  'keycard-gallery': 'Two large safes inside the vault room (I checked this in-game on Dec 16, 2026).',
  'id-card-police': 'Weapon racks inside, no safes.',
  'id-card-bank': "Gold bars inside. The bank's three safes are in the vault in front of it, whose door takes a Drill.",
};

/** 英語版（2026-12-11）: 建物の補足（Building.note）の英語。建物の id ごと。このサイトで書いたもの */
export const BUILDING_NOTE_EN: Record<string, string> = {
  'grand-hotel':
    'The Keycard gets you into a hidden storeroom. Stealing the Buletti on display needs a Jammer, and it alerts the whole city.',
  'jewelry-west': 'No keys and no safes, just display cases and shelves.',
  'strip-club': 'Two large safes inside the VIP room.',
  'electronics-dt': 'No keys and no safes.',
  'gas-station':
    'Two hidden rooms, left and right. The left one (purple key) has one large safe, the right one (gold key) has two (I checked this in-game on Dec 7, 2026).',
  'jewelry-east': 'No keys and no safes, just display cases and shelves.',
  bank: 'The vault door takes a Drill (barter only). Each bank safe inside takes one Mini Drill and 120 seconds. The gold vault needs an ID Card.',
  'weed-house':
    'The basement weed room opens with the gold Room Key and has two large safes inside (I checked this in-game on Dec 8, 2026).',
  'luxury-cottage': 'No keys and no safes.',
  gallery: 'The Keycard opens the vault room. The BIG EGG #53 case takes a Glass Cutter, which is a separate job.',
  police:
    'Three safes inside the Keycard evidence room. The armory needs an ID Card (traded for 20 pieces of evidence).',
};

/** 英語版で、鍵で開ける物・補足を出す */
export const opensText = (k: RobKey, lang: 'ja' | 'en') => (lang === 'en' ? (OPENS_EN[k.opens] ?? k.opens) : k.opens);
export const drillNoteText = (k: RobKey, lang: 'ja' | 'en') =>
  lang === 'en' ? DRILL_NOTE_EN[k.id] : k.drillNote;
export const buildingNoteText = (b: Building, lang: 'ja' | 'en') =>
  lang === 'en' ? BUILDING_NOTE_EN[b.id] : b.note;

export type RobKey = {
  id: string;
  /** ゲーム内の英語名（ゲームの画面で探すときの手がかり） */
  en: string;
  kind: KeyKind;
  rarity: RarityId;
  /** 開ける建物 */
  building: string;
  /** 開ける物（日本語） */
  opens: string;
  /** フェンスの買い取り値（悪名レベル1）。分からないものは null */
  fence: number | null;
  /**
   * この鍵で開けた先にある、Mini Drill で開ける金庫の数。[少ない場合, 多い場合]。
   * 金庫の鍵は小さな金庫を開けるだけなので、いつも 0（2026-12-07 ユーザー指摘で、建物の数を数えていた誤りを直した）。
   */
  drills: [number, number];
  /**
   * confirmed: 運営者がゲーム内で確かめた（ガソリンスタンドの左右。2026-12-07・部屋の金庫を数えた・ゲームのバージョンは記録なし。美術館の金庫室とグランドホテルの隠し倉庫は 2026-12-16 にユーザーの知らせで2つずつに直した）／
   * stated: 鍵の先の中身として金庫の数が書かれている（VIP ルーム・証拠品室）／
   * inferred: 「扉の奥の大きな金庫には Mini Drill が要る」と、建物の金庫の数からの推定／
   * none: 鍵の先に金庫は無い（金庫の鍵、中身の報告に金庫が無い部屋）
   */
  drillBasis: 'confirmed' | 'stated' | 'inferred' | 'none';
  /** 鍵の先についての補足 */
  drillNote?: string;
  /** 画像のファイル名。手元に画像が無い鍵は null */
  image: string | null;
};

export type Building = {
  id: string;
  en: string;
  ja: string;
  district: DistrictId;
  /** 建物の中の Mini Drill で開ける金庫の数 */
  drills: number;
  /** 補足（分かっていること・分からないこと） */
  note?: string;
  /** 地図の上の位置（MAP の画素）。運営者がゲーム内で確かめて置いたもの。新しい建物は ?pin の道具で置いて足す */
  pin?: { x: number; y: number };
};

export const BUILDINGS: Building[] = [
  // サニービーチ（11）
  { id: 'convenience-sb', en: 'Convenience Store', ja: 'コンビニ', district: 'sunny-beach', drills: 1, pin: { x: 241, y: 526 } },
  { id: 'electronics-sb', en: 'Electronics Store', ja: '電器店', district: 'sunny-beach', drills: 0, pin: { x: 358, y: 560 } },
  {
    id: 'equipment-west',
    en: 'Equipment Store: West',
    ja: '装備店（西）',
    district: 'sunny-beach',
    drills: 2,
    pin: { x: 321, y: 526 },
  },
  {
    id: 'grand-hotel',
    en: 'Grand Hotel',
    ja: 'グランドホテル',
    district: 'sunny-beach',
    drills: 2,
    pin: { x: 290, y: 425 },
    note: 'カードキーで隠し倉庫に入れる。展示の Buletti を盗むには Jammer が要る（市内全体に通報される）。',
  },
  { id: 'gun-west', en: 'Gun Shop: West', ja: '銃砲店（西）', district: 'sunny-beach', drills: 2, pin: { x: 310, y: 559 } },
  {
    id: 'jewelry-west',
    en: 'Jewelry Store: West',
    ja: '宝石店（西）',
    district: 'sunny-beach',
    drills: 0,
    pin: { x: 222, y: 505 },
    note: '鍵も金庫も無い。ショーケースと棚だけ。',
  },
  {
    id: 'ocean-breeze',
    en: 'Ocean Breeze Café',
    ja: 'オーシャンブリーズ・カフェ',
    district: 'sunny-beach',
    drills: 0,
    pin: { x: 295, y: 788 },
  },
  { id: 'pharmacy-sb', en: 'Pharmacy', ja: '薬局', district: 'sunny-beach', drills: 1, pin: { x: 343, y: 560 } },
  { id: 'reef-hotel', en: 'Reef Hotel', ja: 'リーフホテル', district: 'sunny-beach', drills: 2, pin: { x: 270, y: 621 } },
  {
    id: 'seasons-hotel',
    en: 'Seasons Hotel',
    ja: 'シーズンズホテル',
    district: 'sunny-beach',
    drills: 0,
    pin: { x: 335, y: 621 },
  },
  {
    id: 'strip-club',
    en: 'Strip Club',
    ja: 'ストリップクラブ',
    district: 'sunny-beach',
    drills: 2,
    pin: { x: 179, y: 607 },
    note: 'VIP ルームの中に大きな金庫が2つ。',
  },

  // ダウンタウン（9）。wiki にあった「中央のコンビニ」はゲームに無い（運営者がゲーム内で確認・2026-12-08）ので、店も鍵も外した。
  // 残るコンビニは1軒なので「北」を付けない（id はそのまま）
  {
    id: 'convenience-dt-north',
    en: 'Convenience Store',
    ja: 'コンビニ',
    district: 'downtown',
    drills: 1,
    pin: { x: 979, y: 379 },
  },
  {
    id: 'electronics-dt',
    en: 'Electronics Store',
    ja: '電器店',
    district: 'downtown',
    drills: 0,
    pin: { x: 748, y: 395 },
    note: '鍵も金庫も無い。',
  },
  {
    id: 'equipment-east',
    en: 'Equipment Store: East',
    ja: '装備店（東）',
    district: 'downtown',
    drills: 2,
    pin: { x: 824, y: 694 },
  },
  {
    id: 'gas-station',
    en: 'Gas Station',
    ja: 'ガソリンスタンド',
    district: 'downtown',
    drills: 3,
    pin: { x: 759, y: 504 },
    note: '隠し部屋が左右に2つ。左（紫の鍵）に大きな金庫が1つ、右（金の鍵）に2つ（運営者がゲーム内で確認・2026-12-07）。',
  },
  { id: 'gun-east', en: 'Gun Shop: East', ja: '銃砲店（東）', district: 'downtown', drills: 2, pin: { x: 920, y: 690 } },
  {
    id: 'jewelry-east',
    en: 'Jewelry Store: East',
    ja: '宝石店（東）',
    district: 'downtown',
    drills: 0,
    pin: { x: 863, y: 562 },
    note: '鍵も金庫も無い。ショーケースと棚だけ。',
  },
  {
    id: 'bank',
    en: 'Looty Bay Bank',
    ja: 'ルーティベイ銀行',
    district: 'downtown',
    drills: 3,
    pin: { x: 840, y: 283 },
    note: '金庫室の扉は Drill（交換でしか手に入らない）で開ける。中の銀行の金庫は Mini Drill 1つで120秒。金塊の部屋は IDカード。',
  },
  { id: 'pharmacy-dt', en: 'Pharmacy', ja: '薬局', district: 'downtown', drills: 1, pin: { x: 861, y: 509 } },
  {
    id: 'rusty-burgers',
    en: 'Rusty Burgers Café',
    ja: 'ラスティバーガー・カフェ',
    district: 'downtown',
    drills: 0,
    pin: { x: 764, y: 567 },
  },

  // ロレイン・ヒルズ（5）
  { id: 'mansion', en: "Aristocrat's Mansion", ja: '貴族の屋敷', district: 'loraine-hills', drills: 0, pin: { x: 257, y: 184 } },
  {
    // 右上（北東）の家。地下に金色の鍵で入る大麻部屋があり、中に大きな金庫が2つ（運営者がゲーム内で確認・2026-12-08）。
    // robrun-wiki.com・robrun.info が「Cottage No. 3」と呼ぶ建物と同じとみられる（同じ鍵 vip_key_3・金庫2つ）。
    // ゲームの地図に「No. 3」の表記は無いので、その名前は使わない（運営者の指摘・2026-12-08）。
    // 英語の名前は robrunstatus.com の「Cottage, north-east」に合わせた（ゲームのファイルでは drug house とされる）
    id: 'weed-house',
    en: 'Cottage (north-east)',
    ja: '右上の家',
    district: 'loraine-hills',
    drills: 2,
    pin: { x: 367, y: 155 },
    note: '地下の大麻部屋は金色の部屋の鍵で開き、中に大きな金庫が2つ（運営者がゲーム内で確認・2026-12-08）。',
  },
  { id: 'cottage-4', en: 'Cottage No. 4', ja: 'コテージ 4号', district: 'loraine-hills', drills: 0, pin: { x: 357, y: 210 } },
  { id: 'cottage-5', en: 'Cottage No. 5', ja: 'コテージ 5号', district: 'loraine-hills', drills: 1, pin: { x: 314, y: 212 } },
  {
    id: 'luxury-cottage',
    en: 'Luxury Cottage',
    ja: '高級コテージ',
    district: 'loraine-hills',
    drills: 0,
    pin: { x: 257, y: 198 },
    note: '鍵も金庫も無い。',
  },

  // パームサイド（2）
  {
    id: 'gallery',
    en: 'Art Gallery',
    ja: '美術館',
    district: 'palmside',
    drills: 2,
    pin: { x: 551, y: 697 },
    note: 'カードキーで金庫室に入れる。BIG EGG #53 のケースは Glass Cutter で開ける（別の仕事）。',
  },
  {
    id: 'police',
    en: 'Police Station',
    ja: '警察署',
    district: 'palmside',
    drills: 3,
    pin: { x: 512, y: 592 },
    note: 'カードキーの証拠品室の中に金庫が3つ。武器庫は IDカード（証拠品20個と交換）。',
  },
];

const K = (
  id: string,
  en: string,
  kind: KeyKind,
  rarity: RarityId,
  building: string,
  opens: string,
  fence: number | null,
  image: string | null = id,
  drills: [number, number] = [0, 0],
  drillBasis: RobKey['drillBasis'] = 'none',
  drillNote?: string,
): RobKey => ({ id, en, kind, rarity, building, opens, fence, image, drills, drillBasis, drillNote });

/** 部屋の鍵: 建物の Mini Drill の金庫が、扉の奥にあるとみた推定 */
const R = (id: string, en: string, rarity: RarityId, building: string, opens: string, fence: number, n: number) =>
  K(id, en, 'room', rarity, building, opens, fence, id, [n, n], 'inferred');

export const KEYS: RobKey[] = [
  // 部屋の鍵（14）
  R(
    'room-key-convenience-store-sunny-beach',
    'Room Key · Convenience Store, Sunny Beach',
    'epic',
    'convenience-sb',
    '鍵のかかった部屋',
    2880,
    1,
  ),
  R(
    'room-key-equipment-store-sunny-beach',
    'Room Key · Equipment Store, Sunny Beach',
    'epic',
    'equipment-west',
    '鍵のかかった部屋',
    2100,
    2,
  ),
  R('room-key-gun-shop-sunny-beach', 'Room Key · Gun Shop, Sunny Beach', 'epic', 'gun-west', '鍵のかかった部屋', 2250, 2),
  R('room-key-pharmacy-sunny-beach', 'Room Key · Pharmacy, Sunny Beach', 'epic', 'pharmacy-sb', '鍵のかかった部屋', 2570, 1),
  R(
    'room-key-one-of-the-hotels-sunny-beach',
    'Room Key · one of the Hotels, Sunny Beach',
    'epic',
    'reef-hotel',
    '鍵のかかった部屋',
    2370,
    2,
  ),
  K(
    'room-key-vip-strip-club',
    'Room Key · VIP, Strip Club',
    'room',
    'legendary',
    'strip-club',
    'VIP ルーム',
    2570,
    undefined,
    [2, 2],
    'stated',
    'VIP ルームの中に大きな金庫が2つ。',
  ),
  R(
    'room-key-convenience-store-downtown',
    'Room Key · Convenience Store, Downtown',
    'epic',
    'convenience-dt-north',
    '鍵のかかった部屋',
    2350,
    1,
  ),
  R(
    'room-key-equipment-store-downtown',
    'Room Key · Equipment Store, Downtown',
    'epic',
    'equipment-east',
    '鍵のかかった部屋',
    2250,
    2,
  ),
  R('room-key-gun-shop-downtown', 'Room Key · Gun Shop, Downtown', 'epic', 'gun-east', '鍵のかかった部屋', 2650, 2),
  R('room-key-pharmacy-downtown', 'Room Key · Pharmacy, Downtown', 'epic', 'pharmacy-dt', '鍵のかかった部屋', 2450, 1),
  K(
    'room-key-left-room-gas-station-downtown',
    'Room Key · left room, Gas Station, Downtown',
    'room',
    'epic',
    'gas-station',
    '左の隠し部屋',
    2700,
    undefined,
    [1, 1],
    'confirmed',
    '部屋の中に大きな金庫が1つ。',
  ),
  K(
    'room-key-right-room-gas-station-downtown',
    'Room Key · right room, Gas Station, Downtown',
    'room',
    'legendary',
    'gas-station',
    '右の隠し部屋',
    5820,
    undefined,
    [2, 2],
    'confirmed',
    '部屋の中に大きな金庫が2つ。',
  ),
  // 見た目は葉っぱの付いた金の鍵（運営者が確認）。データの上の名前は「Keycard」（vip_key_3・レジェンダリー・フェンス $5,100。
  // robrun.info・robrun-wiki.com）。画像は運営者が撮ったゲーム画面からの切り抜き（assets/rob-run/keys-own/・scripts/cut-own-key-image.mjs）
  K(
    'room-key-weed-room',
    'Keycard (Cottage, north-east)',
    'room',
    'legendary',
    'weed-house',
    '地下の大麻部屋',
    5100,
    'room-key-weed-room',
    [2, 2],
    'confirmed',
    '地下の大麻部屋の中に大きな金庫が2つ（運営者がゲーム内で確認・2026-12-08）。見た目は葉っぱの付いた金の鍵。',
  ),
  R(
    'room-key-one-of-the-cottages-loraine-hills',
    'Room Key · one of the Cottages, Loraine Hills',
    'epic',
    'cottage-5',
    '鍵のかかった部屋',
    2340,
    1,
  ),

  // カードキー（3。wiki の Cottage No. 3 のカードキーは、コテージ3号がゲームに無いので外した・2026-12-08）・IDカード（2）
  K(
    'keycard-grand-hotel',
    'Keycard (Grand Hotel)',
    'keycard',
    'legendary',
    'grand-hotel',
    '隠し倉庫',
    5620,
    'keycard',
    [2, 2],
    'confirmed',
    '隠し倉庫の中に大きな金庫が2つ（運営者がゲーム内で確認・2026-12-16）。',
  ),
  K(
    'keycard-police',
    'Keycard (Police Station)',
    'keycard',
    'legendary',
    'police',
    '証拠品室',
    4620,
    'keycard',
    [3, 3],
    'stated',
    '証拠品室の中に金庫が3つ。',
  ),
  K(
    'keycard-gallery',
    'Keycard (Art Gallery)',
    'keycard',
    'legendary',
    'gallery',
    '金庫室',
    4320,
    'keycard',
    [2, 2],
    'confirmed',
    '金庫室の中に大きな金庫が2つ（運営者がゲーム内で確認・2026-12-16）。',
  ),
  K(
    'id-card-police',
    'ID Card (Police armory)',
    'idcard',
    'exotic',
    'police',
    '武器庫',
    7200,
    'id-card',
    [0, 0],
    'none',
    '中は武器の棚。金庫は無い。',
  ),
  K(
    'id-card-bank',
    'ID Card (Bank gold vault)',
    'idcard',
    'exotic',
    'bank',
    '金塊の部屋',
    8200,
    'id-card',
    [0, 0],
    'none',
    '中は金塊。銀行の金庫3つは手前の金庫室にあり、その扉は Drill で開ける。',
  ),

  // 金庫の鍵（13）。wiki にあった「中央コンビニの金庫の鍵」は、店ごとゲームに無いので外した（2026-12-08）
  K(
    'safe-key-convenience-store-sunny-beach',
    'Safe Key · Convenience Store, Sunny Beach',
    'safe',
    'uncommon',
    'convenience-sb',
    '小さな金庫',
    500,
  ),
  K(
    'safe-key-electronics-store-sunny-beach',
    'Safe Key · Electronics Store, Sunny Beach',
    'safe',
    'uncommon',
    'electronics-sb',
    '小さな金庫',
    500,
  ),
  K(
    'safe-key-cafe-on-the-pier-sunny-beach',
    'Safe Key · Café on the pier, Sunny Beach',
    'safe',
    'uncommon',
    'ocean-breeze',
    '小さな金庫',
    500,
  ),
  K('safe-key-pharmacy-sunny-beach', 'Safe Key · Pharmacy, Sunny Beach', 'safe', 'uncommon', 'pharmacy-sb', '小さな金庫', 500),
  K('safe-key-reef-hotel-sunny-beach', 'Safe Key · Reef Hotel, Sunny Beach', 'safe', 'uncommon', 'reef-hotel', '小さな金庫', 500),
  K(
    'safe-key-seasons-hotel-sunny-beach',
    'Safe Key · Seasons Hotel, Sunny Beach',
    'safe',
    'uncommon',
    'seasons-hotel',
    '小さな金庫',
    500,
  ),
  K('safe-key-strip-club', 'Safe Key · Strip Club', 'safe', 'uncommon', 'strip-club', '小さな金庫', 500),
  K(
    'safe-key-convenience-store-northern-downtown',
    'Safe Key · Convenience Store, Northern Downtown',
    'safe',
    'uncommon',
    'convenience-dt-north',
    '小さな金庫',
    500,
  ),
  K('safe-key-pharmacy-downtown', 'Safe Key · Pharmacy, Downtown', 'safe', 'uncommon', 'pharmacy-dt', '小さな金庫', 500),
  K('safe-key-gas-station-downtown', 'Safe Key · Gas Station, Downtown', 'safe', 'uncommon', 'gas-station', '小さな金庫', 500),
  K('safe-key-cafe-downtown', 'Safe Key · Café, Downtown', 'safe', 'uncommon', 'rusty-burgers', '小さな金庫', 500),
  K('safe-key-mansion-loraine-hills', 'Safe Key · Mansion, Loraine Hills', 'safe', 'uncommon', 'mansion', '小さな金庫', 500),
  K(
    'safe-key-one-of-the-cottages-loraine-hills',
    'Safe Key · one of the Cottages, Loraine Hills',
    'safe',
    'uncommon',
    'cottage-4',
    '小さな金庫',
    500,
  ),
];

export const BUILDING_BY_ID = new Map(BUILDINGS.map((b) => [b.id, b]));
export const KEY_BY_ID = new Map(KEYS.map((k) => [k.id, k]));

export function keyImage(k: RobKey): string | null {
  return k.image ? `/rob-run/keys/${k.image}.webp` : null;
}

export function keysOf(buildingId: string): RobKey[] {
  return KEYS.filter((k) => k.building === buildingId);
}

export const KEYS_SOURCE = {
  status: 'コミュニティ情報・未確認' as const,
  checkedAt: '2026-12-07',
  /** 鍵の場所・金庫の数を運営者が画面で確かめた（2026-12-18 決定・確認日は公開日） */
  confirmed: operatorCheck('2026-12-07'),
  sources: [
    {
      title: 'robrun-wiki.com「Rob Run heist locations」（建物ごとの鍵と金庫）',
      titleEn: 'robrun-wiki.com "Rob Run heist locations" (keys and vaults per building)',
      url: 'https://robrun-wiki.com/en/wiki/places/',
    },
    {
      title: 'robrun-wiki.com「Rob Run keys: where to find them」（鍵の一覧）',
      titleEn: 'robrun-wiki.com "Rob Run keys: where to find them" (key list)',
      url: 'https://robrun-wiki.com/en/guides/keys-locations/',
    },
    {
      title: 'robrun-wiki.com「Heist targets」（鍵部屋の中の金庫）',
      titleEn: 'robrun-wiki.com "Heist targets" (vaults inside key rooms)',
      url: 'https://robrun-wiki.com/en/guides/heist-targets/',
    },
    {
      title: 'robrun.info「Keycard」（vip_key_3。北東の家の鍵の名前と値段）',
      titleEn: 'robrun.info "Keycard" (vip_key_3: name and price of the northeast house key)',
      url: 'https://robrun.info/en/items/vip_key_3/',
    },
    {
      title: 'robrunstatus.com「ROB RUN Keys Guide」（北東の家の地下の部屋）',
      titleEn: 'robrunstatus.com "ROB RUN Keys Guide" (basement room of the northeast house)',
      url: 'https://robrunstatus.com/guides/keys',
    },
  ],
  /** 上の wiki が手がかりにしている元のデータ */
  origin: 'robrun.info（ゲームのデータを読んだ非公式サイト）',
  originEn: 'robrun.info (an unofficial site that reads the game data)',
};
