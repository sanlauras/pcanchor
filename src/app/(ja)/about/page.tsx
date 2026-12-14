import type { Metadata } from 'next';
import Link from 'next/link';
import { OPERATOR, SITE } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'このサイトについて｜運営者とデータの方針',
  description: `${SITE.name}の運営者（${OPERATOR.name}）の紹介、サイトの目的、ROB RUN のデータの確かめ方と使わないデータの方針をまとめています。`,
  path: '/about',
});

/*
 * 2026-12-03（R1）に ROB RUN のサイト向けに書き直した。
 * 運営者の紹介は、ユーザー本人から聞いた事実だけ（2026-09-27 の文のまま）。ROB RUN の遊び方などは聞いてから足す。
 * 旧コンテンツ（PC・fps）の実測環境は、旧ページの推定値の根拠なので下に残している。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-[820px] px-5 text-fog">
      <nav aria-label="パンくず" className="pt-5 text-xs text-fog-mute">
        <Link href="/" className="hover:text-fog">
          ホーム
        </Link>
        <span aria-hidden> › </span>
        <span>このサイトについて</span>
      </nav>

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">このサイトについて</h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-fog-dim">
          {SITE.name}は、ROB RUN の攻略とツールを日本語でまとめた、{OPERATOR.name}の個人サイトです。開発元の Kefir とは関係のない非公式サイトです。
        </p>
      </header>

      <div className="space-y-10 py-8 text-sm leading-relaxed text-fog-dim">
        <section id="operator" className="scroll-mt-[calc(var(--header-h)+1rem)]">
          <h2 className={h2}>運営者</h2>
          <div className="rounded-md border border-line bg-night-soft p-5">
            <p className="text-base font-bold text-fog">{OPERATOR.name}</p>
            <p className="mt-2">
              {'小学生のころから FPS を遊んでいて、もう10年以上になります。好きな FPS / TPS は Fortnite と VALORANT。'}
              {'最近は ROB RUN にも大はまり中で、1か月で300時間以上遊んでいます。'}
              {'ほかにもマインクラフトや Apex Legends など、いろいろなゲームを遊んでいます。'}
            </p>
          </div>
        </section>

        <section>
          <h2 className={h2}>サイトの目的</h2>
          <p>
            ROB RUN の情報は英語のものが多く、日本語でまとまった場所がまだ少ないため、アップデートの内容、アイテム、設定とデバイス、それにコレクションテーブル チェックリストやデコーダー計算のような「遊びながら手元で使える道具」を日本語で置いています。
          </p>
        </section>

        <section>
          <h2 className={h2}>データの確かめ方</h2>
          <dl className="space-y-3">
            <div className="border-l-2 border-lamp pl-4">
              <dt className="font-bold text-fog">3つの札</dt>
              <dd className="mt-1">
                ゲームの値には1件ずつ札を付けています。「確認済み」はゲーム内で自分で確かめたもので、確かめた日・ゲームのバージョン・方法を残しています。「公式」は
                Steam のお知らせや Kefir の発表にあるもので、出典と確認日を添えます。「コミュニティ情報・未確認」は、ほかの攻略サイトや動画を手がかりにした値で、出典を添え、画面にも未確認と出します。
              </dd>
            </div>
            <div className="border-l-2 border-line-strong pl-4">
              <dt className="font-bold text-fog">写さないもの</dt>
              <dd className="mt-1">
                ほかのサイトの文章・画像・日本語訳は使いません。手がかりにするのは「何がいくらか」のような事実だけで、並べ方と文はこのサイトで作っています。画像は自分で撮ったゲームの画面と、自分で作った図です（アイテムの切り抜き画像だけは、robrun-wiki.com の許可を得て使っています）。
              </dd>
            </div>
            <div className="border-l-2 border-line-strong pl-4">
              <dt className="font-bold text-fog">載せないもの</dt>
              <dd className="mt-1">
                地域別・サーバー別の同時接続数のように公開されていない数値は、推測やゲームの通信から作りません。分からない値は「不明」と書きます。
              </dd>
            </div>
            <div className="border-l-2 border-line-strong pl-4">
              <dt className="font-bold text-fog">値が変わったとき</dt>
              <dd className="mt-1">
                アーリーアクセスのゲームなので、アップデートで値がよく変わります。各ページに確認日を出しているので、古いと思ったら確認日を見てください。未確認の値はゲーム内で確かめたら「確認済み」に変え、変えた内容は
                <Link href="/changelog" className="text-lamp underline">
                  更新履歴
                </Link>
                に残します。
              </dd>
            </div>
            <div className="border-l-2 border-line-strong pl-4">
              <dt className="font-bold text-fog">間違いを見つけたら</dt>
              <dd className="mt-1">
                <Link href="/contact" className="text-lamp underline">
                  お問い合わせ
                </Link>
                から、ページと、ゲーム内でどう見えたか（できればバージョンも）を教えてください。確かめて直します。このサイトは公式のサポートではないので、ゲームの不具合やアカウントのことは Kefir へお問い合わせください。
              </dd>
            </div>
          </dl>
        </section>

        <section>
          <h2 className={h2}>運営者情報</h2>
          <dl>
            <div className="flex gap-4 border-b border-line-soft py-2">
              <dt className="w-28 shrink-0 text-xs">サイト名</dt>
              <dd className="text-fog">
                {SITE.name}（{SITE.nameEn}）
              </dd>
            </div>
            <div className="flex gap-4 border-b border-line-soft py-2">
              <dt className="w-28 shrink-0 text-xs">運営者</dt>
              <dd className="text-fog">{OPERATOR.name}（個人運営）</dd>
            </div>
            <div className="flex gap-4 border-b border-line-soft py-2">
              <dt className="w-28 shrink-0 text-xs">お問い合わせ</dt>
              <dd>
                <Link href="/contact" className="text-lamp underline">
                  お問い合わせページ
                </Link>
              </dd>
            </div>
          </dl>
        </section>

        <section className="border-t border-line pt-8">
          <h2 className={h2}>旧コンテンツ（PC・fps のツール）について</h2>
          <p className="mb-3">
            このサイトは以前、ゲーミングPCの推定fpsを出すツールのサイトでした。そのツールと記事は今も残しています。推定fps と性能指数は
            <strong className="text-fog">誤差 ±15〜20% の推定値</strong>
            で、計算式と係数の出どころは
            <Link href="/methodology" className="text-lamp underline">
              算出方法
            </Link>
            にまとめています。推定の基準にした実測は、次の1台で行いました。
          </p>
          <pre className="overflow-x-auto rounded-md border border-line bg-night-deep p-4 font-mono text-[11px] text-fog-dim">
{`GPU      Radeon RX 9070 XT 16GB (ASUS)
CPU      Ryzen 7 9800X3D
RAM      32GB (16GB x2) DDR5
Board    MSI B650 GAMING PLUS WIFI
計測     CapFrameX 1.8.6 / 120秒キャプチャ / Remove outliers ON
環境     Resizable BAR: ON / HAGS: ON / Windows ゲームモード: ON
測定日   2026-08-29`}
          </pre>
        </section>
      </div>
    </main>
  );
}
