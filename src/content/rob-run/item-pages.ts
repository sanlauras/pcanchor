/**
 * アイテムの節（/rob-run/items）にある一覧のページ（2026-12-03）。節のページ・サイト内検索・サイトマップがここを読む。
 * 記事とは別に、データから作る一覧のページを並べる。
 */
export type ItemPage = { href: string; title: string; sub: string; description: string };

export const ITEM_PAGES: ItemPage[] = [
  {
    href: '/rob-run/items/valuables',
    title: '貴重品の売値一覧',
    sub: '売値の高い順・レア度で色分け',
    description: '故買屋に売れる貴重品を売値の高い順に並べ、1マスあたりの値段・大きさ・レア度・使うコレクションを載せています。',
  },
];
