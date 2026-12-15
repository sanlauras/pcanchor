import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SITE } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '利用規約',
  description:
    'ゲームアンカーの利用条件と免責事項。ROB RUN の数値は確認日と出典を添えて載せていますが、アーリーアクセスのアップデートで変わることがあります。',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[820px] px-5">
      <Breadcrumbs trail={[{ href: '/terms', label: '利用規約' }]} />
      <header className="border-b border-frame pt-8 pb-7">
        <h1 className="font-cond text-[clamp(1.8rem,5vw,3rem)] leading-none font-bold tracking-tight">
          利用規約
        </h1>
      </header>
      <div className="space-y-8 py-8 text-sm leading-relaxed text-dim">
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">掲載している数値について</h2>
          <p>
            当サイトは ROB RUN の非公式ファンサイトで、開発元の Kefir とは関係ありません。アイテムの値段や性能、研究の費用などは、値ごとに「ゲーム内で確認済み」「公式の発表」「コミュニティ情報・未確認」のどれかを示し、確認日と出典を添えています。
          </p>
          <p className="mt-2">
            ROB RUN はアーリーアクセスのゲームで、アップデートのたびに値が変わることがあります。確認日より後のアップデートで変わった値は、ゲーム内の表示を優先してください。
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">免責事項</h2>
          <p>
            当サイトの情報を利用したことによって生じた損害について、運営者は責任を負いかねます。掲載内容は予告なく変更または削除することがあります。
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">著作権について</h2>
          <p>
            ROB RUN のゲーム名・ゲーム内の名称・アイコンは各権利者のものです。アイテムの切り抜き画像は robrun-wiki.com の運営者の許可を得て使っています。それ以外の画像は、運営者が撮ったゲーム内のスクリーンショットと自前で作った図です。
          </p>
          <p className="mt-2">
            他サイトの文章・画像・日本語訳は転載していません。ほかの攻略サイトや動画は、事実を知る手がかりとしてだけ使い、その場合は出典を示しています。
          </p>
          <p className="mt-2">
            当サイトの内容を引用される場合は、出典として当サイトへのリンクを明記してください。表やツールの中身の無断での大量転載はご遠慮ください。
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">リンクについて</h2>
          <p>当サイトへのリンクは自由です。事前のご連絡は不要です。</p>
        </section>
        <section>
          <h2 className="mb-2 font-cond text-lg font-bold text-ink">お問い合わせ</h2>
          <p>
            本規約に関するお問い合わせは
            <Link href="/contact" className="text-accent underline">お問い合わせページ</Link>
            からお願いします。
          </p>
        </section>
        <p className="border-t border-rule-soft pt-4 text-xs">{SITE.name}</p>
      </div>
    </main>
  );
}
