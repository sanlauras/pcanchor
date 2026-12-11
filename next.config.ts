import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /*
   * 静的書き出し。全ページが静的生成なのでサーバーは不要で、
   * Cloudflare Pages に out/ を置くだけで動く。
   *
   * この設定があるとサーバー依存の機能（Route Handlers・ISR・
   * Server Actions・リダイレクト等）を使った時点でビルドが落ちる。
   * 意図せずホスティング要件が上がるのを防ぐ歯止めにもなっている。
   */
  output: 'export',
  /*
   * どのページにも当たらないアドレスの「ページが見つかりません」（2026-12-11）。
   * 英語版を足して外枠（ルートレイアウト）が日本語と英語の2つになったため、共通の 404 を
   * src/app/global-not-found.tsx の1枚で出す（Next.js の決まり。node_modules/next/dist/docs の not-found の説明）
   */
  experimental: {
    globalNotFound: true,
  },
};

export default nextConfig;
