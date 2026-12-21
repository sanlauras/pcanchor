import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { SHIPMENT_BY_ID } from '../shipments';
import { VALUABLES } from '../valuables';

/*
 * ガイド「コードタブレット（Code Tablet）の貯め方」（2026-12-21 に下書き。ユーザーの依頼）。
 * - 運営者（そうし）が見つけた場所と、運営者の動画（TABLET.mp4・30秒・2026-12-21・バージョン 0.7.4.4084）が元。
 *   画像は動画のコマを scripts/make-tablet-shots.mjs でぼかしたもの。動画そのものは載せない・GitHub に上げない
 * - 運営者から（確認済み）: 場所は Loraine Hills の真ん中の上の家。壁の絵をはがすと裏に金庫があり、素手で壊せる。犯罪者でないとできない。
 *   警報のあとは普通の強盗と同じ。サーバーを変えれば何回でもできる。
 *   これまでタブレットを貯めるには、緑の鍵の金庫か、紫・金の鍵の部屋の中の金庫を Mini Drill で壊すしかなかった。
 *   満タンのタブレット3個で、Lenny のモーテルの物々交換の Glass Cutter と交換できる（美術館の BIG EGG #53 に要る）
 * - Code Tablet の説明文・3/4・PRICE ~ $2,000、絵の Steal、警報の秒読みは動画の画面（確認済み）。
 *   研究費と値段は shipments.ts、BIG EGG #53 と絵画の売値は valuables.ts
 * - 検索向け（2026-12-21 ユーザーの依頼）: Google の検索候補で「ロブラン タブレット」「rob run コード タブレット」
 *   「rob run code tablet 使い方 / とは」「ロブラン ガラスカッター」「ロブラン 卵」「ロブラン 美術館」「rob run 金庫開け方」が出た。
 *   題・説明・見出しに、コードタブレット・貯め方・使い方・金庫・ガラスカッター・卵・美術館の言葉を入れる（カタカナと英語の両方）
 */

const CHECKED = '2026-12-21';
const SHOT_DATE = '2026-12-21';
const VERSION = '0.7.4.4084';
const IMG = '/rob-run/guides/code-tablet';

const meta: RobRunArticle = {
  slug: 'code-tablet',
  section: 'guides',
  title: 'ROB RUN（ロブラン）コードタブレット（Code Tablet）の貯め方と使い方｜鍵なしで壊せる金庫の場所とガラスカッター',
  summary: '絵の裏の金庫を素手で壊して貯める。満タン3個でガラスカッター、美術館の卵へ',
  description:
    'ROB RUN（ロブラン）のコードタブレット（Code Tablet）の貯め方と使い方。Loraine Hills の家の絵の裏にある金庫は鍵もドリルも要らず、壊すたびにタブレットが貯まります。場所と手順、満タン3個で交換できるガラスカッター（Glass Cutter）と美術館の卵（BIG EGG #53）、値段をまとめました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/code-tablet-cover.jpg',
  sources: [],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** 確認済みの札（ルール6） */
function Checked() {
  return (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-lamp bg-lamp px-1.5 py-px text-[11px] leading-snug text-night-deep">
      確認済み
    </span>
  );
}

/** 運営者の動画のコマ */
function Shot({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="mt-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={1280}
        height={720}
        loading="lazy"
        className="h-auto w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>
    </figure>
  );
}

/** 記事の一番上の画像（壁の金庫の Break。動画の 20.5 秒） */
function Hero() {
  return (
    <figure className="mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/hero.webp`}
        alt="ROB RUN の Loraine Hills の家で、絵をはがした裏の壁の金庫。SAFE と、E キーの Break の表示"
        width={1280}
        height={640}
        className="block w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">Loraine Hills の家の、絵の裏の金庫。鍵もドリルも持たずに、E の Break で壊せます。</figcaption>
    </figure>
  );
}

const TABLET = SHIPMENT_BY_ID.get('tablet_1_cumulative')!;
const EGG = VALUABLES.find((v) => v.id === 'big-egg-53')!;
const PAINTING = VALUABLES.find((v) => v.id === 'painting')!;
/** 満タンになる回数（画面の 3/4 から） */
const FULL = 4;
/** ガラスカッターに要る満タンのタブレットの数（運営者から） */
const FOR_CUTTER = 3;

const UNKNOWNS = [
  'なぜこの金庫だけ鍵もドリルも要らないのか。アップデートで変わるかもしれません',
  '同じサーバーで、壊した金庫がまた使えるようになるまでの時間',
  '満タンのコードタブレットを売ったときの値段',
];

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <Hero />
      <p>
        コードタブレット（Code Tablet）を貯めるには、これまで緑の鍵で開ける金庫を探すか、紫や金の鍵の部屋に入って中の金庫を Mini Drill で壊すしかありませんでした。どちらも鍵が出るかどうかの運しだいです。
      </p>
      <p className="mt-3">
        Loraine Hills の家で、鍵もドリルも要らない金庫を見つけました。部屋の壁の絵をはがすと裏に金庫があり、近づいて E を押すだけで壊れます。壊すとタブレットが1つ貯まります（確認済み・{SHOT_DATE}・バージョン {VERSION}）。
      </p>

      <h2 id="tablet" className={h2}>コードタブレットとは（使い方）</h2>
      <p>
        ゲーム内の説明は「Looty Bay の金庫を破ると貯まる。満タンになったら物々交換に出すか、いい値段で売れる」です。持ち物に入れたまま金庫を破ると、進み具合（Progress）が増えます。動画の時点では 3/4 だったので、金庫 {FULL} 回で満タンです <Checked />。
      </p>
      <p className="mt-3">
        使い道は2つです。満タンのタブレットを Lenny のモーテルの物々交換に出すか（下のガラスカッター）、故買屋に売るかです。3/4 のときの値段は PRICE ~ {money(2000)} と出ていました <Checked />。
      </p>
      <p className="mt-3">
        タブレットは持っていないと貯まりません。Lenny のパソコンの Shipments で研究（{money(TABLET.research)}）すると、Black Market で 1つ {money(TABLET.price)} で買えます <Checked />。研究の順番は
        <Link href="/rob-run/tools/shipments" className="mx-1 text-lamp underline">
          Shipments の研究の木
        </Link>
        で見られます。
      </p>

      <h2 id="where" className={h2}>鍵なしで壊せる金庫の場所と、貯め方の手順</h2>
      <p>場所は Loraine Hills（地図の北の地区）の、真ん中の上の家です。庭にヘリとプールがあります。地図の画像は記事の下にあります。</p>
      <ol className="mt-3 list-decimal space-y-2 pl-5 marker:text-fog-mute">
        <li>
          犯罪者になっておきます。犯罪者でないと、この金庫は壊せません <Checked />
        </li>
        <li>家の中の部屋に入ります。住人がいても、手を挙げるだけです</li>
        <li>
          壁にかかった絵（PAINTING）に近づいて E（Steal）。絵をはがすと、裏の壁に金庫が出てきます。はがした絵は持ち物に入ります <Checked />
        </li>
        <li>
          金庫に近づいて E（Break）。鍵もドリルも要りません。このころには画面の上に「ALARM GOES OFF IN」と警報までの秒読みが出ています。警報のあとは、ほかの強盗と同じように警官が来ます <Checked />
        </li>
        <li>「Item filled」と出たら、タブレットが1つ貯まっています</li>
        <li>
          逃げてからサーバーを変えると、同じ金庫をもう一度壊せます。何回でもできます <Checked />。サーバーの変え方は
          <Link href="/rob-run/guides/change-server" className="mx-1 text-lamp underline">
            サーバーを変える記事
          </Link>
          にあります
        </li>
      </ol>
      <Shot
        src="painting"
        alt="部屋の壁の大きな絵に PAINTING と Steal の表示。上に ALARM GOES OFF IN の秒読み"
        caption="壁の絵をはがしているところ（STEALING...）。この絵の裏に金庫があります。上にはもう警報の秒読みが出ています。"
      />
      <p className="mt-3 text-sm">
        はがした絵（絵画）は故買屋で {money(PAINTING.price)}（悪名1）なので、お金にはほとんどなりません。金庫を出すためにはがすものと考えてください。
      </p>

      <h2 id="cutter" className={h2}>満タン3個でガラスカッター（Glass Cutter）と交換</h2>
      <p>
        満タンのタブレットが {FOR_CUTTER} 個たまると、Lenny のモーテルの物々交換でガラスカッター（Glass Cutter）と交換できます <Checked />。ガラスカッターは、パームサイドの美術館にある卵（BIG EGG #53）のケースを開けるのに要る道具です。BIG EGG #53 は故買屋で {money(EGG.price)}（悪名1）で売れます。
      </p>
      <p className="mt-3">
        1個 {FULL} 回で満タンなので、{FOR_CUTTER} 個なら金庫を {FULL * FOR_CUTTER} 回壊すことになります（計算）。サーバーを変えるたびに1回ずつなので、移動の時間しだいですが、鍵を探し回るよりずっと速く貯まります。
      </p>
      <p className="mt-3 text-sm">
        美術館の金庫室の入り方は
        <Link href="/rob-run/tools/keys" className="mx-1 text-lamp underline">
          鍵と金庫の地図
        </Link>
        に、BIG EGG #53 の売値はほかの品と一緒に
        <Link href="/rob-run/items/valuables" className="mx-1 text-lamp underline">
          貴重品の売値一覧
        </Link>
        にあります。
      </p>

      <h2 id="unknown" className={h2}>まだ分からないこと</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
        {UNKNOWNS.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>

      <h2 id="shots" className={h2}>動画の場面（場所・タブレット・金庫）</h2>
      <p className="text-sm">私が貯めているときの動画（{SHOT_DATE}・バージョン {VERSION}）から切り出しました。名前とチャットはぼかしています。</p>
      <Shot
        src="map"
        alt="ROB RUN の Looty Bay の地図。北の Loraine Hills の真ん中の上の家に緑のピン"
        caption="地図。緑のピンが立っているのが、Loraine Hills の真ん中の上の家です。"
      />
      <Shot
        src="tablet"
        alt="持ち物の CODE TABLET の説明。Filled by cracking safes in Looty Bay、Progress 3/4、PRICE ~ $2.000"
        caption="コードタブレットの説明。このときは 3/4 で、PRICE ~ $2,000 と出ていました。"
      />
      <Shot src="safe" alt="絵をはがした裏の壁の金庫に SAFE と Break の表示" caption="絵をはがした裏の金庫。E の Break で壊します。" />
      <Shot
        src="filled"
        alt="手を挙げる住人と、右に Item filled の表示"
        caption="壊したあと。右に Item filled と出て、タブレットが1つ貯まりました。奥の住人は手を挙げています。"
      />
      <Shot src="garden" alt="窓の外に庭のヘリとプール" caption="逃げるときの庭。ヘリとプールがあるのが目印です。" />

      <p className="mt-6 text-sm">
        ほかに鍵なしで壊せる金庫を見つけた人がいたら、
        <Link href="/contact" className="mx-1 text-lamp underline">
          お問い合わせ
        </Link>
        から教えてください。
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
