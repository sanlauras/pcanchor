import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SITE } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'プライバシーポリシー',
  description:
    `${SITE.name}におけるアクセス解析、Cookie、Google AdSense などの広告の扱いと、個人情報の取り扱いについて記載しています。`,
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[820px] px-5 text-fog">
      <Breadcrumbs trail={[{ href: '/privacy', label: 'プライバシーポリシー' }]} />
      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">
          プライバシーポリシー
        </h1>
      </header>
      <div className="space-y-8 py-8 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className="mb-2 text-lg font-bold text-fog">アクセス解析について</h2>
          <p>
            当サイトでは、サイトの利用状況を把握するために Google Analytics を使用しています。Google Analytics はCookieを使用してデータを収集しますが、個人を特定する情報は含まれません。収集されるのは閲覧したページ、滞在時間、参照元、おおよその地域などの統計情報です。
          </p>
          <p className="mt-2">
            Cookieの使用はブラウザの設定で無効にできます。Google によるデータ収集の詳細と無効化の方法は、Google のポリシーページをご確認ください。
          </p>
        </section>
        <section>
          {/* 2026-12-17 追加。リーク情報の記事の X の埋め込み（src/components/rob-run/XPost.tsx） */}
          <h2 className="mb-2 text-lg font-bold text-fog">X（旧 Twitter）の投稿の表示について</h2>
          <p>
            一部の記事では、X の投稿を X の公式の埋め込みで表示しています。投稿の場所が画面に入る少し手前になったときに、X（X Corp.）のプログラムが読み込まれ、X の Cookie が使われることがあります（投稿がページの上のほうにある記事では、開いてすぐ読み込まれます）。投稿の場所が画面に入らなければ、X のプログラムも Cookie も読み込みません。X によるデータの扱いは、X のプライバシーポリシーをご確認ください。
          </p>
        </section>
        <section>
          {/* 2026-12-19 追加。プレイヤーの TikTok の動画の埋め込み（src/components/rob-run/TikTokPost.tsx） */}
          <h2 className="mb-2 text-lg font-bold text-fog">TikTok の動画の表示について</h2>
          <p>
            一部の記事では、TikTok の動画を TikTok の公式の埋め込みプレーヤーで表示しています。動画の場所が画面に入る少し手前になったときに、TikTok のプレーヤーが読み込まれ、TikTok の Cookie が使われることがあります。動画の場所が画面に入らなければ、TikTok のプレーヤーも Cookie も読み込みません。TikTok によるデータの扱いは、TikTok のプライバシーポリシーをご確認ください。
          </p>
        </section>
        <section>
          {/*
            2026-11-09 書き換え。ユーザーの決定で、アフィリエイトのリンク（Amazon）を画面から外したため。
            リンクを戻すとき（src/lib/affiliate.ts の AFFILIATE_LINKS_ENABLED）は、この節を
            Amazonアソシエイト・プログラムの参加者である旨の定型文に書き戻すこと（git の履歴に元の文がある）。
          */}
          <h2 className="mb-2 text-lg font-bold text-fog">広告について</h2>
          {/* 2026-12-14 AdSense の申請に向けて書き換え（ROADMAP R6）。広告を出し始めたら「申請中」の文を外す */}
          <p>
            当サイトは、第三者配信の広告サービス「Google AdSense」を利用する予定で、現在申請中です。広告を掲載するときは、ツールや地図の操作の邪魔にならないよう、本文の下や横の空いた場所に置きます。ツールの上に重ねたり、画面を追いかけてくる広告やポップアップを出したりはしません。
          </p>
          <p className="mt-2">
            Google などの広告配信事業者は、Cookie を使って、当サイトやほかのサイトへの過去のアクセス情報にもとづいた広告を表示することがあります。Google が広告 Cookie を使うことで、Google やそのパートナーは、当サイトやほかのサイトへのアクセス情報にもとづいて広告を出せるようになります。
          </p>
          <p className="mt-2">
            興味にもとづく広告（パーソナライズ広告）は、
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-lamp underline">
              Google の広告設定
            </a>
            で無効にできます。Google 以外の事業者の Cookie は、
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-lamp underline">
              www.aboutads.info
            </a>
            で無効にできます。Google による広告での Cookie の使い方は、
            <a
              href="https://policies.google.com/technologies/ads?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
              className="text-lamp underline"
            >
              Google のポリシーと規約（広告）
            </a>
            に書かれています。
          </p>
          <p className="mt-2">
            広告の有無や内容によって、掲載する情報や数値を変えることはありません。紹介料が発生するリンク（アフィリエイトリンク）は、今は掲載していません。外部サイトへのリンクは、公式のページなど、出典や参考として示す通常のリンクです。
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-bold text-fog">個人情報の取り扱い</h2>
          <p>
            当サイトのツールは、入力された内容をすべてブラウザ内で処理しており、サーバーへ送信していません。会員登録の仕組みもありません。ワイプのツールで選んだ「自分のサーバー」と、コレクションテーブル チェックリストで付けた印、デコーダー計算・Shipments の費用・鍵と金庫の地図・刑期で開放されるもの一覧に入れた内容、左メニューを開いているか閉じているかは、次に開いたときにも表示するため、お使いのブラウザの中（localStorage）にだけ保存しています。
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
          <h2 className="mb-2 text-lg font-bold text-fog">免責事項</h2>
          <p>
            当サイトは ROB RUN の非公式ファンサイトで、開発元の Kefir とは関係ありません。ゲームの数値は、ゲーム内で確かめた値と公式の発表をもとにしていますが、アップデートで変わることがあります。各ページの確認日とゲームのバージョンをあわせてご確認ください。
          </p>
          <p className="mt-2">
            詳しくは
            <Link href="/terms" className="text-lamp underline">利用規約</Link>
            をご確認ください。
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-bold text-fog">お問い合わせ</h2>
          <p>
            本ポリシーに関するお問い合わせは
            <Link href="/contact" className="text-lamp underline">お問い合わせページ</Link>
            からお願いします。
          </p>
        </section>
        <p className="border-t border-line-soft pt-4 text-xs">{SITE.name}</p>
      </div>
    </main>
  );
}
