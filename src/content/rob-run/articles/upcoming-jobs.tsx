import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { VALUABLES } from '../valuables';

/*
 * ニュース記事「ROB RUN に追加される職業」（2026-12-25 に下書き。ユーザーの依頼と構成案の承認）。
 * きっかけは TikTok @i_metsha の動画（12-20 投稿・アラビア語・3分35秒）。自動字幕と、画面に映った英語の表示を読んだ。
 *   動画の埋め込みは載せない（2026-12-25 ユーザー指定）。出典としてのリンクだけ残す
 * - 確認済み: 配達のバンと Officer's Office（運営者の動画 2026-12-23・バージョン 0.7.4.4087）、
 *   救急車と Media Center の表示と場所（運営者のスクショ 2026-12-25・バージョン 0.7.4.4089）
 * - コミュニティ情報・未確認: 橋・ヨット・港（動画に実際の画面が映っている）、
 *   （robrun.city と robrundb にも同じ表示が載っている）
 * - 確認済み: ロードマップの画面「IN FUTURE UPDATES」（運営者のスクショ2枚・2026-12-25・バージョン 0.7.4.4089）。絵の説明は見えるものだけを書く
 * - Genesis のバンの表示は、動画の中で「ゲームのファイルから」の札が付いているので、街で出るとは書かない
 * - 「職業のための物」は推測。Kefir が結び付けて説明した発表は見つかっていない
 * - 書かないこと: 報酬や時期の予想、開発初期の「16種類の専門職」（根拠が弱い）
 * - 検索向け: Google の候補に出たのは「rob run 職業」「rob run ロードマップ」「rob run ヨット」「rob run リーク」（2026-12-25）
 */

const CHECKED = '2026-12-25';
const SEEN = '2026-12-23';
const VERSION = '0.7.4.4087';
/** 追加予定の画面のスクショの日付とバージョン */
const ROADMAP_SEEN = '2026-12-25';
const ROADMAP_VERSION = '0.7.4.4089';
const IMG = '/rob-run/news/upcoming-jobs';
const TIKTOK = 'https://www.tiktok.com/@i_metsha/video/7721392712825474310';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });

const SRC = {
  delay: {
    title: 'Steam の公式のお知らせ「Anti-Cheat Measures and Servers」（2026-11-23）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1849827110441426',
    checkedAt: '2026-12-24',
  } as Source,
  tiktok: c('TikTok @i_metsha の投稿（2026-12-20）', TIKTOK),
  city: c('robrun.city「Roadmap」（街の選択肢とカードの結び付け）', 'https://robrun.city/roadmap'),
  db: c('robrundb「Coming soon」', 'https://robrundb.com/coming-soon'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'upcoming-jobs',
  section: 'news',
  news: 'preview',
  title: 'ROB RUN（ロブラン）に追加される職業は？ロードマップと街にある救急車・配達バンの正体',
  summary: '配達員・救急隊員・記者になる選択肢が、もう街に置かれている。今はどれも選べず、時期も出ていない',
  description:
    'ROB RUN（ロブラン）の街には、配達員・救急隊員・記者になる選択肢がもう置かれています。今は鍵や ID が必要と出て選べません。ゲーム内のロードマップ全9枚の画面と、CIVILIAN JOBS・JOURNALIST のカードとの関係、場所の地図、橋の操作やヨットなどまだ使えない所を、確かさを分けて書きます。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  gameVersion: ROADMAP_VERSION,
  image: `${IMG}/van.webp`,
  ogImage: '/og/rob-run/upcoming-jobs-cover.jpg',
  sources: [SRC.delay, SRC.city, SRC.db, SRC.tiktok],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';
const YACHT_KEY = VALUABLES.find((v) => v.id === 'yacht-key')!;

type Kind = 'checked' | 'official' | 'community' | 'leak' | 'guess';
const TAG: Record<Kind, [string, string]> = {
  checked: ['確認済み', 'border border-lamp bg-lamp text-night-deep'],
  official: ['公式', 'border border-lamp text-lamp'],
  community: ['コミュニティ情報・未確認', 'border border-dashed border-line-strong text-fog-mute'],
  leak: ['リーク・未確認', 'border border-dashed border-line-strong text-fog-mute'],
  guess: ['推測', 'border border-line text-fog-mute'],
};

function Tag({ kind }: { kind: Kind }) {
  const [text, cls] = TAG[kind];
  return <span className={`inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug ${cls}`}>{text}</span>;
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

function Shot({
  src,
  alt,
  caption,
  lazy = true,
  w = 1280,
  h = 720,
}: {
  src: string;
  alt: string;
  caption: string;
  lazy?: boolean;
  w?: number;
  h?: number;
}) {
  return (
    <figure className="mt-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={w}
        height={h}
        loading={lazy ? 'lazy' : undefined}
        className="h-auto w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>
    </figure>
  );
}

/** ロードマップの9枚（画面の並び順）。英語・日本語・絵に見えるもの */
const CARDS: [string, string, string][] = [
  ['WEAPON TABLE', '武器の作業台', '作業台でライフルを組み立てる人'],
  ['INVESTMENTS', '投資', '銀行のような広間で、増えていく額を出したスマホ'],
  ['CASH-IN-TRANSIT GUARDS', '現金輸送の警備員', '銀行の前の現金輸送車と、車の陰で銃を持つ覆面の人'],
  ['PLANE', '飛行機', '砂漠の道の上を飛ぶプロペラ機'],
  ['CIVILIAN JOBS', '一般市民の仕事', '高圧洗浄機で掃除をする人と、箱を運ぶ配達員'],
  ['JOURNALIST', '記者', '茂みからパトカーのいる現場を撮る人'],
  ['BASE DEFENSE', '拠点の防衛', '塀と見張り塔のある敷地に近づく車'],
  ['GRENADE LAUNCHER', 'グレネードランチャー', '武器の箱に足を乗せ、筒のような武器を担ぐ人'],
  ['LABORATORY', '研究所', '煙突のある工場と、荷物を運ぶ黄色い防護服の2人'],
];

type Spot = { name: string; words: string; kind: Kind; what: React.ReactNode };

/** 押すと何が出るかの一覧（職業と、それ以外で共通） */
function Spots({ rows }: { rows: Spot[] }) {
  return (
    <dl className="mt-4 divide-y divide-line-soft border-y border-line">
      {rows.map((r) => (
        <div key={r.name} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
          <dt className="text-sm text-fog">
            {r.name}
            <span className="mt-0.5 block font-mono text-xs leading-snug text-lamp">{r.words}</span>
          </dt>
          <dd className="text-sm leading-relaxed text-fog-dim">
            <Tag kind={r.kind} /> <span>{r.what}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

const JOBS: Spot[] = [
  {
    name: '配達員',
    words: 'CARGO VAN / Become Delivery Person',
    kind: 'checked',
    what: '「Company」と書かれた白いバン。運転席の前で押すと「Key required」（鍵が必要）と出る。サニービーチの宝石店の南の路地で確かめた',
  },
  {
    name: '救急隊員',
    words: 'AMBULANCE / Become Medic',
    kind: 'checked',
    what: '白と赤の救急車の運転席の前。押すと「ID required」（ID が必要）と出る。パームサイドの病院の南、大通りの近くに止まっている',
  },
  {
    name: '記者',
    words: 'MEDIA CENTER / Become Reporter',
    kind: 'checked',
    what: 'パームサイドの警察署の北にある、赤い建物の扉。こちらも「ID required」と出る',
  },
];

const OTHERS: Spot[] = [
  {
    name: '橋の操作室',
    words: 'CONTROL ROOM / Raise Bridge',
    kind: 'community',
    what: '警察署の近くの橋にある灰色の鉄の扉。押すと「橋の上げ方は、刑務所の西棟で習える」という意味の英語が出る',
  },
  {
    name: 'ヨットクラブ',
    words: 'YACHT CLUB / Summon Yacht',
    kind: 'community',
    what: 'ヨットを呼ぶ選択肢。押すと「You do not own a yacht」（ヨットを持っていない）と出る',
  },
  {
    name: '港の切符売り場',
    words: 'CASHBOX / Buy Ticket',
    kind: 'community',
    what: '「LOOTY BAY SHIPPING DIVISION」の看板の建物。犯罪がひどいので Looty Bay の港は閉まっている、と出る',
  },
  {
    name: '警察署の部屋',
    words: "OFFICER'S OFFICE / Unlock",
    kind: 'checked',
    what: '警察署に入ってすぐの白い扉。「Key required」と出て開かない',
  },
  {
    name: 'Genesis のバン',
    words: 'GENESIS VAN / Take Cargo',
    kind: 'leak',
    what: '青いバンから積荷を取る選択肢で、「Longer jail time required」（もっと長い刑期が必要）と出るという。動画ではこの表示にだけ「ゲームのファイルから」の札が付いていて、街で実際に出るかは分からない。ロードマップの LABORATORY の絵にも、荷物を運び出す人と紺色のバンが描かれている',
  },
];

function Body() {
  return (
    <>
      <p>
        ROB RUN の街には、配達員・救急隊員・記者になる選択肢がもう置かれています。ただし、押しても鍵や ID が必要と出るだけで、今はどれも選べません。
      </p>
      <p className="mt-4">
        ゲーム内のロードマップには「一般市民の仕事」と「記者」のカードがあり、絵には箱を運ぶ配達員も描かれています。そのために先に置かれた物と見るのが自然です。いつ入るかは出ていません。Kefir が救急車やバンのことを説明した発表も、見つかりませんでした。
      </p>
      <Shot
        src="van"
        alt="ROB RUN の街の白い配達のバン。「CARGO VAN」「E Become Delivery Person」の表示と「Key required」の文字"
        caption={`配達のバン。Become Delivery Person（配達員になる）を押すと Key required と出ます（${SEEN}・バージョン ${VERSION}）。`}
        lazy={false}
      />

      <h2 id="spots" className={h2}>街にある、まだなれない3つの職業</h2>
      <Spots rows={JOBS} />
      <Shot
        src="ambulance"
        alt="ROB RUN の街の救急車。「AMBULANCE」「E Become Medic」の表示と「ID required」の文字"
        caption={`救急車。Become Medic（救急隊員になる）を押したところ（${ROADMAP_SEEN}・バージョン ${ROADMAP_VERSION}）。`}
      />
      <Shot
        src="media-center"
        alt="ROB RUN の Media Center の赤い建物の扉。「MEDIA CENTER」「E Become Reporter」の表示と「ID required」の文字"
        caption={`Media Center の扉。Become Reporter（記者になる）を押したところ（${ROADMAP_SEEN}）。`}
      />
      <Shot
        src="map"
        alt="Looty Bay のサニービーチとパームサイドの地図。配達のバン、救急車、Media Center、Officer's Office、橋の Control Room の位置"
        caption="黄色は運営者がその場で確かめた所、黒の橋だけは、動画に映った地図を見て置いた所（未確認）です。札はこのサイトで書き足しました。"
      />
      <p className="mt-4">
        配達のバンに合う鍵が何か、ID をどこで受け取るのかは分かっていません。
        <Link href="/rob-run/tools/keys" className={`mx-1 ${link}`}>
          鍵と金庫の地図
        </Link>
        に載せている鍵の中にも、バンを開ける物はありません。
      </p>

      <h2 id="roadmap" className={h2}>ロードマップの「CIVILIAN JOBS」と「JOURNALIST」</h2>
      <p>
        <Tag kind="checked" />{' '}
        <span>
          ゲーム内に「IN FUTURE UPDATES」（今後のアップデートで）という追加予定の画面があり、9枚のカードが並んでいます。そのうち CIVILIAN JOBS は「一般市民の仕事」、JOURNALIST は「記者」という意味です。
        </span>
      </p>
      <Shot
        src="jobs-cards"
        w={634}
        h={634}
        alt="ROB RUN の追加予定の画面のカード2枚。CIVILIAN JOBS は高圧洗浄機で掃除をする人と、箱を運ぶ配達員。JOURNALIST は茂みからカメラを構える人"
        caption={`CIVILIAN JOBS と JOURNALIST のカード（${ROADMAP_SEEN}・バージョン ${ROADMAP_VERSION}）。`}
      />
      <p className="mt-4">
        CIVILIAN JOBS の絵には、店の前を高圧洗浄機で掃除している人と、奥で箱を運んでいる配達員がいます。街の配達のバンは、この配達員の仕事に使う物と見てよさそうです <Tag kind="guess" />。掃除の仕事もあるのかもしれませんが、街で清掃員になる選択肢はまだ見つけていません。
      </p>
      <p className="mt-4">
        JOURNALIST の絵は、黄色いテープの手前の茂みに隠れて、パトカーのいる現場を望遠カメラで撮っている人です。街の Media Center にある「Become Reporter」と意味が重なるので、事件の現場を撮る仕事になりそうです <Tag kind="guess" />。
      </p>
      <p className="mt-4">
        救急隊員だけは、どのカードの絵にも出てきません。CIVILIAN JOBS に入るのか、別の仕組みなのかは分かりません。
      </p>
      <p className="mt-4">
        今、仕事として選べるのは警察だけです（
        <Link href="/rob-run/guides/police" className="mx-1 text-lamp underline">
          警察のなり方
        </Link>
        ）。もし配達や掃除がお金になるなら、武器を失ったワイプ直後や負けが続いたときの立て直しに使えそうですが、報酬の話はどこにも出ていません。
      </p>

      <h3 id="roadmap-all" className="mt-10 mb-3 font-bold text-fog">ロードマップの9枚の一覧</h3>
      <Shot
        src="future-1"
        w={1280}
        h={511}
        alt="ROB RUN のロードマップのカード1〜5枚目。WEAPON TABLE、INVESTMENTS、CASH-IN-TRANSIT GUARDS、PLANE、CIVILIAN JOBS"
        caption="1〜5枚目。"
      />
      <Shot
        src="future-2"
        w={1270}
        h={634}
        alt="ROB RUN のロードマップのカード6〜9枚目。JOURNALIST、BASE DEFENSE、GRENADE LAUNCHER、LABORATORY"
        caption="6〜9枚目。"
      />
      <ul className="mt-4 divide-y divide-line-soft border-y border-line text-sm">
        {CARDS.map(([en, ja, art]) => (
          <li key={en} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <span className="text-fog">
              {ja}
              <span className="block font-mono text-xs text-lamp">{en}</span>
            </span>
            <span className="leading-relaxed text-fog-dim">{art}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fog-mute">
        日本語の名前と絵の説明はこのサイトで書いたものです。画面にあるのは名前と絵だけで、中身の説明はありません。
      </p>

      <h2 id="when" className={h2}>いつ追加される？</h2>
      <p>
        日付は出ていません。追加予定の画面にも、9枚のカードがいつ入るかは書かれていません <Tag kind="checked" />。画面の上には「ワイプのたびに新しい活動や成長の道すじを足していく」という意味の文がありますが、どれをどのワイプで足すかまでは分かりません。
      </p>
      <p className="mt-4">
        <Tag kind="official" />{' '}
        <span>
          Kefir は11月23日に、<S s={SRC.delay}>チート対策を優先し、いくつかの仕組みの開発を遅らせる</S>と発表しています。職業がその中に入っているかは、名前が挙がっていないので分かりません。
        </span>
      </p>

      <h2 id="others" className={h2}>職業のほかにも、まだ使えない場所がある</h2>
      <p>
        <S s={SRC.tiktok}>TikTok の @i_metsha さんが12月20日に出した動画</S>では、上の3つのほかに、次の5つが紹介されています。
      </p>
      <Spots rows={OTHERS} />
      <p className="mt-4">
        気になるのは橋です。「刑務所の西棟で習える」と書いてあるので、刑務所で何かを覚えて街で使う仕組みを考えているのかもしれません <Tag kind="guess" />。橋を上げられれば、車で逃げる相手や、追ってくる警察を足止めできそうです。
      </p>
      <p className="mt-4">
        ヨットは、鍵だけ先に一覧にあります。
        <Link href="/rob-run/items/valuables" className={`mx-1 ${link}`}>
          アイテムの売値一覧
        </Link>
        では「ヨットの鍵（Yacht Key）」が ${YACHT_KEY.price.toLocaleString('en-US')} の品で、ヨットを呼ぶのに使えるかは分かりません。
      </p>

      <h2 id="unknown" className={h2}>まだ分からないこと</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>配達のバンの鍵と、救急車・Media Center の ID の手に入れ方</li>
        <li>仕事の中身と報酬。警察のように、制服や階級があるのか</li>
        <li>クリミナルの状態でも働けるか</li>
        <li>救急隊員は CIVILIAN JOBS に入るのか。清掃員にもなれるのか</li>
      </ul>
      <p className="mt-4">
        選べるようになったら、なり方と稼げる額をゲーム内で確かめて書き足します。同じロードマップにある武器の作業台は
        <Link href="/rob-run/news/weapon-table-leak" className={`mx-1 ${link}`}>
          Weapons Table の記事
        </Link>
        に、「No VIP pass」と出て開かない扉は
        <Link href="/rob-run/news/vip-pass-leak" className={`mx-1 ${link}`}>
          VIP パスの記事
        </Link>
        にあります。自己蘇生やスマホ版の手がかりは
        <Link href="/rob-run/news/upcoming-features" className={`mx-1 ${link}`}>
          リーク情報まとめ
        </Link>
        に書きました。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
