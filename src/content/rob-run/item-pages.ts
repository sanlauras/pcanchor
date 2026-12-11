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
];
