import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { STRUCTURES, FUSES, DECODERS, FUSE_TIERS, INSTALL_SECONDS } from '../decoder';
import { SHIPMENT_BY_ID, shipmentImage } from '../shipments';

/*
 * ガイド「家（拠点）の買い方」（2026-12-17 に下書き）。
 * 検索の候補で「ロブラン 家」「robrun 家の買い方／強化／値段／共有／レイド」が多いので、その答えをまとめる記事。
 * - 公式（Kefir のヘルプと Steam のお知らせ）で言えることと、コミュニティ情報・未確認の値を札で分ける（CLAUDE.md ルール6）
 * - 値段・防御の点・枠は、このサイトの既存のデータ（shipments.ts・decoder.ts。どちらも 2026-12-18 に確認済みにした）から読む
 * - 2026-12-18: 運営者がゲーム内で記事の値と説明をすべて確かめた（確認済み・バージョン 0.7.3.4079）。
 *   パーティの仲間なら家に自由に出入りできることも確かめた。画像は運営者のスクショ（scripts/make-house-shots.mjs でぼかした）
 * - 手がかりの一覧: side-session-notes の house-guide-sources-2026-12-17.md
 * - 2026-12-18: クリスマスのアップデート（公式「Update」2026-12-18）に合わせ、Eviction Right の物々交換・レイドブロック中の自首・
 *   電気の流れる有刺鉄線・コンクリート塀をバンから越えられなくなったこと（運営者が 0.7.4.4083 で確かめた）を足した。
 *   くわしくはニュース記事 /rob-run/news/christmas-update
 */

const CHECKED = '2026-12-17';
/** 運営者がゲーム内で確かめた日とバージョン */
const VERIFIED = '2026-12-18';
const VERSION = '0.7.3.4079';
const IMG = '/rob-run/guides/house';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const HELP = 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  helpPlot: o('Kefir ヘルプ「How do I rent a plot for my base?」', `${HELP}1361-how-do-i-rent-a-plot-for-my-base/`),
  helpProtect: o('Kefir ヘルプ「How do I protect my base from raids?」', `${HELP}1363-how-do-i-protect-my-base-from-raids/`),
  helpRaid: o('Kefir ヘルプ「How do I raid other players’ bases?」', `${HELP}1364-how-do-i-raid-other-players-bases/`),
  helpWipe: o('Kefir ヘルプ「What is the Federal Raid (Wipe)?」', `${HELP}1346-what-is-the-federal-raid-wipe/`),
  helpMoney: o('Kefir ヘルプ「Can my money be stolen?」', `${HELP}1356-can-my-money-be-stolen/`),
  helpLoot: o('Kefir ヘルプ「Where should I stash stolen loot?」', `${HELP}1348-where-should-i-stash-stolen-loot/`),
  newsFaq: o('Steam のお知らせ「FAQ」（2026-10-02）', `${NEWS}1845383656385404`),
  newsBase: o('Steam のお知らせ「Base Management」（2026-10-16）', `${NEWS}1846651706680688`),
  newsPyramid: o('Steam のお知らせ「Power Pyramid」（2026-10-28）', `${NEWS}1847920302231404`),
  newsFirst: o('Steam のお知らせ「First Changes & Server Schedule」（2026-11-04）', `${NEWS}1848557880479055`),
  newsFaq2: o('Steam のお知らせ「FAQ」（2026-11-13）', `${NEWS}1849192144187218`),
  newsDec1: o('Steam のお知らせ（2026-12-01 のアップデート）', `${NEWS}1850460853003599`),
  newsXmas: { ...o('Steam のお知らせ「Update」（2026-12-18）', `${NEWS}1852363463737177`), checkedAt: VERIFIED },
  infoBase: c('robrun.info「Base」', 'https://robrun.info/mechanics/base/'),
  infoTrailer: c('robrun.info「Trailer」', 'https://robrun.info/en/items/home_1/'),
  infoSmall: c('robrun.info「Small House」', 'https://robrun.info/en/items/home_2/'),
  infoFaq: c('robrun.info「FAQ」', 'https://robrun.info/en/faq/'),
  infoExotic: c('robrun.info「Electronic Fuse Exotic」', 'https://robrun.info/en/items/defense_module_4/'),
  wikiTrailer: c('robrun-wiki.com「Trailer」', 'https://robrun-wiki.com/en/wiki/construction/trailer/'),
  wikiAlarm: c('robrun-wiki.com「Alarm System」', 'https://robrun-wiki.com/en/wiki/construction/alarm-system/'),
  wikiDecoder: c('robrun-wiki.com「デコーダー計算」', 'https://robrun-wiki.com/ja/tools/decoder-calculator/'),
  wikily: c('wikily.gg「Base Defense」', 'https://wikily.gg/rob-run/base-defense'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'house',
  section: 'guides',
  title: 'ROB RUN（ロブラン）の家の買い方｜値段・強化・共有・レイドの守り方',
  summary: '最初の家はトレーラー。区画を借りて置き、ヒューズで固める。7日のワイプで消える',
  description:
    'ROB RUN（ロブラン）の家（拠点）の買い方を、区画の借り方から説明します。トレーラーとスモールハウスの値段・防御の点・ヒューズの枠の比較、ヒューズと警報での強化、仲間との共有、レイドの仕組みと守り方、ワイプで家がどうなるかまで。公式の情報と未確認の情報は分けて書いています。',
  publishedAt: CHECKED,
  updatedAt: VERIFIED,
  status: 'published',
  gameVersion: VERSION,
  image: `${IMG}/plot-sign.webp`,
  ogImage: '/og/rob-run/house-cover.jpg',
  /** ゲーム内で確かめた値の手がかりにしたファンのサイトは載せない。まだ確かめていない Exotic のヒューズの出典だけ残す */
  sources: Object.values(SRC).filter((x) => x.kind !== 'community' || x === SRC.infoExotic),
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const h3 = 'mt-8 mb-2 text-base font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

type Basis = 'checked' | 'official' | 'community' | 'unknown';

/** 値の札（ルール6）。確かめたら 'checked' を足す */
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
function Shot({ src, alt, w = 1280, h = 720, caption }: { src: string; alt: string; w?: number; h?: number; caption?: string }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${src}.webp`} alt={alt} width={w} height={h} loading="lazy" className="w-full rounded border border-line" />
      {caption && <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>}
    </figure>
  );
}

const TRAILER = SHIPMENT_BY_ID.get('home_1')!;
const SMALL = SHIPMENT_BY_ID.get('home_2')!;
const ST = (id: string) => STRUCTURES.find((s) => s.id === id)!;

/** 家の比べる表 */
function HouseTable() {
  const t = ST('trailer');
  const s = ST('small-house');
  const top = (x: { base: number; slots: number }) => x.base + x.slots * FUSES.legendary.points;
  const rows: { name: string; hint: string; v: [React.ReactNode, React.ReactNode]; b: Basis }[] = [
    { name: '買う値段', hint: 'Black Market（Trade Laptop）で買う値段', v: [money(TRAILER.price), money(SMALL.price)], b: 'checked' },
    {
      name: '研究の費用',
      hint: 'Lenny のパソコンの Shipments で研究して、買えるようにする費用',
      v: [
        '無料',
        money(SMALL.research),
      ],
      b: 'checked',
    },
    { name: '店のティア', hint: '売っている店の段階。ティア2はレベル2の地区の区画が要る', v: [`ティア${TRAILER.tier}`, `ティア${SMALL.tier}`], b: 'checked' },
    { name: '防御の点', hint: 'ヒューズが無いときの守り。デコーダーで0まで削られると入られる', v: [t.base, s.base], b: 'checked' },
    { name: 'ヒューズの枠', hint: 'ヒューズを差せる数。多いほど固くできる', v: [t.slots, s.slots], b: 'checked' },
    {
      name: 'いちばん固くしたとき',
      hint: `全部の枠にレジェンダリー（+${FUSES.legendary.points}）を差したときの守り（計算した値）`,
      v: [top(t), top(s)],
      b: 'checked',
    },
    { name: '汚れた金の上限', hint: '洗浄デスクに入れておける洗う前のお金', v: ['$5,000,000', '$50,000,000'], b: 'checked' },
    { name: '紙幣カウンターの枠', hint: '洗うのを速める紙幣カウンターを置ける数', v: [1, 3], b: 'checked' },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">項目</th>
            {[TRAILER, SMALL].map((h) => (
              <th key={h.id} className="px-2 py-2 font-normal">
                <span className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shipmentImage(h.id)} alt="" width={40} height={35} className="rounded-sm" />
                  <span className="text-sm font-bold whitespace-nowrap text-fog">{h.ja}</span>
                </span>
              </th>
            ))}
            <th className="py-2 pl-2 font-normal">確かさ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line-soft align-top">
              <th className="py-2 pr-3 text-left font-normal">
                <span className="block text-fog">{r.name}</span>
                <span className="mt-0.5 block text-xs text-fog-mute">{r.hint}</span>
              </th>
              {r.v.map((v, i) => (
                <td key={i} className="px-2 py-2 font-mono text-fog">
                  {v}
                </td>
              ))}
              <td className="py-2 pl-2">
                <Tag b={r.b} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** ヒューズ・警報・フェンスの表 */
function UpgradeTables() {
  const sh = (id: string) => SHIPMENT_BY_ID.get(id)!;
  const fuseIds = { uncommon: 'defense_module_1', epic: 'defense_module_2', legendary: 'defense_module_3' } as const;
  const alarms = [
    { id: 'location_alarm_1', who: 'その場所にいる全員に鳴る' },
    { id: 'personal_alarm_1', who: '持ち主だけに知らせる' },
    { id: 'clan_alarm_1', who: '持ち主とクランに知らせる' },
  ];
  const fences = [
    { id: 'wall_2', st: 'mesh-fence' },
    { id: 'wall_3', st: 'metal-fence' },
    { id: 'wall_4', st: 'concrete-fence' },
  ];
  const th = 'py-2 pr-3 text-left text-xs font-normal text-fog-mute';
  const td = 'py-2 pr-3 font-mono text-fog';
  return (
    <>
      <h3 className={h3}>ヒューズ（防御の点を足す）</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>種類</th>
              <th className={th}>1個で足す点</th>
              <th className={th}>研究</th>
              <th className={th}>買う値段</th>
            </tr>
          </thead>
          <tbody>
            {FUSE_TIERS.map((t) => (
              <tr key={t} className="border-b border-line-soft">
                <td className="py-2 pr-3 text-fog">{FUSES[t].ja}</td>
                <td className={td}>+{FUSES[t].points}</td>
                <td className={td}>{money(sh(fuseIds[t]).research)}</td>
                <td className={td}>{money(FUSES[t].price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}・バージョン {VERSION}。エピックとレジェンダリーは、研究の費用のほうが買う値段より高くなっています。
        </span>
      </p>
      <p className="mt-3">
        12月1日のアップデートで、守りを強くした「赤いヒューズ」が入りました。お店では買えず、拾うだけで、出る確率は低いと書かれています（
        <S s={SRC.newsDec1}>公式</S>）。ファンのサイトには、1個で +20 の Exotic のヒューズが載っています（
        <S s={SRC.infoExotic}>robrun.info</S>）。これが赤いヒューズのことかは、まだ確かめていません。
      </p>

      <h3 className={h3}>警報（防御は増えず、襲われたことを知らせる）</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>種類</th>
              <th className={th}>誰に知らせるか</th>
              <th className={th}>研究</th>
              <th className={th}>買う値段</th>
            </tr>
          </thead>
          <tbody>
            {alarms.map((a) => (
              <tr key={a.id} className="border-b border-line-soft">
                <td className="py-2 pr-3 text-fog">{sh(a.id).ja}</td>
                <td className="py-2 pr-3 text-fog-dim">{a.who}</td>
                <td className={td}>{money(sh(a.id).research)}</td>
                <td className={td}>{money(sh(a.id).price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}・バージョン {VERSION}。セキュリティパネルの警報の枠（3つ）に差します。アンコモンの研究には刑期 {sh('location_alarm_1').jail}{' '}
          年が要ります。
        </span>
      </p>

      <h3 className={h3}>フェンス（区画のまわりを囲む）</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>種類</th>
              <th className={th}>防御の点</th>
              <th className={th}>ヒューズの枠</th>
              <th className={th}>研究</th>
              <th className={th}>買う値段</th>
            </tr>
          </thead>
          <tbody>
            {fences.map((f) => (
              <tr key={f.id} className="border-b border-line-soft">
                <td className="py-2 pr-3 text-fog">{sh(f.id).ja}</td>
                <td className={td}>{ST(f.st).base}</td>
                <td className={td}>{ST(f.st).slots}</td>
                <td className={td}>{money(sh(f.id).research)}</td>
                <td className={td}>{money(sh(f.id).price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}・バージョン {VERSION}。値はこのサイトのデコーダー計算と Shipments の費用のツールと同じものです。
        </span>
      </p>
      <p className="mt-3">
        公式は、フェンスは侵入を難しくするだけで完全には守れない（空を飛ぶ乗り物もある）、車でフェンスを越えても建物の中には入れない、と答えています（
        <S s={SRC.newsFaq2}>公式・11月13日</S>）。
      </p>
      <p className="mt-3">
        12月18日のアップデートで、フェンスに付ける「Electrified Barbed Wire」（電気の流れる有刺鉄線）が加わりました。フェンスのセキュリティパネルの Special
        Modules の、警報の3つの枠の下にある枠に差すと、塀の上に有刺鉄線が張られます。乗り越えようとした人はダメージを受けて遅くなり、持ち主でも触れると気絶することがあります。
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          2026-12-18・バージョン 0.7.4.4083。LV3 のコンクリート塀は、これまでバンの屋根からジャンプすれば越えられましたが、アップデートの後は越えられなくなっていました。付け方の画面と、乗り越えようとした動画は
          <Link href="/rob-run/news/christmas-update#barbed-wire" className="mx-1 text-lamp underline">
            クリスマスのアップデートの記事
          </Link>
          にあります。
        </span>
      </p>
    </>
  );
}

function Body() {
  const dl = DECODERS.legendary;
  const s = ST('small-house');
  const smallTop = s.base + s.slots * FUSES.legendary.points;
  return (
    <>
      <div className="rounded border border-line bg-night-deep p-4 text-sm leading-relaxed">
        <p className="font-bold text-fog">先に答え</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
          <li>家を置くには、入植地（Settlement）の区画を借ります。最初の家はトレーラーです。</li>
          <li>次の家はスモールハウス（Small House）。豪邸（Mansion）はまだゲームに無く、ファイルから見つかっただけです。</li>
          <li>家はヒューズで固めます。デコーダーで防御の点を0まで削られると、一時的に中に入られます。</li>
          <li>7日ごとのワイプで、区画・家・現金は消えます。銀行口座のお金はワイプまで盗まれませんが、ワイプでは同じように消えます。</li>
        </ul>
        <p className="mt-3 text-xs text-fog-mute">
          Kefir の公式のヘルプと Steam のお知らせを読み、値段・防御の点・枠の数などは運営者がゲーム内で確かめました（確認済み・{VERIFIED}・バージョン {VERSION}
          ）。公式の説明から引いたところには「公式」と書いています。画像は自分のスクショで、名前と Windows の表示はぼかしています。
        </p>
      </div>

      <h2 id="buy" className={h2}>家の買い方（区画を借りてトレーラーを置く）</h2>
      <p>
        家は、オーナーのいる入植地（Settlement）の空いた区画に置きます。区画の横にある看板で家賃を払うと、その区画が自分のものになります（
        <S s={SRC.helpPlot}>公式のヘルプ</S>）。レベル2・3の地区の区画を借りるには、Black Market で買う書類（土地の権利書）が要ります。
      </p>
      <Shot src="plot-sign" alt="砂漠の区画の FOR RENT の看板。LAND PLOT と Rent が出ている画面" caption="空いた区画の看板。近づくと LAND PLOT の Rent が出ます。" />
      <p className="mt-3">
        11月4日のアップデートで、ティア1の入植地と土地の家賃は、現金ではなく書類で払う形に変わりました（
        <S s={SRC.newsFirst}>公式</S>）。Black Market の CONSTRUCTION には、家賃に使う RENT の書類（土地の権利書）が並んでいます。
      </p>
      <p className="mt-3">
        区画を借りるとトレーラーを置けます。トレーラーは Black Market の CONSTRUCTION で {money(TRAILER.price)} で売られていて、研究（UNLOCK）は要りません。
      </p>
      <p className="mt-3">
        区画は1人1つまでで、新しい区画を借りると中身ごと引っ越しになります（確認済み・{VERIFIED}）。公式も、拠点はいつでも中身ごと引っ越せると書いています（
        <S s={SRC.newsBase}>公式・10月16日</S>）。区画を借りる前は、Lenny のモーテルで寝泊まりする段階です（<S s={SRC.newsPyramid}>公式・10月28日</S>）。
      </p>

      <h2 id="price" className={h2}>家の値段と種類（トレーラーとスモールハウスの比較）</h2>
      <HouseTable />
      <p className="mt-3 text-xs text-fog-mute">
        どの値も運営者がゲーム内で確かめたものです（{VERIFIED}・バージョン {VERSION}）。いちばん固くしたときの守りは、防御の点＋ヒューズの枠×
        {FUSES.legendary.points} で出した計算の値です。汚れた金の上限は 11月4日のアップデートで上がりました（<S s={SRC.newsFirst}>公式</S>）。
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Shot
          src="price-trailer"
          alt="Black Market の CONSTRUCTION。TRAILER の札と $10.000 の値段"
          w={1180}
          h={850}
          caption={`トレーラーは ${money(TRAILER.price)}。`}
        />
        <Shot
          src="price-small-house"
          alt="Black Market の CONSTRUCTION の LEVEL 2 ITEMS。SMALL HOUSE の札に PRICE $600.000、商品に UNLOCK: $200.000"
          w={1180}
          h={850}
          caption={`スモールハウスは LEVEL 2 ITEMS にあり、研究 ${money(SMALL.research)}・値段 ${money(SMALL.price)}。`}
        />
      </div>
      <p className="mt-4">
        スモールハウスの次の家として、豪邸（Mansion）がゲームのファイルから見つかっています。値段は $1,500,000 とされていますが、まだゲームに無く、Kefir も発表していません。詳しくは
        <Link href="/rob-run/news/mansion-crypto-farm-leak" className="mx-1 text-lamp underline">
          豪邸とクリプトファームのリーク情報
        </Link>
        にまとめています。
      </p>

      <h2 id="inside" className={h2}>家でできること</h2>
      <p>
        公式のお知らせによると、家にははじめからノートPC・救急箱・棚がいくつかあり、ほかの家具や作業台は自分で置きます。建物も家具も、持ち物からアイテムとして置きます。死んだときは家から復活します（
        <S s={SRC.newsBase}>公式・10月16日</S>）。救急箱（First Aid Cabinet）をほかの建物にも置くと、そこからも復活できます。使い方は
        <Link href="/rob-run/guides/first-aid-cabinet" className="mx-1 text-lamp underline">
          First Aid Cabinet の記事
        </Link>
        に書いています。
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-line-strong">
        <li>
          洗浄デスク: 盗んだお金を洗って銀行口座に入れる台です。口座の作り方は
          <Link href="/rob-run/guides/bank-account" className="mx-1 text-lamp underline">
            銀行口座の作り方
          </Link>
          、洗い方とかかる時間は
          <Link href="/rob-run/guides/laundering" className="mx-1 text-lamp underline">
            資金洗浄のやり方
          </Link>
          に書きました。
        </li>
        <li>盗品を置いておけます。ただし、家に置いた物は襲撃で取られることがあります（<S s={SRC.helpLoot}>公式のヘルプ</S>）。</li>
        <li>
          区画には、ガレージ・栽培室・倉庫などの建物も足せます。栽培室の収穫の時刻は
          <Link href="/rob-run/tools/grow" className="mx-1 text-lamp underline">
            大麻の栽培タイマー
          </Link>
          で出せます。
        </li>
      </ul>
      <Shot src="trailer-inside" alt="トレーラーの中。手前にベッドと棚、奥の窓の下に机がある" caption="トレーラーの中。" />
      <Shot
        src="small-house-inside"
        alt="スモールハウスの中。奥に台所、右の机に札束が積まれている"
        w={1198}
        h={676}
        caption="スモールハウスの中。トレーラーより部屋が広く、台所や奥の部屋があります。"
      />

      <h2 id="upgrade" className={h2}>家を強化する（セキュリティのヒューズ・警報・フェンス）</h2>
      <p>
        家を守る手段は、セキュリティシステムにヒューズを差すことと、警報で仲間に襲撃を知らせることです（<S s={SRC.helpProtect}>公式のヘルプ</S>
        ）。建物ごとにセキュリティパネルがあり、その建物の防御の点は「もとの防御の点＋差したヒューズの点の合計」です。
      </p>
      <Shot src="panel" alt="トレーラーの外壁に付いたセキュリティパネル。上に家と盾の印" caption="トレーラーの外壁のセキュリティパネル。" />
      <Shot
        src="security-system"
        alt="SECURITY SYSTEM の画面。防御の点 8、Defense Improvement の9枠にヒューズが3つ、Special Modules の3枠に警報が1つ"
        h={783}
        caption="パネルを開いた画面。トレーラーのもとの防御 5 に、アンコモンのヒューズ3個（+1ずつ）で 8。下の Special Modules が警報の枠です。"
      />
      <UpgradeTables />

      <h2 id="raid" className={h2}>レイドの仕組みと守り方</h2>
      <p>
        ほかのプレイヤーは、家のセキュリティパネルにデコーダーを付けて防御の点を削ります。0になると、その建物のドアが一時的に開き、中に入られます。持ち主はパネルを修理して締め出せます（
        <S s={SRC.helpRaid}>公式のヘルプ</S>）。
      </p>
      <p className="mt-3">
        たとえばスモールハウスの全部の枠にレジェンダリーのヒューズを差すと、防御の点は {smallTop} になります。これを破るには、レジェンダリーのデコーダー（1個で −{dl.points}）が{' '}
        {Math.ceil(smallTop / dl.points)} 個要り、1個 {INSTALL_SECONDS} 秒で付けるので、1人で約 {Math.round((Math.ceil(smallTop / dl.points) * INSTALL_SECONDS) / 60)}{' '}
        分かかる計算です（1人で付け続けたときの推定）。ほかの組み合わせは
        <Link href="/rob-run/tools/decoder" className="mx-1 text-lamp underline">
          デコーダー計算
        </Link>
        で出せます。
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-line-strong">
        <li>
          留守のあいだの襲撃（オフラインレイド）を止める仕組みについて、公式の答えは「主な守りは拠点を強くすること」です（<S s={SRC.newsFaq}>公式・10月2日</S>
          ）。襲撃できない時間帯がある、という情報は見つかりませんでした。
        </li>
        <li>デコーダーは店では買えません（<S s={SRC.newsFaq}>公式・10月2日</S>）。</li>
        <li>
          洗ったあとのお金（銀行口座のお金）は盗まれません。現金は盗まれたり没収されたりします（<S s={SRC.helpMoney}>公式のヘルプ</S>
          ）。洗う前のお金を家に貯めすぎないのが、いちばん分かりやすい守り方です。
        </li>
        <li>
          家を丸ごと消すには、とても珍しいアイテムが要り、それを使われると家具・建物・中の車まで取られる、と公式は答えていました（<S s={SRC.newsFaq}>公式・10月2日</S>
          ）。12月18日のアップデートで、家を丸ごと奪える Eviction Right が、また物々交換で手に入るようになりました。交換に要るデコーダーは前より多く、立ち退きにかかる時間も長くなっています。どちらも何個・何分かは公式に書かれていません（
          <S s={SRC.newsXmas}>公式・12月18日</S>）。交換の条件と使い方は
          <Link href="/rob-run/guides/eviction-right" className="mx-1 text-lamp underline">
            Eviction Right の記事
          </Link>
          にまとめています。
        </li>
        <li>
          家にレイドブロックがかかっている間に自首すると、家の中身が戦利品として落ちることがあり、その値打ちは刑期に数えられません。レイドブロックの間は、値打ちのある持ち物を壊すこともできません（
          <S s={SRC.newsXmas}>公式・12月18日</S>）。
        </li>
        <li>
          突破されたあとのロックは7分、パネルの修理は7秒です（確認済み・{VERIFIED}）。
        </li>
      </ul>

      <h2 id="share" className={h2}>家を仲間と共有する</h2>
      <p>
        パーティ（最大3人）を組んでいる仲間なら、家に自由に出入りできます（確認済み・{VERIFIED}）。人ごとに権限を分ける設定はありません。クランの仲間に家の権限が付くかは、まだ確かめていません。クランに関係するのは、持ち主とクランに知らせるレジェンダリーの警報です。
      </p>

      <h2 id="wipe" className={h2}>ワイプで家はどうなる</h2>
      <p>
        7日ごとのワイプ（Federal Raid）で、区画・拠点・武器・現金は消え、刑期と権威（authority）に変わります。服などの見た目・名前・チュートリアルの進み具合・設定・ためた刑期は残ります（
        <S s={SRC.helpWipe}>公式のヘルプ</S>）。次のワイプまでの時間は
        <Link href="/rob-run/tools/wipe" className="mx-1 text-lamp underline">
          ワイプの残り時間
        </Link>
        で確かめられます。
      </p>

      <h2 id="opinion" className={h2}>運営者（そうし）が実際にプレイしてみての見解</h2>
      <p>
        トレーラーからスモールハウスにするまでは、特別な理由がない限りヒューズは買わなくていいと思います。スモールハウスにしたら、LV3にいくまでには紫ヒューズで満タンにしたいです（家に置くものや重要なものが少ない場合には、施設にヒューズを使うか、使わなくてよいです）。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
