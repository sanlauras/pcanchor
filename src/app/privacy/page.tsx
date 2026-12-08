import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SITE } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'プライバシーポリシー',
  description:
    `${SITE.name}におけるアクセス解析、Cookie、広告・アフィリエイトリンクの扱いと、個人情報の取り扱いについて記載しています。`,
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[820px] px-5">
      <Breadcrumbs trail={[{ href: '/privacy', label: 'プライバシーポリシー' }]} />
      <header className="border-b border-frame pt-8 pb-7">
        <h1 className="font-cond text-[clamp(1.8rem,5vw,3rem)] leading-none font-bold tracking-tight">
          プライバシーポリシー
        </h1>
      </header>
      <div className="space-y-8 py-8 text-sm leading-relaxed text-dim">
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">アクセス解析について</h2>
          <p>
            当サイトでは、サイトの利用状況を把握するために Google Analytics を使用しています。Google Analytics はCookieを使用してデータを収集しますが、個人を特定する情報は含まれません。収集されるのは閲覧したページ、滞在時間、参照元、おおよその地域などの統計情報です。
          </p>
          <p className="mt-2">
            Cookieの使用はブラウザの設定で無効にできます。Google によるデータ収集の詳細と無効化の方法は、Google のポリシーページをご確認ください。
          </p>
        </section>
        <section>
          {/*
            2026-11-09 書き換え。ユーザーの決定で、アフィリエイトのリンク（Amazon）を画面から外したため。
            リンクを戻すとき（src/lib/affiliate.ts の AFFILIATE_LINKS_ENABLED）は、この節を
            Amazonアソシエイト・プログラムの参加者である旨の定型文に書き戻すこと（git の履歴に元の文がある）。
          */}
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">広告・アフィリエイトリンクについて</h2>
          <p>
            現在、当サイトのページには、広告や、紹介料が発生するリンク（アフィリエイトリンク）を掲載していません。外部サイトへのリンクは、メーカーやゲーム会社の公式ページなど、出典や参考として示す通常のリンクです。
          </p>
          <p className="mt-2">
            今後、広告やアフィリエイトリンクを掲載する場合は、このページでお知らせし、リンクのある場所に広告であることを表示します。その場合も、広告の有無によって掲載する情報や数値を変えることはありません。
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">個人情報の取り扱い</h2>
          <p>
            当サイトのツールは、入力された内容をすべてブラウザ内で処理しており、サーバーへ送信していません。会員登録の仕組みもありません。ワイプのツールで選んだ「自分のサーバー」と、コレクションテーブル チェックリストで付けた印、デコーダー計算・Shipments の費用・鍵と金庫の地図に入れた内容は、次に開いたときにも表示するため、お使いのブラウザの中（localStorage）にだけ保存しています。
          </p>
          <p className="mt-2">
            同時接続の推移のページは、当サイトが Steam Web API から10分ごとに取得した「ゲーム全体の人数」と取得時刻だけを読み込んで表示します。Steam
            のアカウントなど、個人に関するデータは取得も保存もしていません。
          </p>
          <p className="mt-2">
            お問い合わせをいただいた場合、返信のために連絡先を使用します。それ以外の目的に使用したり、第三者に提供したりすることはありません。
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">免責事項</h2>
          <p>
            当サイトは ROB RUN の非公式ファンサイトで、開発元の Kefir とは関係ありません。ゲームの数値は、ゲーム内で確かめた値と公式の発表をもとにしていますが、アップデートで変わることがあります。各ページの確認日とゲームのバージョンをあわせてご確認ください。
          </p>
          <p className="mt-2">
            旧コンテンツ（PC・fps のツール）が掲載している性能指数と推定fpsは、誤差 ±15〜20% の推定値です。実際の環境での結果を保証するものではありません。詳しくは
            <Link href="/terms" className="text-accent underline">利用規約</Link>
            をご確認ください。
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">お問い合わせ</h2>
          <p>
            本ポリシーに関するお問い合わせは
            <Link href="/contact" className="text-accent underline">お問い合わせページ</Link>
            からお願いします。
          </p>
        </section>
        <p className="border-t border-rule-soft pt-4 text-xs">{SITE.name}</p>
      </div>
    </main>
  );
}
