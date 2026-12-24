import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import Link from 'next/link';
import { KeysTool } from '@/components/rob-run/KeysTool';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import { BUILDINGS, DISTRICTS, KEYS, KEYS_SOURCE, type RobKey } from '@/content/rob-run/keys';
import { SHIPMENTS_SOURCE } from '@/content/rob-run/shipments';
import { MINI_DRILL, money } from '@/lib/rob-run/keys';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN 鍵一覧｜紫と金の鍵で開く鍵部屋と場所・金庫の数と要る Mini Drill の本数',
  description: `ROB RUN（ロブラン）の鍵${KEYS.length}本が、どの建物のどの扉を開けるかを地区ごとに並べました。持っている鍵を押すと、行く建物の大きな金庫の数と、持っていく Mini Drill の本数・額が分かります。`,
  path: '/rob-run/tools/keys',
  // ?v= は SNS が前の画像を覚えているのを避ける印。画像を作り直したら数字を変える（2026-12-16）
  image: { url: '/og/rob-run/keys.jpg?v=2', alt: 'ROB RUN 鍵と金庫の地図' },
});

/*
 * 鍵と金庫の地図（2026-12-07）。値は src/content/rob-run/keys.ts（コミュニティ情報・未確認）。
 * 説明文はこのサイトで書いたもの（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';
/** 部屋の鍵を色（レア度）で分ける。紫 = エピック、金 = レジェンダリー */
const ROOM_KEYS = [
  { color: '紫の鍵（エピック）', keys: KEYS.filter((k) => k.kind === 'room' && k.rarity === 'epic') },
  { color: '金の鍵（レジェンダリー）', keys: KEYS.filter((k) => k.kind === 'room' && k.rarity === 'legendary') },
];
/** 「コンビニ（サニービーチ）」のように、同じ名前の建物を地区で見分ける。特別な部屋だけ部屋の名前も添える */
function roomLabel(k: RobKey) {
  const b = BUILDINGS.find((x) => x.id === k.building);
  const district = DISTRICTS.find((d) => d.id === b?.district)?.ja;
  const room = k.opens === '鍵のかかった部屋' ? '' : `の${k.opens}`;
  return `${b?.ja ?? k.building}${room}（${district ?? '地区は不明'}）`;
}
const allDrills = BUILDINGS.reduce((n, b) => n + b.drills, 0);

export default function KeysPage() {
  return (
    <main className="mx-auto max-w-[1360px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/keys', label: '鍵と金庫の地図' },
        ]}
        extra={[toolJsonLd('keys')]}
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の鍵一覧と金庫の地図</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          拾った鍵がどの地区のどの建物の扉を開けるのかを、ゲーム内の地図の上で光らせて見せます。その先に大きな金庫がいくつあるのかも一緒に出します。部屋の鍵で開くのは扉だけで、中の大きな金庫には別に
          Mini Drill が1本ずつ要ります。出かける前に、何本買っておけばいいかをここで数えられます。
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          鍵で開く建物と金庫の数は、運営者がゲーム内で見て確かめたものです（確認済み・確認日 {KEYS_SOURCE.confirmed.checkedAt}
          ・ゲームのバージョンは記録なし）。「推定」と添えた Mini Drill の本数だけは推定です。アップデートで変わることがあります。
        </p>
      </header>

      <div className="py-8">
        <KeysTool />
        <p className="mt-4 text-xs leading-relaxed text-fog-mute">
          選んだ鍵と建物は、このブラウザの中にだけ保存され、どこにも送信されません。
        </p>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>鍵はどこで拾えるのか</h2>
          <p>
            鍵には決まった出る場所がありません。街の金庫や棚、引き出しを探すと、ランダムで出てきます。このページの「場所」は、鍵が落ちている所ではなく、その鍵で開く建物のことです。金庫の鍵で開けた小さな金庫から、別の建物の部屋の鍵が出ることもあると言われています。
          </p>
          <p className="mt-3">
            カードキーも同じく拾い物ですが、IDカードの2枚は交換でしか手に入りません。警察の武器庫のカードは証拠品20個と、銀行の金塊の部屋のカードは
            Deposit Box Keys をいっぱいにしたものと交換します。
          </p>
        </section>

        <section>
          <h2 className={h2}>紫の鍵と金の鍵で開く鍵部屋</h2>
          <p>部屋の鍵（Room Key）を色で分けると、開く部屋は次のとおりです。場所は上の地図で鍵を押すと出ます。</p>
          {ROOM_KEYS.map((g) => (
            <div key={g.color} className="mt-4">
              <h3 className="font-bold text-fog">{g.color}</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-line-strong">
                {g.keys.map((k) => (
                  <li key={k.id}>{roomLabel(k)}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section>
          <h2 className={h2}>扉の鍵と、金庫のドリルは別</h2>
          <p>
            部屋の鍵やカードキーで入れるのは部屋までです。中の大きな金庫は、Mini Drill
            を1つ使って開けます（ドリルは使うとなくなります）。小さな金庫は金庫の鍵で開き、ドリルは要りません。街全体では、Mini
            Drill で開ける金庫が {allDrills} 個あります。
          </p>
          <p className="mt-3">
            Mini Drill は Black Market の店 II で1本 {money(MINI_DRILL.price)} です。売り場に出すには、先に Shipments
            のガジェットで研究（{money(MINI_DRILL.research)}）しておく必要があります。研究の順番は
            <Link href="/rob-run/tools/shipments" className="underline hover:text-fog">
              Shipments の費用
            </Link>
            で確かめられます。
          </p>
          <p className="mt-3">
            鍵の棚の数は、その鍵で開けた先にある大きな金庫の数です。ガソリンスタンドの隠し部屋は、ゲーム内で数えて確かめました（左の部屋に1つ、右の部屋に2つ）。ロレイン・ヒルズ北東の家の地下にある大麻部屋（葉っぱの付いた金の鍵）も、中の大きな金庫2つを確かめています。カードキーで入る美術館の金庫室とグランドホテルの隠し倉庫も、中に大きな金庫が2つずつあるのを確かめました。VIP
            ルームと警察の証拠品室は、部屋の中の金庫の数が書かれています。ほかの部屋の鍵は、その建物の大きな金庫が扉の奥にあるとみた推定で、「推定」と添えています。警察の武器庫と銀行の金塊の部屋は、中身の報告に金庫が無いので0本にしています。下の「地区ごとの建物」の数は建物全体の大きな金庫で、建物を押すとその数で合計に入ります。
          </p>
        </section>

        <section>
          <h2 className={h2}>鍵を売る前に</h2>
          <p>
            フェンスは鍵を安く買い取ります。部屋の鍵で $2,000 台、いちばん高い IDカードでも $8,200
            ほどです。開けた先の金庫や品物のほうがずっと高いので、拾った週のうちに使うのがおすすめです。鍵も持ち物なので、ワイプで消え、マスクを着けたまま倒されると鞄ごと失います。
          </p>
        </section>

        <RelatedLinks from="/rob-run/tools/keys" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            {KEYS_SOURCE.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {s.title}
                </a>
                （手がかり・確認日 {KEYS_SOURCE.checkedAt}）
              </li>
            ))}
            <li>
              上の wiki が手がかりにしている元のデータ: {KEYS_SOURCE.origin}。日本語の名前と説明はこのサイトで書いたものです。
            </li>
            <li>Mini Drill の値段と研究費: Shipments の費用と同じデータ（確認済み・確認日 {SHIPMENTS_SOURCE.confirmed.checkedAt}）。</li>
            <li>
              地図: ゲーム内のマップを運営者が撮影したもの（ROB RUN ©
              Kefir）。地区の形と印はこのサイトで描きました。地区名はゲームの地図の表記（Palmside）に合わせています。wiki
              などでは同じ地区が「Parkside」と書かれています。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
            <li>北東の家（地下の大麻部屋）の鍵の画像だけは、運営者が撮ったゲーム画面から切り抜いたものです（© Kefir）。</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
