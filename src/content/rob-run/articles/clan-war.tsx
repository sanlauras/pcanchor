import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { SOURCES } from '../facts';

/*
 * 記事「クラン戦のやり方」（2026-12-14）。
 * きっかけは、ドパガキよしぴさんの動画（2026-12-11 公開）。動画は事実を知る手がかりとしてだけ使い、文・画像・言い回しは写さない。
 * 申請の流れ・小型は3対3・3時間ごとの収入・ソロでの申請は、運営者がゲーム内で確かめた（確認済み・2026-12-14 に回答・バージョンは不明）。
 * お金の流れは HTML の自前の図。お店の申請の画面は運営者のスクショ（2026-12-15・0.7.3.4079。scripts/make-clan-war-shots.mjs で名前の入らない帯を切り抜いた）。
 * 動画の金額（16万・16万・8万）は動画の時点の値で、運営者は確かめていない（コミュニティ情報・未確認）。中型・大型の人数は不明。
 * クランの基本（人数・移れる時期・サーバーの範囲・地区の税）は公式のお知らせのとおり。
 * 運営者の遊んだ感想は、あとでもらって節を足す（2026-12-14 ユーザー決定）。
 */

const CHECKED = '2026-12-14';

const SHOT_DATE = '2026-12-15';
const SHOT_VERSION = '0.7.3.4079';

const VIDEO_URL = 'https://www.youtube.com/watch?v=8UFrnG5lg9Y';

const NEWS = {
  globalMap: {
    title: '公式のお知らせ「ROB RUN: Global Map」（2026-09-24）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1844751498222037',
    checkedAt: CHECKED,
  },
  pyramid: {
    title: '公式のお知らせ「ROB RUN\'s Power Pyramid: From a Hobo to the Shadow Governor」（2026-10-28）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1847920302231404',
    checkedAt: CHECKED,
  },
  video: {
    title: '動画「【ROB RUN】ビジネスで不労所得！ルーティーベイのお店を自分の店にする方法【ロブラン】」（ドパガキよしぴ・2026-12-11 公開）',
    url: VIDEO_URL,
    checkedAt: CHECKED,
  },
};

const meta: RobRunArticle = {
  slug: 'clan-war',
  section: 'guides',
  title: 'ROB RUN（ロブラン）のクラン戦のやり方｜お店の縄張りを申請して3対3で取る',
  summary: 'クランのお金でお店に申請し、待ち時間のあと3対3。取ったお店から3時間ごとにクランへ収入',
  description:
    'ROB RUN（ロブラン）のクラン戦（Looty Bay のお店の縄張りの取り合い）のやり方です。洗ったお金をクランの資金に入れ、お店の前の看板から申請し、待ち時間のあとに3対3で戦います。取ったお店からは3時間ごとにクランへお金が入ります。ソロでも申請できます。',
  publishedAt: SHOT_DATE,
  updatedAt: SHOT_DATE,
  status: 'published',
  sources: [SOURCES.faq, NEWS.globalMap, NEWS.pyramid, NEWS.video],
  image: '/rob-run/guides/clan-war/business.webp',
  ogImage: '/og/rob-run/clan-war-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';

type Level = 'verified' | 'official' | 'community';

/** 節の終わりに付ける、確かめた度合いの札 */
function Basis({ level, children }: { level: Level; children: React.ReactNode }) {
  const label = { verified: '確認済み', official: '公式', community: 'コミュニティ情報・未確認' }[level];
  const tone = {
    verified: 'border-lamp text-lamp',
    official: 'border-line-strong text-fog-dim',
    community: 'border-line-strong text-fog-mute border-dashed',
  }[level];
  return (
    <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-fog-mute">
      <span className={`shrink-0 rounded-sm border px-1.5 py-px ${tone}`}>{label}</span>
      <span>{children}</span>
    </p>
  );
}

const VERIFIED_NOTE = `運営者がゲーム内で確かめたもの（${CHECKED}・バージョンは控えていないため不明）。`;

/** 動画の時刻へのリンク */
function At({ t, label }: { t: number; label: string }) {
  return (
    <a href={`${VIDEO_URL}&t=${t}s`} target="_blank" rel="noopener noreferrer" className="text-lamp underline">
      {label}
    </a>
  );
}

/** お金の流れ。自前の図 */
const FLOW: { where: string; what: string }[] = [
  { where: '銀行', what: '自分の銀行口座を開設しておく' },
  { where: '家', what: 'ロンダリングのデスクでお金を洗う' },
  { where: '自分の銀行', what: '洗ったお金が入る' },
  { where: 'クランの画面', what: 'Clan Balance に入れて、クランの資金にする' },
  { where: 'Looty Bay のお店', what: '看板から申請。待ち時間のあと3対3' },
  { where: 'クランの資金', what: '取ったお店から3時間ごとに入る' },
];

function Flow() {
  return (
    <ol className="mt-4 max-w-[560px]">
      {FLOW.map((s, i) => (
        <li key={s.where} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0">
          {i < FLOW.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-[0.95rem] w-px bg-line-strong" />}
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-lamp font-mono text-xs text-lamp">
            {i + 1}
          </span>
          <div className="pt-0.5">
            <p className="text-sm font-bold text-fog">{s.where}</p>
            <p className="text-sm text-fog-dim">{s.what}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Body() {
  return (
    <>
      <p>
        ROB RUN のクラン戦は、Looty Bay にあるお店（コンビニ、宝石店、ストリップクラブなど）の持ち主の座を、クランどうしで取り合う遊びです。お店を押さえたクランには、決まった時間ごとにお金が入ります。プレイヤーのあいだでは「縄張り」「島取り」とも呼ばれています。
      </p>
      <figure className="mt-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/rob-run/guides/clan-war/business.webp"
          alt="お店の看板を調べたときの CONTROL OVER BUSINESSES の画面。コンビニ・3V3・1時間あたりの利益・申請の条件"
          width={1280}
          height={366}
          fetchPriority="high"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">お店の前の看板を調べると開く画面（コンビニ・{SHOT_DATE}）。ここから申請します。</figcaption>
      </figure>
      <p className="mt-3">
        この記事は、ドパガキよしぴさんの動画（2026年12月11日公開）で仕組みを知り、自分でも申請して戦ってみた内容をまとめたものです。自分で確かめた所と、動画で見ただけの所は、節ごとに札で分けています。
      </p>

      <h2 id="flow" className={h2}>大まかな流れ</h2>
      <p>申請に使うのは、自分のお金ではなくクランの資金です。洗ったお金をクランに入れるところから始まります。</p>
      <Flow />
      <Basis level="verified">{VERIFIED_NOTE}</Basis>

      <h2 id="funds" className={h2}>まずクランの資金を用意する</h2>
      <p>
        最初に、自分の銀行口座を開設しておく必要があります（開き方は
        <Link href="/rob-run/guides/bank-account" className="mx-1 text-lamp underline">
          銀行口座の作り方
        </Link>
        ）。口座が無いと、洗ったお金の入れ先がありません。口座ができたら、家のロンダリングのデスクにお金を入れて洗い、自分の銀行口座に入れます。次にクランの画面を開き、最初のページの下にある Clan
        Balance に、銀行のお金を入れます。ここに入ったお金が、お店の申請に使えるクランの資金になります。
      </p>
      <p className="mt-3">
        洗うのには時間がかかるので、申請したい日は先にデスクを回しておくと慌てずに済みます。かかる時間の目安は
        <Link href="/rob-run/guides/laundering" className="mx-1 text-lamp underline">
          資金洗浄のやり方
        </Link>
        にあります。
      </p>
      <Basis level="verified">{VERIFIED_NOTE}</Basis>

      <h2 id="apply" className={h2}>お店の前の看板から申請する</h2>
      <ol className="space-y-10">
        <li className="border-l-2 border-lamp pl-4">
          <h3 className="font-bold text-fog">
            <span className="mr-2 font-mono text-lamp">1</span>地図を拡大して、お店のロゴを探す
          </h3>
          <p className="mt-1">
            Looty Bay の地図を開いたままでは、お店の場所は出ません。拡大すると、宝石やお酒の瓶、ピストルなど、お店ごとのロゴが出てきます。下の画面は
            Sunny Beach のあたりを拡大したところです。ロゴの出ている建物が、縄張りとして取り合えるお店です。
          </p>
          <figure className="mt-3 max-w-[420px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rob-run/guides/clan-war/map-zoom.webp"
              alt="Looty Bay の地図を Sunny Beach のあたりで拡大した画面。宝石・お酒の瓶・リュック・ピストル・薬などのお店のロゴが出ている"
              width={772}
              height={837}
              loading="lazy"
              className="w-full rounded border border-line"
            />
          </figure>
        </li>
        <li className="border-l-2 border-lamp pl-4">
          <h3 className="font-bold text-fog">
            <span className="mr-2 font-mono text-lamp">2</span>お店の前の SMALL BUSINESS PROPERTY の看板を調べる
          </h3>
          <p className="mt-1">
            ロゴの場所まで行くと、お店の前に SMALL BUSINESS PROPERTY と書かれた看板が立っていて、その上に鞄の印が浮いています。看板に近づいて調べる（インタラクトする）と、そのお店の画面が開きます。
          </p>
          <figure className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rob-run/guides/clan-war/sign.webp"
              alt="お店の前に立つ SMALL BUSINESS PROPERTY の看板と、その上の鞄の印"
              width={1280}
              height={720}
              loading="lazy"
              className="w-full rounded border border-line"
            />
          </figure>
        </li>
        <li className="border-l-2 border-lamp pl-4">
          <h3 className="font-bold text-fog">
            <span className="mr-2 font-mono text-lamp">3</span>CONTROL OVER BUSINESSES の画面で条件を見る
          </h3>
          <figure className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rob-run/guides/clan-war/business.webp"
              alt="CONTROL OVER BUSINESSES の画面。BUSINESS CONVENIENCE STORE・3V3・Profit per hour +$83.333・申請の条件3つ・CLAIM のボタンと Sit-down までの残り時間"
              width={1280}
              height={366}
              loading="lazy"
              className="w-full rounded border border-line"
            />
            <figcaption className="mt-1.5 text-xs text-fog-mute">コンビニ（CONVENIENCE STORE）の看板を調べたときの画面。</figcaption>
          </figure>
        </li>
      </ol>
      <p className="mt-4 text-xs text-fog-mute">
        画面はどれも運営者が撮ったものです（{SHOT_DATE}・バージョン {SHOT_VERSION}）。名前・チャット・Windows の表示はぼかしています。
      </p>
      <p className="mt-4">画面の右側に、申請に要ることがまとまっています。上のコンビニでは次のとおりでした。</p>
      <dl className="mt-3 grid max-w-[600px] grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-fog-mute">戦いの人数</dt>
        <dd className="text-fog">3V3（3対3）</dd>
        <dt className="text-fog-mute">持っているクラン</dt>
        <dd className="text-fog">右上に出る。このときは No Controlling Clan（どこも持っていない）</dd>
        <dt className="text-fog-mute">入るお金</dt>
        <dd className="text-fog">Profit per hour（1時間あたりの利益）+$83,333</dd>
        <dt className="text-fog-mute">申請の条件</dt>
        <dd className="text-fog">
          クランのメンバーであること・クランの階級が Officer 以上であること・クランの資金（Clan Balance）が $50,000 以上あること
        </dd>
      </dl>
      <p className="mt-4">
        条件がそろったら、下の CLAIM を押して申請します。すでにほかのクランが持っているお店なら、そのクランとの戦いになります。CLAIM
        の右の「Sit-down for property in」は、次の Sit-down（話し合いの場）までの残り時間です。
      </p>
      <p className="mt-3">
        画面の説明によると、Sit-down では、ボスたちがどの2つのクランを戦わせるかを決め、より大きな取り分を出すクランが選ばれます。同じお店に別のクランも申請していた場合は、多く入れた方が攻める権利を取ります。最低額だけで出すと競り負けることがあります。
      </p>
      <Basis level="verified">{VERIFIED_NOTE} 画面の値は {SHOT_DATE} のコンビニのもので、お店ごとに違います。</Basis>

      <h2 id="fight" className={h2}>戦いは小型なら3対3</h2>
      <p>
        お店には小型・中型・大型があり、コンビニのような小型のお店は3対3で戦います。Sit-down
        までの残り時間が0になると攻められるようになるので、申請するのは、メンバーがそろう時間に残り時間が明けるときにしておくのが無難です。
      </p>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-[minmax(0,342px)_minmax(0,1fr)]">
        <figure className="max-w-[342px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/rob-run/guides/clan-war/countdown.webp"
            alt="攻め始める直前の画面。道の先に緑の枠があり、真ん中に数字の 2 と赤い印が出ている"
            width={342}
            height={232}
            loading="lazy"
            className="w-full rounded border border-line"
          />
          <figcaption className="mt-1.5 text-xs text-fog-mute">運営者の友人が撮った画面（許可を得て使用）。</figcaption>
        </figure>
        <p>
          攻める時間が来ると、お店のまわりが緑の枠で囲まれ、画面の真ん中に数字が出て数え下げが始まります。画面は、車でお店に向かっている途中で「2」が出たところです。赤い印がお店の場所を指しています。
        </p>
      </div>
      <p className="mt-3">中型と大型が何人対何人になるのかは、まだ確かめていません（不明）。</p>
      <Basis level="verified">{VERIFIED_NOTE} 中型・大型の人数は不明。</Basis>

      <h2 id="income" className={h2}>取ったお店から入るお金</h2>
      <p>
        取ったお店からは、3時間ごとにクランの資金へお金が入ります。お店の画面に出る金額は1時間あたり（Profit per hour）です。
      </p>
      <Basis level="verified">3時間ごとに入ることは、{VERIFIED_NOTE}</Basis>
      <p className="mt-4">
        金額の例として、動画では撮った時点で3つのお店から16万・16万・8万が入っていました（
        <At t={62} label="動画の1:02" />
        ）。また、地図の大きな区画を支配すると、そのレベルに応じてさらに上乗せされる、とも話されています。これらの数字は、お店やサーバー、時期で変わる可能性があり、自分ではまだ確かめていません。
      </p>
      <Basis level="community">
        出典: ドパガキよしぴさんの動画（2026-12-11 公開）の 1:02・1:11。確認日 {CHECKED}。
      </Basis>
      <p className="mt-4">
        公式のお知らせでも、地区（district）を支配したクランは、その地区の土地の持ち主が払う税から取り分を受け取り、中央の地区を押さえたクランはマップ全体から税を取る、と説明されています。動画の「区画の上乗せ」は、この仕組みのことだと思われます。
      </p>
      <Basis level="official">
        公式のお知らせ「Global Map」（2026-09-24）・「Power Pyramid」（2026-10-28）。確認日 {CHECKED}。
      </Basis>

      <h2 id="solo" className={h2}>ソロでも申請はできる</h2>
      <p>
        クランはひとりでも作れて、ひとりのクランでもお店に申請できます。攻めてくるクランがいないあいだは、ソロでもお金を受け取り続けられます。
      </p>
      <Basis level="verified">{VERIFIED_NOTE}</Basis>
      <p className="mt-4">
        ただし3人で攻められると、ひとりで守り切るのはまず無理です。動画でも、活発なクランが見当たらないサーバーなら狙ってよい、という言い方をしています。
      </p>
      <Basis level="community">出典: ドパガキよしぴさんの動画の 1:28〜1:56。確認日 {CHECKED}。</Basis>

      <h2 id="clan-rules" className={h2}>クランそのものの決まり</h2>
      <p>
        1つのクランに入れるのは100人まで。クランはそのサーバーの中だけのもので、ワイプ（サーバーの区切り）の途中でも別のクランに移れます。公式は、サーバーをまたいだクランは今後変わるかもしれない、とも書いています。
      </p>
      <Basis level="official">公式のお知らせ「Frequently Asked Questions」（2026-10-02）。確認日 {CHECKED}。</Basis>

      <h2 id="video" className={h2}>動画で実際の3対3が見られる</h2>
      <p>
        動画の
        <At t={257} label="4:17" />
        からは、Apocalypse というクランがお店を攻める3対3の様子が最後まで入っています。守る側は建物の中と屋上に分かれていて、攻める側が外の2人を先に倒してから中に入る流れです。開始してしばらくすると、左上に相手の人数が出る、という話も出てきます（
        <At t={285} label="4:45" />
        ）。
      </p>
      <Basis level="community">出典: ドパガキよしぴさんの動画の 4:17〜8:56。確認日 {CHECKED}。</Basis>

      <p className="mt-12 text-xs text-fog-mute">
        お店ごとの最低額や待ち時間、中型・大型の人数は、確かめたらこの記事に足していきます。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
