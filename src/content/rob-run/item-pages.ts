/**
 * アイテムの節（/rob-run/items）にある一覧のページ（2026-12-03）。節のページ・サイト内検索・サイトマップがここを読む。
 * 記事とは別に、データから作る一覧のページを並べる。
 */
export type ItemPage = {
  href: string;
  title: string;
  sub: string;
  description: string;
  /** 表紙の図（scripts/make-rob-run-tiles.mjs で作る） */
  image: string;
  /** 英語版（2026-12-11） */
  en: { title: string; sub: string; description: string };
};

export const ITEM_PAGES: ItemPage[] = [
  {
    href: '/rob-run/items/valuables',
    title: 'アイテムの売値一覧（アイテム一覧）',
    sub: '売値の高い順・レア度で色分け',
    description: '故買屋に売れるアイテムを売値の高い順に並べ、1マスあたりの値段・大きさ・レア度・使うコレクションを載せています。',
    image: '/rob-run/tiles/items.png',
    en: {
      title: 'Item Sell Prices',
      sub: 'Highest value first, colored by rarity',
      description:
        "Everything you can sell to the fence, sorted by sell price, with value per slot, size, rarity and which Collection Table sets use it.",
    },
  },
  {
    href: '/rob-run/items/weapons',
    title: '武器の性能比較表',
    sub: 'DPS・ダメージ・連射・装弾数・リロード・値段',
    description: '武器を Mk2・Mk3 まで1行ずつ並べ、DPS やダメージ、連射、装弾数、リロード、値段で並べ替えて比べられます。値ごとに出典と確認日を載せています。',
    image: '/rob-run/tiles/weapons.png',
    en: {
      title: 'Weapon Stats',
      sub: 'DPS, damage, fire rate, mag, reload, price',
      description:
        'Every gun with its Mk2 and Mk3 on separate rows. Sort by DPS, damage, fire rate, mag size, reload or price, with a source and check date for every value.',
    },
  },
];
