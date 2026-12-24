import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ValuablesList } from '@/components/rob-run/ValuablesList';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import { VALUABLES, VALUABLES_SOURCE } from '@/content/rob-run/valuables';
import { lastUpdated } from '@/lib/changelog';
import { datasetJsonLd, pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

const PATH = '/rob-run/items/valuables';
const DESCRIPTION = `ROB RUN（ロブラン）で故買屋に売れるアイテム${VALUABLES.length}件を、売値の高い順に並べました。1マスあたりの値段・バッグでの大きさ・レア度・使うコレクションも載せ、並べ替えと検索ができます。`;

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN アイテムの売値一覧（アイテム一覧）｜高い順・レア度・1マスあたりの値段',
  description: DESCRIPTION,
  path: PATH,
  image: { url: '/og/rob-run/valuables.jpg', alt: 'ROB RUN アイテムの売値一覧' },
});

/** 構造化データ（Dataset。2026-12-14）。variableMeasured は表に実際にある列だけ */
const DATASET = datasetJsonLd({
  name: 'ROB RUN アイテムの売値一覧',
  description: DESCRIPTION,
  path: PATH,
  dateModified: lastUpdated(PATH),
  variables: ['売値', '1マスあたりの値段', '大きさ', 'レア度', '使うコレクション'],
});

/*
 * アイテムの売値一覧（2026-12-03。最初の名前は「貴重品の売値一覧」）。データは src/content/rob-run/valuables.ts（コミュニティ情報・未確認）。
 * 説明文はこのサイトで書いたもの（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function ValuablesPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/items', label: 'アイテム' },
          { href: '/rob-run/items/valuables', label: 'アイテムの売値一覧' },
        ]}
        extra={[DATASET]}
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN のアイテム一覧と売値</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          故買屋（Fence）に売れる{VALUABLES.length}
          件を、売値の高い順に並べました。画像の地の色はレア度で、赤がエキゾチック、金がレジェンダリー、紫がエピック、緑がアンコモン、灰色がコモンです。見出しを押すと並べ替えられます。
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          売値・大きさ・レア度は、運営者がゲーム内の画面で見て確かめた値です（確認済み・確認日 {VALUABLES_SOURCE.confirmed.checkedAt}
          ・ゲームのバージョンは記録なし）。ゲームにまだ無い「暗号資産のウォレット」だけは未確認です。アップデートで変わることがあります。
        </p>
      </header>

      <ValuablesList />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>売値と「1マスあたり」の見方</h2>
          <p>
            売値は、悪名（Notoriety）が 1 のときに故買屋が払う額です。悪名を上げると買い取り額も上がり、悪名 5 では
            1.5倍になるとされています。
          </p>
          <p className="mt-3">
            バッグはマス目で区切られていて、大きい品ほど多くのマスを使います。「1マスあたり」は、1マスに詰めたときの値段です。重ねられる品は、重ねられる数をまとめて1マスとして数えています。バッグがいっぱいになったら、この値が低い物から置いていくと、持ち帰る額が大きくなります。
          </p>
          <p className="mt-3">
            売値が安くても、コレクションに使う品は手元に残す価値があります。「コレクション」の欄のセット名を押すと、コレクションテーブルチェックリストのそのセットへ移ります。
          </p>
        </section>

        <RelatedLinks from="/rob-run/items/valuables" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            <li>
              売値・大きさ・レア度の手がかり:{' '}
              <a
                href={VALUABLES_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                {VALUABLES_SOURCE.title}
              </a>
              （確認日 {VALUABLES_SOURCE.checkedAt}。{VALUABLES_SOURCE.note}）。日本語の名前と説明はこのサイトで書いたものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
