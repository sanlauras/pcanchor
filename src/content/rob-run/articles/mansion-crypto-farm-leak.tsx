import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { XPost } from '@/components/rob-run/XPost';
import { STRUCTURES } from '../decoder';
import { SHIPMENT_BY_ID, shipmentImage } from '../shipments';

/*
 * ニュース記事「豪邸とクリプトファームのリーク」（2026-12-17 公開）。
 * どちらもゲームに無く、Kefir も発表していない。ファンのサイトがゲームのファイルから取り出した値を、出どころごとに並べ直した記事。
 * - 値はどれも「コミュニティ情報・未確認」（CLAUDE.md ルール6）。各サイトのページで 2026-12-17 に読んだ。他サイトの文は写さない
 * - 画像は載せ直さない。見た目は元の投稿の X の公式の埋め込み（投稿の近くまで読み進めた人だけ読み込む。CLAUDE.md ルール8の例外・CONTEXT.md「リーク情報の記事」）
 * - アイテムの一覧などのデータには入れない。実装されたら、ゲーム内で確かめた中身に書き換える
 * - トレーラーとスモールハウスの値は、このサイトの既存のデータ（decoder.ts・shipments.ts。どちらも未確認）から読む
 */

const CHECKED = '2026-12-17';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });

const SRC = {
  segMansion: c('SegFault「RobRun Helper」Leaks: Mansion', 'https://robrun.segfault.gg/leaks/mansion'),
  segCrypto: c('SegFault「RobRun Helper」Leaks: Crypto Farm', 'https://robrun.segfault.gg/leaks/crypto'),
  dbSoon: c('robrundb「Coming soon」', 'https://robrundb.com/coming-soon'),
  dbMansion: c('robrundb「Mansion」（値の変更の記録）', 'https://robrundb.com/items/mansion'),
  dbCryptoGuide: c('robrundb「Crypto Farm is coming」（2026-12-03）', 'https://robrundb.com/guide/crypto-farm-is-coming'),
  city: c('robrun.city「Datamining」', 'https://robrun.city/datamining'),
  timesaver: c('Timesaver「ROB RUN Leaks」（2026-12-09）', 'https://timesaver.gg/blog/rob-run-leaks'),
  wikiMansion: c('robrun-wiki.com「Mansion」', 'https://robrun-wiki.com/en/wiki/construction/mansion/'),
  wikilyMansion: c('wikily.gg「Mansion」', 'https://wikily.gg/rob-run/base-items/mansion'),
  wikilyCrypto: c('wikily.gg「Crypto Farm」', 'https://wikily.gg/rob-run/crypto-farm'),
} satisfies Record<string, Source>;

const STEAM_NEWS: Source = {
  title: 'Steam の公式のお知らせの一覧（2026-12-11 の Hotfix まで。豪邸・クリプトの話は無し）',
  url: 'https://store.steampowered.com/news/app/4262460',
  checkedAt: CHECKED,
};

/** 埋め込む X の投稿。どちらも @robrunleaks（2026-12-05）。運営者が 2026-12-17 にこの2件でよいと確かめた */
const X_MANSION = 'https://x.com/robrunleaks/status/2129053316071952793';
const X_CRYPTO = 'https://x.com/robrunleaks/status/2129055841101996452';

const meta: RobRunArticle = {
  slug: 'mansion-crypto-farm-leak',
  section: 'news',
  news: 'leak',
  title: 'ROB RUN（ロブラン）のリーク情報｜豪邸とクリプトファームについて（未実装）',
  summary: 'どちらもまだゲームに無く、Kefir も発表していない。ファイルから出た値を出どころごとに並べた',
  description:
    'ROB RUN（ロブラン）の豪邸（Mansion）とクリプトファーム（Crypto Farm）は、2026年12月17日の時点でゲームに無く、Kefir も発表していません。ファンのサイトがゲームのファイルから見つけたリーク情報（値段や枠の数）を、出どころと食い違いを付けて並べ、豪邸は今の家と比べます。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  /** 一覧の表紙。リーク画像は使わず、共有画像の値段の表を切り抜いたもの（scripts/make-article-covers.mjs） */
  image: '/rob-run/news/mansion-crypto-farm-leak/cover.webp',
  /** 共有画像。リーク画像は使わず、自前の値段の表（scripts/make-og.mjs の CARDS） */
  ogImage: '/og/rob-run/mansion-crypto-farm-leak.jpg',
  sources: [
    STEAM_NEWS,
    SRC.segMansion,
    SRC.segCrypto,
    SRC.dbSoon,
    SRC.dbMansion,
    SRC.dbCryptoGuide,
    SRC.city,
    SRC.timesaver,
    SRC.wikiMansion,
    SRC.wikilyMansion,
    SRC.wikilyCrypto,
  ],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const h3 = 'mt-8 mb-2 text-base font-bold text-fog';

/** 値の札。リークの値はどれも「コミュニティ情報・未確認」 */
function Tag({ kind = 'community' }: { kind?: 'community' | 'unknown' }) {
  return kind === 'unknown' ? (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-line px-1.5 py-px text-[11px] leading-snug text-fog-mute">
      不明
    </span>
  ) : (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-dashed border-line-strong px-1.5 py-px text-[11px] leading-snug text-fog-mute">
      コミュニティ情報・未確認
    </span>
  );
}

/** 出典へのリンク（短い名前） */
function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

/**
 * 項目の名前だけでは意味が分からないので、1行の説明を添える（12-17 ユーザー指摘）。
 * ゲームでの働きが確かでないものは、そう書く
 */
const HINT: Record<string, string> = {
  値段: 'Black Market で買うときの値段（ゲーム内のお金）',
  建物の値段: 'Black Market で買うときの値段（ゲーム内のお金）',
  荷物の作業台: '家の中に置ける作業台（ファイルの名前は cargo workbench）の数。何をする台かは確かめていない',
  倉庫の枠: '持ち物をしまっておく入れ物を置ける数',
  備え付けの入れ物: '最初から部屋に付いている入れ物の数（寝室・台所・トイレ）',
  棚の枠: '棚を置ける数',
  救急箱の枠: '救急箱を置ける数',
  防御の点: 'ヒューズを差していないときの守りの点数。デコーダーでこれを0まで削られると中に入られる',
  建物の防御の点: 'ヒューズを差していないときの守りの点数。デコーダーでこれを0まで削られると中に入られる',
  ヒューズの枠: 'ヒューズを差せる場所の数。1本ごとに守りの点が増える（アンコモン +1・エピック +3・レジェンダリー +5）',
  建物のヒューズの枠: 'ヒューズを差せる場所の数。1本ごとに守りの点が増える（アンコモン +1・エピック +3・レジェンダリー +5）',
  建物の特別な枠: '特別な部品（ファイルの名前は special module）を差せる数。何が入るかは確かめていない',
  ドア: '建物の中のドアの数。ゲームの中での働きは、どのサイトにも書かれていない',
  ブラインド: '窓の目隠しの数。ゲームの中での働きは、どのサイトにも書かれていない',
  いちばん固くしたときの守り: 'レジェンダリーのヒューズを全部の枠に差したときの守りの点数',
  汚れた金の上限: '洗う前のお金（汚れた金）を、家にいくらまで置いておけるか',
  洗浄を速める枠: '汚れた金を洗う（ロンダリングする）のを速くする部品を差せる数',
  作業台1台の枠: 'クリプトの作業台1台に差せる部品の数',
  ビデオカードの値: 'ファイルにある2つの値。resource は使える量（耐久と読むサイトもある）、power は掘る力と見られるが、どちらも確かでない',
  高速化の部品: '作業台に差すと、掘る速さが上がる部品',
  冷却の部品: '作業台に差すと、ビデオカードの減りが遅くなる部品',
  ウォレットの重なる数: '作業台が作るウォレットが、バッグの1マスにいくつまで重なるか',
  '作業台・カード・部品の値段': 'クリプトの作業台・ビデオカード・高速化と冷却の部品を買うときの値段',
  ウォレットの売値: 'できたウォレットを故買屋に売るときの値段',
  採掘の速さ: 'ウォレットが1つできるまでの時間',
  電気: 'ファームが動くのに要る電気の量',
  研究費: 'Lenny のパソコン（Shipments）で研究して、買えるようにするまでの費用',
};

/** 項目の名前と、その下の小さな説明 */
function Item({ what, className = '', wideHint = false }: { what: string; className?: string; wideHint?: boolean }) {
  const hint = HINT[what];
  return (
    <span className={className}>
      <span className="block">{what}</span>
      {hint && (
        <span className={`mt-0.5 text-[11px] leading-snug text-fog-mute ${wideHint ? 'hidden sm:block' : 'block'}`}>{hint}</span>
      )}
    </span>
  );
}

type Row = { what: string; value: string; unknown?: boolean; from: React.ReactNode };

function ValueTable({ rows, caption }: { rows: Row[]; caption: string }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">項目</th>
            <th className="py-2 pr-3 font-normal">値</th>
            <th className="py-2 font-normal">出どころと食い違い</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.what} className="border-b border-line-soft align-top">
              <td className="w-[38%] py-2 pr-3 text-fog-dim">
                <Item what={r.what} />
              </td>
              <td className="py-2 pr-3">
                <span className="block font-mono whitespace-nowrap text-fog">{r.value}</span>
                <span className="mt-1 block">
                  <Tag kind={r.unknown ? 'unknown' : 'community'} />
                </span>
              </td>
              <td className="py-2 text-xs leading-relaxed text-fog-dim">{r.from}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const MANSION_ROWS: Row[] = [
  {
    what: '値段',
    value: '$1,500,000',
    from: (
      <>
        <S s={SRC.segMansion}>SegFault</S>・<S s={SRC.dbSoon}>robrundb</S>・<S s={SRC.city}>robrun.city</S>
        が同じ。robrundb の<S s={SRC.dbMansion}>変更の記録</S>では、プレイテスト中の 2026-10-15 に $1,000,000 から上がった
      </>
    ),
  },
  {
    what: '荷物の作業台',
    value: '3',
    from: (
      <>
        SegFault・robrundb・robrun.city。<S s={SRC.wikiMansion}>robrun-wiki.com</S> は「確かな出典が無い」としている
      </>
    ),
  },
  { what: '倉庫の枠', value: '7', from: <>SegFault・robrundb</> },
  { what: '備え付けの入れ物', value: '7', from: <>寝室・台所・トイレの入れ物。SegFault・robrundb・robrun.city</> },
  { what: '棚の枠', value: '5', from: <>SegFault・robrundb・robrun.city</> },
  { what: '救急箱の枠', value: '3', from: <>SegFault・robrundb・robrun.city</> },
  {
    what: '防御の点',
    value: '30',
    from: (
      <>
        robrundb・robrun.city にあり、SegFault の取り出しには無い。<S s={SRC.timesaver}>Timesaver</S> も「robrundb だけ」と注記
      </>
    ),
  },
  { what: 'ヒューズの枠', value: '42', from: <>防御の点と同じく robrundb・robrun.city だけ。robrun-wiki.com も 42 と載せる</> },
  { what: 'ドア', value: '14', from: <>SegFault</> },
  { what: 'ブラインド', value: '9', from: <>SegFault。プールが1つある、とも</> },
  {
    what: '汚れた金の上限',
    value: '不明',
    unknown: true,
    from: (
      <>
        $100,000,000 と書くのは <S s={SRC.wikilyMansion}>wikily.gg</S> だけで、出典の記載が無い。ほかのサイトは載せていない
      </>
    ),
  },
  {
    what: '洗浄を速める枠',
    value: '不明',
    unknown: true,
    from: <>6 と書くのは wikily.gg だけ（出典の記載なし）</>,
  },
];

const CRYPTO_ROWS: Row[] = [
  {
    what: '建物の値段',
    value: '$24,000',
    from: (
      <>
        <S s={SRC.segCrypto}>SegFault</S>・robrundb・robrun.city・<S s={SRC.wikilyCrypto}>wikily.gg</S>
      </>
    ),
  },
  { what: '建物のヒューズの枠', value: '9', from: <>SegFault・robrundb</> },
  { what: '建物の特別な枠', value: '3', from: <>SegFault・robrundb</> },
  { what: '建物の防御の点', value: '5', from: <>SegFault・robrundb・wikily.gg</> },
  {
    what: '作業台1台の枠',
    value: 'カード6・高速化1・冷却1',
    from: (
      <>
        <S s={SRC.dbCryptoGuide}>robrundb の記事</S>（12-03）・SegFault・robrun.city
      </>
    ),
  },
  {
    what: 'ビデオカードの値',
    value: 'resource 100・power 10',
    from: <>SegFault・robrundb。robrundb の記事は resource を「耐久」と読んでいる。壊れたカードはどちらも 0</>,
  },
  { what: '高速化の部品', value: '0.1', from: <>速さの倍率の値。Timesaver は「10% 速くなる」と読む</> },
  { what: '冷却の部品', value: '×0.9', from: <>カードの減り方の倍率の値（SegFault）</> },
  { what: 'ウォレットの重なる数', value: '10', from: <>作業台が作る物。SegFault・robrundb</> },
  {
    what: '作業台・カード・部品の値段',
    value: '不明',
    unknown: true,
    from: (
      <>
        robrundb・robrun.city は $10,000（壊れたカードは $1,000）と載せるが、robrun.city と Timesaver は仮の値らしいと見ている。SegFault は「不明」
      </>
    ),
  },
  {
    what: 'ウォレットの売値',
    value: '不明',
    unknown: true,
    from: (
      <>
        $4,000 と書くのは wikily.gg と、このサイトの売値一覧の手がかりにした robrun-wiki.com。どちらも、どこから出た値かは書いていない
      </>
    ),
  },
  {
    what: '採掘の速さ',
    value: '不明',
    unknown: true,
    from: <>どのサイトにも無い。robrun.city は、ファイルに無くサーバーの側で決まると見ている</>,
  },
  { what: '電気', value: '不明', unknown: true, from: <>どのサイトにも無い</> },
  { what: '研究費', value: '不明', unknown: true, from: <>どのサイトにも無い</> },
];

/* ---------- 年表の図（自前） ---------- */

type Step = { date: string; who: string; what: string; none?: boolean };

const STEPS: Step[] = [
  { date: '10-02', who: 'robrundb の記録', what: 'プレイテストのデータに豪邸' },
  { date: '12-03', who: 'robrundb', what: 'クリプトファームの記事' },
  { date: '12-04', who: 'SegFault', what: '両方の値をページに' },
  { date: '12-05', who: '@robrunleaks', what: 'X に画像を投稿' },
  { date: '12-09', who: 'Timesaver', what: '出どころのまとめ' },
  { date: '12-11', who: 'robrun.city', what: '新しいビルドで読み直し' },
  { date: '12-17', who: 'Kefir', what: '発表なし', none: true },
];

function Timeline() {
  return (
    <figure className="mt-4">
      <ol className="relative grid gap-y-3 border-l border-line-strong pl-5 sm:grid-cols-7 sm:gap-x-2 sm:border-t sm:border-l-0 sm:pt-4 sm:pl-0">
        {STEPS.map((st) => (
          <li key={st.date} className="relative text-xs leading-snug">
            <span
              aria-hidden
              className={`absolute top-1 -left-[1.6rem] block h-2.5 w-2.5 rounded-full sm:-top-[1.33rem] sm:left-0 ${
                st.none ? 'border border-fog-mute bg-night' : 'bg-lamp'
              }`}
            />
            <span className="block font-mono text-fog">{st.date}</span>
            <span className={`block ${st.none ? 'text-fog' : 'text-lamp'}`}>{st.who}</span>
            <span className="block text-fog-mute">{st.what}</span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-xs text-fog-mute">
        日付は各サイトの記載（日本時間に直していない物を含む）。最初にファイルを読んだのがだれかは、分かりませんでした。
      </figcaption>
    </figure>
  );
}

/* ---------- 豪邸の中にある物（自前） ---------- */

/*
 * 使い道ごとにまとめ、数字と「何ができるか」を1行で並べる（12-17 ユーザー指摘で、点線の四角を並べる図から変えた）。
 * 何に使うかが確かでないものは、そう書く
 */
const ROOM_GROUPS: { group: string; items: { n: string; what: string; say: string }[] }[] = [
  {
    group: '物をしまう',
    items: [
      { n: '7', what: '倉庫', say: '持ち物をしまう入れ物を、7つまで置ける' },
      { n: '5', what: '棚', say: '棚を5つまで置ける' },
      { n: '7', what: '備え付けの入れ物', say: '寝室・台所・トイレに、最初から入れ物が付いている' },
    ],
  },
  {
    group: '作業と手当て',
    items: [
      { n: '3', what: '荷物の作業台', say: '作業台を3つまで置ける。何をする台かは、まだ確かめていない' },
      { n: '3', what: '救急箱', say: '救急箱を3つまで置ける' },
    ],
  },
  {
    group: '建物のつくり',
    items: [
      { n: '14', what: 'ドア', say: '家の中のドアの数' },
      { n: '9', what: 'ブラインド', say: '窓の目隠しの数' },
      { n: '1', what: 'プール', say: '庭にプールが1つ' },
    ],
  },
];

function MansionRooms() {
  return (
    <figure className="mt-5 rounded border border-line bg-night-soft px-4 py-2">
      {ROOM_GROUPS.map((g) => (
        <section key={g.group} className="border-b border-line-soft py-3 last:border-b-0 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4">
          <p className="mb-2 text-xs text-lamp sm:mb-0 sm:pt-1">{g.group}</p>
          <ul className="space-y-2">
            {g.items.map((it) => (
              <li key={it.what} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-3">
                <span className="text-right font-mono text-xl leading-none text-fog">{it.n}</span>
                <span className="text-sm">
                  <span className="text-fog">{it.what}</span>
                  <span className="ml-2 text-xs text-fog-mute">{it.say}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <figcaption className="py-2 text-xs text-fog-mute">
        どれもゲームのファイルから出た数で、ゲーム内では確かめていません（コミュニティ情報・未確認）。
      </figcaption>
    </figure>
  );
}

/* ---------- どのサイトがその値を出しているかの図（自前） ---------- */

type Site = 'seg' | 'db' | 'city';
const SITES: { id: Site; name: string }[] = [
  { id: 'seg', name: 'SegFault' },
  { id: 'db', name: 'robrundb' },
  { id: 'city', name: 'robrun.city' },
];

type Backing = { what: string; value: string; by: Site[] };

/** 同じ数字を出しているサイトの数ごとの段 */
const LEVELS: { n: 3 | 2 | 1 | 0; label: string; why: string; tone: string }[] = [
  { n: 3, label: '高い', why: '3つのサイトとも同じ数字', tone: 'bg-lamp text-night border-lamp' },
  { n: 2, label: '中くらい', why: '2つのサイトが同じ数字', tone: 'border-lamp text-lamp' },
  { n: 1, label: '低い', why: '1つのサイトにしか無い', tone: 'border-dashed border-line-strong text-fog-dim' },
  { n: 0, label: '分からない', why: '確かな数字がどこにも無い', tone: 'border-line text-fog-mute' },
];

function BackingChart({ rows, unknown }: { rows: Backing[]; unknown: string[] }) {
  const siteName = (id: Site) => SITES.find((st) => st.id === id)!.name;
  return (
    <figure className="mt-3 rounded border border-line bg-night-soft px-4 py-4">
      <p className="text-xs leading-relaxed text-fog-mute">
        ゲームのファイルを読んだサイトは SegFault・robrundb・robrun.city の3つ。そのうちいくつが同じ数字を出しているかで分けました。多いほど、読み間違いの心配が小さい数字です（どれもゲーム内では確かめていません）。
      </p>
      <div className="mt-3">
        {LEVELS.map((lv) => {
          const items = rows.filter((r) => r.by.length === lv.n);
          if (lv.n === 0 ? unknown.length === 0 : items.length === 0) return null;
          return (
            <section
              key={lv.n}
              className="border-t border-line-soft py-3 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-4"
            >
              <div className="mb-2 sm:mb-0">
                <p className="text-xs text-fog-mute">確かさ</p>
                <span className={`mt-0.5 inline-block rounded-sm border px-2 py-0.5 text-sm font-bold ${lv.tone}`}>{lv.label}</span>
                <p className="mt-1 text-[11px] leading-snug text-fog-mute">{lv.why}</p>
              </div>
              <ul className="space-y-1.5">
                {lv.n === 0
                  ? unknown.map((u) => (
                      <li key={u} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-fog-dim">{u}</span>
                        <span className="text-xs text-fog-mute">不明</span>
                      </li>
                    ))
                  : items.map((r) => (
                      <li key={r.what} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-fog-dim">
                          {r.what}
                          {lv.n < 3 && <span className="ml-2 text-[11px] text-fog-mute">{r.by.map(siteName).join('・')}</span>}
                        </span>
                        <span className="font-mono text-xs whitespace-nowrap text-fog">{r.value}</span>
                      </li>
                    ))}
              </ul>
            </section>
          );
        })}
      </div>
    </figure>
  );
}

const MANSION_BACKING: Backing[] = [
  { what: '値段', value: '$1,500,000', by: ['seg', 'db', 'city'] },
  { what: '荷物の作業台', value: '3', by: ['seg', 'db', 'city'] },
  { what: '棚の枠', value: '5', by: ['seg', 'db', 'city'] },
  { what: '救急箱の枠', value: '3', by: ['seg', 'db', 'city'] },
  { what: '倉庫の枠', value: '7', by: ['seg', 'db'] },
  { what: '防御の点', value: '30', by: ['db', 'city'] },
  { what: 'ヒューズの枠', value: '42', by: ['db', 'city'] },
  { what: 'ドア', value: '14', by: ['seg'] },
  { what: 'ブラインド', value: '9', by: ['seg'] },
];

const CRYPTO_BACKING: Backing[] = [
  { what: '建物の値段', value: '$24,000', by: ['seg', 'db', 'city'] },
  { what: '作業台1台に差せる部品', value: 'カード6・高速化1・冷却1', by: ['seg', 'db', 'city'] },
  { what: '建物のヒューズの枠', value: '9', by: ['seg', 'db'] },
  { what: '建物の特別な部品の枠', value: '3', by: ['seg', 'db'] },
  { what: '建物の防御の点', value: '5', by: ['seg', 'db'] },
  { what: 'ビデオカード1枚の値', value: 'resource 100・power 10', by: ['seg', 'db'] },
  { what: 'ウォレットの重なる数', value: '10', by: ['seg', 'db'] },
];

/** 表を開け閉めできる箱に入れる（最初は閉じる。図で足りる人には読ませない） */
function MoreTable({ children }: { children: React.ReactNode }) {
  return (
    <details className="mt-4 rounded border border-line px-4 py-2 text-sm">
      <summary className="cursor-pointer py-1 text-fog-dim hover:text-fog">値ごとの出どころと食い違いを表で見る</summary>
      {children}
    </details>
  );
}

/* ---------- 3つの家を比べる表（自前） ---------- */

const trailer = STRUCTURES.find((s) => s.id === 'trailer')!;
const smallHouse = STRUCTURES.find((s) => s.id === 'small-house')!;

const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;
/** レジェンダリーのヒューズ（+5）を全部の枠に差したときの守りの点（推定） */
const fullDefense = (base: number, slots: number) => base + slots * 5;

type Cell = string | null;
type CompareRow = { what: string; cells: [Cell, Cell, Cell]; estimate?: boolean };

const COMPARE: CompareRow[] = [
  {
    what: '値段',
    cells: [fmt(SHIPMENT_BY_ID.get('home_1')!.price), fmt(SHIPMENT_BY_ID.get('home_2')!.price), '$1,500,000'],
  },
  { what: '防御の点', cells: [String(trailer.base), String(smallHouse.base), '30'] },
  { what: 'ヒューズの枠', cells: [String(trailer.slots), String(smallHouse.slots), '42'] },
  {
    what: 'いちばん固くしたときの守り',
    estimate: true,
    cells: [
      String(fullDefense(trailer.base, trailer.slots)),
      String(fullDefense(smallHouse.base, smallHouse.slots)),
      String(fullDefense(30, 42)),
    ],
  },
  { what: '汚れた金の上限', cells: ['$5,000,000', '$50,000,000', null] },
  { what: '洗浄を速める枠', cells: ['1', '3', null] },
  { what: '荷物の作業台', cells: [null, null, '3'] },
];

const HOUSES: { name: string; icon?: string }[] = [
  { name: 'トレーラー', icon: shipmentImage('home_1') },
  { name: 'スモールハウス', icon: shipmentImage('home_2') },
  { name: '豪邸' },
];

function HouseCompare() {
  return (
    <figure className="mt-5">
      <div className="overflow-x-auto rounded border border-line bg-night-soft">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <caption className="sr-only">トレーラー・スモールハウス・豪邸の比べる表</caption>
          <thead>
            <tr className="border-b border-line">
              <th className="px-3 py-3 align-bottom text-xs font-normal text-fog-mute">項目</th>
              {HOUSES.map((h, i) => (
                <th
                  key={h.name}
                  className={`w-[22%] px-1 py-3 text-center align-bottom font-normal sm:w-[19%] sm:px-2 ${i === 2 ? 'bg-lamp/5' : ''}`}
                >
                  {h.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={h.icon}
                      alt={`${h.name}のアイコン`}
                      width={64}
                      height={56}
                      loading="lazy"
                      className="mx-auto h-14 w-auto rounded bg-tile p-1"
                    />
                  ) : (
                    <span className="mx-auto flex h-14 w-16 items-center justify-center rounded border border-dashed border-lamp px-1 text-[10px] leading-tight text-lamp">
                      画像は
                      <br />
                      まだ無い
                    </span>
                  )}
                  <span className={`mt-1.5 block text-sm ${i === 2 ? 'text-lamp' : 'text-fog'}`}>{h.name}</span>
                  <span className="block text-[10px] text-fog-mute">{i === 2 ? 'リーク・未実装' : '今ある家'}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((r) => (
              <tr key={r.what} className="border-b border-line-soft last:border-b-0">
                <td className="px-2 py-2.5 align-top text-fog-dim sm:px-3">
                  <Item what={r.what} wideHint />
                  {r.estimate && (
                    <span className="mt-0.5 block text-[11px] text-lamp/80">
                      推定<span className="hidden sm:inline">（防御の点 + ヒューズの枠 × 5 で計算）</span>
                    </span>
                  )}
                </td>
                {r.cells.map((c, i) => (
                  <td
                    key={i}
                    className={`px-1 py-2.5 text-center align-top font-mono whitespace-nowrap sm:px-2 ${i === 2 ? 'bg-lamp/5' : ''} ${
                      c === null ? 'text-xs text-fog-mute' : i === 2 ? 'text-lamp' : 'text-fog'
                    }`}
                  >
                    {c ?? '不明'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-2 space-y-1 text-xs leading-relaxed text-fog-mute">
        <span className="block">
          どの値も「コミュニティ情報・未確認」です。豪邸の列はゲームのファイルから出た値（出どころは下の図と表）。トレーラーとスモールハウスの列は、このサイトのデコーダー計算と Shipments の木と同じ値で、ゲーム内ではまだ確かめていません。
        </span>
        <span className="block">
          トレーラーとスモールハウスの汚れた金の上限と洗浄を速める枠は robrun.info のアイテムのページ（2026-12-17 に読んだ）による。「不明」は、確かな値が見つからなかったもの。いちばん固くしたときの守りは、防御の点 + ヒューズの枠 × 5 で出した推定です。スマホの幅では項目の説明を省いています（説明は下の「この数字はどれくらい確か？」の図にもあります）。
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------- クリプトファームの仕組みの図（自前） ---------- */

/*
 * 手順の順に、何をするかと数字の意味を1行ずつ（12-17 ユーザー指摘で、箱と矢印だけの図から変えた）。
 * 数字はどれもコミュニティ情報・未確認。意味が確かでないものは、そう書く
 */
type CryptoStep = { title: string; say: string; facts: { label: string; value: string; note?: string }[] };

const CRYPTO_STEPS: CryptoStep[] = [
  {
    title: 'クリプトファームを建てる',
    say: '家とは別に建てる小屋。守りの数字はトレーラーと同じくらい',
    facts: [
      { label: '値段', value: '$24,000' },
      { label: '防御の点', value: '5' },
      { label: 'ヒューズの枠', value: '9' },
      { label: '特別な部品の枠', value: '3', note: '何が入るかは確かめていない' },
    ],
  },
  {
    title: '中にクリプトの作業台を置く',
    say: '掘るのは、この作業台。1つの建物に何台置けるかは分かっていない',
    facts: [{ label: '作業台の値段', value: '不明', note: '$10,000 と載せるサイトもあるが、仮の値らしい' }],
  },
  {
    title: '作業台に部品を差す',
    say: '作業台1台に差せる数',
    facts: [
      { label: 'ビデオカード', value: '6枚', note: '掘る本体。1枚の値は「resource 100・power 10」で、使える量と掘る力と見られるが確かでない' },
      { label: '高速化の部品', value: '1つ', note: '掘る速さが上がる（ファイルの値は 0.1。10% 速くなると読むサイトがある）' },
      { label: '冷却の部品', value: '1つ', note: 'ビデオカードの減りが遅くなる（ファイルの値は ×0.9）' },
    ],
  },
  {
    title: 'ウォレットができる',
    say: '作業台が作る物。暗号資産のウォレット',
    facts: [
      { label: '重なる数', value: '10個', note: 'バッグの1マスに重なる数' },
      { label: 'できる速さ', value: '不明' },
      { label: '売値', value: '不明' },
    ],
  },
];

function CryptoFlow() {
  return (
    <figure className="mt-5 rounded border border-line bg-night-soft px-4 py-4">
      <p className="mb-4 text-xs text-fog-mute">ファイルから読める、ウォレットができるまでの流れ</p>
      <ol>
        {CRYPTO_STEPS.map((st, i) => (
          <li key={st.title} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0">
            {i < CRYPTO_STEPS.length - 1 && (
              <span aria-hidden className="absolute top-8 bottom-1 left-[0.95rem] w-px bg-line-strong" />
            )}
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-lamp font-mono text-xs text-lamp">
              {i + 1}
            </span>
            <div className="pt-0.5">
              <p className="text-sm font-bold text-fog">{st.title}</p>
              <p className="mt-0.5 text-xs text-fog-mute">{st.say}</p>
              <dl className="mt-2 space-y-1.5">
                {st.facts.map((f) => (
                  <div key={f.label} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] gap-x-3 text-sm">
                    <dt className="text-fog-dim">{f.label}</dt>
                    <dd>
                      <span className={`font-mono ${f.value === '不明' ? 'text-xs text-fog-mute' : 'text-fog'}`}>{f.value}</span>
                      {f.note && <span className="mt-0.5 block text-[11px] leading-snug text-fog-mute">{f.note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-xs text-fog-mute">
        数字はどれもゲームのファイルから出たもので、ゲーム内では確かめていません（コミュニティ情報・未確認）。
      </figcaption>
    </figure>
  );
}

function Body() {
  return (
    <>
      <p className="rounded border border-lamp px-4 py-3 text-sm leading-relaxed text-fog">
        豪邸（Mansion）とクリプトファーム（Crypto Farm）は、2026年12月17日の時点でゲームに無く、Kefir
        も発表していません。この記事の数字は、ファンのサイトがゲームのファイルから取り出したものです。出るかどうか・いつ出るかは分からず、出るときには変わっているかもしれません。このサイトは自分ではファイルを解析しておらず、どの値もゲーム内で確かめていません。
      </p>

      <h2 id="mansion" className={h2}>豪邸（Mansion）</h2>
      <XPost
        url={X_MANSION}
        author="@robrunleaks"
        date="2026-12-05"
        note="ファイルから出した豪邸の画像の投稿。解析した本人かどうかは分かりません。"
      />

      <h3 className={h3}>トレーラー・スモールハウスと比べると</h3>
      <p>
        値段はスモールハウスの2.5倍、ヒューズの枠は1.5倍ほどで、いちばん固くしたときの守りはスモールハウスの1.6倍になる計算です。汚れた金をいくらまで置けるかは、豪邸については確かな値がありません。今あるトレーラーとスモールハウスの買い方・強化・守り方は、
        <Link href="/rob-run/guides/house" className="mx-1 text-lamp underline">
          家の買い方の記事
        </Link>
        にまとめています。
      </p>
      <HouseCompare />

      <h3 className={h3}>豪邸の中にある物</h3>
      <p>
        トレーラー・スモールハウスの次の、3段目の家です。説明文には「警備が厚い広い豪邸」という意味の文が入っています。強盗先の建物「貴族の屋敷」（Aristocrat&apos;s Mansion）とは別物です。
      </p>
      <MansionRooms />

      <h3 className={h3}>この数字はどれくらい確か？</h3>
      <BackingChart rows={MANSION_BACKING} unknown={['汚れた金の上限', '洗浄を速める枠']} />
      <MoreTable>
        <ValueTable caption="豪邸の値と出どころ" rows={MANSION_ROWS} />
      </MoreTable>

      <h2 id="crypto-farm" className={h2}>クリプトファーム（Crypto Farm）</h2>
      <XPost
        url={X_CRYPTO}
        author="@robrunleaks"
        date="2026-12-05"
        note="ファイルから出したクリプトファームと部品の画像の投稿。数字は書かれていません。"
      />
      <p>
        家とは別の、採掘のための小屋です。中のクリプトの作業台にビデオカードを差すと、暗号資産のウォレットができる、という仕組みがファイルから読めます。robrun.city
        によると、建物は輸送用のコンテナ2つでできていて、屋根に冷却器と太陽光パネルを載せた形で、中の作業台のモデルはまだ無いそうです。
      </p>
      <CryptoFlow />

      <h3 className={h3}>この数字はどれくらい確か？</h3>
      <BackingChart rows={CRYPTO_BACKING} unknown={['作業台・カード・部品の値段', 'ウォレットができる速さ', 'ウォレットの売値', '電気', '研究費']} />
      <MoreTable>
        <ValueTable caption="クリプトファームの値と出どころ" rows={CRYPTO_ROWS} />
      </MoreTable>

      <h3 className={h3}>分かっていないこと</h3>
      <p>
        いちばん知りたい「1時間でいくら稼げるか」は、どのサイトも出せていません。採掘の速さがファイルに無いうえ、作業台と部品の値段は仮の値らしく、研究（Shipments）にいくらかかるかも出ていません。ウォレットが売るだけの品なのか、ほかに使い道があるのかも分かりません。今の段階で「稼げる」「元が取れる」と書いているページがあっても、計算の元になる値がそろっていないことは覚えておいてください。
      </p>

      <h2 id="source" className={h2}>どこから出た話か</h2>
      <p>
        12月の頭から、X やファンのサイトで「豪邸が来る」「クリプトの採掘が来る」という話が出回っています。出どころをたどると、どれも同じ数件のファイルの取り出しに行き着きます。
      </p>
      <Timeline />

      <h2 id="when-added" className={h2}>実装されたら</h2>
      <p>
        出たら、値段・枠の数・汚れた金の上限・採掘の速さをゲーム内で確かめて、この記事を書き換えます。確かめた値には確認日とバージョンを付け、リークの値と違っていたらそれも残します。同じくファイルから出た有料の VIP パスの話は、
        <Link href="/rob-run/news/vip-pass-leak" className="mx-1 text-lamp underline">
          VIP パスのリークの記事
        </Link>
        にまとめました。
      </p>
      <p className="mt-8 text-xs text-fog-mute">アイテム画像: robrun-wiki.com（許可を得て使用）・ゲームのアイコン © Kefir</p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
