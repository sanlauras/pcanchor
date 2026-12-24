import type { RarityId } from './rarity';
import { SHIPMENTS, type Shipment } from './shipments';

/**
 * 合計の刑期（TOTAL JAIL TIME）で開放されるもの（2026-12-24）。/rob-run/items/jail-time が読む。
 *
 * Shipments の品の年数は shipments.ts の jail から作る（同じ数字を2か所に持たない）。
 * Shipments に無い Veterans サーバーと Silence mask だけ、ここに書く。
 * 年数は運営者がゲーム内で見て確かめた（2026-12-24・バージョンは記録なし）。
 * 例外は UNVERIFIED の品で、運営者の表に無く、ほかのサイトが手がかりの未確認。
 */
export const JAIL_CHECKED = '2026-12-24';

/** 運営者の表に無かった品（コミュニティ情報・未確認） */
const UNVERIFIED = new Set(['location_alarm_1']);

export type JailUnlock = {
  id: string;
  years: number;
  ja: string;
  en: string;
  verified: boolean;
  /** Shipments の品（研究費・店のティア・画像はここから） */
  shipment?: Shipment;
  rarity?: RarityId;
  /** Shipments の品でないときの画像 */
  image?: string;
  /** Shipments の品でないとき、何が開くか */
  what?: { ja: string; en: string };
};

const mk1 = (name: string, id: string) => (id.endsWith('_m1') ? `${name} Mk1` : name);

const fromShipments: JailUnlock[] = SHIPMENTS.flatMap((s) =>
  s.jail
    ? [{ id: s.id, years: s.jail, ja: mk1(s.ja, s.id), en: mk1(s.en, s.id), verified: !UNVERIFIED.has(s.id), shipment: s, rarity: s.rarity }]
    : [],
);

const OTHERS: JailUnlock[] = [
  {
    id: 'veterans',
    years: 500,
    ja: 'Veterans サーバー',
    en: 'Veterans servers',
    verified: true,
    what: { ja: 'サーバーの種類で選べるようになる', en: 'Selectable as a server type' },
  },
  {
    id: 'silence-mask',
    years: 800,
    ja: 'Silence マスク',
    en: 'Silence mask',
    verified: true,
    // レア度・年数とも、運営者のスクショ（MASKS の画面・0.7.4.4087）で「LEGENDARY」「Requires total jail time of at least 800 years」
    rarity: 'legendary',
    image: '/rob-run/jail-time/silence-mask.webp',
    what: { ja: '見た目（MASKS）として使えるようになる', en: 'Usable as a cosmetic (Masks)' },
  },
];

export const JAIL_UNLOCKS: JailUnlock[] = [...fromShipments, ...OTHERS].sort((a, b) => a.years - b.years);

/** 同じ年数をまとめたもの（500年は2つある） */
export const JAIL_STEPS: { years: number; items: JailUnlock[] }[] = [...new Set(JAIL_UNLOCKS.map((u) => u.years))].map(
  (years) => ({ years, items: JAIL_UNLOCKS.filter((u) => u.years === years) }),
);

/** 1つのサーバーで積み上がる刑期の上限（公式 2026-12-04） */
export const JAIL_CAP_PER_SERVER = 40;

export const JAIL_CAP_SOURCE = {
  title: '公式のお知らせ「Update」（2026-12-04）',
  titleEn: 'Official post: "Update" (Dec 4, 2026)',
  url: 'https://store.steampowered.com/news/app/4262460/view/1851095567578528',
};

/** 警報装置の105年の手がかり */
export const JAIL_LEADS = [
  { title: 'robrun-wiki.com', url: 'https://robrun-wiki.com/ja/tools/shipments-planner/', checkedAt: '2026-12-04' },
  { title: 'timesaver.gg', url: 'https://timesaver.gg/blog/rob-run-jail-time', checkedAt: JAIL_CHECKED },
];

/** 足りない年数を埋めるのに、最少でいくつのサーバーが要るか（毎回上限まで積んだ場合） */
export const serversFor = (yearsLeft: number) => Math.ceil(yearsLeft / JAIL_CAP_PER_SERVER);
