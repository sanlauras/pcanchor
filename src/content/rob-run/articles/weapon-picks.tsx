import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { ITEM_IMAGE_CREDIT } from '../collections';
import {
  dps,
  emptySeconds,
  HEAD_MULTIPLIER,
  headDps,
  shopOf,
  statOf,
  sustainedDps,
  type Weapon,
  WEAPON_BY_ID,
  weaponClass,
  weaponImage,
  WEAPONS,
  OPERATOR_CHECK,
} from '../weapons';
import { withNick } from '../weapon-nicknames';

/*
 * 記事「遊び方・場面ごとの武器の選び方」（2026-12-14・下書き）。
 * ユーザーの要望: 性能比較表を作ったあと、どんな遊び方の人にどの武器が合うか、どんな場面で強いかを書きたい。
 * 同日「ショットガンは粒が同時に出て小さいダメージが出やすい、など武器の特徴と実際の戦闘を想定して」→ 粒の図・リロード込み DPS・
 *   取り出す／のぞく速度・サブのピストル・Mk2 ののぞく速度を足した。
 * 同日「画像を使ってもっとわかりやすく」→ 早見表・距離の図・DPS の図・Mk3 の装弾数の図と、表に武器の画像を足した。
 * 画像は許可を得た武器の切り抜きだけ（CLAUDE.md ルール8 の例外）。図は CSS で自前に描く（生成画像は使わない）。
 * 数字はすべて weapons.ts から出す（手で書かない）。画面に出る値（ダメージ・連射・装弾数・リロード・値段）は 2026-12-18 に確認済みにした。
 * 構える秒数・距離などは未確認のまま。出典は表のページにある。
 * meta.sources は画面で「公式」と出るので、ここには入れない（コミュニティの出典は表のページに置いた）。
 *
 * 同日、運営者（そうし）の感想6つを受け取り、それを軸に節を組み直した（ワイプ直後の AK・KL-545 の Mk3・Vector と ASVAL の選び分け・
 *   サブウェポン・ショットガンは研究しなくていい・DRM-14 は嫌がらせ用と入手場所・Mk3 まで上げる）。感想の箱は消した。
 *   ルーティーベイの $16,000 は運営者がゲーム内で見た値（ROOTY_BAY_AK）。武器名には通称をかっこで添える（weapon-nicknames.ts）。
 * 2026-12-15 に運営者が記事を読んで確かめ、published にした。英語の記事はまだ無い。
 */

const meta: RobRunArticle = {
  slug: 'weapon-picks',
  section: 'guides',
  title: 'ROB RUN の武器の選び方｜ワイプ直後の AK から Vector・ASVAL の選び方まで',
  summary: 'ワイプ直後の動き、研究の順番、遊び方ごとのおすすめを、数字と実際に遊んだ感想から',
  description:
    'ROB RUN（ロブラン）の武器の選び方。ワイプ直後にルーティーベイで KL-545（AK）を買う動き、ティア2での Mk3、AP Scalar（Vector）と SR Reaper（ASVAL）の選び分け、サブウェポン、ショットガンと DRM-14 の扱いを、DPS やリロード込み DPS の数字と運営者の感想でまとめました。',
  publishedAt: '2026-12-15',
  updatedAt: '2026-12-15',
  status: 'published',
  sources: [],
  // 表紙: 運営者のスクショ（Black Market の武器の棚・ゲーム 0.7.3.4079・2026-12-14）
  image: '/rob-run/guides/weapon-picks/black-market.webp',
  ogImage: '/og/rob-run/weapon-picks-cover.jpg',
};

const h2 = 'mt-14 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';
const figCap = 'mt-2 text-xs leading-relaxed text-fog-mute';

const w = (id: string) => WEAPON_BY_ID.get(id)!;
/** 名前に通称を添える（例: KL-545（AK）） */
const nm = (id: string) => withNick(w(id).en, id);
const v = (id: string, key: Parameters<typeof statOf>[1]) => statOf(w(id), key)!.value;
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const price = (id: string) => {
  const s = shopOf(w(id));
  return s ? money(s.price) : '買えない';
};
const research = (id: string) => {
  const s = shopOf(w(id));
  return s ? (s.research ? money(s.research) : '無料') : '—';
};

/** ルーティーベイの武器ショップでの KL-545 の値段。運営者（そうし）がゲーム内で見た値（2026-12-14）。表の出典には無い */
const ROOTY_BAY_AK = 16000;

/** 図に出す武器: 各型の最初の1丁（LM 249 は Mk2 しか無いのでそれ） */
const BASE = WEAPONS.filter((x) => x.mk === 1 || x.id === 'lmg_m2');

/** 武器の切り抜き（レア度の色の地） */
function Gun({ id, size = 'md' }: { id: string; size?: 'sm' | 'md' }) {
  const x = w(id);
  return (
    <span
      data-rarity={x.rarity}
      className={`loot-mat inline-flex shrink-0 items-center justify-center rounded ${size === 'sm' ? 'h-8 w-16' : 'h-10 w-20'}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={weaponImage(id)} alt="" loading="lazy" className="max-h-[80%] max-w-[88%]" />
    </span>
  );
}

/** 早見表: 場面・候補（画像）・見る数字 */
function QuickTable() {
  const rows: { scene: string; href: string; ids: string[]; look: string }[] = [
    { scene: 'ワイプ直後', href: '#start', ids: ['kl545_m1'], look: `ルーティーベイで ${money(ROOTY_BAY_AK)}` },
    { scene: '序盤〜中盤', href: '#ak', ids: ['kl545_m3'], look: 'ティア2の家に移ったら Mk3 に' },
    { scene: '1人でも攻める', href: '#fight', ids: ['apscalar_m1'], look: '連射と DPS で押し切る' },
    { scene: 'トリオ・有利な位置から', href: '#fight', ids: ['srreaper_m1'], look: '距離が長い' },
    { scene: 'サブウェポン', href: '#sidearm', ids: ['lbr44_m1', 'vulture50_m1'], look: '紫以上から強い' },
    { scene: 'すぐ近く', href: '#close', ids: ['tag12k_m1'], look: '基本は研究しなくていい' },
    { scene: '遠く', href: '#far', ids: ['drm14_m1'], look: '嫌がらせ用' },
  ];
  return (
    <table className="mt-4 w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-line text-xs text-fog-mute">
          <th className="py-2 pr-3 font-normal">場面</th>
          <th className="py-2 pr-3 font-normal">候補</th>
          <th className="hidden py-2 font-normal sm:table-cell">ひとこと</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.scene} className="border-b border-line-soft align-top">
            <th scope="row" className="py-3 pr-3 font-normal">
              <a href={r.href} className="text-fog hover:text-lamp">
                {r.scene}
              </a>
              <span className="mt-1 block text-xs text-fog-mute sm:hidden">{r.look}</span>
            </th>
            <td className="py-3 pr-3">
              <ul className="flex flex-wrap gap-x-3 gap-y-2">
                {r.ids.map((id) => (
                  <li key={id} className="flex items-center gap-2">
                    <Gun id={id} size="sm" />
                    <span className="text-xs whitespace-nowrap text-fog">{nm(id)}</span>
                  </li>
                ))}
              </ul>
            </td>
            <td className="hidden py-3 text-xs text-fog-dim sm:table-cell">{r.look}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 横棒の図の1行（画像・名前・棒・数字） */
function BarRow({ x, children, value }: { x: Weapon; children: React.ReactNode; value: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[64px_84px_minmax(0,1fr)] items-center gap-x-2 py-1 sm:grid-cols-[64px_128px_minmax(0,1fr)]">
      <Gun id={x.id} size="sm" />
      <span className="min-w-0 text-xs leading-tight">
        <span className="block text-fog">{nm(x.id)}</span>
        <span className="block truncate text-[11px] text-fog-mute">{weaponClass(x.cls).ja}</span>
      </span>
      <span className="flex min-w-0 items-center gap-2">
        {children}
        <span className="shrink-0 font-mono text-xs text-fog tabular-nums">{value}</span>
      </span>
    </li>
  );
}

/** 図1: 全ダメージが届く距離（各型の最初の1丁） */
function RangeChart() {
  const list = [...BASE].sort((a, b) => v(b.id, 'range') - v(a.id, 'range'));
  const max = Math.max(...list.map((x) => v(x.id, 'range')));
  return (
    <figure className="mt-5">
      <ul>
        {list.map((x) => (
          <BarRow key={x.id} x={x} value={v(x.id, 'range')}>
            <span className="h-2.5 bg-lamp" style={{ width: `${(v(x.id, 'range') / max) * 100}%` }} />
          </BarRow>
        ))}
      </ul>
      <figcaption className={figCap}>
        図1
        全ダメージが届く距離。これより遠いとダメージが落ちます。出典に単位が無いので、長い・短いを比べるためだけに見てください。各型の
        Mk1（LM 249 は Mk2）。
      </figcaption>
    </figure>
  );
}

/** 図2: DPS（体）と頭に当て続けたときの DPS */
function DpsChart() {
  const list = [...BASE].sort((a, b) => dps(b) - dps(a));
  const max = Math.max(...list.map(headDps));
  return (
    <figure className="mt-5">
      <ul>
        {list.map((x) => (
          <BarRow
            key={x.id}
            x={x}
            value={
              <>
                {dps(x)}
                <span className="hidden text-fog-mute sm:inline"> / {headDps(x)}</span>
              </>
            }
          >
            <span className="flex h-2.5 min-w-0 flex-1">
              <span className="h-full bg-lamp" style={{ width: `${(dps(x) / max) * 100}%` }} />
              <span className="h-full bg-lamp/35" style={{ width: `${((headDps(x) - dps(x)) / max) * 100}%` }} />
            </span>
          </BarRow>
        ))}
      </ul>
      <figcaption className={figCap}>
        図2 DPS。濃い所が体に当て続けたとき、薄い所までが頭に当て続けたとき（{HEAD_MULTIPLIER}
        倍）。パソコンの幅では数字を「体 / 頭」で出しています。ショットガンは{v('tag12k_m1', 'pellets')}
        粒が全部当たった場合です。
      </figcaption>
    </figure>
  );
}

/** 図5: Mk1 → Mk3 の装弾数 */
function MagChart({ pairs }: { pairs: [string, string][] }) {
  const max = Math.max(...pairs.map(([, m3]) => v(m3, 'magazine')));
  return (
    <figure className="mt-5">
      <ul className="space-y-2">
        {pairs.map(([m1, m3]) => (
          <li
            key={m1}
            className="grid grid-cols-[64px_84px_minmax(0,1fr)] items-center gap-x-2 sm:grid-cols-[64px_128px_minmax(0,1fr)]"
          >
            <Gun id={m3} size="sm" />
            <span className="text-xs leading-tight text-fog">{nm(m1)}</span>
            <span className="space-y-1">
              {[m1, m3].map((id) => (
                <span key={id} className="flex items-center gap-2">
                  <span className="w-8 shrink-0 text-[11px] text-fog-mute">{w(id).mk === 1 ? 'Mk1' : 'Mk3'}</span>
                  <span
                    className={`h-2 ${w(id).mk === 1 ? 'bg-fog-mute' : 'bg-lamp'}`}
                    style={{ width: `${(v(id, 'magazine') / max) * 75}%` }}
                  />
                  <span className="font-mono text-xs text-fog tabular-nums">{v(id, 'magazine')}</span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className={figCap}>図5 Mk1 と Mk3 の装弾数。DPS は同じで、マガジンが大きくなります。</figcaption>
    </figure>
  );
}

type Col =
  | 'dps'
  | 'sustained'
  | 'damage'
  | 'rpm'
  | 'magazine'
  | 'empty'
  | 'reload'
  | 'aim'
  | 'draw'
  | 'range'
  | 'size'
  | 'price';

/** 場面ごとの比べ表。数字は表のデータから。スマホでは横に動かせる */
function Compare({ ids, cols }: { ids: string[]; cols: Col[] }) {
  const head: Record<Col, string> = {
    dps: 'DPS',
    sustained: 'リロード込み',
    damage: 'ダメージ',
    rpm: '連射',
    magazine: '装弾数',
    empty: '撃ち切り',
    reload: 'リロード',
    aim: 'のぞく',
    draw: '取り出す',
    range: '距離',
    size: '大きさ',
    price: '値段',
  };
  const cell = (id: string, c: Col) => {
    switch (c) {
      case 'dps':
        return String(dps(w(id)));
      case 'sustained': {
        const s = sustainedDps(w(id));
        return s === undefined ? '—' : String(s);
      }
      case 'empty':
        return `${emptySeconds(w(id))}秒`;
      case 'reload':
      case 'aim':
      case 'draw':
        return `${v(id, c)}秒`;
      case 'size':
        return w(id).extra.size.replace('x', '×');
      case 'price':
        return price(id);
      case 'damage':
        return w(id).cls === 'shotgun' ? `${v(id, 'damage')}×${v(id, 'pellets')}` : String(v(id, 'damage'));
      default:
        return v(id, c).toLocaleString('en-US');
    }
  };
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[440px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 font-normal">武器</th>
            {cols.map((c) => (
              <th key={c} className="py-2 pl-3 text-right font-normal whitespace-nowrap">
                {head[c]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ids.map((id) => (
            <tr key={id} className="border-b border-line-soft">
              <td className="py-2">
                <span className="flex items-center gap-2">
                  <Gun id={id} size="sm" />
                  <span className="whitespace-nowrap text-fog">{nm(id)}</span>
                </span>
              </td>
              {cols.map((c) => (
                <td key={c} className="py-2 pl-3 text-right font-mono whitespace-nowrap text-fog tabular-nums">
                  {cell(id, c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 図: ショットガンの粒が何粒当たるかで、1発のダメージがどう変わるか（当たる粒の数は例） */
function PelletFigure() {
  const id = 'tag12k_m1';
  const n = v(id, 'pellets');
  const d = v(id, 'damage');
  const cases = [
    { hit: n, label: '目の前で全部当たる' },
    { hit: Math.ceil(n / 2), label: '少し離れて半分ほど' },
    { hit: 2, label: '遠い・端がかすめる' },
  ];
  return (
    <figure className="mt-5">
      <ul className="space-y-3">
        {cases.map((c) => (
          <li
            key={c.hit}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[150px_minmax(0,1fr)_auto]"
          >
            <span className="col-span-2 text-xs text-fog-dim sm:col-span-1">{c.label}</span>
            <span className="flex flex-wrap gap-1" aria-label={`${n}粒のうち${c.hit}粒が当たる`}>
              {Array.from({ length: n }, (_, i) => (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full ${i < c.hit ? 'bg-lamp' : 'border border-line-strong'}`}
                />
              ))}
            </span>
            <span className="font-mono text-sm text-fog tabular-nums">
              {c.hit * d}
              <span className="ml-1 text-xs text-fog-mute">（頭 {c.hit * d * HEAD_MULTIPLIER}）</span>
            </span>
          </li>
        ))}
      </ul>
      <figcaption className={figCap}>
        図3 TAG-12K の1発（{n}粒・1粒 {d}
        ）のうち、何粒当たるかでダメージがどう変わるか。粒の数はかけ算の例で、何メートル離れると何粒当たるかはまだ確かめていません。
      </figcaption>
    </figure>
  );
}

/** 図: 撃ち始めるまでの秒（取り出す＋のぞく）。種類ごとの代表 */
function ReadyChart() {
  const ids = ['dp9_m1', 'vulture50_m1', 'apscalar_m1', 'mc10_m1', 'tag12k_m1', 'tag12k_m2', 'kl545_m1', 'drm14_m1'];
  const total = (id: string) => Math.round((v(id, 'draw') + v(id, 'aim')) * 100) / 100;
  const list = [...ids].sort((a, b) => total(a) - total(b));
  const max = Math.max(...list.map(total));
  return (
    <figure className="mt-5">
      <ul>
        {list.map((id) => (
          <BarRow key={id} x={w(id)} value={`${total(id)}秒`}>
            <span className="flex h-2.5 min-w-0 flex-1">
              <span className="h-full bg-fog-mute" style={{ width: `${(v(id, 'draw') / max) * 85}%` }} />
              <span className="h-full bg-lamp" style={{ width: `${(v(id, 'aim') / max) * 85}%` }} />
            </span>
          </BarRow>
        ))}
      </ul>
      <figcaption className={figCap}>
        図4 武器を持ち替えてから、照準をのぞき込むまでの秒。灰色が取り出す時間、明るい色がのぞく時間です。
      </figcaption>
    </figure>
  );
}

function Body() {
  const P = v('tag12k_m1', 'pellets');
  const pelletDmg = v('tag12k_m1', 'damage');
  const kl3 = shopOf(w('kl545_m3'))!;
  return (
    <>
      <p>
        ROB RUN の武器を、どの順で研究して、どんな遊び方の人が何を持つといいかをまとめました。数字は
        <Link href="/rob-run/items/weapons" className={`mx-1 ${link}`}>
          武器の性能比較表
        </Link>
        と同じもので、ダメージ・連射・装弾数・リロード・値段は運営者がゲーム内の画面で見て確かめた値です（確認済み・確認日 {OPERATOR_CHECK.date}
        ）。構える秒数や距離のような画面に出ない値は、ほかのサイトを手がかりにした未確認の値です。そこに、運営者が実際に遊んで感じたことを足しています。武器名のあとのかっこは、プレイヤーのあいだでよく使われる呼び名です。
      </p>

      <QuickTable />

      <h2 id="overview" className={h2}>まず2つの図で全体を見る</h2>
      <p>
        下の図は各型の最初の1丁を、全ダメージが届く距離の長い順に並べたものです。上のほうのライフルは遠くでも、下のショットガンは目の前でしか本来のダメージが出ません。
      </p>
      <RangeChart />
      <p className="mt-6">
        次は DPS の高い順です。いちばん上はショットガンですが、これは{P}
        粒が全部当たったときの数字で、距離の図でいちばん下にいた武器でもあります。
      </p>
      <DpsChart />

      <h2 id="start" className={`${h2} scroll-mt-28`}>
        ワイプ直後: ルーティーベイで {nm('kl545_m1')} を買う
      </h2>
      <p>
        ワイプのあとにいちばん強い動きは、素手でお金を少し集めて、ルーティーベイの武器ショップで {nm('kl545_m1')} を{' '}
        {money(ROOTY_BAY_AK)}{' '}
        で買うことです。研究を待たずに、ワイプから5分もかからずアサルトライフルを持てるのが強みで、ここで AK
        を持っていれば、警察にもほかのクリミナルにもまず負けません。
      </p>
      <p className="mt-4">
        研究したあとに自分の店で買う値段は {price('kl545_m1')}（研究費 {research('kl545_m1')}
        ）なので、ルーティーベイの値段は高めですが、研究の前から持てることのほうが大きいです。
      </p>

      <h2 id="ak" className={`${h2} scroll-mt-28`}>
        序盤から中盤: {nm('kl545_m1')} を Mk3 まで
      </h2>
      <p>
        {nm('kl545_m1')} は序盤から中盤まで、ずっと使えます。とくに強いのはティア{kl3.tier}
        の家に引っ越したあとで、研究費 {money(kl3.research)} で Mk3 に上げられます。装弾数が {v('kl545_m1', 'magazine')}{' '}
        → {v('kl545_m3', 'magazine')} に増え、紫（エピック）の武器と比べても DPS
        の差は小さく、マガジンの大きさでははっきり上です。リロードまで入れた DPS では、紫の2丁の Mk1 を上回ります。
      </p>
      <Compare
        ids={['kl545_m3', 'rc556_m1', 'starh_m1']}
        cols={['dps', 'sustained', 'magazine', 'empty', 'range', 'price']}
      />
      <p className="mt-4">
        {price('kl545_m3')} で買える武器がこの性能なので、ティア{kl3.tier}の家に引っ越した段階で Mk3
        の研究を済ませておくのがおすすめです。
      </p>

      <h2 id="fight" className={`${h2} scroll-mt-28`}>
        {nm('apscalar_m1')} と {nm('srreaper_m1')}、どちらを研究するか
      </h2>
      <p>
        ティア3でいちばん悩むのがこの2丁です。決め手は遊び方です。1人でも自分から戦いに行く人は {nm('apscalar_m1')}
        、ふだんトリオで遊んでいる人や、有利な位置を取ってから戦うのが得意な人は {nm('srreaper_m1')} が合います。
      </p>
      <Compare
        ids={['apscalar_m1', 'srreaper_m1']}
        cols={['dps', 'sustained', 'magazine', 'empty', 'aim', 'range', 'price']}
      />
      <p className="mt-4">
        数字で見ると、{nm('apscalar_m1')} は連射が {v('apscalar_m1', 'rpm').toLocaleString('en-US')}発/分 で DPS が{' '}
        {dps(w('apscalar_m1'))} あり、のぞく速度も {v('apscalar_m1', 'aim')}{' '}
        秒と速めです。曲がり角や建物の中で、こちらから詰めて先に撃ち勝つ形に向いています。そのかわりマガジン
        {v('apscalar_m1', 'magazine')}発を {emptySeconds(w('apscalar_m1'))} 秒で撃ち切り、全ダメージ距離も{' '}
        {v('apscalar_m1', 'range')} と短めです。
      </p>
      <p className="mt-4">
        {nm('srreaper_m1')} は全ダメージ距離が {v('srreaper_m1', 'range')} と {nm('apscalar_m1')}{' '}
        の2倍ほどあり、位置を取って少し離れた相手を撃つ形に向きます。リロードまで入れた DPS は{' '}
        {sustainedDps(w('apscalar_m1'))} と {sustainedDps(w('srreaper_m1'))}{' '}
        でほとんど同じなので、差が出るのは距離と、最初の数秒で押し切れるかどうかです。
      </p>
      <p className="mt-4">
        店で買えない PDW90 はマガジンが {v('pdw90_m1', 'magazine')} 発、LM 249 Mk2 は {v('lmg_m2', 'magazine')}{' '}
        発あります。LM 249 Mk2 はリロードが {v('lmg_m2', 'reload')} 秒と長いものの、1本撃ち切るまでに{' '}
        {emptySeconds(w('lmg_m2'))} 秒あるので、リロード込みでも {sustainedDps(w('lmg_m2'))} と高いままです。
      </p>
      <Compare ids={['pdw90_m1', 'lmg_m2']} cols={['dps', 'sustained', 'magazine', 'empty', 'reload', 'range']} />

      <h2 id="sidearm" className={`${h2} scroll-mt-28`}>
        サブウェポンは紫から強い
      </h2>
      <p>
        サブウェポン（ピストル）は、紫（エピック）以上のレア度から一気に強くなります。とくに {nm('apscalar_m1')}{' '}
        を持っている人は、サブで中距離・遠距離を受け持てるようになるので、早めに研究しておきたいところです。LBR-44
        は全ダメージ距離が {v('lbr44_m1', 'range')}、Vulture 50 は {v('vulture50_m1', 'range')} で、{nm('apscalar_m1')}
        （{v('apscalar_m1', 'range')}）より遠くまで届きます。
      </p>
      <Compare
        ids={['dp9_m1', 'lbr44_m1', 'vulture50_m1']}
        cols={['damage', 'dps', 'magazine', 'draw', 'range', 'price']}
      />
      <p className="mt-4">
        撃ち合いの途中で弾が切れたときにも役に立ちます。マガジンを替える銃のリロードはどれも2秒以上かかります（
        {nm('kl545_m1')} で {v('kl545_m1', 'reload')} 秒）が、ピストルに持ち替えるだけなら {v('dp9_m1', 'draw')}{' '}
        秒です。鞄の中でも {w('dp9_m1').extra.size.replace('x', '×')} マスしか取りません。
      </p>

      <h2 id="ready" className={`${h2} scroll-mt-28`}>
        先に撃ち始める: 取り出す速さとのぞく速さ
      </h2>
      <p>
        撃ち合いは、先に当て始めたほうが有利です。武器を持ち替えてから撃てるまでには、取り出す時間と照準をのぞく時間がかかり、ここは種類ではっきり分かれます。ピストルは
        DP-9 で {v('dp9_m1', 'draw')}＋{v('dp9_m1', 'aim')} 秒、アサルトライフルは {nm('kl545_m1')} で{' '}
        {v('kl545_m1', 'draw')}＋{v('kl545_m1', 'aim')}{' '}
        秒です。差は0.2秒ほどですが、曲がり角で出会ったときにはこの差がそのまま先に撃てるかどうかになります。
      </p>
      <ReadyChart />

      <h2 id="close" className={`${h2} scroll-mt-28`}>
        ショットガンは基本的に研究しなくていい
      </h2>
      <p>
        ショットガンは、基本的に研究しなくていいと思っています。近い距離でしか使えないうえ、カスダメ（ほんの少しのダメージ）が本当に出やすいからです。
      </p>
      <p className="mt-4">
        1回撃つと {P} 粒が同時に飛び、1粒のダメージは {pelletDmg} です。全部当たれば1発で {pelletDmg * P}{' '}
        になりますが、粒は広がりながら飛ぶので、相手が少し離れていたり、体の端にかかっただけだと何粒かしか当たりません。2粒なら{' '}
        {pelletDmg * 2} で、{nm('apscalar_m1')} の1発（{v('apscalar_m1', 'damage')}）とほとんど変わりません。
      </p>
      <PelletFigure />
      <p className="mt-4">
        全ダメージが届く距離は {v('harris500_m1', 'range')}〜{v('tag12k_m3', 'range')} しかなく、表の DPS
        の高さが出るのは、部屋の入口や階段の曲がり角のように相手が目の前に出てくる所だけです。
      </p>
      <Compare
        ids={['tag12k_m1', 'ordr12_m1', 'harris500_m1']}
        cols={['dps', 'damage', 'rpm', 'magazine', 'reload', 'range', 'price']}
      />
      <p className="mt-4">
        ORDR-12 と Harris 500 のリロードは、出典に {v('harris500_m1', 'reload')}{' '}
        秒とだけあり、1発込める時間なのか全部込める時間なのかが分かりません。TAG-12K の Mk1 は取り出すのに{' '}
        {v('tag12k_m1', 'draw')} 秒かかり、ほかの銃より遅めです（Mk2 で {v('tag12k_m2', 'draw')} 秒）。
      </p>

      <h2 id="far" className={`${h2} scroll-mt-28`}>
        DRM-14 は嫌がらせ用
      </h2>
      <p>
        DRM-14 は1発 {v('drm14_m1', 'damage')}（頭 {v('drm14_m1', 'damage') * HEAD_MULTIPLIER}）で、全ダメージ距離は
        {v('drm14_m1', 'range')}、Mk3 で {v('drm14_m3', 'range')}{' '}
        と全武器でいちばん長い武器です。ただ、遠くから相手に嫌がらせをする以外に使う場面は、ほとんどありません。1発ずつ撃つ形で
        DPS が低く、近づかれると撃ち負けます。
      </p>
      <Compare ids={['drm14_m1', 'drm14_m3']} cols={['damage', 'dps', 'magazine', 'aim', 'range', 'price']} />
      <p className="mt-4">
        DRM-14 は店のほかに、警察署でも手に入ります。金の鍵で入る部屋の奥に、ID
        カードで開ける鍵部屋があり、そこで赤武器と一緒に手に入ります。
      </p>

      <h2 id="mk3" className={h2}>長く使う武器は Mk3 まで</h2>
      <p>
        長く使う武器は、Mk3 まで研究するのがおすすめです。表の数字では、Mk2・Mk3
        にしても1発のダメージと連射は変わらず、DPS は同じです。Mk2 ではのぞく速度が速くなり（アサルトライフルなら{' '}
        {v('kl545_m1', 'aim')} → {v('kl545_m2', 'aim')} 秒）、Mk3
        では装弾数と全ダメージ距離が増えます。マガジンが大きくなると、弾切れで負けることがほとんどなくなります。
      </p>
      <MagChart
        pairs={[
          ['kl545_m1', 'kl545_m3'],
          ['srreaper_m1', 'srreaper_m3'],
          ['apscalar_m1', 'apscalar_m3'],
          ['drm14_m1', 'drm14_m3'],
        ]}
      />
      <p className="mt-4">
        撃ち切りまでの時間が延びるので、リロード込みの DPS も上がります（{nm('srreaper_m1')} で{' '}
        {sustainedDps(w('srreaper_m1'))} → {sustainedDps(w('srreaper_m3'))}）。研究の順番と費用は
        <Link href="/rob-run/tools/shipments" className={`mx-1 ${link}`}>
          Shipments 計画ツール
        </Link>
        で確かめられます。手持ちの武器を直したり Mk を上げたりする方法は、今はありません。ファイルから出た作業台の話は
        <Link href="/rob-run/news/weapon-table-leak" className={`mx-1 ${link}`}>
          Weapons Table のリークの記事
        </Link>
        に書いています。
      </p>

      <p className="mt-12 text-xs text-fog-mute">
        この記事の数字と図は、全{WEAPONS.length}
        丁の表から出しています（ルーティーベイの値段は運営者がゲーム内で見た値です）。値がゲーム内で確かめられたら、表と一緒にこの記事の数字も変わります。
        {ITEM_IMAGE_CREDIT}
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
