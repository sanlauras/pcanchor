/**
 * ROB RUN のメニューの5つの節（2026-12-03・R1）。ヘッダー・スマホのメニュー・各節のページ・検索がここを読む。
 * 並びはメニューの並び（ユーザーが承認した順）。
 */

export type RobRunSectionId = 'news' | 'tools' | 'items' | 'guides' | 'settings';

export type RobRunSection = {
  id: RobRunSectionId;
  href: string;
  /** メニューと見出しの名前 */
  label: string;
  /** スマホのメニューで名前の下に添える一言 */
  sub: string;
  /** 節のページの説明文（検索結果にも出る） */
  description: string;
};

export const ROB_RUN_SECTIONS: RobRunSection[] = [
  {
    id: 'news',
    href: '/rob-run/news',
    label: 'ニュース',
    sub: 'アップデートと公式の発表',
    description: 'ROB RUN のアップデートと公式の発表を、日本語でまとめています。元の発表へのリンクを添えています。',
  },
  {
    id: 'tools',
    href: '/rob-run/tools',
    label: 'ツール',
    sub: 'コレクションテーブル チェックリスト・デコーダー計算など',
    description:
      'ROB RUN の攻略ツールの一覧です。コレクションテーブル チェックリスト、デコーダー計算、Shipments の費用、鍵と金庫の地図、同接の推移、ワイプの残り時間があり、計算はすべてブラウザの中で行います。',
  },
  {
    id: 'items',
    href: '/rob-run/items',
    label: 'アイテム',
    sub: 'アイテムの解説と比較',
    description:
      'ROB RUN のアイテムの売値・レア度の一覧と解説です。値ごとに、ゲーム内で確かめたものか、コミュニティ情報かを出典と確認日つきで示しています。',
  },
  {
    id: 'guides',
    href: '/rob-run/guides',
    label: 'ガイド',
    sub: '初心者向け・強盗・拠点',
    description: 'ROB RUN の始め方、強盗、拠点づくりなどの攻略ガイドです。',
  },
  {
    id: 'settings',
    href: '/rob-run/settings',
    label: '設定・デバイス',
    sub: '有名プレイヤーの設定とデバイス',
    description: 'ROB RUN の有名プレイヤーが公開している設定とデバイスを、出典と確認日を添えてまとめています。',
  },
];

export function findSection(id: RobRunSectionId): RobRunSection {
  const s = ROB_RUN_SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`ROB RUN の節が見つかりません: ${id}`);
  return s;
}
