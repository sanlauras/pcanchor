/**
 * ROB RUN のツールの一覧（2026-12-03・R1）。トップのタイル、/rob-run/tools、サイト内検索がここを読む。
 *
 * ready: false のツールはページがまだ無い。タイルは「準備中」と出し、リンクを付けない。
 * 作り終えたら ready を true にするだけで、トップと一覧にリンクが付く。
 *
 * image は自分で撮ったゲーム内のスクショ（public/ からのパス）。PNG から scripts/make-tile-webp.mjs で作った WebP を指す。生成画像・公式の宣伝画像は使わない（CLAUDE.md ルール8）。
 * 無いうちは undefined のままにする。タイルは灰色の地に名前だけで出る。
 *
 * タイルは全部同じ大きさ（2026-12-09 ユーザー決定。大きさが違うと、小さいものがおまけに見えるため）。
 * cover: players-live は画像の代わりに、同接の記録をその場で描く表紙（PlayersCover）。
 */

import { localePath, type Lang } from '@/lib/i18n';
import { webApplicationJsonLd } from '@/lib/seo';

export type RobRunTool = {
  id: string;
  href: string;
  name: string;
  /** タイルとボタンで名前に添える一言 */
  note: string;
  /** 一覧ページと検索で使う説明文 */
  description: string;
  ready: boolean;
  image?: string;
  /** 画像の代わりにその場で描く表紙 */
  cover?: 'players-live';
  /** 英語版（2026-12-11）。直訳ではなく英語のプレイヤー向けに書いたもの */
  en: { name: string; note: string; description: string };
};

export const ROB_RUN_TOOLS: RobRunTool[] = [
  {
    id: 'collection',
    href: '/rob-run/tools/collection',
    name: 'コレクションテーブル チェックリスト',
    note: '集めた物にチェック',
    description:
      'コレクションテーブルの全34セットに必要な品を画像つきで並べ、集めた物に印を付けて、完成数と報酬の合計を出します。',
    ready: true,
    image: '/rob-run/tiles/collection.webp',

    en: {
      name: 'Collection Table Checklist',
      note: "Tick off what you've found",
      description:
        "All 34 Collection Table sets with a picture of every item. Tick off what you've collected and see how many sets are done and what the rewards add up to.",
    },
  },
  {
    id: 'decoder',
    href: '/rob-run/tools/decoder',
    name: 'デコーダー計算',
    note: '必要な数を計算',
    description:
      '拠点の建物を選び、警備パネルのヒューズを入れると、防御点と、落とすのに要るデコーダーの数・取り付け時間が出ます。手持ちから早さ優先・損の少なさ優先の組み合わせも出します。',
    ready: true,
    image: '/rob-run/tiles/decoder.webp',

    en: {
      name: 'Decoder Calculator',
      note: 'How many decoders you need',
      description:
        "Pick the buildings in a base and enter the fuses in its security panel to get its defense points, how many decoders it takes to break in and how long they take to install. It also works out combos from what you're carrying, either fastest or cheapest.",
    },
  },
  {
    id: 'shipments',
    href: '/rob-run/tools/shipments',
    name: 'Shipments の費用',
    note: '研究と購入の合計',
    description:
      'Shipments の研究171件を分野ごとの木で並べ、欲しい物までの研究費・購入費の合計、研究の順番、必要な店のティアと刑期を出します。',
    ready: true,
    image: '/rob-run/tiles/shipments.webp',

    en: {
      name: 'Shipments Cost Planner',
      note: 'Research plus purchase cost',
      description:
        'All 171 Shipments research nodes laid out as trees by category. Pick what you want and get the total research and purchase cost, the order to research in, and the shop tier and jail time you need.',
    },
  },
  {
    id: 'keys',
    href: '/rob-run/tools/keys',
    name: '鍵と金庫の地図',
    note: '要るドリルの数',
    description:
      '鍵32本がどの建物の扉を開けるかを地区ごとに並べ、持っている鍵を押すと、行く建物の大きな金庫の数と、持っていく Mini Drill の本数・額を出します。',
    ready: true,
    image: '/rob-run/tiles/keys.webp',

    en: {
      name: 'Keys & Vaults Map',
      note: 'How many drills to bring',
      description:
        'Which buildings each of the 32 keys opens, sorted by district. Tap the keys you have to see how many big vaults are behind those doors and how many Mini Drills to bring, and what they cost.',
    },
  },
  {
    id: 'grow',
    href: '/rob-run/tools/grow',
    name: '大麻の栽培タイマー',
    note: '育つ時間と収穫の時刻',
    description:
      'Grow Room の栽培台に植えた大麻が育つ時間を、付けている modification（Fan・Water Pump・UV Lamp）ごとに出します。台ごとに自分のタイマーを置け、収穫の時刻が日本時間で分かります。',
    ready: true,
    image: '/rob-run/tiles/grow.webp',

    en: {
      name: 'Weed Grow Timer',
      note: 'Grow time and harvest time',
      description:
        "How long weed takes to grow on a Grow Table with each modification setup (Fan, Water Pump, UV Lamp). Set a timer per table and see when it'll be ready, in your local time.",
    },
  },
  {
    id: 'players',
    href: '/rob-run/tools/players',
    name: '同接の推移',
    note: 'Steam 全体',
    description:
      'Steam 全体の同時接続数を10分ごとに記録し、24時間・7日・30日の推移を日本時間のグラフで見られます。地域別・サーバー別の数は公開されていないため扱いません。',
    ready: true,
    cover: 'players-live',

    en: {
      name: 'Player Count History',
      note: 'Steam-wide',
      description:
        "Concurrent players across Steam, logged every 10 minutes, with 24-hour, 7-day and 30-day charts in your local time. Player counts per region or server aren't public, so they aren't here.",
    },
  },
  {
    id: 'wipe',
    href: '/rob-run/tools/wipe',
    name: 'ワイプの残り時間',
    note: '経過時間を入れるだけ',
    description:
      '新サーバーが開く時刻と、ワイプまでの残り時間を日本時間で出します。ゲームに出る自分のサーバーの経過時間を入れると、ワイプまでの残り時間が分かります。',
    ready: true,
    image: '/rob-run/tiles/wipe.webp',

    en: {
      name: 'Wipe Countdown',
      note: "Just enter your server's age",
      description:
        "When new servers open and how long until the wipe, in your local time. Enter your server's LIFETIME from the server list and it tells you how long that server has left.",
    },
  },
];

/** 言語に合わせた名前と説明 */
export function toolText(t: RobRunTool, lang: Lang): { name: string; note: string; description: string } {
  return lang === 'en' ? t.en : t;
}

export function findTool(id: string): RobRunTool {
  const t = ROB_RUN_TOOLS.find((x) => x.id === id);
  if (!t) throw new Error(`ツールが見つかりません: ${id}`);
  return t;
}

/** ツールのページの構造化データ（WebApplication。2026-12-09）。無料・ブラウザで動く、という事実だけ */
export function toolJsonLd(id: string, lang: Lang = 'ja') {
  const t = findTool(id);
  const x = toolText(t, lang);
  return webApplicationJsonLd({ name: `ROB RUN ${x.name}`, description: x.description, path: localePath(lang, t.href), lang });
}
