import type { Metadata } from 'next';
import { GrowTable8, GrowTimer } from '@/components/rob-run/GrowTimer';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { SavedNote } from '@/components/rob-run/SavedNote';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import { BASE_GROW_SECONDS, GROW_CONFIRMED, GROW_MODS, GROW_SOURCE } from '@/content/rob-run/grow';
import { SHIPMENTS_SOURCE } from '@/content/rob-run/shipments';
import { toolJsonLd } from '@/content/rob-run/tools';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';
import { faqJsonLd } from '@/content/rob-run/faq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN（ロブラン）の大麻（マリファナ）の栽培時間とタイマー｜Fan・Water Pump・UV Lamp の短縮',
  description: `ROB RUN（ロブラン）の Grow Room の栽培台で、大麻（マリファナ）が育つ時間を modification ごとに出します。何も付けないと${BASE_GROW_SECONDS / 60}分。台ごとに自分のタイマーを置けて、収穫の時刻が日本時間で分かります。`,
  path: '/rob-run/tools/grow',
  image: { url: '/og/rob-run/grow.jpg', alt: 'ROB RUN 大麻の栽培タイマー' },
});

/*
 * 大麻の栽培タイマー（2026-12-09）。値は src/content/rob-run/grow.ts（時間と % はコミュニティ情報・未確認、
 * 抜けている間も育つのは確認済み）。説明文はこのサイトで書いたもの（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';
const pct = GROW_MODS.map((m) => `${m.shipment.en} +${Math.round(m.speed * 100)}%`).join('・');

export default function GrowPage() {
  return (
    <main className="mx-auto max-w-[1100px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/grow', label: '大麻の栽培タイマー' },
        ]}
        extra={[toolJsonLd('grow'), faqJsonLd('/rob-run/tools/grow')]}
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の大麻（マリファナ）の栽培時間とタイマー</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          大麻は、何も付けない栽培台なら{BASE_GROW_SECONDS / 60}分（未確認）、modification を3つ付けるとその半分で育ちます。Grow Room の栽培台（Grow Table）に植えた大麻が、いつ収穫できるかを数えます。台に付けている modification
          を選ぶと育つ時間が変わり、収穫の時刻が日本時間で出ます。ゲームから抜けている間も育つので、植えたらそのまま放っておいて大丈夫です。
        </p>
        <p className="mt-2 max-w-[66ch] text-xs leading-relaxed text-fog-mute">
          modification ごとの短縮の割合は、運営者がゲーム内の画面で見て確かめた値です（確認済み・確認日 {GROW_SOURCE.confirmed.checkedAt}
          ・ゲームのバージョンは記録なし）。何も付けない台で育つ時間（もとの時間）はゲームに数字が出ないので、ほかのサイトを手がかりにした未確認の値です。アップデートで変わることがあります。
        </p>
      </header>

      <div className="grid gap-10 py-8 wide:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="timers">
          <h2 id="timers" className={h2}>
            自分のタイマー
          </h2>
          <SavedNote what="台と植えた時刻" />
          <GrowTimer />
          <p className="mt-4 text-xs leading-relaxed text-fog-mute">
            台と植えた時刻は、このブラウザの中だけに保存し、どこにも送信しません。ほかのページに移っても、画面の右下に残り時間が出て、通知も届きます（このサイトを開いている間）。
          </p>
        </section>

        <section aria-labelledby="table">
          <h2 id="table" className={h2}>
            modification ごとの育つ時間
          </h2>
          <GrowTable8 />
          <p className="mt-2 text-xs leading-relaxed text-fog-mute">
            短縮の割合: 確認済み（確認日 {GROW_SOURCE.confirmed.checkedAt}）・もとの時間: {GROW_SOURCE.status}（確認日 {GROW_SOURCE.checkedAt}）
          </p>
        </section>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>育つ時間の決まり方</h2>
          <p>
            何も付けない栽培台では、1株が育つまで{BASE_GROW_SECONDS / 60}分です。Uncommon・Epic・Legendary
            のどの株でも時間は同じで、違うのは収穫した袋の値段です。
          </p>
          <p className="mt-3">
            台には modification を3つまで付けられ、{pct} の割合が足し算されます。育つ時間は「{BASE_GROW_SECONDS / 60}分 ×（1 −
            合計）」で、3つとも付けると合計 50% で半分の30分になります。60分を 1.5 で割った40分ではありません。
          </p>
          <p className="mt-3">
            modification は Lenny のパソコンの Shipments で研究してから買います。研究費と値段は
            <a href="/rob-run/tools/shipments" className="mx-1 text-lamp underline">
              Shipments の費用
            </a>
            で出せます。
          </p>
        </section>

        <section>
          <h2 className={h2}>ゲームの線と合わせる</h2>
          <p>
            ゲームの中では、株の育ち具合は白い線が伸びていくだけで、残り時間の数字は出ません。植えた瞬間に「今植えた」を押すのがいちばん正確です。押し忘れたときは「途中から合わせる」で、線がだいたいどこまで伸びているかをつまみで合わせてください。
          </p>
          <p className="mt-3">
            途中で modification
            を付け替えたときは、タイマーの方も付け替えてください。それまでの育ち具合はそのまま、残り時間だけが新しい速さで計算し直されます。
          </p>
        </section>

        <section>
          <h2 className={h2}>確かめたことと、まだのこと</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-lamp pl-3">
              {GROW_CONFIRMED.offlineGrowth}（{GROW_CONFIRMED.status}・{GROW_CONFIRMED.checkedAt}・運営者がゲーム内で確認）。
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              何も付けない台の{BASE_GROW_SECONDS / 60}
              分は、測ったという出典が1つあります。3つ全部付けた30分は、ゲームのデータから計算した値で、遊んで測ったという確かな出典はまだありません。測れたらここに書き足します。
            </li>
          </ul>
        </section>

        <ToolFaq from="/rob-run/tools/grow" />


        <RelatedLinks from="/rob-run/tools/grow" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典</h2>
          <ul className="space-y-1">
            {GROW_SOURCE.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {s.title}
                </a>
                （手がかり・確認日 {GROW_SOURCE.checkedAt}）
              </li>
            ))}
            <li>
              modification の名前と画像: Shipments の費用と同じデータ（確認済み・確認日 {SHIPMENTS_SOURCE.confirmed.checkedAt}
              ）。日本語の説明はこのサイトで書いたものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
