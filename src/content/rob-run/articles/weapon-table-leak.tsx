import Link from 'next/link';
import { XPost } from '@/components/rob-run/XPost';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { SHIPMENT_BY_ID } from '../shipments';
import { WEAPON_BY_ID } from '../weapons';

/*
 * ニュース記事「武器の修理と強化ができる Weapons Table のリーク」（2026-12-24）。
 * きっかけは robfun.ru のリークのページ。本文の画像は @robrunleaks の X の投稿の公式の埋め込みで見せる。
 * 表紙と共有画像だけは、同じ投稿の画像を載せている（2026-12-24 ユーザー決定。CLAUDE.md ルール8の例外4つ目）。
 * - 画像の中身は、robfun.ru に載っている3枚を 2026-12-24 に見て、写っている文字だけを書いた。robrundb にも同じ画像がある
 * - X の投稿には X の「AIで生成」の表示が付いている（12-24 に確認）。ユーザー決定で、埋め込んだうえで表示のことも書く
 * - 耐久（最初3・死ぬと1減る・0で壊れて撃てない）は、運営者が遊んで確かめた（12-24 に回答）
 * - 部品の絵は今ある Weapon Parts に似ているが、同じ物とは確かめられないので書かない
 * - 2026-12-25: 追加予定の画面（IN FUTURE UPDATES）の WEAPON TABLE のカードを、運営者のスクショで確認済みにした（バージョン 0.7.4.4089）
 * - KL-545 の値段・研究費・装弾数は shipments.ts / weapons.ts から出す
 */

const CHECKED = '2026-12-24';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });

const X_POST = 'https://x.com/robrunleaks/status/2134027970276712655';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  faq: o('Steam の公式のお知らせ「ROB RUN: Answering Your Most Frequently Asked Questions」（2026-11-13）', `${NEWS}1849192144187218`),
  delay: o('Steam の公式のお知らせ「Anti-Cheat Measures and Servers」（2026-11-23）', `${NEWS}1849827110441426`),
  update: o('Steam の公式のお知らせ「Update」（2026-12-04）', `${NEWS}1851095567578528`),
  robfun: c('robfun.ru「Weapon workbench」', 'https://robfun.ru/en/leaks/weapon-table/'),
  dbSoon: c('robrundb「Coming soon」（Weapons Table の節）', 'https://robrundb.com/coming-soon'),
  xPost: c('X @robrunleaks の投稿（2026-12-19）', X_POST),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'weapon-table-leak',
  section: 'news',
  news: 'leak',
  title: 'ROB RUN（ロブラン）のリーク情報｜武器の修理と強化ができる作業台「Weapons Table」（未実装）',
  summary: '家の横の作業台で、減った耐久を直し、Mk2 を Mk3 に上げる画像がファイルから出た。修理は Kefir も予定と書いている',
  description:
    'ROB RUN（ロブラン）の武器は今は修理できず、死ぬたびに耐久が減ります。12月18日のアップデートのファイルから出た、武器を修理・強化する作業台「Weapons Table」の画像に何が写っているかと、Kefir が公式に書いている修理の予定、まだ分からないことを、出どころ付きで分けて書きます。',
  publishedAt: CHECKED,
  updatedAt: '2026-12-25',
  status: 'published',
  /** 表紙と共有画像は @robrunleaks の投稿のリーク画像（2026-12-24 ユーザー決定。この記事だけの例外）。?v=2 は、最初の自前の表から変えたため読み直させる印 */
  image: '/rob-run/news/weapon-table-leak/cover.webp?v=2',
  ogImage: '/og/rob-run/weapon-table-leak.jpg?v=2',
  sources: [SRC.faq, SRC.delay, SRC.update, SRC.robfun, SRC.dbSoon, SRC.xPost],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

const kl2 = WEAPON_BY_ID.get('kl545_m2')!;
const kl3 = WEAPON_BY_ID.get('kl545_m3')!;
const kl3Shop = SHIPMENT_BY_ID.get('kl545_m3')!;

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

/* ---------- 画像に写っていた物 ---------- */

const SEEN: { where: string; words: string; what: React.ReactNode }[] = [
  {
    where: '家の横の作業台',
    words: 'WEAPONS TABLE / Open / Modify',
    what: 'トレーラーのような家の外壁の前に、道具箱とスタンドライトの載った机。上に、銃とレンチの印が浮いている',
  },
  {
    where: '修理のタブ',
    words: 'REPAIR',
    what: 'ライフルが1丁入っていて、下に銃の部品の絵と「24/24」。右には自分のバッグ（BAG）が並ぶ',
  },
  {
    where: '強化のタブ',
    words: 'UPGRADES',
    what: '「KL545 MK2 ≫ KL545 MK3」の表示。下は修理と同じ部品の絵と「24/24」',
  },
];

function SeenList() {
  return (
    <dl className="mt-4 divide-y divide-line-soft border-y border-dashed border-line-strong">
      {SEEN.map((r) => (
        <div key={r.where} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
          <dt className="text-sm text-fog">
            {r.where}
            <span className="mt-0.5 block font-mono text-xs leading-snug text-lamp">{r.words}</span>
          </dt>
          <dd className="text-sm leading-relaxed text-fog-dim">{r.what}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- 今と、画像のとおりに入った場合 ---------- */

function NowAndThen() {
  const rows: { q: string; now: React.ReactNode; then: React.ReactNode }[] = [
    { q: '減った耐久', now: '戻せない。0 になったら買い直す', then: 'REPAIR のタブで直す' },
    {
      q: 'KL-545 を Mk3 に',
      now: `${money(kl3Shop.research)} で研究し、Mk3 を1丁 ${money(kl3Shop.price)} で買う`,
      then: '持っている Mk2 を UPGRADES のタブで Mk3 に上げる',
    },
    { q: '使う物', now: 'お金', then: '銃の部品のような物（24/24 の表示）' },
  ];
  return (
    <div className="mt-4">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">今の武器の扱いと、リーク画像のとおりに Weapons Table が入った場合の違い</caption>
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="w-[22%] py-2 pr-3 font-normal" />
            <th className="w-[39%] py-2 pr-3 font-normal">今</th>
            <th className="border-l border-dashed border-line-strong py-2 pl-3 font-normal text-lamp">画像のとおりなら（未確認）</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.q} className="border-b border-line-soft align-top">
              <th scope="row" className="py-3 pr-3 font-normal text-fog">{r.q}</th>
              <td className="py-3 pr-3 leading-relaxed text-fog-dim">{r.now}</td>
              <td className="border-l border-dashed border-line-strong py-3 pl-3 leading-relaxed text-fog-dim">{r.then}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Body() {
  return (
    <>
      <p className="rounded border border-lamp px-4 py-3 text-sm leading-relaxed text-fog">
        Weapons Table は、2026年12月24日の時点でゲームに入っていません。武器の修理は Kefir
        が「予定している」と書いていて、ゲーム内の追加予定の画面にも「WEAPON TABLE」のカードがあります。ただ、この作業台の画像や、Mk2 から Mk3
        への強化については何も発表していません。画像はファンのサイトがゲームのファイルから取り出したとしている物です。出るかどうか、いつ出るかは分からず、中身も変わるかもしれません。
      </p>

      <h2 id="now" className={h2}>今は、減った耐久を直す方法が無い</h2>
      <p>
        <Tag kind="checked" />{' '}
        <span>
          武器の耐久は最初が3で、死ぬと1減ります。0 になると壊れて撃てなくなります。
        </span>
      </p>
      <p className="mt-4">
        <Tag kind="official" />{' '}
        <span>
          直せないことは Kefir も11月13日の<S s={SRC.faq}>よくある質問への回答</S>
          で認めていて、死ぬたびに装備の耐久が減るのは、物が増えすぎないようにして経済の釣り合いを取るためだと説明しています。
        </span>
      </p>

      <h2 id="images" className={h2}>ファイルから出た画像に写っている物</h2>
      <p>
        12月18日のクリスマスのアップデートのあと、<S s={SRC.dbSoon}>robrundb</S> と <S s={SRC.robfun}>robfun.ru</S>{' '}
        が同じ3枚の画像を載せました。どちらも、ゲーム内の操作説明に使う画像だとしています。次の X の投稿で、そのうち2枚を見られます。
      </p>
      <XPost
        url={X_POST}
        author="@robrunleaks"
        date="2026-12-19"
        note="強化のタブと、家の横の作業台の画像。見つけた本人かどうかは分かりません。"
      />
      <p>
        この投稿には、X で開くと「AIで生成」の表示が付いています（12月24日に見たとき）。なぜ付いているのかは分かりません。ほかの2つのサイトにも同じ画像がありますが、このサイトはファイルを解析していないので、画像がゲームのファイルそのままかどうかは確かめられていません。
      </p>
      <p className="mt-4 flex flex-wrap items-center gap-2">
        3枚に写っている物を書き出すと、こうなります。
        <Tag kind="community" />
      </p>
      <SeenList />
      <p className="mt-4">
        robrundb によると、ファイルにあるのは画像だけで、この作業台の文章もプログラムもまだ入っていません。値段や効果の数字まで出ている
        <Link href="/rob-run/news/mansion-crypto-farm-leak" className={`mx-1 ${link}`}>
          豪邸やクリプトファーム
        </Link>
        と比べると、分かっていることはずっと少ないです。
      </p>

      <h2 id="kefir" className={h2}>Kefir が書いている予定</h2>
      <p>
        <Tag kind="official" />{' '}
        <span>
          さきほどの11月13日の回答には、武器を修理する仕組みを今後のアップデートで入れる予定だ、とも書かれています。日付は無く、作業台で直すのか、どこかの店で直すのかも書かれていません。強化の話も出てきません。
        </span>
      </p>
      <p className="mt-4">
        <Tag kind="official" />{' '}
        <span>
          そのあと11月23日には<S s={SRC.delay}>チート対策を優先し、いくつかの仕組みの開発を遅らせる</S>と発表し、12月4日にも<S s={SRC.update}>予定していたアップデートに時間がかかる</S>と書いています。修理が遅れる中に入っているかは、名前が挙がっていないので分かりません。
        </span>
      </p>
      <p className="mt-4">
        <Tag kind="checked" />{' '}
        <span>
          ゲーム内の追加予定の画面「IN FUTURE UPDATES」にも、9枚のカードの1枚目に「WEAPON TABLE」があります（2026-12-25・バージョン 0.7.4.4089）。絵は、作業台でライフルを組み立てている人です。出る日や、修理・強化のことは書かれていません。
        </span>
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/rob-run/news/upcoming-jobs/future-1.webp"
          alt="ROB RUN の追加予定の画面のカード。左端が WEAPON TABLE で、作業台でライフルを組み立てる人の絵"
          width={1280}
          height={511}
          loading="lazy"
          className="h-auto w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          左端が WEAPON TABLE。残りのカードは
          <Link href="/rob-run/news/upcoming-jobs" className={`mx-1 ${link}`}>
            追加される職業の記事
          </Link>
          にまとめました。
        </figcaption>
      </figure>

      <h2 id="change" className={h2}>画像のとおりに入ると、何が変わるか</h2>
      <NowAndThen />
      <p className="mt-4">
        例に出ている KL-545 は、Mk2 から Mk3 にすると装弾数が {kl2.stats.magazine} 発から {kl3.stats.magazine}{' '}
        発に増えます。研究をしなくても手持ちの Mk2 を上げられるなら、ワイプ直後にかなり助かります。ただ、強化にも先に研究が要るのかもしれず、画像からは読み取れません。
      </p>
      <p className="mt-4">
        修理のほうは、値段の高い武器を持ち出しやすくなりそうです。今は1回死ぬごとに残りの回数が減っていくので、高い武器ほど使うのをためらいます。ここは画像を見ての推測で、部品が手に入りにくければ話は変わります。
      </p>

      <h2 id="unknown" className={h2}>まだ分からないこと</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>いつ入るか</li>
        <li>作業台の値段と、置くのに研究や家のティアが要るか</li>
        <li>部品の名前と手に入れ方。「24/24」が、要る数と持っている数なのか</li>
        <li>1回の修理で耐久がいくつ戻るか。0 になった武器も直せるか</li>
        <li>強化できるのは KL-545 だけか、ほかの武器もか</li>
        <li>アーマーも直せるか（Kefir が書いているのは武器の修理だけ）</li>
      </ul>

      <h2 id="when-added" className={h2}>実装されたら</h2>
      <p>
        作業台の値段、要る部品、戻る耐久をゲーム内で確かめて、この記事を書き換えます。今の Mk ごとの性能と値段は
        <Link href="/rob-run/items/weapons" className={`mx-1 ${link}`}>
          武器一覧と性能比較表
        </Link>
        、研究の順番と費用は
        <Link href="/rob-run/tools/shipments" className={`mx-1 ${link}`}>
          Shipments 計画ツール
        </Link>
        にあります。同じくファイルから出た話には
        <Link href="/rob-run/news/vip-pass-leak" className={`mx-1 ${link}`}>
          有料の VIP パス
        </Link>
        もあります。
      </p>
      <p className="mt-8 text-xs text-fog-mute">
        表紙と共有画像の中の画像: ゲームのファイルから出たとされるリーク画像（<S s={SRC.xPost}>@robrunleaks の X の投稿</S>）・ゲームの画面 © Kefir
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
