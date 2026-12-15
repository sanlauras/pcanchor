/**
 * 消した旧 PC・fps のページに 410 Gone を返す（2026-12-16 ユーザー決定）。
 *
 * Cloudflare Pages は、リポジトリ直下の functions/ を「Pages Functions」（アクセスのたびに動く小さなプログラム）として読む。
 * 旧ページのパスごとに functions/<パス>/[[path]].js を置き、ここの gone() を呼ぶ（この部品を functions/ の外に置くのは、
 * functions/ の中のファイルはどれもアドレスとして扱われるため）。
 * [[path]] は「そのパスと、その下の全部」に当たる（例: /gpu と /gpu/geforce-rtx-5070）。
 *
 * - Functions が動くのは、この旧パスへのアクセスだけ。Pages が自動で作る _routes.json で絞られ、
 *   ROB RUN のページは今まで通り静的なファイルのまま返る（無料枠を使わない）
 * - 410 は「消した。戻らない」の意味。Google は 404 より少し早く検索結果から外す。トップへの 301 にはしない
 *   （中身の違うページへの転送は、Google にソフト 404 として扱われるため）
 * - 旧パスを robots.txt で Disallow しないこと。Google が 410 を見に来られなくなり、外れるのが遅くなる
 *
 * 経緯は CONTEXT.md「旧コンテンツの削除（2026-12-16）」。
 */

const HTML = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>このページは削除しました｜ゲームアンカー</title>
<style>
  body { margin: 0; background: #151311; color: #efe8de; font: 15px/1.7 system-ui, sans-serif; }
  main { max-width: 640px; margin: 0 auto; padding: 64px 20px; }
  p.code { color: #a09385; font: 12px ui-monospace, monospace; margin: 0 0 12px; }
  h1 { font-size: 1.6rem; line-height: 1.3; margin: 0 0 12px; }
  a { color: #d9b98c; }
  small { color: #a09385; }
</style>
</head>
<body>
<main>
  <p class="code">410</p>
  <h1>このページは削除しました</h1>
  <p>以前の PC・fps のツールと記事は、2026年12月に削除しました。今は ROB RUN の攻略とツールのサイトです。</p>
  <p><a href="/">ゲームアンカーのトップへ</a></p>
  <p><small>ROB RUN の非公式ファンサイトです。開発元の Kefir とは関係ありません。</small></p>
</main>
</body>
</html>`;

export function gone() {
  return new Response(HTML, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
