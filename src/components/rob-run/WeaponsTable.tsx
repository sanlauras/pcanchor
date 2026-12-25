'use client';

import { Fragment, useMemo, useState } from 'react';
import { RARITY_TEXT, rarityName } from '@/content/rob-run/rarity';
import {
  dps,
  HEAD_MULTIPLIER,
  headDps,
  magDamage,
  NOT_SOLD,
  OPERATOR_CHECK,
  PELLETS_SOURCE,
  PRICE_SOURCE,
  shopOf,
  shotDamage,
  sizeCheck,
  type StatKey,
  statOf,
  sustainedDps,
  type Weapon,
  WEAPON_CLASSES,
  WEAPON_FAMILIES,
  type WeaponClass,
  weaponClass,
  type WeaponFamily,
  weaponImage,
  WEAPONS,
  WEAPONS_SOURCE,
  weaponSourceUrl,
} from '@/content/rob-run/weapons';
import { type Lang, showDate, statusLabel } from '@/lib/i18n';
import { useLang } from '@/lib/use-lang';
import { withNick } from '@/content/rob-run/weapon-nicknames';

/**
 * 武器の性能比較表（2026-12-14）。最初は DPS の高い順。見出しを押すと並べ替え、種類・店で買えるかで絞り込める。
 * 1行 = 1種類の武器。画像の下の Mk1〜Mk3 のボタンで、その行の Mk を切り替える（ユーザー要望: Mk が混ざると分かりにくい）。
 * 並べ替えは、各行で今選んでいる Mk の値で比べる。上の「Mk をそろえる」で全部の行を同じ Mk にできる。
 * 状態（CLAUDE.md ルール6）: 行の右端の札を押すと、その武器の値ごとに 状態・出典・確認日・バージョン が開く。
 * 広い画面では表、狭い画面では1件1つの帯。作りは ValuablesList と同じ。
 */

type SortKey =
  | 'dps'
  | 'sustained'
  | 'damage'
  | 'rpm'
  | 'magazine'
  | 'magDamage'
  | 'reload'
  | 'aim'
  | 'draw'
  | 'range'
  | 'size'
  | 'price'
  | 'name';

/**
 * 表の数字の列を、意味のまとまりごとに分ける（見出しの上の段に、まとまりの名前を出す）。
 * スマホの帯でも、この順に 3つずつ並ぶ（DPS は右上に別に出す）
 */
type GroupId = 'power' | 'mag' | 'handling' | 'carry';
const GROUPS: { id: GroupId; cols: SortKey[] }[] = [
  { id: 'power', cols: ['dps', 'sustained', 'damage', 'rpm'] },
  { id: 'mag', cols: ['magazine', 'magDamage', 'reload'] },
  { id: 'handling', cols: ['aim', 'draw', 'range'] },
  { id: 'carry', cols: ['size', 'price'] },
];
const COLS: SortKey[] = GROUPS.flatMap((g) => g.cols);
/** まとまりの最初の列（左に区切りの線を引く） */
const GROUP_START = new Set(GROUPS.map((g) => g.cols[0]));

/** 小さいほうが良い項目（最初に押したとき小さい順にする） */
const ASC_FIRST: SortKey[] = ['reload', 'aim', 'draw', 'size', 'price', 'name'];

const T = {
  ja: {
    cls: '種類',
    all: 'すべて',
    shopOnly: '店で買える物だけ',
    mk: 'Mk',
    count: (n: number) => `${n} 種類`,
    groups: { power: '火力', mag: 'マガジン', handling: '扱いやすさ', carry: '持ち物・値段' } as Record<
      GroupId,
      string
    >,
    noMk: (mk: number, list: string) => `Mk${mk} が無い武器: ${list}`,
    name: '名前',
    status: '状態',
    /** 見出し（2行目は単位や補足。無ければ1行） */
    head: {
      dps: ['DPS'],
      sustained: ['リロード込み', 'DPS'],
      damage: ['ダメージ'],
      rpm: ['連射', '発/分'],
      magazine: ['装弾数'],
      magDamage: ['ワンマガの', 'ダメージ'],
      reload: ['リロード', '秒'],
      aim: ['のぞく速度', '秒'],
      draw: ['取り出す', '秒'],
      range: ['距離'],
      size: ['大きさ', 'マス'],
      price: ['値段'],
      name: ['名前'],
    } as Record<SortKey, string[]>,
    /** スマホの帯のマスの見出し */
    card: {
      sustained: 'リロード込み DPS',
      damage: 'ダメージ',
      rpm: '連射（発/分）',
      magazine: '装弾数',
      magDamage: 'ワンマガのダメージ',
      reload: 'リロード',
      aim: 'のぞく速度',
      draw: '取り出す',
      range: '距離',
      size: '大きさ',
      price: '値段',
    } as Partial<Record<SortKey, string>>,
    dps: 'DPS',
    headDps: '頭 DPS',
    damage: 'ダメージ',
    rpm: '連射',
    rpmUnit: '発/分',
    magazine: '装弾数',
    reload: 'リロード',
    range: '距離',
    price: '値段',
    sustained: 'リロード込み DPS',
    magDamage: 'ワンマガのダメージ',
    size: '大きさ',
    headShort: (n: number) => `頭 ${n}`,
    pellets: (n: number) => `×${n}粒`,
    empty: (s: number) => `撃ち切り ${s}秒`,
    fast: (s: number) => `速い ${s}`,
    sec: '秒',
    research: (n: string, tier: string) => `研究 ${n}・ティア${tier}`,
    researchFree: (tier: string) => `研究 無料・ティア${tier}`,
    notSold: '買えない',
    notShown: '出さない',
    single: '単発',
    auto: 'フルオート',
    unverified: '未確認',
    verified: '確認済み',
    partial: '一部確認済み',
    sortBy: '並べ替え：',
    none: '条件に合う武器がありません。',
    allPellets: '全粒命中',
    detail: {
      checkedAt: '確認日',
      version: 'バージョン',
      unknown: '不明',
      calc: 'このサイトの計算',
      calcNote: 'ダメージ × 連射 ÷ 60',
      calcNoteShotgun: '1粒 × 粒の数 × 連射 ÷ 60（全部当たった場合）',
      calcNoteHead: (m: number) => `DPS × 頭への倍率 ${m}（倍率は出典の値・未確認）`,
      calcSustained: 'ワンマガのダメージ ÷（撃ち切るまでの秒 ＋ リロードの秒）',
      calcSustainedNone: 'リロードの 0.35 秒が1発ずつか全部か分からないので出していません',
      calcMag: 'ダメージ × 装弾数',
      calcMagShotgun: '1粒 × 粒の数 × 装弾数（全部当たった場合）',
      pellets: '粒の数（1発）',
      fastReload: '速いリロード',
      aimLong: 'のぞく速度（照準をのぞき込むまで）',
      drawLong: '取り出すまで',
      mode: '射撃の形',
      ammo: '弾',
      research: '研究費・店のティア',
      obtain: '手に入れ方',
      tier: (t: string) => `ティア${t}`,
      unknownTier: 'ティア不明',
      free: '無料',
      srcWeapon: (name: string) => `robrun.info の ${name} のページ`,
      srcPellets: 'robrun-wiki.com の武器一覧',
      srcPrice: 'robrun-wiki.com の Shipments プランナー',
    },
  },
  en: {
    cls: 'Type',
    all: 'All',
    shopOnly: 'Buyable only',
    mk: 'Mk',
    count: (n: number) => `${n} weapons`,
    groups: { power: 'Damage', mag: 'Magazine', handling: 'Handling', carry: 'Bag & price' } as Record<GroupId, string>,
    noMk: (mk: number, list: string) => `No Mk${mk}: ${list}`,
    name: 'Name',
    status: 'Status',
    head: {
      dps: ['DPS'],
      sustained: ['Sustained', 'DPS'],
      damage: ['Damage'],
      rpm: ['Fire rate', 'RPM'],
      magazine: ['Mag'],
      magDamage: ['Damage', 'per mag'],
      reload: ['Reload', 'sec'],
      aim: ['ADS', 'sec'],
      draw: ['Draw', 'sec'],
      range: ['Range'],
      size: ['Size', 'slots'],
      price: ['Price'],
      name: ['Name'],
    } as Record<SortKey, string[]>,
    card: {
      sustained: 'Sustained DPS',
      damage: 'Damage',
      rpm: 'Fire rate (RPM)',
      magazine: 'Mag',
      magDamage: 'Damage per mag',
      reload: 'Reload',
      aim: 'ADS',
      draw: 'Draw',
      range: 'Range',
      size: 'Size',
      price: 'Price',
    } as Partial<Record<SortKey, string>>,
    dps: 'DPS',
    headDps: 'Head DPS',
    damage: 'Damage',
    rpm: 'Fire rate',
    rpmUnit: 'RPM',
    magazine: 'Mag',
    reload: 'Reload',
    range: 'Range',
    price: 'Price',
    sustained: 'Sustained DPS',
    magDamage: 'Damage per mag',
    size: 'Size',
    headShort: (n: number) => `head ${n}`,
    pellets: (n: number) => `×${n}`,
    empty: (s: number) => `empties in ${s}s`,
    fast: (s: number) => `fast ${s}`,
    sec: 's',
    research: (n: string, tier: string) => `research ${n} · tier ${tier}`,
    researchFree: (tier: string) => `research free · tier ${tier}`,
    notSold: 'Not sold',
    notShown: 'n/a',
    single: 'Semi',
    auto: 'Auto',
    unverified: 'Unverified',
    verified: 'Verified',
    partial: 'Partly verified',
    sortBy: 'Sort:',
    none: 'No weapons match.',
    allPellets: 'all pellets',
    detail: {
      checkedAt: 'Checked',
      version: 'Game version',
      unknown: 'Unknown',
      calc: 'Calculated here',
      calcNote: 'damage × fire rate ÷ 60',
      calcNoteShotgun: 'pellet damage × pellets × fire rate ÷ 60 (all pellets hit)',
      calcNoteHead: (m: number) => `DPS × headshot multiplier ${m} (multiplier from the source, unverified)`,
      calcSustained: 'damage per mag ÷ (time to empty + reload time)',
      calcSustainedNone: 'not shown: unclear whether the 0.35s reload is per shell or for the whole tube',
      calcMag: 'damage × magazine',
      calcMagShotgun: 'pellet damage × pellets × magazine (all pellets hit)',
      pellets: 'Pellets per shot',
      fastReload: 'Fast reload',
      aimLong: 'Time to ADS',
      drawLong: 'Draw time',
      mode: 'Fire mode',
      ammo: 'Ammo',
      research: 'Research cost · shop tier',
      obtain: 'How to get',
      tier: (t: string) => `tier ${t}`,
      unknownTier: 'tier unknown',
      free: 'Free',
      srcWeapon: (name: string) => `robrun.info page for ${name}`,
      srcPellets: 'robrun-wiki.com weapons list',
      srcPrice: 'robrun-wiki.com Shipments planner',
    },
  },
};

type Tr = (typeof T)['ja'] | (typeof T)['en'];

const ROMAN = ['', 'I', 'II', 'III'];
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
/** 「名前（補足）」。英語は半角のかっこ */
const paren = (lang: Lang, a: string, b: string) => (lang === 'en' ? `${a} (${b})` : `${a}（${b}）`);
const dot = (lang: Lang) => (lang === 'en' ? ' · ' : '・');
/** 「4x2」→ マスの数 */
const cells = (size: string) => size.split('x').reduce((a, b) => a * Number(b), 1);
const sizeText = (size: string) => size.replace('x', '×');

const MAX_DPS = Math.max(...WEAPONS.map(dps));

function sortValue(w: Weapon, key: SortKey): number | undefined {
  switch (key) {
    case 'dps':
      return dps(w);
    case 'sustained':
      return sustainedDps(w);
    case 'damage':
      return shotDamage(w);
    case 'magDamage':
      return magDamage(w);
    case 'size':
      return cells(w.extra.size);
    case 'price':
      return shopOf(w)?.price;
    case 'name':
      return 0;
    default:
      return statOf(w, key)!.value;
  }
}

/** 行の状態: 全部未確認・全部確認済み・一部 */
function rowStatus(w: Weapon): 'unverified' | 'verified' | 'partial' {
  // ダメージ・連射・装弾数・距離・リロード・のぞく速度・取り出す（＋速いリロード・粒の数）と大きさ。
  // 画面に出る値は確認済み（2026-12-18）、出ない値は未確認なので、ふつうは「一部確認済み」になる
  const keys: StatKey[] = ['damage', 'rpm', 'magazine', 'range', 'reload', 'aim', 'draw', 'fastReload', 'pellets'];
  const vals = keys.map((k) => statOf(w, k)).filter((v) => v !== undefined);
  const n = vals.filter((v) => v.verified).length + 1; // 大きさ（sizeCheck）は確認済み
  if (n === 0) return 'unverified';
  return n >= vals.length + 1 ? 'verified' : 'partial';
}

function Thumb({ w, small = false }: { w: Weapon; small?: boolean }) {
  return (
    <span
      data-rarity={w.rarity}
      className={`loot-mat flex shrink-0 items-center justify-center rounded ${small ? 'h-11 w-[72px]' : 'h-11 w-[88px]'}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={weaponImage(w.id)} alt="" loading="lazy" className="max-h-[78%] max-w-[88%]" />
    </span>
  );
}

function StatusChip({
  w,
  tr,
  open,
  onToggle,
  controls,
}: {
  w: Weapon;
  tr: Tr;
  open: boolean;
  onToggle: () => void;
  controls: string;
}) {
  const st = rowStatus(w);
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className={`rounded border px-1.5 py-0.5 text-xs whitespace-nowrap ${
        st === 'verified'
          ? 'border-lamp text-lamp'
          : st === 'partial'
            ? 'border-lamp/60 text-fog-dim'
            : 'border-dashed border-line-strong text-fog-mute'
      } hover:text-fog`}
    >
      {st === 'verified' ? tr.verified : st === 'partial' ? tr.partial : tr.unverified}
      <span aria-hidden className="ml-1">
        {open ? '▴' : '▾'}
      </span>
    </button>
  );
}

/** 値ごとの 状態・出典・確認日・バージョン（ルール6） */
function Detail({ w, lang, tr }: { w: Weapon; lang: Lang; tr: Tr }) {
  const d = tr.detail;
  const en = lang === 'en';
  const cls = weaponClass(w.cls);
  const ammo = weaponClass(w.ammo);
  const shop = shopOf(w);
  const src = {
    title: d.srcWeapon(w.mk === 1 && !w.en.includes('Mk') ? `${w.en} Mk1` : w.en),
    url: weaponSourceUrl(w.id),
    checkedAt: WEAPONS_SOURCE.checkedAt,
  };
  const priceSrc = { title: d.srcPrice, url: PRICE_SOURCE.url, checkedAt: PRICE_SOURCE.checkedAt };

  type Check = { date: string; version: string; how: string; howEn?: string };
  type Line = {
    label: string;
    value: string;
    check?: Check;
    source?: { title: string; url: string; checkedAt: string };
    calc?: string;
    note?: string;
  };
  const stat = (key: StatKey, label: string, fmt: (n: number) => string): Line | null => {
    const s = statOf(w, key);
    if (!s) return null;
    const source =
      key === 'pellets' ? { title: d.srcPellets, url: PELLETS_SOURCE.url, checkedAt: PELLETS_SOURCE.checkedAt } : src;
    return { label, value: fmt(s.value), check: s.verified ? s.check : undefined, source };
  };
  const sus = sustainedDps(w);
  const sec = (n: number) => `${num(n)}${tr.sec}`;
  const lines: (Line | null)[] = [
    { label: tr.dps, value: num(dps(w)), calc: w.cls === 'shotgun' ? d.calcNoteShotgun : d.calcNote },
    { label: tr.headDps, value: num(headDps(w)), calc: d.calcNoteHead(HEAD_MULTIPLIER) },
    sus === undefined
      ? { label: tr.sustained, value: '—', note: d.calcSustainedNone }
      : { label: tr.sustained, value: num(sus), calc: d.calcSustained },
    stat('damage', tr.damage, (n) => paren(lang, num(n), tr.headShort(n * HEAD_MULTIPLIER))),
    stat('pellets', d.pellets, num),
    stat('rpm', paren(lang, tr.rpm, tr.rpmUnit), num),
    stat('magazine', tr.magazine, num),
    { label: tr.magDamage, value: num(magDamage(w)), calc: w.cls === 'shotgun' ? d.calcMagShotgun : d.calcMag },
    stat('reload', tr.reload, sec),
    stat('fastReload', d.fastReload, sec),
    stat('aim', d.aimLong, sec),
    stat('draw', d.drawLong, sec),
    stat('range', tr.range, num),
    { label: tr.size, value: sizeText(w.extra.size), check: sizeCheck(w), source: src },
    { label: d.mode, value: w.mode === 'auto' ? tr.auto : tr.single, source: src },
    { label: d.ammo, value: en ? ammo.ammoEn : ammo.ammoJa, source: src },
    shop
      ? { label: tr.price, value: money(shop.price), check: OPERATOR_CHECK, source: priceSrc }
      : { label: d.obtain, value: en ? (NOT_SOLD[w.id]?.en ?? '—') : (NOT_SOLD[w.id]?.ja ?? '—'), source: src },
    shop
      ? {
          label: d.research,
          value: `${shop.research ? money(shop.research) : d.free}${dot(lang)}${shop.tier ? d.tier(ROMAN[shop.tier]) : d.unknownTier}`,
          check: OPERATOR_CHECK,
          source: priceSrc,
        }
      : null,
  ];

  return (
    <div className="border-l-2 border-line-strong py-2 pl-3 text-xs text-fog-dim">
      <p className="mb-2 text-fog-mute">
        {withNick(w.en, w.id, lang)}
        {dot(lang)}
        {en ? cls.en : cls.ja}
      </p>
      <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[max-content_max-content_minmax(0,1fr)]">
        {lines
          .filter((l): l is Line => l !== null)
          .map((l) => (
            <Fragment key={l.label}>
              <dt className="text-fog-mute sm:pt-px">{l.label}</dt>
              <dd className="font-mono text-fog tabular-nums">{l.value}</dd>
              <dd className="mb-1.5 sm:mb-0">
                {l.calc ? (
                  <span>{paren(lang, d.calc, l.calc)}</span>
                ) : l.note ? (
                  <span>{l.note}</span>
                ) : l.check ? (
                  <span>
                    <span className="text-lamp">{statusLabel('確認済み', lang)}</span>
                    {dot(lang)}
                    {d.checkedAt} {showDate(lang, l.check.date)}
                    {dot(lang)}
                    {d.version} {l.check.version}
                    {dot(lang)}
                    {en ? (l.check.howEn ?? l.check.how) : l.check.how}
                  </span>
                ) : l.source ? (
                  <span>
                    {statusLabel('コミュニティ情報・未確認', lang)}
                    {dot(lang)}
                    <a
                      href={l.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-fog"
                    >
                      {l.source.title}
                    </a>
                    {dot(lang)}
                    {d.checkedAt} {showDate(lang, l.source.checkedAt)}
                    {dot(lang)}
                    {d.version} {d.unknown}
                  </span>
                ) : null}
              </dd>
            </Fragment>
          ))}
      </dl>
    </div>
  );
}

export function WeaponsTable() {
  const lang = useLang();
  const en = lang === 'en';
  const tr = T[lang];
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'dps', desc: true });
  const [cls, setCls] = useState<WeaponClass | 'all'>('all');
  const [shopOnly, setShopOnly] = useState(false);
  /** 表全体で出す Mk。その Mk が無い武器は表に出さず、表の下に名前だけ書く */
  const [mk, setMk] = useState(1);
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  const rows = useMemo(() => {
    const list = WEAPON_FAMILIES.flatMap((f) => {
      const w = f.weapons.find((x) => x.mk === mk);
      return w ? [{ f, w }] : [];
    }).filter(({ w }) => (cls === 'all' || w.cls === cls) && (!shopOnly || shopOf(w)));
    const dir = sort.desc ? -1 : 1;
    const byName = (a: WeaponFamily, b: WeaponFamily) => a.name.localeCompare(b.name, 'en', { numeric: true });
    return [...list].sort((a, b) => {
      if (sort.key === 'name') return dir * byName(a.f, b.f);
      const va = sortValue(a.w, sort.key);
      const vb = sortValue(b.w, sort.key);
      // 値の無いもの（買えない武器の値段など）は、向きに関係なく下へ
      if (va === undefined || vb === undefined) return va === vb ? 0 : va === undefined ? 1 : -1;
      return dir * (va - vb) || byName(a.f, b.f);
    });
  }, [sort, cls, shopOnly, mk]);

  /** 今の Mk が無い武器（種類の絞り込みには合わせる） */
  const missing = WEAPON_FAMILIES.filter(
    (f) => !f.weapons.some((x) => x.mk === mk) && (cls === 'all' || f.weapons[0].cls === cls),
  ).map((f) => paren(lang, withNick(f.name, f.id, lang), f.weapons.map((x) => `Mk${x.mk}`).join(en ? '/' : '・')));

  const sortBy = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: !ASC_FIRST.includes(key) }));

  const toggle = (id: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const arrow = (key: SortKey) => (
    <span aria-hidden className={sort.key === key ? 'text-lamp' : 'text-fog-mute'}>
      {sort.key === key ? (sort.desc ? '↓' : '↑') : '↕'}
    </span>
  );

  const header = (key: SortKey, className = '') => {
    const [l1, l2] = tr.head[key];
    return (
      <th
        key={key}
        scope="col"
        aria-sort={sort.key === key ? (sort.desc ? 'descending' : 'ascending') : undefined}
        className={`px-2 pt-1.5 pb-2 align-bottom font-normal ${GROUP_START.has(key) ? 'border-l border-line' : ''} ${className}`}
      >
        <button type="button" onClick={() => sortBy(key)} className="leading-tight whitespace-nowrap hover:text-fog">
          <span className="block">{l1}</span>
          <span className="block">
            {l2 && <span className="text-fog-mute">{l2} </span>}
            {arrow(key)}
          </span>
        </button>
      </th>
    );
  };

  const clsLine = (w: Weapon) => (
    <span className={`block text-xs break-keep ${RARITY_TEXT[w.rarity]}`}>
      {en ? weaponClass(w.cls).en : weaponClass(w.cls).ja}
      {dot(lang)}
      {w.mode === 'auto' ? tr.auto : tr.single}
      {dot(lang)}
      {rarityName(w.rarity, lang)}
    </span>
  );

  const damageText = (w: Weapon) => {
    const d = statOf(w, 'damage')!.value;
    return w.cls === 'shotgun' ? (
      <>
        {num(d)}
        <span className="text-fog-dim"> {tr.pellets(statOf(w, 'pellets')!.value)}</span>
      </>
    ) : (
      num(d)
    );
  };

  const sub = (text: string | null) =>
    text ? <span className="block text-[11px] whitespace-nowrap text-fog-mute">{text}</span> : null;

  const dpsBar = (w: Weapon) => (
    <span aria-hidden className="mt-1 block h-[3px] w-14 bg-line-strong">
      <span className="block h-full bg-lamp" style={{ width: `${(dps(w) / MAX_DPS) * 100}%` }} />
    </span>
  );

  /** 表のマスの中身 */
  const cell = (w: Weapon, key: SortKey) => {
    switch (key) {
      case 'dps':
        return (
          <>
            <span className="block text-base font-bold text-fog">{num(dps(w))}</span>
            <span className="flex justify-end">{dpsBar(w)}</span>
            {sub(w.cls === 'shotgun' ? tr.allPellets : tr.headShort(headDps(w)))}
          </>
        );
      case 'sustained': {
        const v = sustainedDps(w);
        return v === undefined ? (
          <span className="text-fog-mute">{tr.notShown}</span>
        ) : (
          <span className="text-fog">{num(v)}</span>
        );
      }
      case 'damage':
        return (
          <>
            <span className="block whitespace-nowrap text-fog">{damageText(w)}</span>
          </>
        );
      case 'magazine':
        return (
          <>
            <span className="block text-fog">{num(statOf(w, 'magazine')!.value)}</span>
          </>
        );
      case 'magDamage':
        return <span className="text-fog">{num(magDamage(w))}</span>;
      case 'size':
        return <span className="text-fog">{sizeText(w.extra.size)}</span>;
      case 'price': {
        const s = shopOf(w);
        if (!s) return <span className="text-fog-mute">{tr.notSold}</span>;
        const tier = s.tier ? ROMAN[s.tier] : '?';
        return (
          <div className="wide:max-2xl:ml-auto wide:max-2xl:w-[88px] wide:max-2xl:break-keep wide:max-2xl:[&>span]:whitespace-normal">
            <span className="block text-fog">{money(s.price)}</span>
            {sub(s.research ? tr.research(money(s.research), tier) : tr.researchFree(tier))}
          </div>
        );
      }
      case 'name':
        return null;
      default:
        return <span className="text-fog">{num(statOf(w, key)!.value)}</span>;
    }
  };

  /** スマホの帯のマスの中身 */
  const cardValue = (w: Weapon, key: SortKey) => {
    switch (key) {
      case 'sustained': {
        const v = sustainedDps(w);
        return v === undefined ? <span className="text-fog-mute">{tr.notShown}</span> : num(v);
      }
      case 'damage':
        return damageText(w);
      case 'magDamage':
        return num(magDamage(w));
      case 'reload':
      case 'aim':
      case 'draw':
        return `${num(statOf(w, key)!.value)}${tr.sec}`;
      case 'size':
        return sizeText(w.extra.size);
      case 'price': {
        const s = shopOf(w);
        return s ? money(s.price) : tr.notSold;
      }
      case 'dps':
      case 'name':
        return null;
      default:
        return num(statOf(w, key)!.value);
    }
  };
  const CARD_CELLS = COLS.filter((k) => k !== 'dps');
  const cellClass = (k: SortKey) =>
    `px-2 py-1.5 text-right font-mono tabular-nums ${GROUP_START.has(k) ? 'border-l border-line' : ''} ${
      k === 'dps' ? 'bg-night-soft/60' : ''
    }`;

  return (
    <div className="text-sm">
      {/* Mk の切り替え（表全体）と絞り込み */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-4">
        <div role="group" aria-label={tr.mk} className="flex overflow-hidden rounded border border-line-strong">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={mk === n}
              onClick={() => setMk(n)}
              className={`px-4 py-1.5 font-mono ${n > 1 ? 'border-l border-line-strong' : ''} ${
                mk === n ? 'bg-fog text-night' : 'text-fog-dim hover:text-fog'
              }`}
            >
              Mk{n}
            </button>
          ))}
        </div>
        <div role="group" aria-label={tr.cls} className="flex flex-wrap gap-1.5">
          {[{ id: 'all', ja: tr.all, en: tr.all } as const, ...WEAPON_CLASSES].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cls === c.id}
              onClick={() => setCls(c.id)}
              className={`rounded border px-2.5 py-1 ${
                cls === c.id ? 'border-fog bg-night-soft text-fog' : 'border-line-strong text-fog-dim hover:text-fog'
              }`}
            >
              {en ? c.en : c.ja}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-fog-dim">
          <input
            type="checkbox"
            checked={shopOnly}
            onChange={(e) => setShopOnly(e.target.checked)}
            className="accent-[var(--lamp)]"
          />
          {tr.shopOnly}
        </label>
        <span className="text-xs text-fog-mute">{tr.count(rows.length)}</span>
      </div>

      {/* 広い画面: 表。幅が足りないときは、ページでなく表だけを横に動かす */}
      {/* 左メニューの分だけ狭いので、幅 1536px 未満では余白と画像を詰める（2026-12-26） */}
      <div className="hidden overflow-x-auto wide:block max-2xl:[&_.loot-mat]:w-16 max-2xl:[&_td]:px-1 max-2xl:[&_th]:px-1">
        <table className="w-full border-collapse">
          <thead className="text-left text-xs text-fog-dim">
            {/* まとまりの名前 */}
            <tr className="border-t border-line">
              <th colSpan={2} />
              {GROUPS.map((g) => (
                <th
                  key={g.id}
                  scope="colgroup"
                  colSpan={g.cols.length}
                  className="border-l border-line px-2 pt-2 pb-0.5 text-left font-bold tracking-wide text-fog"
                >
                  {tr.groups[g.id]}
                </th>
              ))}
              <th />
            </tr>
            <tr className="border-b border-line">
              <th scope="col" className="w-[72px] px-2 2xl:w-[100px] pt-1.5 pb-2 font-normal">
                <span className="sr-only">{tr.name}</span>
              </th>
              {header('name')}
              {COLS.map((k) => header(k, 'text-right'))}
              <th scope="col" className="px-2 pt-1.5 pb-2 align-bottom font-normal">
                {tr.status}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ f, w }) => {
              const isOpen = open.has(f.id);
              return (
                <Fragment key={f.id}>
                  <tr
                    id={f.id}
                    className={`scroll-mt-28 align-middle hover:bg-night-soft/40 ${isOpen ? '' : 'border-b border-line-soft'}`}
                  >
                    <td className="px-2 py-1.5">
                      <Thumb w={w} />
                    </td>
                    <th scope="row" className="px-2 py-1.5 text-left font-normal">
                      <span className="block whitespace-nowrap text-fog">{withNick(w.en, w.id, lang)}</span>
                      {clsLine(w)}
                    </th>
                    {COLS.map((k) => (
                      <td key={k} className={cellClass(k)}>
                        {cell(w, k)}
                      </td>
                    ))}
                    <td className="px-2 py-1.5">
                      <StatusChip
                        w={w}
                        tr={tr}
                        open={isOpen}
                        onToggle={() => toggle(f.id)}
                        controls={`detail-${f.id}`}
                      />
                    </td>
                  </tr>
                  {isOpen && (
                    <tr id={`detail-${f.id}`} className="border-b border-line-soft">
                      <td />
                      <td colSpan={COLS.length + 2} className="px-2 pb-3">
                        <Detail w={w} lang={lang} tr={tr} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 狭い画面: 1件1つの帯。マスはまとまりの順に3つずつ */}
      <div className="wide:hidden">
        <div className="flex flex-wrap gap-x-3 gap-y-1 border-y border-line py-2 text-xs text-fog-dim">
          {tr.sortBy}
          {COLS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={sort.key === key}
              onClick={() => sortBy(key)}
              className={sort.key === key ? 'text-lamp' : 'hover:text-fog'}
            >
              {key === 'dps' ? tr.dps : tr.card[key]}
              {sort.key === key ? (sort.desc ? '↓' : '↑') : ''}
            </button>
          ))}
        </div>
        <ul>
          {rows.map(({ f, w }) => {
            const isOpen = open.has(f.id);
            return (
              <li key={f.id} id={`m-${f.id}`} className="border-b border-line-soft py-2.5">
                <div className="flex items-center gap-3">
                  <Thumb w={w} small />
                  <span className="min-w-0 flex-1">
                    <span className="block text-fog">{withNick(w.en, w.id, lang)}</span>
                    {clsLine(w)}
                  </span>
                  <span className="shrink-0 text-right font-mono tabular-nums">
                    <span className="block text-base font-bold text-fog">{num(dps(w))}</span>
                    <span className="block text-[11px] text-fog-mute">
                      DPS{w.cls === 'shotgun' && ` ${paren(lang, '', tr.allPellets).trim()}`}
                    </span>
                    <span className="block text-[11px] text-fog-mute">{tr.headShort(headDps(w))}</span>
                  </span>
                </div>
                <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-1 text-xs">
                  {CARD_CELLS.map((key) => (
                    <div key={key} className="min-w-0">
                      <dt className="truncate text-fog-mute">{tr.card[key]}</dt>
                      <dd className="truncate font-mono text-fog tabular-nums">{cardValue(w, key)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-2">
                  <StatusChip w={w} tr={tr} open={isOpen} onToggle={() => toggle(f.id)} controls={`m-detail-${f.id}`} />
                </div>
                {isOpen && (
                  <div id={`m-detail-${f.id}`} className="mt-2">
                    <Detail w={w} lang={lang} tr={tr} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {rows.length === 0 && <p className="py-6 text-fog-mute">{tr.none}</p>}
      {missing.length > 0 && <p className="pt-3 text-xs text-fog-mute">{tr.noMk(mk, missing.join(dot(lang)))}</p>}
    </div>
  );
}
