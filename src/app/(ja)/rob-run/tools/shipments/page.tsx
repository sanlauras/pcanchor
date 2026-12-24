import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import Link from 'next/link';
import { ShipmentsTool } from '@/components/rob-run/ShipmentsTool';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import { BRANCHES, SHIPMENTS, SHIPMENTS_SOURCE } from '@/content/rob-run/shipments';
import { money } from '@/lib/rob-run/shipments';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';
import { faqJsonLd } from '@/content/rob-run/faq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN Shipments（研究ツリー）の費用計算｜研究費・購入費の合計と研究の順番',
  description: `ROB RUN（ロブラン）の Shipments（Lenny のパソコンでの研究）${SHIPMENTS.length}件を、分野ごとの木で並べました。欲しい物を押すと、前提の研究を含めた研究費と購入費の合計、研究の順番、必要な店のティアと刑期が分かります。`,
  path: '/rob-run/tools/shipments',
  image: { url: '/og/rob-run/shipments.jpg', alt: 'ROB RUN Shipments の費用' },
});

/*
 * Shipments の費用（2026-12-04）。値は src/content/rob-run/shipments.ts（コミュニティ情報・未確認）。
 * 説明文はこのサイトで書いたもの（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';
const allResearch = SHIPMENTS.reduce((n, s) => n + s.research, 0);

export default function ShipmentsPage() {
  return (
    <main className="mx-auto max-w-[1360px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/shipments', label: 'Shipments の費用' },
        ]}
        extra={[toolJsonLd('shipments'), faqJsonLd('/rob-run/tools/shipments')]}
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の Shipments（研究ツリー）の費用計算</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          Black Market で売られる物は、先に Lenny
          のパソコン（Shipments）で研究しておく必要があります。研究には順番があり、欲しい物の手前にある研究もすべて済ませなければなりません。このページでは、その順番を木の形で見せ、欲しい物までにかかるお金を足し合わせます。
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          研究費と購入費は、運営者がゲーム内の画面で見て確かめた値です（確認済み・確認日 {SHIPMENTS_SOURCE.confirmed.checkedAt}
          ・ゲームのバージョンは記録なし）。アップデートやサーバーによって変わることがあります。
        </p>
      </header>

      <div className="py-8">
        <ShipmentsTool />
        <p className="mt-4 text-xs leading-relaxed text-fog-mute">
          選んだ物・研究済みの印・所持金は、このブラウザの中にだけ保存され、どこにも送信されません。
        </p>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>研究と購入は別のお金</h2>
          <p>
            研究費は、その物を Black Market
            の品ぞろえに出すために一度だけ払うお金です。購入費は、実際に1つ買うたびに払うお金です。たとえば Longhorn Van は研究に
            $50,000、1台買うのに $180,000
            かかります。このツールの「購入費」は、欲しい物をそれぞれ1つずつ買う場合の額です。手前の物は研究するだけで、買わなくても先へ進めます。
          </p>
          <p className="mt-3">
            {BRANCHES.length}分野{SHIPMENTS.length}件をすべて研究すると、研究費だけで {money(allResearch)}{' '}
            になります。全部を追うより、欲しい物を決めて、その道すじだけを進めるほうが現実的です。研究も購入した物も、ワイプでなくなります。
          </p>
        </section>

        <section>
          <h2 className={h2}>店のティアと刑期</h2>
          <p>
            品ごとの「店 I〜III」は、その物を売っている店のティアです。ティアは地区のレベルに合わせて上がり、ティア III
            の物はティア III の地区でしか買えないとされています。
          </p>
          <p className="mt-3">
            一部の品は、研究するのに刑務所で過ごした年数（刑期）が必要です。合計の欄には、選んだ道すじの中でいちばん長い刑期を出しています。DRM-14
            の系統のように1000年近く要るものもあります。年数の順に見たいときは
            <Link href="/rob-run/items/jail-time" className="mx-1 underline hover:text-fog">
              刑期で開放されるもの一覧
            </Link>
            を使ってください。
          </p>
        </section>

        <section>
          <h2 className={h2}>使い方のこつ</h2>
          <p>
            すでに研究した物に「済」を付けておくと、合計と研究の順番から外れます。ワイプの後は印を外してください。所持金を入れると、研究の順番の何歩目まで今のお金で進めるかが分かります。順番は、前提を先に、そのうえで店のティアが低く研究費の安いものから並べています。
          </p>
          <p className="mt-3">
            コレクションテーブルの追加の段（追加・特別・ユニーク）も、この木の「家具」にあります。開けた段で集める物は
            <Link href="/rob-run/tools/collection" className="underline hover:text-fog">
              コレクションテーブル チェックリスト
            </Link>
            で確かめられます。
          </p>
        </section>

        <ToolFaq from="/rob-run/tools/shipments" />


        <RelatedLinks from="/rob-run/tools/shipments" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            <li>
              研究費・購入費・前提・店のティア・刑期・レア度の手がかり:{' '}
              <a
                href={SHIPMENTS_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                {SHIPMENTS_SOURCE.title}
              </a>
              （確認日 {SHIPMENTS_SOURCE.checkedAt}）。研究費と購入費は運営者がゲーム内で確かめた確認済みです。日本語の名前と説明はこのサイトで書いたものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
