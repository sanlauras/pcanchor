import { operatorCheck } from './facts';
/**
 * デコーダー計算の値（2026-12-03）。拠点の建物の警備パネル・ヒューズ・デコーダー。
 *
 * 2026-12-18 ユーザー決定: ゲームの画面に出る値は「確認済み」（運営者が画面で見て確かめた。確認日は公開した日・バージョンは記録なし）。
 *   出典のサイトは「手がかり」として残す。 品ごとの点数・防御の点が対象。取り付けの秒数（INSTALL_SECONDS）は未確認のまま。
 * 手がかりは robrun-wiki.com のデコーダー計算と
 * 各アイテムのページで、その wiki も robrun.info が読んだゲームデータとしている。ゲーム内で確かめたら、
 * DECODER_SOURCE.status を変え、確認日・バージョン・方法を書く。
 * 日本語の名前と説明はこのサイトで書いたもの。
 */

export type FuseTier = 'uncommon' | 'epic' | 'legendary';

export const FUSE_TIERS: FuseTier[] = ['uncommon', 'epic', 'legendary'];

export type Structure = {
  id: string;
  en: string;
  ja: string;
  group: 'building' | 'fence';
  /** ヒューズが無いときの防御点 */
  base: number;
  /** ヒューズを差せる枠の数 */
  slots: number;
};

export const STRUCTURES: Structure[] = [
  { id: 'trailer', en: 'Trailer', ja: 'トレーラー', group: 'building', base: 5, slots: 9 },
  { id: 'small-house', en: 'Small House', ja: 'スモールハウス', group: 'building', base: 15, slots: 27 },
  { id: 'grow-room', en: 'Grow Room', ja: '栽培室', group: 'building', base: 5, slots: 9 },
  { id: 'chemical-laboratory', en: 'Chemical Laboratory', ja: '化学ラボ', group: 'building', base: 3, slots: 6 },
  { id: 'workshop', en: 'Workshop', ja: '作業場', group: 'building', base: 5, slots: 9 },
  { id: 'warehouse', en: 'Warehouse', ja: '倉庫', group: 'building', base: 10, slots: 15 },
  { id: 'car-garage', en: 'Car Garage', ja: 'ガレージ', group: 'building', base: 4, slots: 6 },
  { id: 'large-car-garage', en: 'Large Car Garage', ja: '大きいガレージ', group: 'building', base: 6, slots: 12 },
  { id: 'mesh-fence', en: 'Mesh Fence', ja: '金網フェンス', group: 'fence', base: 2, slots: 3 },
  { id: 'metal-fence', en: 'Metal Fence', ja: '鉄板フェンス', group: 'fence', base: 5, slots: 6 },
  { id: 'concrete-fence', en: 'Concrete Fence', ja: 'コンクリート塀', group: 'fence', base: 10, slots: 9 },
];

/** ヒューズ1個が足す防御点と、Black Market での値段 */
export const FUSES: Record<FuseTier, { en: string; ja: string; points: number; price: number }> = {
  uncommon: { en: 'Electronic Fuse', ja: 'ヒューズ（アンコモン）', points: 1, price: 20_000 },
  epic: { en: 'Electronic Fuse Epic', ja: 'ヒューズ（エピック）', points: 3, price: 100_000 },
  legendary: { en: 'Electronic Fuse Legendary', ja: 'ヒューズ（レジェンダリー）', points: 5, price: 250_000 },
};

/** デコーダー1個が減らす防御点と、故買屋の買取額（悪名 1）。画像は public/rob-run/items/<image>.webp */
export const DECODERS: Record<FuseTier, { en: string; ja: string; points: number; sell: number; image: string }> = {
  uncommon: { en: 'Breach Decoder', ja: 'デコーダー（アンコモン）', points: 1, sell: 1_000, image: 'breach-decoder' },
  epic: { en: 'Breach Decoder Epic', ja: 'デコーダー（エピック）', points: 3, sell: 5_000, image: 'breach-decoder-epic' },
  legendary: {
    en: 'Breach Decoder Legendary',
    ja: 'デコーダー（レジェンダリー）',
    points: 5,
    sell: 40_000,
    image: 'breach-decoder-legendary',
  },
};

/** ヒューズの画像（3種とも同じ絵）。public/rob-run/items/<id>.webp */
export const FUSE_IMAGE = 'electronic-fuse';

/** デコーダー1個を取り付ける秒数 */
export const INSTALL_SECONDS = 12;

export const DECODER_SOURCE = {
  status: 'コミュニティ情報・未確認' as const,
  title: 'robrun-wiki.com のデコーダー計算とアイテムのページ（robrun.info のゲームデータが元）',
  titleEn: 'robrun-wiki.com decoder calculator and item pages (based on game data from robrun.info)',
  url: 'https://robrun-wiki.com/ja/tools/decoder-calculator/',
  checkedAt: '2026-12-03',
  /** 点数・防御の点を運営者が画面で確かめた（2026-12-18 決定・確認日は公開日） */
  confirmed: operatorCheck('2026-12-03'),
};
