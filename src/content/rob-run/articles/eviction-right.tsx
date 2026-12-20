import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { DECODERS, STRUCTURES, FUSES } from '../decoder';
import { TikTokPost } from '@/components/rob-run/TikTokPost';

/*
 * ガイド「Eviction Right」（2026-12-19 に下書き。ユーザーの依頼）。
 * - 公式で言えること（Steam のお知らせ 10/2・11/17・12/18。本文は Steam のニュースの API で読んだ）と、
 *   コミュニティ情報・未確認（robrun.info のアイテムのページと FAQ、outputlag）を札で分ける（CLAUDE.md ルール6）
 * - 運営者（そうし）は、ほかのプレイヤーが使った場面を見ている（土地と家が消え、中の物がその場に落ちた。見た日は記録していない）。
 *   自分で使ったこと・使われたことは無い。見たことだけを「確認済み」にする
 * - 2026-12-19: 運営者のスクショ3枚（物々交換の枠・アイテムの説明・自分の区画の Plot Plan）で、交換条件・説明文・PRICE を確認済みにした。
 *   画像は scripts/make-eviction-shots.mjs でぼかした。立ち退き後の「一時保管庫」は友人のスクショ（ロシア語の画面・残り 14:57）で、
 *   ユーザー決定で画像は載せず文だけにする（札はコミュニティ情報・未確認）。中身をほかのプレイヤーも取れることは、運営者が確かめた（2026-12-19）
 * - デコーダーの点と売値は decoder.ts（2026-12-18 に確認済み）から読む。必要な数は割り算で出した推定
 */

const CHECKED = '2026-12-19';
/** 運営者のスクショを撮った日 */
const SHOT_DATE = '2026-12-19';
const IMG = '/rob-run/guides/eviction-right';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const HELP = 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  newsFaq: o('Steam のお知らせ「Frequently Asked Questions」（2026-10-02）', `${NEWS}1845383656385404`),
  newsPatch1117: o('Steam のお知らせ「Patch Notes」（2026-11-17）', `${NEWS}1849458702693254`),
  newsXmas: o('Steam のお知らせ「Update」（2026-12-18）', `${NEWS}1852363463737177`),
  helpRaid: o('Kefir ヘルプ「How do I raid other players’ bases?」', `${HELP}1364-how-do-i-raid-other-players-bases/`),
  helpMoney: o('Kefir ヘルプ「Can my money be stolen?」', `${HELP}1356-can-my-money-be-stolen/`),
  helpWipe: o('Kefir ヘルプ「What is the Federal Raid (Wipe)?」', `${HELP}1346-what-is-the-federal-raid-wipe/`),
  infoItem: c('robrun.info「Eviction Right」', 'https://robrun.info/en/items/evict_plot_1/'),
  wikiItem: c('robrun-wiki.com「Eviction Right」', 'https://robrun-wiki.com/en/wiki/gadgets/eviction-right/'),
  tiktok: c('TikTok「@kidmontana11」の動画（2026-11-18）', 'https://www.tiktok.com/@kidmontana11/video/7709495013347986695'),
  outputlag: c('outputlag「ROB RUN Christmas Update」（2026-12-19 更新）', 'https://outputlag.com/guides/rob-run-christmas-update/'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'eviction-right',
  section: 'guides',
  title: 'ROB RUN（ロブラン）の Eviction Right｜相手の家と土地を丸ごと消すアイテムの手に入れ方と使い方',
  summary: '相手の土地と家が消え、中の物がその場に落ちる。エピックとレジェンダリーのデコーダーで交換',
  description:
    'ROB RUN（ロブラン）の Eviction Right の使い方。使うと相手の土地と家が消え、中にあった物が全部その場に落ちます。Lenny のモーテルの物々交換で要るデコーダーの数、11月17日に消えて12月18日に戻った経緯、使う前に破るセキュリティの点、使われる側に残るもの・分かっていないことをまとめました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/eviction-right-cover.jpg',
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

/** 運営者のスクショ。小さい画面の切り抜きは元の幅のまま出す */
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

/* 物々交換の値（運営者のスクショで確認済み・2026-12-19） */
const COST_EPIC = 50;
const COST_LEGENDARY = 5;
const de = DECODERS.epic;
const dl = DECODERS.legendary;
/** 交換に出すデコーダーを、防御の点に直した合計 */
const COST_POINTS = COST_EPIC * de.points + COST_LEGENDARY * dl.points;
/** 交換に出すデコーダーを、故買屋に売ったときの合計（悪名 1） */
const COST_SELL = COST_EPIC * de.sell + COST_LEGENDARY * dl.sell;

const ST = (id: string) => STRUCTURES.find((s) => s.id === id)!;

/** 値段の移り変わり */
function CostHistory() {
  const rows: { when: string; cost: React.ReactNode; b: Basis; src: React.ReactNode }[] = [
    {
      when: '11月4日（発売）〜11月17日',
      cost: `デコーダー（エピック）${COST_EPIC} 個`,
      b: 'community',
      src: <S s={SRC.outputlag}>outputlag</S>,
    },
    {
      when: '11月17日〜12月18日',
      cost: '物々交換から外された（拾うしかない）',
      b: 'official',
      src: <S s={SRC.newsPatch1117}>公式・11月17日</S>,
    },
    {
      when: '12月18日〜',
      cost: `デコーダー（エピック）${COST_EPIC} 個 ＋ デコーダー（レジェンダリー）${COST_LEGENDARY} 個`,
      b: 'checked',
      src: (
        <>
          {SHOT_DATE}・物々交換の画面（「前より多く要る」までは<S s={SRC.newsXmas}>公式</S>）
        </>
      ),
    },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">時期</th>
            <th className="py-2 pr-3 font-normal">交換に要るもの</th>
            <th className="py-2 font-normal">札と出典</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.when} className="border-b border-line-soft align-top">
              <td className="py-2 pr-3 whitespace-nowrap text-fog-dim">{r.when}</td>
              <td className="py-2 pr-3 text-fog">{r.cost}</td>
              <td className="py-2 text-xs text-fog-mute">
                <Tag b={r.b} /> <span className="ml-1">{r.src}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 使う前に破る防御の点の例（デコーダーの点で割った推定） */
function BreachExamples() {
  const t = ST('trailer');
  const s = ST('small-house');
  const rows = [
    { name: 'トレーラーだけ（ヒューズ無し）', points: t.base },
    { name: 'トレーラー＋ヒューズ（アンコモン）3個', points: t.base + 3 * FUSES.uncommon.points },
    { name: 'トレーラー＋スモールハウス（ヒューズ無し）', points: t.base + s.base },
    { name: 'スモールハウスの全部の枠にレジェンダリーのヒューズ', points: s.base + s.slots * FUSES.legendary.points },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">相手の拠点</th>
            <th className="py-2 pr-3 text-right font-normal">防御の点</th>
            <th className="py-2 pr-3 text-right font-normal">エピックだけなら</th>
            <th className="py-2 text-right font-normal">レジェンダリーだけなら</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line-soft">
              <td className="py-2 pr-3 text-fog-dim">{r.name}</td>
              <td className="py-2 pr-3 text-right text-fog tabular-nums">{r.points}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{Math.ceil(r.points / de.points)} 個</td>
              <td className="py-2 text-right tabular-nums">{Math.ceil(r.points / dl.points)} 個</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 分からないことの一覧 */
const UNKNOWNS = [
  '立ち退きが終わるまでの時間（12月18日に「長くなった」とだけ公式にある）',
  '立ち退きの最中に、持ち主がパネルを直したら止まるのか',
  '使った Eviction Right がなくなるのか、何回使えるのか',
  '攻めた側が取れる割合（ゲーム内の説明は「一部を自分のものにできる」）',
  '一時保管庫の時間が切れたら、中身はどうなるのか',
];

/** 記事の一番上の画像（2026-12-19。ユーザーの指定で物々交換の画面を大きく使う）。画像は scripts/make-eviction-shots.mjs */
function Hero() {
  return (
    <figure className="mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/hero.webp`}
        alt="物々交換の Eviction Right の枠。紫のデコーダー 0/50 と黄色のデコーダー 0/5 の右に、EVICTED の判の押された赤い書類"
        width={1280}
        height={640}
        className="block w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">Lenny のモーテルの物々交換。紫のデコーダー（エピック）50 個と黄色のデコーダー（レジェンダリー）5 個で、右の Eviction Right と交換します（手持ちが無いので 0/50・0/5）。</figcaption>
    </figure>
  );
}

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <Hero />
      <p>
        Eviction Right は、ほかのプレイヤーの拠点を丸ごと消すアイテムです。私がほかのプレイヤーが使う場面を見たときは、相手の土地と家がその場から消えて、家の中にあった物が全部その場に落ちました（確認済み・自分で使ったのではなく、近くで見たもの）。ふつうのレイドはドアを一時的に開けるだけですが、こちらは拠点そのものがなくなります。
      </p>
      <p className="mt-3">
        公式も、拠点を地図から消すには「とても珍しい、拾うしかないアイテム」が要り、使えば家具・建物・中に止めた車まで敷地の全部を奪える、と答えています。他人の車を手に入れる方法は、今はこれしかないそうです（
        <S s={SRC.newsFaq}>公式・10月2日</S>）。
      </p>
      <TikTokPost
        url="https://www.tiktok.com/@kidmontana11/video/7709495013347986695"
        author="@kidmontana11"
        date="2026-11-18"
        note="ほかのプレイヤーが Eviction Right を使っている動画です（コミュニティ情報・未確認）。12月18日のアップデートより前の投稿なので、立ち退きにかかる時間は今より短いかもしれません。"
      />
      <p className="mt-3">
        落ちた物は、地面にばらばらに散らばるのではなく、「一時保管庫」という箱に入って出てくるようです。友人の画面（ロシア語の表示）では、箱に残り 14 分 57 秒の時間が出ていて、「開ける」と「荷物を取る」を選べました
        <Tag b="community" />。この箱の中身は、立ち退かせた側だけでなく、ほかのプレイヤーも取れます（確認済み）。15 分ほどで消えるとすれば、立ち退かせたあとは、横取りされる前に急いで運び出すことになります。時間が切れたあとどうなるかは分かっていません。
      </p>

      <h2 id="get" className={h2}>手に入れ方（Lenny のモーテルの物々交換）</h2>
      <p>
        いま手に入れる方法は、Lenny のモーテルにある怪しいドアの物々交換です。11月17日のパッチで一度交換から外され、12月18日のアップデートで戻りました。戻ったときに、交換に要るデコーダーは前より多くなっています（
        <S s={SRC.newsPatch1117}>公式・11月17日</S>、<S s={SRC.newsXmas}>公式・12月18日</S>）。交換の画面は、記事の一番上の画像です。
      </p>
      <CostHistory />
      <p className="mt-3">
        交換に出すデコーダーを故買屋に売ると、悪名1でも {money(COST_SELL)} になります（エピック {money(de.sell)}・レジェンダリー{' '}
        {money(dl.sell)} で計算）。防御の点に直すと {COST_POINTS} 点分で、スモールハウスの全部の枠をレジェンダリーのヒューズで埋めた{' '}
        {ST('small-house').base + ST('small-house').slots * FUSES.legendary.points} 点より多い量です。交換するか、そのデコーダーでふつうのレイドを何回もするかは、相手の拠点の中身しだいです。
      </p>
      <p className="mt-3 text-sm">
        レジェンダリーのデコーダーは店では買えず、拾うしかありません（デコーダーは店で買えない:{' '}
        <S s={SRC.newsFaq}>公式・10月2日</S>）。
      </p>

      <h2 id="use" className={h2}>使い方（全部のセキュリティを破ってから Plot Plan に使う）</h2>
      <p>
        ゲーム内の説明では、Eviction Right は相手の Plot Plan に使います。使えるのは、その拠点の全部のセキュリティシステムを破ったあとだけです（確認済み・{SHOT_DATE}・アイテムの説明）。ヒューズの数に関係なく使えるわけではなく、実際に使われた場面でも、全部のパネルを破るまでは使えませんでした（確認済み）。家だけでなく、栽培室・倉庫・ガレージなど、区画に建てた建物ごとにパネルがあるので、全部を 0 まで削る必要があります。
      </p>
      <Shot
        src="description"
        w={468}
        h={300}
        alt="EVICTION RIGHT の説明。区画から追い出して財産を奪い、一部を自分のものにできる。Plot Plan に使い、全部のセキュリティシステムを破る必要がある。PRICE ~ $4.000"
        caption="アイテムの説明。緑の字が Plot Plan と all security systems です。"
      />
      <p className="mt-3">
        Plot Plan は、区画の中に置かれた図面の机です。近づくと PLOT PLAN と出て、持ち主には Modification という項目が出ます。相手の区画でも、同じ机を探すことになります。
      </p>
      <Shot
        src="plot-plan"
        w={1280}
        h={720}
        alt="区画の中の図面が広げられた机。PLOT PLAN と Modification の表示"
        caption="自分の区画の Plot Plan。"
      />
      <p className="mt-3">
      </p>
      <p className="mt-3">
        デコーダーをパネルに付けると防御の点が減り、0 になるとその建物のドアが一時的に開きます。持ち主はパネルを修理して締め出せます（
        <S s={SRC.helpRaid}>公式のヘルプ</S>）。持ち主がオンラインだと、破ったそばから直されるので、全部の建物を同時に開けておくには人数が要るはずです（推測）。
      </p>
      <p className="mt-3">破る点の目安です（デコーダー1個の点で割った推定。実際は拠点の建物とヒューズの数で変わります）。</p>
      <BreachExamples />
      <p className="mt-3 text-sm">
        デコーダーはエピック1個で −{de.points}、レジェンダリー1個で −{dl.points} です（確認済み・2026-12-18）。ほかの組み合わせは
        <Link href="/rob-run/tools/decoder" className="mx-1 text-lamp underline">
          デコーダー計算
        </Link>
        で出せます。
      </p>

      <h2 id="time" className={h2}>立ち退きにかかる時間</h2>
      <p>
        12月18日のアップデートで、立ち退き（eviction）が終わるまでの時間が長くなりました（<S s={SRC.newsXmas}>公式・12月18日</S>
        ）。何分になったかは書かれておらず、このサイトでも測れていません <Tag b="unknown" />。待つ時間が長いぶん、オンラインの持ち主は取り返しに来る余裕ができます。
      </p>

      <h2 id="defend" className={h2}>使われる側に残るもの</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-line-strong">
        <li>
          銀行口座のお金（洗ったお金）は盗まれません。現金は盗まれたり没収されたりします（<S s={SRC.helpMoney}>公式のヘルプ</S>）。拠点を消されても、口座のお金はワイプまで残ります。口座の作り方は
          <Link href="/rob-run/guides/bank-account" className="mx-1 text-lamp underline">
            銀行口座の記事
          </Link>
          に書いています。
        </li>
        <li>
          全部のパネルが破られないと使えないので、守る側にとってはヒューズでパネルを固めることと、破られたらすぐ直すことがそのまま守りになります。ヒューズの付け方は
          <Link href="/rob-run/guides/house#upgrade" className="mx-1 text-lamp underline">
            家の記事
          </Link>
          にあります。
        </li>
        <li>
          ほかの建物にも救急箱（First Aid Cabinet）を置いておくと、攻められている最中でも家の中や Lenny&apos;s Motel 以外から復活して戦い直せます。置き方は
          <Link href="/rob-run/guides/first-aid-cabinet" className="mx-1 text-lamp underline">
            First Aid Cabinet の記事
          </Link>
          にあります。
        </li>
        <li>
          家にレイドブロックがかかっている間に自首すると、家の中身が戦利品として落ちることがあります（<S s={SRC.newsXmas}>公式・12月18日</S>）。追われて逃げ場がないときでも、拠点が攻められている最中の自首は避けたほうが安全です。
        </li>
      </ul>

      <h2 id="item" className={h2}>アイテムとしての Eviction Right</h2>
      <ul className="mt-2 space-y-2">
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="community" />
          <span>
            珍しさは Exotic、持ち物での大きさは 2×2（<S s={SRC.infoItem}>robrun.info</S>）
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>アイテムの説明に出る値段は「PRICE ~ {money(4000)}」（{SHOT_DATE}）。robrun.info にある故買屋の買取（悪名1）と同じ額です</span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="community" />
          <span>
            持っている Eviction Right は、7日ごとのワイプで消える（<S s={SRC.wikiItem}>robrun-wiki.com</S>）。ワイプで区画・家・現金が消えることは公式のヘルプにもあります（
            <S s={SRC.helpWipe}>公式のヘルプ</S>）。手に入れたら、ワイプの前に使う相手を決めておくことになります
          </span>
        </li>
      </ul>

      <h2 id="unknown" className={h2}>まだ分からないこと</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
        {UNKNOWNS.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        確かめた人がいたら、
        <Link href="/contact" className="mx-1 text-lamp underline">
          お問い合わせ
        </Link>
        から教えてください。ゲーム内で見られたら、この記事の札を変えます。拠点の仕組みの全体は
        <Link href="/rob-run/guides/house" className="mx-1 text-lamp underline">
          家の買い方の記事
        </Link>
        にまとめています。
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
