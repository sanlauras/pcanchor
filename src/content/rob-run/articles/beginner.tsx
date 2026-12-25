import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { SHIPMENT_BY_ID } from '../shipments';

/*
 * ガイド「初心者の始め方」（2026-12-26 に下書き。検索で上位を取る計画の段階2の2本目で、ほかの記事への入口）。
 * - 進め方・失う物・逃げ方・設定は、運営者（そうし）の答えとスクショ（2026-12-26・バージョン 0.7.4.4091）
 * - 「15万ドル」は運営者の答え。土地の権利書 Lv.1 の研究と購入の合計と一致する（shipments.ts）。トレーラー代は別
 * - 初めての人は家が先、慣れた人のワイプ直後は AK が先（early-money.tsx）、と書き分ける（運営者に確認済み）
 * - キーの一覧は運営者の画面のもの。初期の割り当てから変えたキーが無いかは確かめていないので、そう書く
 * - Cash Stash に入れられる額の上限と、ワイプでどうなるかは聞いていないので書かない
 * - 検索向け（2026-12-26 の Google の候補）: 最初にやること／序盤の進め方／チュートリアル 進め方／何するゲーム／操作方法／強盗 やり方／設定 おすすめ
 */

const CHECKED = '2026-12-26';
const VERSION = '0.7.4.4091';
const IMG = '/rob-run/guides/beginner';

const TITLE_DEED = SHIPMENT_BY_ID.get('plot_sale_1')!;
const TRAILER = SHIPMENT_BY_ID.get('home_1')!;
const DEED_TOTAL = TITLE_DEED.research + TITLE_DEED.price;
const HOME_TOTAL = DEED_TOTAL + TRAILER.research + TRAILER.price;

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

const meta: RobRunArticle = {
  slug: 'beginner',
  section: 'guides',
  title: 'ROB RUN（ロブラン）初心者の始め方｜最初にやること、序盤の進め方と操作方法',
  summary: `刑務所でサーバーを選び、強盗で${money(HOME_TOTAL)}貯めて最初の家を建てるまで。操作キーと逃げ方も`,
  description:
    'ROB RUN（ロブラン）の初心者が最初にやることは、強盗でお金を貯めて自分の家を建てることです。サーバーの選び方、強盗のやり方と警報の切り方、家を建てるまでの金額、操作方法のキー一覧、最初に変えたい設定、倒されたときに失う物、警察からの逃げ方を順番に書きました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/alarm.webp`,
  ogImage: '/og/rob-run/beginner-cover.jpg',
  sources: [
    {
      title: 'Kefir ヘルプ「How do I rent a plot for my base?」（区画の借り方）',
      url: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1361-how-do-i-rent-a-plot-for-my-base/',
      checkedAt: '2026-12-17',
    },
    {
      title: 'Kefir ヘルプ「What is the Federal Raid (Wipe)?」（ワイプ）',
      url: 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1346-what-is-the-federal-raid-wipe/',
      checkedAt: '2026-12-17',
    },
  ],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'mx-1 text-lamp underline';

function Shot({ src, alt, w = 1280, h = 720, caption, lazy = true }: { src: string; alt: string; w?: number; h?: number; caption: string; lazy?: boolean }) {
  return (
    <figure className="mt-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={w} height={h} loading={lazy ? 'lazy' : undefined} className="h-auto w-full rounded border border-line" />
      <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>
    </figure>
  );
}

/** 家を建てるまでに要るお金 */
const COSTS: [string, string, number][] = [
  ['土地の権利書 Lv.1 の研究', 'Lenny のパソコンの Shipments', TITLE_DEED.research],
  ['土地の権利書 Lv.1 の購入', 'Black Market', TITLE_DEED.price],
  ['トレーラー（最初の家）の購入', 'Black Market・研究は無料', TRAILER.price],
];

/** 運営者の設定画面に出ていたキー */
const KEYS: [string, string, string][] = [
  ['前後左右に動く', 'Move', 'W / S / A / D（矢印キーでも可）'],
  ['走る', 'Sprint', 'Shift'],
  ['ジャンプ', 'Jump', 'Space'],
  ['しゃがむ', 'Crouch', 'V'],
  ['撃つ・殴る', 'Attack/Shoot', '左クリック'],
  ['狙う', 'Aim', '右クリック'],
  ['狙い方の切り替え', 'Aim Mode', 'B'],
  ['カメラを逆の肩に移す', 'Change Shoulder', 'マウスの横のボタン（Forward）'],
  ['調べる・選ぶ', '画面の表示', 'E'],
  ['クリミナルになる', 'BECOME A CRIMINAL', 'F'],
];

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <p>
        ROB RUN を始めたら、最初の目標は自分の家を建てることです。刑務所でサーバーを選び、街で強盗をして、Lenny のモーテルの Cash Stash にお金を貯め、土地の権利書とトレーラーを買います。ここまでに要るのは合わせて {money(HOME_TOTAL)} です。
      </p>
      <Shot
        src={`${IMG}/alarm.webp`}
        lazy={false}
        alt="ROB RUN の店の裏口にある警報の箱。ALARM の Disable と、Available to a Criminal の赤い表示"
        caption={`店の裏口にある警報の箱。強盗はこれを切ってから始めると、警察に気づかれにくくなります（${CHECKED}・バージョン ${VERSION}）。`}
      />

      <h2 id="what" className={h2}>ROB RUN は何するゲーム？</h2>
      <p>
        友達に聞かれたら、私は「グラセフとタルコフと Rust を混ぜたようなゲーム」と答えています。街で車に乗って強盗をするところはグラセフ、倒されると装備を失う緊張感はタルコフ、拠点を建ててほかのプレイヤーと奪い合うところは Rust に近いです。
      </p>
      <p className="mt-3">
        サーバーは7日ごとにリセットされ、家も現金も消えます。これをワイプと呼びます。始めるなら、開いたばかりのサーバーのほうが長く遊べます。次のワイプの日時は
        <Link href="/rob-run/tools/wipe" className={link}>
          ワイプの残り時間
        </Link>
        で分かります。
      </p>

      <h2 id="prison" className={h2}>最初は刑務所から。ポスターかトイレを調べる</h2>
      <p>
        ゲームを始めると、いきなり刑務所の中にいます。ここで何かをこなす必要はありません。壁のポスターか独房のトイレに近づくと EXIT（Escape）と出るので、E キーを押してください。サーバーを選ぶ画面に進みます。
      </p>
      <div className="grid gap-x-3 sm:grid-cols-2">
        <Shot src={`${IMG}/poster.webp`} alt="ROB RUN の刑務所の壁のポスター。EXIT の下に E Escape と出ている" caption="壁のポスター。走る人の印が目印です。" />
        <Shot src={`${IMG}/toilet.webp`} alt="ROB RUN の刑務所の独房のトイレ。EXIT の下に E Escape と出ている" caption="独房のトイレ。どちらから出ても同じです。" />
      </div>
      <p className="mt-4">
        サーバーの種類は、条件の無い FIRST-TIMERS を選びます。画面にも「始めたばかりの人向け」という意味の英語が書かれています。VETERANS は、長い刑期かゲーム内の購入などの条件を満たした人だけが入れます。
      </p>
      <Shot
        src="/rob-run/guides/change-server/server-type.webp"
        alt="ROB RUN のサーバーの種類を選ぶ画面。FIRST-TIMERS、VETERANS、REPEAT OFFENDERS の3つ"
        caption="いちばん左が FIRST-TIMERS。条件は NO REQUIREMENTS（無し）です。"
      />
      <p className="mt-4">
        サーバーを決めると Lenny&apos;s Motel に出て、そのまま遊べます。フレンドと同じサーバーに入る方法は
        <Link href="/rob-run/guides/change-server" className={link}>
          サーバーの変え方
        </Link>
        に書きました。サーバーはあとから変えられますが、家や車は持っていけません。一緒に遊ぶ相手がいるなら、最初に合わせておくのが楽です。
      </p>

      <h2 id="first" className={h2}>最初にやること: 強盗から家を建てるまで</h2>
      <ol className="mt-4 divide-y divide-line-soft border-y border-line">
        {(
          [
            ['街で1回目の強盗をする', '1回目は数万ドルが目安。どの建物でもかまいません。'],
            ['モーテルの Cash Stash に預ける', '入れたお金は、倒されても逮捕されても残ります。強盗のたびに戻って入れます。'],
            [`${money(DEED_TOTAL)} 貯めて、土地の権利書 Lv.1 を買う`, `研究に ${money(TITLE_DEED.research)}、購入に ${money(TITLE_DEED.price)} かかります。`],
            ['区画を借りて、トレーラーを置く', `トレーラーは ${money(TRAILER.price)}。空いた区画の看板で、権利書を家賃として払います。`],
          ] as const
        ).map(([t, d], i) => (
          <li key={t} className="flex gap-4 py-3">
            <span className="w-5 shrink-0 text-right font-mono text-lamp">{i + 1}</span>
            <div>
              <p className="font-bold text-fog">{t}</p>
              <p className="mt-0.5 text-sm">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <h3 className="mt-8 mb-2 font-bold text-fog">家を建てるまでに要るお金</h3>
      <table className="w-full border-collapse text-left text-sm">
        <tbody>
          {COSTS.map(([name, where, v]) => (
            <tr key={name} className="border-b border-line-soft">
              <th className="py-2.5 pr-3 font-normal text-fog">
                {name}
                <span className="block text-xs text-fog-mute">{where}</span>
              </th>
              <td className="py-2.5 text-right font-mono text-fog">{money(v)}</td>
            </tr>
          ))}
          <tr className="border-b border-line">
            <th className="py-2.5 pr-3 font-bold text-fog">合計</th>
            <td className="py-2.5 text-right font-mono font-bold text-lamp">{money(HOME_TOTAL)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-4">
        区画の選び方、家の強化、守り方は
        <Link href="/rob-run/guides/house" className={link}>
          家の買い方
        </Link>
        にまとめています。
      </p>
      <p className="mt-3">
        操作に慣れて撃ち合いもできるようになったら、次のワイプの直後は家より先に AK を買う進め方が早いです。そちらは
        <Link href="/rob-run/guides/early-money" className={link}>
          序盤の金策
        </Link>
        に書きました。
      </p>

      <h2 id="robbery" className={h2}>強盗のやり方と、警報の切り方</h2>
      <p>
        まず F キーでクリミナル（犯罪者）になります。市民のままだと、警報の箱に「Available to a Criminal」と赤く出て触れません。
      </p>
      <p className="mt-3">
        クリミナルになったら、建物の外にある警報の箱を探して ALARM の Disable を選びます。上の写真の、黄色い稲妻のマークが付いた箱です。これを切らずにドアを壊したり、ショーケースを割ったりすると、警察に通報が行きます。
      </p>
      <p className="mt-3">
        あとは中をあさって、盗んだ品を換金所で売るだけです。最初はどこに入ってもかまいません。迷ったら、
        <Link href="/rob-run/guides/early-money" className={link}>
          序盤の金策
        </Link>
        の地図にある宝石店が分かりやすいです。何が高く売れるかは
        <Link href="/rob-run/items/valuables" className={link}>
          アイテムの売値一覧
        </Link>
        で調べられます。
      </p>

      <h2 id="lose" className={h2}>倒されたときと、逮捕されたときに失う物</h2>
      <table className="mt-4 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">どうなったか</th>
            <th className="py-2 pr-3 font-normal">失う物</th>
            <th className="py-2 font-normal">Cash Stash のお金</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-line-soft">
            <th className="py-2.5 pr-3 font-bold text-fog">倒された</th>
            <td className="py-2.5 pr-3">装備を全部</td>
            <td className="py-2.5">残る</td>
          </tr>
          <tr className="border-b border-line">
            <th className="py-2.5 pr-3 font-bold text-fog">警察に逮捕された</th>
            <td className="py-2.5 pr-3">バッグに入れた物だけ</td>
            <td className="py-2.5">残る</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-4">
        警察に囲まれてもう逃げられないときは、撃ち合って倒されるより、逮捕されたほうが失う物は少なく済みます。どちらにしても、手元に大金を持ったまま次の強盗に行かず、モーテルに寄って預けてください。
      </p>
      <p className="mt-3">
        銀行の口座は、作るのに $5,000 かかります。手順は
        <Link href="/rob-run/guides/bank-account" className={link}>
          銀行口座の作り方
        </Link>
        にあります。
      </p>

      <h2 id="escape" className={h2}>警察から逃げるコツ: 橋に行く前にまく</h2>
      <p>
        始めたころに引っかかりやすいのが橋です。街から出る橋は、警察が Block Road をすると一定の時間ふさがれます。追われたまま橋へ向かうと、そこで行き止まりです。先に街の中で警察をまいてから橋を渡ってください。
      </p>
      <p className="mt-3">
        橋の上でふさがれても、警察との間が少し空いていれば手はあります。橋の左右どちらかの端に車を寄せて止め、車の上に乗り、そこから海へ飛び込みます。そのまま街の外まで泳げば脱出できます。車は置いていくことになります。
      </p>
      <p className="mt-3">
        自分が警察になって、橋をふさぐ側に回ることもできます。手順は
        <Link href="/rob-run/guides/police" className={link}>
          警察のなり方
        </Link>
        に書きました。
      </p>

      <h2 id="keys" className={h2}>操作方法（キーの一覧）</h2>
      <p>私の設定画面に出ているキーです。初期のままかどうかは全部は確かめていないので、違っていたら自分の画面の表示に合わせてください。</p>
      <table className="mt-4 w-full border-collapse text-left text-sm">
        <tbody className="border-y border-line">
          {KEYS.map(([ja, en, key]) => (
            <tr key={en} className="border-b border-line-soft last:border-b-0">
              <th className="py-2 pr-3 font-normal text-fog">
                {ja}
                <span className="block font-mono text-xs text-fog-mute">{en}</span>
              </th>
              <td className="py-2 text-fog">{key}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4">
        キーを変えるときは、SETTINGS の CONTROLS を開いて下へ進み、KEY BINDINGS で変えたいキーを押します。
      </p>
      <Shot
        src={`${IMG}/keys.webp`}
        w={1186}
        h={752}
        alt="ROB RUN の設定画面の KEY BINDINGS。移動は WASD、走るは Shift、ジャンプは Space、しゃがむは V"
        caption={`CONTROLS の KEY BINDINGS（${CHECKED}・バージョン ${VERSION}）。`}
      />

      <h2 id="settings" className={h2}>最初に変えておきたい設定</h2>
      <p>
        同じ CONTROLS にある「Center-of-screen Marker While in Vehicle」をオンにしてください。車に乗っている間も、画面の真ん中に照準が出るようになります。近くの人に合わせて、クリミナルか市民かを車から見分けるのに役立ちます。
      </p>
      <Shot
        src={`${IMG}/vehicle-marker.webp`}
        w={1186}
        h={606}
        alt="ROB RUN の設定画面の CONTROLS。Center-of-screen Marker While in Vehicle に赤い枠が付き、オンになっている"
        caption="赤い枠の項目です（枠はこのサイトで付けました。バージョン 0.7.3.4079 の画面）。感度の数字は私のもので、おすすめの値ではありません。"
      />

      <h2 id="next" className={h2}>家を建てたら次にやること</h2>
      <ul className="mt-4 divide-y divide-line-soft border-y border-line">
        {(
          [
            ['/rob-run/guides/laundering', '資金洗浄のやり方', '貯めたお金を洗って、盗まれない銀行口座に移す'],
            ['/rob-run/guides/weapon-picks', '武器の選び方', '最初の AK から、レベルが上がったあとの武器まで'],
            ['/rob-run/tools/shipments', 'Shipments の研究の木', '欲しい物までに要る研究と、合計の費用'],
            ['/rob-run/tools/keys', '鍵と金庫の地図', '拾った鍵でどの部屋が開くか'],
            ['/rob-run/guides/first-aid-cabinet', 'First Aid Cabinet', '家を攻められたときに、すぐそばで復活する'],
          ] as const
        ).map(([href, t, d]) => (
          <li key={href} className="py-3">
            <Link href={href} className="font-bold text-lamp underline">
              {t}
            </Link>
            <p className="mt-0.5 text-sm">{d}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-fog-mute">
        進め方・失う物・逃げ方は、運営者がゲーム内で確かめたものです（確認済み・{CHECKED}・バージョン {VERSION}
        ）。ワイプの間隔と区画の借り方は、Kefir の公式のヘルプでも確かめられます。
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
