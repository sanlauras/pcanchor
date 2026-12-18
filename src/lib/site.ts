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
    'ROB RUN（ロブラン）の日本語の攻略・ツールサイト（非公式）です。ワイプと新サーバーの時刻、同接の推移、鍵と金庫の地図、コレクションテーブル チェックリスト、デコーダー計算、アイテムの売値をまとめ、値ごとに出典と確認日を添えています。',
} as const;

/**
 * 運営者（2026-09-27 追加）。ペンネームはユーザーの指定。
 * /about の紹介と、構造化データ（Person）の両方で使う。
 */
export const OPERATOR = {
  name: 'そうし',
} as const;

/**
 * Google AdSense のサイト運営者 ID（2026-12-19 申し込み）。秘密の値ではない（全ページの HTML に出る）。
 * 使う所: src/components/AdSense.tsx（タグ）、各 layout の google-adsense-account のメタタグ、public/ads.txt（ここと同じ番号を手で書く）
 */
export const ADSENSE_CLIENT = 'ca-pub-3156782749030458';

/** 絶対URLを作る。canonical と sitemap で使う */
export function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).toString();
}
