import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';

/*
 * ニュース記事「有料の VIP パスのリーク」（2026-12-18 公開）。
 * きっかけは YouTube の Nowhere（@NowhereFPS）のショート動画（2026-12-16）。動画は事実を知る手がかりとして使い、文・画像・字幕は写さない。
 * 動画は埋め込まず、出典に題名と URL を書く（2026-12-18 ユーザー決定。YouTube の埋め込みの決まりは作っていない）。
 * - 効果と値段は robrundb の「Coming soon」のページで 2026-12-18 に確かめた（どれもコミュニティ情報・未確認。CLAUDE.md ルール6）
 * - 「課金は見た目だけ」は Kefir のヘルプの文（公式）。VIP パスの話は Kefir から出ていない
 * - 円・ドルでいくらかは不明（B-Coins の値段の表をこのサイトは持っていない）。1日あたりの値は割り算で出した
 * - アイテムの一覧などのデータには入れない。実装されたら、ゲーム内で確かめた中身に書き換える
 * - 2026-12-23: 運営者が VIP Room の扉をゲーム内で見つけた（ストリップクラブの中・0.7.4.4087）。前の「遊べる範囲の外・ストリップクラブとは別の場所とみられる」を直した。
 *   同じ日に撮った警察署の Officer's Office と配達のバンは「Key required」で、VIP とは出ない。関係があるとは書かない
 *   画像は scripts/make-vip-room-shots.mjs
 * - 英語版は、日本語の中身が決まってから足す（ユーザー決定）
 */

const CHECKED = '2026-12-18';
/** VIP Room の扉をゲーム内で確かめた日とバージョン */
const SEEN = '2026-12-23';
const VERSION = '0.7.4.4087';
const IMG = '/rob-run/news/vip-pass-leak';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });

const VIDEO_URL = 'https://youtu.be/cuS_bavjDfc';

const SRC = {
  helpPurchase: o(
    'Kefir ヘルプ「Do purchases affect gameplay?」',
    'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1368-do-purchases-affect-gameplay/',
  ),
  steamNews: o(
    'Steam の公式のお知らせの一覧（VIP パスの話は無し）',
    'https://store.steampowered.com/news/app/4262460',
  ),
  video: c('YouTube「ROB RUN Has a Paid VIP Pass Hidden in the Game Files..」Nowhere（2026-12-16）', VIDEO_URL),
  dbSoon: c('robrundb「Coming soon」（VIP pass の節）', 'https://robrundb.com/coming-soon'),
  citySecrets: { ...c('robrun.city「Secrets」（VIP Room の扉）', 'https://robrun.city/secrets'), checkedAt: SEEN },
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'vip-pass-leak',
  section: 'news',
  news: 'leak',
  title: 'ROB RUN（ロブラン）のリーク情報｜有料の VIP パスについて（未実装）',
  summary: '洗浄が速くなる有料のパスがファイルにある、という話。まだゲームから買えず、Kefir も何も言っていない',
  description:
    'ROB RUN（ロブラン）のゲームのファイルに、B-Coins で買う「VIP パス」が入っているというリーク情報を、出どころ付きでまとめました。洗浄の速さ・警官の報酬などの効果と、1日〜30日の値段、Kefir が「課金は見た目だけ」と書いていることとの食い違いを並べます。ストリップクラブの中にある「VIP Room」の扉も、運営者の画面付きで載せています。',
  publishedAt: CHECKED,
  updatedAt: SEEN,
  status: 'published',
  /** 一覧の表紙。リーク画像は無いので、共有画像の表を切り抜いたもの（node scripts/make-article-covers.mjs vip-pass-leak） */
  image: '/rob-run/news/vip-pass-leak/cover.webp',
  /**
   * 共有画像（scripts/make-og.mjs の CARDS）。右は YouTube の Nowhere さんの動画の画像で、2026-12-18 に運営者が許可を得た
   * （CLAUDE.md ルール8の例外。範囲はこの記事の共有画像だけ）。?v=2 は、最初の自前の表の画像から変えたため SNS に読み直させる印
   */
  ogImage: '/og/rob-run/vip-pass-leak.jpg?v=2',
  sources: [SRC.helpPurchase, SRC.steamNews, SRC.video, SRC.dbSoon, SRC.citySecrets],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';

function Tag({ kind }: { kind: 'checked' | 'official' | 'community' | 'unknown' }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (kind === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>確認済み</span>;
  if (kind === 'official') return <span className={`${cls} border border-lamp text-lamp`}>公式</span>;
  if (kind === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>不明</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>コミュニティ情報・未確認</span>;
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

/** 運営者が撮った画面（1280×720 に切り抜いたもの） */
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
        className="w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">
        {caption}（運営者が撮った画面・{SEEN}・バージョン {VERSION}）
      </figcaption>
    </figure>
  );
}

/* ---------- 効果 ---------- */

type Perk = { what: string; hint: string; value: string; note: React.ReactNode };

const PERKS: Perk[] = [
  {
    what: '洗浄の速さ',
    hint: '汚れた金をきれいなお金に変える（ロンダリングする）速さ',
    value: '+50%',
    note: (
      <>
        robrundb は、Lenny に頼む洗浄もこれで速くなると書いています。自分の家の洗浄台にも効くのかは書かれていません
      </>
    ),
  },
  {
    what: '警官の報酬',
    hint: '警官として強盗を止めたときにもらえるお金',
    value: '+15%',
    note: <>警官で遊ぶ人だけに関係する効果です</>,
  },
  {
    what: '押収された物の値打ちを刑期に数える割合',
    hint: '捕まって取り上げられた物の値打ちが、刑務所にいる時間にどれだけ足されるか',
    value: '+25%',
    note: (
      <>
        得なのか損なのかは分かりません。<S s={SRC.citySecrets}>robrun.city</S> によると、刑務所の中には「もっと長い刑期が要る」と出て開かない扉がいくつもあり、刑期が長いほうが行ける場所が増えるようです。動画はこの効果をワイプ（連邦のレイド）と結び付けて話していますが、robrundb にはワイプの話は書かれていません
      </>
    ),
  },
];

function PerkList() {
  return (
    <dl className="mt-4 divide-y divide-line-soft border-y border-line">
      {PERKS.map((p) => (
        <div key={p.what} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,15rem)_5rem_minmax(0,1fr)]">
          <dt className="text-sm text-fog">
            {p.what}
            <span className="mt-0.5 block text-[11px] leading-snug text-fog-mute">{p.hint}</span>
          </dt>
          <dd className="font-mono text-xl leading-none text-lamp sm:pt-0.5">{p.value}</dd>
          <dd className="text-xs leading-relaxed text-fog-dim">
            <span className="mb-1 block">
              <Tag kind="community" />
            </span>
            {p.note}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- 値段 ---------- */

/** robrundb の Coming soon にある値（2026-12-18 に読んだ）。1日あたりはこのサイトで割り算した値（四捨五入） */
const PLANS: { days: number; coins: number }[] = [
  { days: 1, coins: 100 },
  { days: 3, coins: 270 },
  { days: 7, coins: 600 },
  { days: 14, coins: 1200 },
  { days: 30, coins: 2500 },
];

function PriceTable() {
  const max = Math.max(...PLANS.map((p) => p.coins / p.days));
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[420px] border-collapse text-left text-sm">
        <caption className="sr-only">VIP パスの日数と値段（ゲームのファイルの値・未確認）</caption>
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">日数</th>
            <th className="py-2 pr-3 font-normal">値段（B-Coins）</th>
            <th className="py-2 font-normal">1日あたり（このサイトで計算）</th>
          </tr>
        </thead>
        <tbody>
          {PLANS.map((p) => {
            const perDay = p.coins / p.days;
            return (
              <tr key={p.days} className="border-b border-line-soft">
                <td className="py-2 pr-3 font-mono text-fog">{p.days}日</td>
                <td className="py-2 pr-3 font-mono text-fog">{p.coins.toLocaleString('ja-JP')}</td>
                <td className="py-2">
                  <span className="flex items-center gap-3">
                    <span className="w-12 font-mono text-fog-dim">{Math.round(perDay)}</span>
                    <span aria-hidden className="block h-1.5 border border-dashed border-lamp/70" style={{ width: `${(perDay / max) * 8}rem` }} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag kind="community" />
        値段は <S s={SRC.dbSoon}>robrundb</S> がゲームのファイルから読んだ値で、動画の値とも同じです。線は点線にしています（未確認の値）。
      </p>
    </div>
  );
}

function Body() {
  return (
    <>
      <p>
        ROB RUN のゲームのファイルに、B-Coins で買う「VIP パス」が入っている、という話が出ています。2026年12月18日の時点で、ゲームの中から買う方法は無く、Kefir
        もこの件について何も発表していません。ここに書く効果や値段は、ファンのサイトがファイルから読んだもので、出るかどうか、いつ出るか、数字がこのままかは分かりません。
      </p>
      <p className="mt-4">
        12月23日に、ゲームの中で「No VIP pass」と出る扉を見つけました。場所と画面は
        <a href="#room" className="mx-1 text-lamp underline">
          VIP Room の扉
        </a>
        に載せています。
      </p>
      <p className="mt-4">
        このサイトがこの話を知ったのは、YouTube の Nowhere さんの48秒の動画（
        <S s={SRC.video}>ROB RUN Has a Paid VIP Pass Hidden in the Game Files..</S>
        、12月16日）です。数字は動画の説明欄に挙がっている出典のうち、<S s={SRC.dbSoon}>robrundb</S> のページで確かめ直しました。
      </p>

      <h2 id="perks" className={h2}>VIP パスの効果</h2>
      <p>
        robrundb によると、VIP が付いている間は、横のメニューに残り時間を数えるしるしが出る作りになっています。買う画面もファイルにはありますが、それを開く入り口がまだありません。効果は次の3つです。
      </p>
      <PerkList />

      <h2 id="price" className={h2}>値段</h2>
      <p>
        日数は1日・3日・7日・14日・30日の5つ。長く買うほど1日あたりが少し安くなり、30日だと1日分の値段の8割強になります。B-Coins はスキンやパック、バトルパスを買うのに使う、お金で買うほうの通貨です。
      </p>
      <PriceTable />
      <p className="mt-4">
        円やドルでいくらになるかは <Tag kind="unknown" /> です。
        <span className="text-fog-dim">
          動画は30日分を「25ドルくらい」と言っていますが、B-Coins の値段の表をこのサイトでは確かめていないので、ここでは書きません。
        </span>
      </p>

      <h2 id="kefir" className={h2}>Kefir は「課金は見た目だけ」と書いている</h2>
      <p>
        <Tag kind="official" />{' '}
        <span>
          Kefir のヘルプの「<S s={SRC.helpPurchase}>Do purchases affect gameplay?</S>」には、B-Coins で買えるのは見た目の物だけで、強さやゲームの進み方は変わらない、という答えが書かれています。VIP やサブスクの話は出てきません。
        </span>
      </p>
      <p className="mt-4">
        ファイルの VIP パスがこのまま出ると、洗浄の速さと警官の報酬が上がるので、この答えと合わなくなります。Kefir が VIP の中身を変えるのか、出さないのか、ヘルプの書き方を変えるのかは、今は分かりません。どれになっても、出てきたら書き足します。
      </p>

      <h2 id="room" className={h2}>ストリップクラブの中に「VIP Room」の扉がある</h2>
      <p>
        <Tag kind="checked" />{' '}
        <span>
          Sunny Beach のストリップクラブの中に、「VIP ROOM」と出る扉があります。入口からステージの手前を左へ入り、赤いじゅうたんの廊下を進んだ先です。E（Open）を押すと「No VIP pass」（VIP パスを持っていない）と出て、開きません。犯罪者になる前の、一般人の状態で試しました。
        </span>
      </p>
      <Shot
        src="door"
        alt="暗い廊下の扉の前。「VIP ROOM」「E Open」の表示と、画面の下に「No VIP pass」の文字"
        caption="E を押すと「No VIP pass」と出る"
      />
      <Shot
        src="door-map"
        alt="Looty Bay の地図の Sunny Beach の南西。黄緑の矢印の横に、ハイヒールの印が付いた建物"
        caption="扉のある建物。黄緑の矢印の横の、ハイヒールの印がストリップクラブ"
      />
      <p className="mt-4">
        VIP パスという言葉がゲームの画面に出ることは、これで確かめられました。ただ、この扉が求めているパスが、ファイルにある有料のパスと同じ物かは <Tag kind="unknown" />{' '}
        です。扉の先に何があるかも見えません。
      </p>
      <p className="mt-4">
        <Tag kind="community" />{' '}
        <span>
          <S s={SRC.citySecrets}>robrun.city</S> は、VIP パスはまだゲームに無く、ルームキーで開くストリップクラブの VIP ルームはこれとは別の扉だと書いています。ルームキーのほうは
          <Link href="/rob-run/tools/keys" className="mx-1 text-lamp underline">
            鍵と金庫の地図
          </Link>
          にあります。
        </span>
      </p>
      <p className="mt-4 border-l-2 border-line-strong pl-3 text-sm text-fog-dim">
        訂正（{SEEN}）: 前はこの扉を「遊べる範囲の外にあり、ストリップクラブとは別の場所とみられる」と書いていました。実際はストリップクラブの中でした。
      </p>

      <h3 id="other-locked" className="mt-10 mb-3 font-bold text-fog">ほかにも開かない所が2つあった</h3>
      <p>
        <Tag kind="checked" />{' '}
        <span>
          同じ日に、警察署の「OFFICER&apos;S OFFICE」の扉と、街に止まっている「CARGO VAN」も試しました。どちらも出るのは「Key required」（鍵が必要）で、VIP パスとは出ません。VIP と関係があるかは分かりません。
        </span>
      </p>
      <Shot
        src="office"
        alt="警察署の白い扉。「OFFICER'S OFFICE」「E Unlock」の表示と「Key required」の文字"
        caption="警察署に入ってすぐの部屋。クリスマスツリーの奥の扉"
      />
      <Shot
        src="van"
        alt="白い配達のバンの運転席の前。「CARGO VAN」「E Become Delivery Person」の表示と「Key required」の文字"
        caption="Sunny Beach の宝石店の南の路地に止まっているバン"
      />
      <p className="mt-4">
        バンに出る「Become Delivery Person」は「配達員になる」という意味です。配達の仕事が後から入るようにも読めますが、これは推測で、Kefir の発表はありません。どちらも、合う鍵が何かは <Tag kind="unknown" /> です。
      </p>

      <h2 id="when-added" className={h2}>実装されたら</h2>
      <p>
        出たら、買える場所・値段・効果をゲーム内で確かめて、この記事を書き換えます。洗浄の速さは家に置く汚れた金にも関わるので、
        <Link href="/rob-run/guides/house" className="mx-1 text-lamp underline">
          家の買い方の記事
        </Link>
        にも関わるので、そちらも見直します。同じようにファイルから出た豪邸とクリプトファームの話は、
        <Link href="/rob-run/news/mansion-crypto-farm-leak" className="mx-1 text-lamp underline">
          豪邸とクリプトファームのリークの記事
        </Link>
        にあります。
      </p>
      <p className="mt-8 text-xs text-fog-mute">共有画像の中の画像: Nowhere（YouTube・許可を得て使用）</p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
