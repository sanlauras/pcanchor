import type { Metadata } from 'next';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import { SavedNote } from '@/components/rob-run/SavedNote';
import { SeasonNow } from '@/components/rob-run/SeasonNow';
import { WipeNow } from '@/components/rob-run/WipeNow';
import { WipeTool } from '@/components/rob-run/WipeTool';
import {
  EXTRA_OPENINGS_NOTE,
  REGION_SCHEDULES,
  SERVER_TYPES,
  SERVER_TYPES_CHECKED,
  SOURCES,
  UPCOMING_SERVER_TYPE,
  WIPE_CYCLE_DAYS,
} from '@/content/rob-run/facts';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';
import { faqJsonLd } from '@/content/rob-run/faq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN（ロブラン）のワイプとは？いつ・何時か、新サーバーと残り時間の確認（日本時間）',
  description:
    'ROB RUN（ロブラン）の新サーバーが開く時刻と、ワイプまでの残り時間を日本時間で出します。ゲームに出る自分のサーバーの経過時間（LIFETIME）を入れると、自分のサーバーのワイプまでの残り時間を確認でき、トップにも出ます。ワイプで消えるもの・残るものと、セルフワイプのやり方も載せています。',
  path: '/rob-run/tools/wipe',
  image: { url: '/og/rob-run/wipe.jpg', alt: 'ROB RUN ワイプの残り時間' },
});

/*
 * ワイプのツール（2026-12-03・R2）。計算の元は src/content/rob-run/facts.ts の公式の事実だけ。
 * 説明文は「何を元に・どう計算し・何が分からないか」を書く（薄いページにしない。ルール2・6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

/** 消えるもの・残るものの出典。家の記事と同じ公式のヘルプ */
const HELP_WIPE = {
  title: 'Kefir ヘルプ「What is the Federal Raid (Wipe)?」',
  url: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1346-what-is-the-federal-raid-wipe/',
  checkedAt: '2026-12-17',
};

export default function WipePage() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/wipe', label: 'ワイプの残り時間' },
        ]}
        extra={[toolJsonLd('wipe'), faqJsonLd('/rob-run/tools/wipe')]}
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN のワイプはいつ？残り時間の確認</h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
          新しいサーバーが開く時刻と、ワイプまでの残り時間を日本時間で出します。ゲームに出る自分のサーバーの経過時間を入れておくと、トップページにもその残り時間が出ます。
        </p>
      </header>

      <div className="grid gap-8 py-8 wide:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="pick">
          <h2 id="pick" className={h2}>
            自分のサーバーを設定する
          </h2>
          <SavedNote what="自分のサーバー" />
          <WipeTool />
          <p className="mt-4 text-xs leading-relaxed text-fog-mute">
            選んだ内容は、このブラウザの中だけに保存し、どこにも送信しません。
          </p>
        </section>
        <div className="space-y-4">
          <WipeNow showToolLink={false} />
          <SeasonNow />
        </div>
      </div>

      <div className="max-w-[720px] space-y-10 pb-4 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>ワイプとは？消えるもの・残るもの</h2>
          <p>
            ワイプ（ゲームの中では Federal Raid）は、サーバーごとの区切りです。公式の FAQ では、今の周期は{WIPE_CYCLE_DAYS}
            日とされています。全部のサーバーが同じ日にワイプされるのではなく、開いた時刻がサーバーごとに違うので、ワイプの時刻も違います。
          </p>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            <dt className="font-bold text-fog">消える</dt>
            <dd>区画・拠点・武器・現金。持っていた分は刑期と権威（authority）に変わります</dd>
            <dt className="font-bold text-lamp">残る</dt>
            <dd>ためた刑期、服などの見た目、名前、設定、チュートリアルの進み具合</dd>
          </dl>
          <p className="mt-2 text-xs text-fog-mute">公式のヘルプによるものです（確認日 {HELP_WIPE.checkedAt}）。</p>
          <p className="mt-3">
            刑期で何が開放されるかは
            <Link href="/rob-run/items/jail-time" className="mx-1 text-lamp underline">
              刑期で開放されるもの一覧
            </Link>
            にあります。
          </p>
        </section>

        <section>
          <h2 className={h2}>セルフワイプのやり方</h2>
          <p>
            ワイプを待たずに自分からやり直すには、全体の地図で刑務所（PRISON）を選んで自首（SURRENDER TO
            FEDS）します。持ち物・車・家・土地・銀行のお金は没収され、刑期は残ります。脱出するときに新しいサーバーを選べます。画面ごとの手順は
            <Link href="/rob-run/guides/change-server" className="mx-1 text-lamp underline">
              サーバーの変え方
            </Link>
            に書いています。
          </p>
        </section>

        <section>
          <h2 className={h2}>計算のしかた</h2>
          <p>
            公式の FAQ では「現時点では、ワイプの周期は{WIPE_CYCLE_DAYS}日」とされています。サーバー一覧の LIFETIME
            や、ゲームを開いたときの表示は、サーバーが開いてからの経過時間です。このツールは「今 −
            経過時間」を開設の時刻とし、その
            {WIPE_CYCLE_DAYS}日後をワイプとして出しています。
          </p>
          <p className="mt-3">
            新サーバーは、公式のお知らせでは各地域で毎日少なくとも1つ、次の時刻に開くとされています。トップの「新サーバーとワイプ」に出しているのはこの定期開設の時刻です。
          </p>
          <ul className="my-3 space-y-1">
            {REGION_SCHEDULES.map((r) => (
              <li key={r.id} className="border-l-2 border-line-strong pl-3">
                {r.name}：<span className="font-mono">{r.official}</span>
              </li>
            ))}
          </ul>
          <p>
            米国東部の 8 PM ET は夏時間で日本時間が変わり、冬（11月〜3月ごろ）は 10:00、夏は 9:00 になります。ヨーロッパは一年中
            2:00 です。{EXTRA_OPENINGS_NOTE}
          </p>
        </section>

        <section>
          <h2 className={h2}>サーバーの種類</h2>
          <ul className="space-y-2">
            {SERVER_TYPES.map((t) => (
              <li key={t.id} className="border-l-2 border-line-strong pl-3">
                <span className="font-bold text-fog">{t.name}</span>：{t.note}
              </li>
            ))}
            <li className="border-l-2 border-line pl-3 text-fog-mute">
              <span className="font-bold">{UPCOMING_SERVER_TYPE.name}</span>：{UPCOMING_SERVER_TYPE.note}
            </li>
          </ul>
          <p className="mt-3 text-xs text-fog-mute">
            {SERVER_TYPES_CHECKED}。Veterans の条件は
            2026年12月1日の公式のお知らせとも一致します。種類によってワイプの周期が違うという情報は無いので、計算は種類に関係なく同じです。
          </p>
        </section>

        <section>
          <h2 className={h2}>分かっていないこと</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              「開設のちょうど{WIPE_CYCLE_DAYS}
              日後」にワイプされることは、公式には書かれていません。周期と経過時間からの計算です。ずれていたら、ゲーム内の表示を優先してください。
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              経過時間の表示は分単位（日だけのこともあります）なので、出てくる時刻もその細かさでずれます。
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              夏時間の切り替わりをまたぐ週は、米国東部の定期開設の時刻が1時間ずれて見えることがあります。
            </li>
          </ul>
        </section>

        <ToolFaq from="/rob-run/tools/wipe" />


        <RelatedLinks from="/rob-run/tools/wipe" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            {[SOURCES.schedule, SOURCES.faq, SOURCES.update1201, HELP_WIPE].map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {s.title}
                </a>
                （確認日 {s.checkedAt}）
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
