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
  /** 英語版（2026-12-11）。直訳ではなく英語のプレイヤー向けに書いたもの */
  en: { label: string; sub: string; description: string };
};

export const ROB_RUN_SECTIONS: RobRunSection[] = [
  {
    id: 'news',
    href: '/rob-run/news',
    label: 'ニュース',
    sub: 'アップデートと公式の発表',
    description:
      'ROB RUN（ロブラン）のアップデートと公式の発表を、日本語でまとめています。新しいモードの入り方や変わった所はゲームの画面で確かめ、元の発表へのリンクを添えています。',
    en: {
      label: 'News',
      sub: 'Patch notes and dev announcements',
      description:
        'ROB RUN patch notes and announcements from Kefir, written up with what changed in practice and a link back to each original post.',
    },
  },
  {
    id: 'tools',
    href: '/rob-run/tools',
    label: 'ツール',
    sub: 'コレクションテーブル チェックリスト・デコーダー計算など',
    description:
      'ROB RUN（ロブラン）の攻略ツールの一覧です。コレクションテーブル チェックリスト、デコーダー計算、Shipments の費用、鍵と金庫の地図、大麻の栽培タイマー、同接の推移、ワイプの残り時間があり、計算はすべてブラウザの中で行います。',
    en: {
      label: 'Tools',
      sub: 'Collection checklist, decoder calculator and more',
      description:
        'Browser tools for ROB RUN: a Collection Table checklist, a decoder calculator, a Shipments cost planner, a keys and vaults map, a grow timer, player count history and a wipe countdown. Everything runs in your browser.',
    },
  },
  {
    id: 'items',
    href: '/rob-run/items',
    label: 'アイテム',
    sub: 'アイテムの解説と比較',
    description:
      'ROB RUN（ロブラン）のアイテムの売値・レア度の一覧と、武器の性能比較表です。値ごとに、ゲーム内で確かめたものか、コミュニティ情報かを出典と確認日つきで示しています。',
    en: {
      label: 'Items',
      sub: 'Item values and weapon stats',
      description:
        'Sell prices and rarity for ROB RUN items, plus weapon stats. Every value says whether it was checked in-game or comes from the community, with the source and the date it was checked.',
    },
  },
  {
    id: 'guides',
    href: '/rob-run/guides',
    label: 'ガイド',
    sub: '初心者向け・強盗・拠点',
    description:
      'ROB RUN（ロブラン）の攻略ガイドです。サーバーの変え方のように、ゲームの中で迷いやすい手順を実際の画面で説明しています。',
    en: {
      label: 'Guides',
      sub: 'Getting started, robberies, your base',
      description:
        "Guides for ROB RUN that walk through the stuff the game doesn't explain, like how to change servers, with in-game screenshots.",
    },
  },
  {
    id: 'settings',
    href: '/rob-run/settings',
    label: '設定・デバイス',
    sub: '有名プレイヤーの設定とデバイス',
    description: 'ROB RUN の有名プレイヤーが公開している設定とデバイスを、出典と確認日を添えてまとめています。',
    en: {
      label: 'Settings & Gear',
      sub: 'Settings and gear from known players',
      description:
        'Settings and gear that well-known ROB RUN players have shared publicly, with sources and check dates.',
    },
  },
];

/** 言語に合わせた名前と説明 */
export function sectionText(s: RobRunSection, lang: 'ja' | 'en'): { label: string; sub: string; description: string } {
  return lang === 'en' ? s.en : s;
}

export function findSection(id: RobRunSectionId): RobRunSection {
  const s = ROB_RUN_SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`ROB RUN の節が見つかりません: ${id}`);
  return s;
}
