import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import { CollectionTool } from '@/components/rob-run/CollectionTool';
import { COLLECTION_SETS, COLLECTION_SOURCE, ITEM_IMAGE_CREDIT, TIERS } from '@/content/rob-run/collections';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN コレクションテーブル一覧とチェックリスト｜全34セットの必要な品と報酬',
  description:
    'ROB RUN（ロブラン）のコレクションテーブルの全34セット（基本・追加・特別・ユニーク）を、品の画像つきで並べました。持っている品を押すとセットの完成数と受け取れる報酬が分かり、次に探すべき品も出ます。',
  path: '/rob-run/tools/collection',
  image: { url: '/og/rob-run/collection.jpg', alt: 'ROB RUN コレクションテーブル チェックリスト' },
});

/*
 * コレクションテーブル チェックリストのツール（2026-12-03）。データは src/content/rob-run/collections.ts（コミュニティ情報・未確認）。
 * 説明文はこのサイトで書いたもの。他サイトの文章・訳は使わない（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function CollectionPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/collection', label: 'コレクションテーブル チェックリスト' },
        ]}
        extra={[toolJsonLd('collection')]}
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN のコレクションテーブル一覧とチェックリスト</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          コレクションテーブルの{COLLECTION_SETS.length}
          セットを、必要な品の画像つきで並べました。持っている品を押すと印が付き、セットの完成数と、密輸業者に売ったときの報酬の合計が出ます。×10
          のような数の要る品は −／＋ で数えられます。
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          セットの中身は、運営者がゲーム内の画面で見て確かめたものです（確認済み・確認日 {COLLECTION_SOURCE.confirmed.checkedAt}
          ・ゲームのバージョンは記録なし）。アップデートで変わることがあります。
        </p>
      </header>

      <CollectionTool />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>コレクションの仕組み</h2>
          <p>
            拠点に置いたコレクションテーブルに、セットの品をすべて納めると、そのセットが1つの木箱に変わります。木箱は密輸業者（Smuggler）が買い取ってくれます。段ごとの木箱と買い取り額は次のとおりです。
          </p>
          <ul className="my-3 space-y-1">
            {TIERS.map((t) => (
              <li key={t.id} className="border-l-2 border-line-strong pl-3">
                {t.name}（{t.en}）：{t.crate}・<span className="font-mono">{money(t.price)}</span>
                {t.unlock ? `・${t.unlock}` : ''}
              </li>
            ))}
          </ul>
          <p>
            基本と追加のセットは、名前の付いた品3つと、酒類や車の部品のような種類ごとの品10個でできています。特別とユニークのセットは、珍しい品3つが中心です。神像のように2つのセットで使う品は、このツールではセットごとに別々に数えます。
          </p>
        </section>

        <section>
          <h2 className={h2}>使い方のこつ</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              「次に探すもの」は、あと1つで完成するセットが多い品ほど上に出ます。強盗の前に見ておくと、持ち帰る物を選びやすくなります。
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              ゲームは日本語に対応していないので、品の英語名も添えています。検索は日本語でも英語でもできます。
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              印はこのブラウザの中にだけ保存され、どこにも送信されません。ワイプの後は「チェックをすべて消す」で空にしてください。
            </li>
          </ul>
        </section>

        <RelatedLinks from="/rob-run/tools/collection" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            <li>
              セットの中身の手がかり:{' '}
              <a
                href={COLLECTION_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                {COLLECTION_SOURCE.title}
              </a>
              （確認日 {COLLECTION_SOURCE.checkedAt}。{COLLECTION_SOURCE.note}）。日本語の名前と説明はこのサイトで書いたものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
