import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { SHIPMENT_BY_ID } from '../shipments';
import { STRUCTURES } from '../decoder';

/*
 * ガイド「First Aid Cabinet」（2026-12-20 に下書き。ユーザーの依頼）。
 * - 運営者（そうし）の体験が中心: レイドされているとき、復活先が家の中か Lenny's Motel しかないと押し返しにくい。
 *   いろんな建物に First Aid Cabinet を置くと復活先の選択肢が増え、戦いやすくなる。
 *   おすすめは、自分の全部の建物に First Aid Cabinet と戦う装備を置いておくこと（どれも確認済み・2026-12-20 に運営者から）
 * - 研究費・値段は shipments.ts（2026-12-18 ユーザー決定で確認済み）から読む
 * - 公式は 2026-10-16「Base Management」（家にははじめから救急箱がある・拠点が追加の復活地点になる）
 * - 2026-12-20: 運営者のスクショ4枚（アイテムの説明・家の寝室の救急箱・ほかの建物の救急箱・復活先の選択。バージョン 0.7.4.4084）で、
 *   説明文・値段・Heal の操作・復活先の並びを確認済みにした。画像は scripts/make-first-aid-shots.mjs でぼかした
 * - 大きさ・売値は robrun.info が手がかり（コミュニティ情報・未確認）
 */

const CHECKED = '2026-12-20';
/** 運営者のスクショを撮った日とバージョン */
const SHOT_DATE = '2026-12-20';
const VERSION = '0.7.4.4084';
const IMG = '/rob-run/guides/first-aid-cabinet';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });

const SRC = {
  newsBase: o('Steam のお知らせ「ROB RUN: Base Management」（2026-10-16）', `${NEWS}1846651706680688`),
  infoItem: c('robrun.info「First Aid Cabinet」', 'https://robrun.info/items/first_aid_cabinet_1'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'first-aid-cabinet',
  section: 'guides',
  title: 'ROB RUN（ロブラン）の First Aid Cabinet｜レイドに備えて全部の建物に置く理由と使い方',
  summary: '復活できる場所が増える家具。建物ごとに置いて、装備と一緒にレイドに備える',
  description:
    'ROB RUN（ロブラン）の First Aid Cabinet（救急箱）の使い方。そばで傷を治せて、そばで復活できる家具です。家の中か Lenny\'s Motel からしか復活できないとレイドを押し返しにくいので、全部の建物に置いて戦う装備も一緒に置いておく使い方、研究費と値段、分かっていないことをまとめました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/first-aid-cabinet-cover.jpg',
  sources: Object.values(SRC),
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

type Basis = 'checked' | 'official' | 'community' | 'unknown';

/** 値の札（ルール6） */
function Tag({ b }: { b: Basis }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (b === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>確認済み</span>;
  if (b === 'official') return <span className={`${cls} border border-lamp text-lamp`}>公式</span>;
  if (b === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>不明</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>コミュニティ情報・未確認</span>;
}

/** 出典へのリンク（短い名前） */
function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

/** 運営者のスクショ */
function Shot({ src, alt, w, h, caption }: { src: string; alt: string; w: number; h: number; caption?: string }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={w}
        height={h}
        loading="lazy"
        className="h-auto rounded border border-line"
        style={{ width: '100%', maxWidth: w }}
      />
      {caption && <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>}
    </figure>
  );
}

/** 記事の一番上の画像（2026-12-20。ユーザーの指定でアイテムの画像を使う）。画像は scripts/make-first-aid-shots.mjs */
function Hero() {
  return (
    <figure className="mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/hero.webp`}
        alt="FIRST AID CABINET の説明の枠。段ボールの救急箱の絵と、heal と respawn の緑の字、PRICE $15.000"
        width={1280}
        height={640}
        className="block w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">Black Market の First Aid Cabinet。説明には「そばで heal（回復）と respawn（復活）ができる」とあります。</figcaption>
    </figure>
  );
}

const CABINET = SHIPMENT_BY_ID.get('first_aid_cabinet_1')!;

/** 区画に建てられる建物（フェンスを除く）。decoder.ts の名前を使う */
const BUILDINGS = STRUCTURES.filter((s) => s.group === 'building');

/** 分からないことの一覧 */
const UNKNOWNS = [
  '回復する量と、もう一度使えるまでの時間',
  '1つの建物に置ける数（未実装の豪邸には「救急箱の枠が3つ」というリーク情報がある）',
  'その建物のパネルが破られている最中でも、そこから復活できるのか',
  '相手に壊されたり、持っていかれたりするのか',
];

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <Hero />
      <p>
        レイドされているときに困るのは、死んだあとどこから戻るかです。First Aid Cabinet を置いていないと、復活できるのは家の中か Lenny&apos;s Motel だけです。家の中は攻めている相手が待っている場所で、Lenny&apos;s Motel からは拠点まで走って戻るしかありません。どちらから出ても、押し返すのはかなり難しくなります（確認済み・運営者の体験）。
      </p>
      <p className="mt-3">
        First Aid Cabinet を倉庫や栽培室など、ほかの建物にも置いておくと、そこも復活先として選べるようになります。出る場所を選べると、相手のいない建物から出て立て直したり、相手の思っていない方向から戦い直したりできます。私はこれで、レイドをかなり戦いやすくなりました（確認済み）。
      </p>

      <h2 id="what" className={h2}>どんな家具か</h2>
      <ul className="mt-2 space-y-2">
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>
            ゲーム内の説明は「壁にかける救急箱で、そばで回復（heal）と復活（respawn）ができる」（{SHOT_DATE}・バージョン {VERSION}）
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>壁にかかった箱に近づくと FIRST AID CABINET と出て、E キーで Heal（回復）を選べる</span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="community" />
          <span>
            持ち物での大きさは 2×2（<S s={SRC.infoItem}>robrun.info</S>）
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>置いた建物が、死んだときの復活先に加わる（運営者が使って確かめた）</span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="official" />
          <span>
            家にははじめから救急箱があり、死んだら拠点が追加の復活地点になる（<S s={SRC.newsBase}>公式・10月16日</S>
            ）。私の家では寝室の壁にかかっていて、復活先にも BEDROOM（寝室）が出ます
          </span>
        </li>
      </ul>
      <Shot
        src="house"
        w={1280}
        h={720}
        alt="家の寝室の壁にかかった白い救急箱。FIRST AID CABINET と Heal の表示"
        caption="家の寝室の First Aid Cabinet。近づいて E で回復します。"
      />

      <h2 id="get" className={h2}>手に入れ方</h2>
      <p>
        Lenny のパソコンの Shipments で研究すると、Black Market で買えるようになります。研究は {money(CABINET.research)}、買うのは 1つ{' '}
        {money(CABINET.price)} です（確認済み。アイテムの説明にも PRICE $15.000 と出ます）。前提になる研究は無いので、区画を借りたばかりでもすぐ手が届きます。建物ごとに置くなら、その数だけ買うことになります。
      </p>
      <p className="mt-3 text-sm">
        研究の順番はほかの家具と一緒に
        <Link href="/rob-run/tools/shipments" className="mx-1 text-lamp underline">
          Shipments の研究の木
        </Link>
        で見られます。
      </p>

      <h2 id="place" className={h2}>おすすめの置き方: 全部の建物に、装備と一緒に</h2>
      <p>
        私がすすめるのは、自分が建てている全部の建物に First Aid Cabinet を1つずつ置き、そのそばに戦うための装備も置いておくことです（確認済み・運営者のやり方）。復活しても丸腰では戦えないので、銃や防具をその建物の棚に入れておけば、出てすぐ戦いに戻れます。
      </p>
      <p className="mt-3">区画に建てられる建物は次のとおりです。建てているものには全部置いておくと、復活先の選択肢がそれだけ増えます。</p>
      <ul className="mt-2 flex flex-wrap gap-2 text-sm">
        {BUILDINGS.map((b) => (
          <li key={b.id} className="rounded border border-line px-2 py-0.5 text-fog">
            {b.ja}
          </li>
        ))}
      </ul>
      <Shot
        src="structure"
        w={1280}
        h={720}
        alt="暗い建物の壁にかけた First Aid Cabinet。Heal の表示"
        caption="家ではない建物の壁にかけた First Aid Cabinet。家のものと同じように Heal できます。"
      />
      <p className="mt-3">
        死ぬと、復活先を選ぶ画面に、救急箱を置いた場所が並びます。私のときは BEDROOM（寝室）・GARAGE・RIGHT STRUCTURE と、いちばん下に LENNY&apos;S MOTEL が出ました。場所を選べるようになるまでには少し待ち時間があり、このときは残り 13 秒と出ていました（確認済み・{SHOT_DATE}）。
      </p>
      <Shot
        src="respawn"
        w={1280}
        h={720}
        alt="FAIL! の画面。Respawn point: の下に BEDROOM・GARAGE・RIGHT STRUCTURE・LENNY'S MOTEL のボタン。Location selection will be available in 00:13"
        caption="復活先の選択。上の3つが救急箱を置いた場所です。"
      />
      <p className="mt-3">
        2×2 の場所を取るので、作業台や棚で埋まった建物では置き場所を先に空けておく必要があります <Tag b="community" />。
      </p>

      <h2 id="sell" className={h2}>売るといくらか</h2>
      <p>
        故買屋の買取は、悪名1で {money(6000)}、悪名5で {money(9000)} という計算が robrun.info にあります。そのサイト自身も、ゲーム内では確かめていないと書いています <Tag b="community" />。
      </p>

      <h2 id="unknown" className={h2}>まだ分からないこと</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
        {UNKNOWNS.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        レイドの仕組みは
        <Link href="/rob-run/guides/house" className="mx-1 text-lamp underline">
          家の買い方の記事
        </Link>
        に、拠点ごと消されるアイテムは
        <Link href="/rob-run/guides/eviction-right" className="mx-1 text-lamp underline">
          Eviction Right の記事
        </Link>
        に書いています。確かめた人がいたら
        <Link href="/contact" className="mx-1 text-lamp underline">
          お問い合わせ
        </Link>
        から教えてください。
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
