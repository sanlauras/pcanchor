# ゲームアンカー（Game Anchor）

ROB RUN（Kefir・Steam）の日本語の攻略・ツールサイト（非公式）。
https://pcanchor.jp

## 方針

- ROB RUN のゲームデータは、値ごとに「ゲーム内で確認済み」「公式」「コミュニティ情報・未確認」のどれかと、確認日・出典を出す
- 他サイトの画像・文章・日本語訳は写さない
- 開発元の Kefir とは関係のない非公式サイトであることを全ページに出す

詳細は `CLAUDE.md`（守るべきルール）、`CONTEXT.md`（判断の記録）、
`ROADMAP.md`（作る順番）を参照。

以前の PC・fps のツールと記事は 2026-12-16 に消した（旧 URL は 410 を返す。CONTEXT.md「旧コンテンツの削除（2026-12-16）」）。

## 開発

```bash
npm install
npm run dev
npm run build
npm run lint
```

## 環境変数

| 変数 | 既定値 | 用途 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://pcanchor.jp` | canonical / sitemap / OGP の絶対URL |

ステージング等で変えたいときだけ設定する。

## デプロイ

Cloudflare Pages に静的ファイルを置く（`output: 'export'`）。

| 設定 | 値 |
|---|---|
| ビルドコマンド | `npm run build` |
| 出力ディレクトリ | `out` |
| 本番ブランチ | `main` |
| Node バージョン | `.nvmrc` の `24` |

`functions/` は Cloudflare Pages Functions。消した旧ページのパスにだけ 410 Gone を返す（部品は `cloudflare/gone.js`）。
同時接続の記録は別にデプロイする Cloudflare Worker（`workers/players`）。

ドメイン `pcanchor.jp` はお名前.comで取得。移管はせず、
ネームサーバーを Cloudflare のものに向けて DNS だけ Cloudflare で管理する。
www ありは非www へリダイレクトして統一する（canonical が非www のため）。

## 構成

```
src/app/(ja)/         日本語のページ（ROB RUN は rob-run/ の下）
src/app/en/           英語版（noindex）
src/content/rob-run/  ROB RUN のデータと記事
src/components/       画面の部品
functions/            旧 URL に 410 を返す Pages Functions
workers/players/      同時接続を記録する Worker
```
