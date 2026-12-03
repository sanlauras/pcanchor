/**
 * サイト全体の基本情報。
 *
 * URL は本番ドメインを既定にしてある。
 * ステージング等で変えたい場合は NEXT_PUBLIC_SITE_URL で上書きできる。
 * ここを変えれば canonical・sitemap・OGP がすべて追随する。
 */
export const SITE = {
  // 2026-12-03 に「PCアンカー」から改名（ROB RUN の攻略・ツールサイトへの方向転換。ドメインは据え置き）
  name: 'ゲームアンカー',
  nameEn: 'Game Anchor',
  tagline: 'ROB RUN の攻略とツール',
  /** フッターのロゴの下に添える文言 */
  logoTagline: 'ROB RUN の攻略とツール（非公式）',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pcanchor.jp',
  description:
    'ROB RUN のアップデート情報、アイテム、設定とデバイス、コレクションテーブル チェックリストやデコーダー計算などのツールを日本語でまとめた非公式サイトです。データはゲーム内で確かめた値と公式の発表だけを使っています。',
} as const;

/**
 * 運営者（2026-09-27 追加）。ペンネームはユーザーの指定。
 * /about の紹介と、構造化データ（Person）の両方で使う。
 */
export const OPERATOR = {
  name: 'そうし',
} as const;

/** 絶対URLを作る。canonical と sitemap で使う */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}
