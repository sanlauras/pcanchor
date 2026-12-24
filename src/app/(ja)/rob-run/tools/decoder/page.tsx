import type { Metadata } from 'next';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import { DecoderTool } from '@/components/rob-run/DecoderTool';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import { DECODER_SOURCE, DECODERS, FUSES, INSTALL_SECONDS, STRUCTURES } from '@/content/rob-run/decoder';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';
import { faqJsonLd } from '@/content/rob-run/faq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN デコーダーの入手方法と必要数｜拠点ごとの早見表と計算',
  description:
    'ROB RUN（ロブラン）の拠点の建物とフェンスを選び、警備パネルに差さっているヒューズを入れると、防御点と、落とすのに要るデコーダーの数・取り付け時間が出ます。手持ちのデコーダーから、早さ優先と損の少なさ優先の組み合わせも出します。',
  path: '/rob-run/tools/decoder',
  image: { url: '/og/rob-run/decoder.jpg', alt: 'ROB RUN デコーダー計算' },
});

/*
 * デコーダー計算（2026-12-03）。値は src/content/rob-run/decoder.ts（コミュニティ情報・未確認）。
 * 説明文はこのサイトで書いたもの（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

/** 早見表の1マス: その防御点を、1種類のデコーダーだけで0にする数 */
const need = (points: number, per: number) => Math.ceil(points / per);

export default function DecoderPage() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/decoder', label: 'デコーダー計算' },
        ]}
        extra={[toolJsonLd('decoder'), faqJsonLd('/rob-run/tools/decoder')]}
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN のデコーダー必要数の計算</h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
          狙う建物を選んで、警備パネルの枠にヒューズを入れていくと、防御点と、落とすのに要るデコーダーの数が出ます。手持ちの数を入れれば、どれを何個使うかも分かります。
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          建物の点とヒューズ・デコーダーの点は、運営者がゲーム内の画面で見て確かめた値です（確認済み・確認日 {DECODER_SOURCE.confirmed.checkedAt}
          ・ゲームのバージョンは記録なし）。取り付けにかかる秒数は画面に出ないので未確認です。アップデートで変わることがあります。
        </p>
      </header>

      <div className="py-8">
        <DecoderTool />
        <p className="mt-4 text-xs leading-relaxed text-fog-mute">
          入力した内容はこのブラウザの中にだけ保存され、どこにも送信されません。
        </p>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>建物ごとのデコーダーの必要数</h2>
          <p>
            1種類のデコーダーだけで落とすときの数です。左がヒューズの無いとき、右が全部の枠にレジェンダリーのヒューズを差したときで、実際の数はこの間になります。アンコモンは1個で1点減るので、アンコモンの数がそのまま防御点です。
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full max-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line text-xs text-fog-mute">
                  <th scope="col" className="py-2 pr-3 font-normal">建物・フェンス</th>
                  <th scope="col" className="py-2 pr-3 font-normal">アンコモン</th>
                  <th scope="col" className="py-2 pr-3 font-normal">エピック</th>
                  <th scope="col" className="py-2 font-normal">レジェンダリー</th>
                </tr>
              </thead>
              <tbody>
                {STRUCTURES.map((s) => {
                  const full = s.base + s.slots * FUSES.legendary.points;
                  return (
                    <tr key={s.id} className="border-b border-line-soft">
                      <th scope="row" className="py-2 pr-3 font-normal text-fog">{s.ja}</th>
                      {(['uncommon', 'epic', 'legendary'] as const).map((t) => (
                        <td key={t} className="py-2 pr-3 font-mono">
                          {`${need(s.base, DECODERS[t].points)}〜${need(full, DECODERS[t].points)}`}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-fog-mute">
            点は確認済みの値、個数はそこから計算したものです。フェンスのある家は、フェンスと建物の両方を落とす数が要ることがあります。
          </p>
        </section>

        <section>
          <h2 id="get" className={h2}>デコーダーの入手方法</h2>
          <p>
            デコーダーは、紫と金の鍵の部屋にある、Mini Drill で開ける金庫から出やすいです。集めたいときは、鍵を集めて部屋を回るのがいちばんの近道です。運営者が遊んできた中での感覚で、出る確率を数えたものではありません。
          </p>
          <p className="mt-3">
            どの鍵でどの部屋が開くか、中に金庫がいくつあるかは
            <Link href="/rob-run/tools/keys" className="mx-1 text-lamp underline">
              鍵と金庫の地図
            </Link>
            で調べられます。
          </p>
        </section>

        <section>
          <h2 className={h2}>パネルの仕組み</h2>
          <p>
            拠点の建物とフェンスには、それぞれ警備パネルが付いています。防御点は、建物ごとの基本の点に、差したヒューズの点（アンコモン
            +{FUSES.uncommon.points}・エピック +{FUSES.epic.points}・レジェンダリー +{FUSES.legendary.points}
            ）を足したものです。デコーダーを1個差すたびにアンコモンで{DECODERS.uncommon.points}点、エピックで
            {DECODERS.epic.points}点、レジェンダリーで{DECODERS.legendary.points}点減り、0
            になると中に入れます。差したデコーダーは無くなります。
          </p>
          <p className="mt-3">
            1個の取り付けは{INSTALL_SECONDS}
            秒です。全部レジェンダリーで固めたスモールハウス（150点）をアンコモンだけで落とすと150個、30分かかります。レジェンダリーなら30個で6分です。持ち主はパネルで直せて、ヒューズは壊れないので、直されると防御点は元に戻ります。
          </p>
          <p className="mt-3">
            ヒューズの差し方は外から見えないことがあります。そのときは、パネルの上に出している「空なら何点、全部レジェンダリーなら何点」の幅で見積もってください。
          </p>
        </section>

        <section>
          <h2 className={h2}>早さ優先と損の少なさ優先</h2>
          <p>
            故買屋はレジェンダリーのデコーダーに {`$${DECODERS.legendary.sell.toLocaleString('en-US')}`}、アンコモンに{' '}
            {`$${DECODERS.uncommon.sell.toLocaleString('en-US')}`}
            を払うとされています。1点あたりで見るとレジェンダリーがいちばん高くつくので、急がないならアンコモンから使うほうが損が少なくなります。逆に、守る人が来そうなら回数の少ない組み合わせが安全です。手持ちを入れると、この2つを並べて出します。
          </p>
          <p className="mt-3">
            Black Market の物々交換では、アンコモン3個と $10,000
            でエピック1個にできるとされています。減らせる点は同じ3点のままで、取り付けが2回分（24秒）短くなるだけです。
          </p>
        </section>

        <section>
          <h2 className={h2}>守る側から見ると</h2>
          <p>
            ヒューズは、いちばん大事な建物から埋めるのが基本です。栽培室や化学ラボ、倉庫のように物を置いている建物を先に固め、フェンスを足せばパネルが1枚増えます。警報装置は点を足しませんが、ハッキングが始まると知らせてくれるとされているので、12秒ずつ差している間に戻れます。金庫と保管庫はデコーダーでは開かず、マスターキーが要るとされています。
          </p>
        </section>

        <ToolFaq from="/rob-run/tools/decoder" />


        <RelatedLinks from="/rob-run/tools/decoder" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            <li>
              建物の点・ヒューズとデコーダーの点・取り付け時間・買取額の手がかり:{' '}
              <a
                href={DECODER_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                {DECODER_SOURCE.title}
              </a>
              （確認日 {DECODER_SOURCE.checkedAt}）。点は運営者がゲーム内で確かめた確認済み、取り付け時間はコミュニティ情報・未確認です。日本語の名前と説明はこのサイトで書いたものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
