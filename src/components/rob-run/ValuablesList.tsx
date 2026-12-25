'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { COLLECTION_SETS, findTier, itemImage } from '@/content/rob-run/collections';
import { RARITIES, RARITY_TEXT, type RarityId, rarityName } from '@/content/rob-run/rarity';
import { type Valuable, VALUABLES } from '@/content/rob-run/valuables';
import { localePath } from '@/lib/i18n';
import { useLang } from '@/lib/use-lang';

/**
 * アイテムの売値一覧（2026-12-03）。最初は売値の高い順。見出しを押すと並べ替え、レア度で絞り込み、名前で検索できる。
 * 画像の地はレア度の色（globals.css の .loot-mat[data-rarity]）。
 * パソコンの幅では表、スマホの幅では1件1行の帯にする（横スクロールさせない）。
 */

type SortKey = 'price' | 'perSlot' | 'name';

/** 画面の文言（日本語と英語） */
const T = {
  ja: {
    rarity: 'レア度',
    all: 'すべて',
    placeholder: '名前（日本語・英語）',
    searchLabel: '名前で探す',
    count: (n: number) => `${n} 件`,
    image: '画像',
    name: '名前',
    price: '売値',
    perSlot: '1マスあたり',
    size: '大きさ',
    collection: 'コレクション',
    stack: (n: number) => `${n}個まで重ねる`,
    sortBy: '並べ替え：',
    perSlotShort: '1マス',
    none: '条件に合う品がありません。',
  },
  en: {
    rarity: 'Rarity',
    all: 'All',
    placeholder: 'Item name',
    searchLabel: 'Search by name',
    count: (n: number) => `${n} items`,
    image: 'Image',
    name: 'Name',
    price: 'Sell price',
    perSlot: 'Per slot',
    size: 'Size',
    collection: 'Collection',
    stack: (n: number) => `Stacks to ${n}`,
    sortBy: 'Sort:',
    perSlotShort: 'per slot',
    none: 'No items match.',
  },
};

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** 品 → その品を使うコレクションのセット */
const SETS_BY_ITEM = (() => {
  const m = new Map<string, { id: string; label: string; labelEn: string }[]>();
  for (const s of COLLECTION_SETS) {
    for (const n of s.needs) {
      const list = m.get(n.item) ?? [];
      const tier = findTier(s.tier);
      list.push({ id: s.id, label: `${tier.name} ${s.no}`, labelEn: `${tier.en} ${s.no}` });
      m.set(n.item, list);
    }
  }
  return m;
})();

const sizeLabel = (size: string) => size.replace('x', '×');

function Thumb({ v, small = false }: { v: Valuable; small?: boolean }) {
  return (
    <span
      data-rarity={v.rarity}
      className={`loot-mat flex shrink-0 items-center justify-center rounded ${small ? 'h-12 w-14' : 'h-14 w-[72px]'}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={itemImage(v.id)} alt="" loading="lazy" className={small ? 'max-h-9 max-w-12' : 'max-h-10 max-w-16'} />
    </span>
  );
}

function SetLinks({ id }: { id: string }) {
  const lang = useLang();
  const sets = SETS_BY_ITEM.get(id);
  if (!sets) return <span className="text-fog-mute">—</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {sets.map((s) => (
        <Link
          key={s.id}
          href={localePath(lang, `/rob-run/tools/collection#col-${s.id}`)}
          className="rounded border border-line-strong px-1.5 text-xs whitespace-nowrap text-fog-dim hover:border-lamp hover:text-fog"
        >
          {lang === 'en' ? s.labelEn : s.label}
        </Link>
      ))}
    </span>
  );
}

export function ValuablesList() {
  const lang = useLang();
  const en = lang === 'en';
  const tr = T[lang];
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: 'price', desc: true });
  const [rarity, setRarity] = useState<RarityId | 'all'>('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = VALUABLES.filter(
      (v) =>
        (rarity === 'all' || v.rarity === rarity) &&
        (!q || v.en.toLowerCase().includes(q) || (!en && v.ja.toLowerCase().includes(q))),
    );
    const dir = sort.desc ? -1 : 1;
    return [...list].sort((a, b) =>
      sort.key === 'name'
        ? dir * (en ? a.en.localeCompare(b.en, 'en') : a.ja.localeCompare(b.ja, 'ja'))
        : dir * (a[sort.key] - b[sort.key]),
    );
  }, [sort, rarity, query, en]);

  const sortBy = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key !== 'name' }));

  const header = (key: SortKey, label: string, className = '') => (
    <th
      scope="col"
      aria-sort={sort.key === key ? (sort.desc ? 'descending' : 'ascending') : undefined}
      className={`px-3 py-2.5 font-normal ${className}`}
    >
      <button type="button" onClick={() => sortBy(key)} className="hover:text-fog">
        {label}
        <span aria-hidden className={sort.key === key ? 'text-lamp' : 'text-fog-mute'}>
          {sort.key === key ? (sort.desc ? ' ↓' : ' ↑') : ' ↕'}
        </span>
      </button>
    </th>
  );

  return (
    <div className="text-sm">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pb-4">
        <div role="group" aria-label={tr.rarity} className="flex flex-wrap gap-1.5">
          {([{ id: 'all', name: tr.all, en: tr.all } as const, ...RARITIES]).map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={rarity === r.id}
              onClick={() => setRarity(r.id)}
              className={`flex items-center gap-1.5 rounded border px-2.5 py-1 ${
                rarity === r.id ? 'border-fog bg-night-soft text-fog' : 'border-line-strong text-fog-dim hover:text-fog'
              }`}
            >
              {r.id !== 'all' && <span aria-hidden className="size-3 rounded-sm" style={{ background: `var(--rarity-${r.id})` }} />}
              {en ? r.en : r.name}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr.placeholder}
          aria-label={tr.searchLabel}
          className="h-9 min-w-0 flex-1 rounded border border-line-strong bg-night-soft px-2 text-fog sm:max-w-64"
        />
        <span className="text-xs text-fog-mute">{tr.count(rows.length)}</span>
      </div>

      {/* パソコンの幅: 表 */}
      <table className="hidden w-full border-collapse mid:table">
        <thead className="border-y border-line text-left text-xs text-fog-dim">
          <tr>
            <th scope="col" className="w-[88px] px-3 py-2.5 font-normal">
              <span className="sr-only">{tr.image}</span>
            </th>
            {header('name', tr.name)}
            {header('price', tr.price, 'text-right')}
            {header('perSlot', tr.perSlot, 'text-right')}
            <th scope="col" className="px-3 py-2.5 font-normal">
              {tr.size}
            </th>
            <th scope="col" className="px-3 py-2.5 font-normal">
              {tr.rarity}
            </th>
            <th scope="col" className="px-3 py-2.5 font-normal">
              {tr.collection}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v) => (
            <tr key={v.id} id={v.id} className="scroll-mt-28 border-b border-line-soft align-middle">
              <td className="px-3 py-1.5">
                <Thumb v={v} />
              </td>
              <th scope="row" className="px-3 py-1.5 text-left font-normal">
                <span className="block text-fog">{en ? v.en : v.ja}</span>
                {!en && <span className="block text-xs text-fog-mute">{v.en}</span>}
              </th>
              <td className="px-3 py-1.5 text-right font-mono text-fog tabular-nums">{money(v.price)}</td>
              <td className="px-3 py-1.5 text-right font-mono text-fog-dim tabular-nums">
                {money(v.perSlot)}
                {v.stack && <span className="block text-[11px] text-fog-mute">{tr.stack(v.stack)}</span>}
              </td>
              <td className="px-3 py-1.5 font-mono text-fog-dim">{sizeLabel(v.size)}</td>
              <td className={`px-3 py-1.5 text-xs ${RARITY_TEXT[v.rarity]}`}>{rarityName(v.rarity, lang)}</td>
              <td className="px-3 py-1.5">
                <SetLinks id={v.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* スマホの幅: 1件1行の帯 */}
      <div className="mid:hidden">
        <div className="flex gap-1.5 border-y border-line py-2 text-xs text-fog-dim">
          {tr.sortBy}
          {(
            [
              ['price', tr.price],
              ['perSlot', tr.perSlot],
              ['name', tr.name],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={sort.key === key}
              onClick={() => sortBy(key)}
              className={sort.key === key ? 'text-lamp' : 'hover:text-fog'}
            >
              {label}
              {sort.key === key ? (sort.desc ? '↓' : '↑') : ''}
            </button>
          ))}
        </div>
        <ul>
          {rows.map((v) => (
            <li key={v.id} className="flex items-center gap-3 border-b border-line-soft py-2">
              <Thumb v={v} small />
              <span className="min-w-0 flex-1">
                <span className="block text-fog">{en ? v.en : v.ja}</span>
                {!en && <span className="block truncate text-xs text-fog-mute">{v.en}</span>}
                <span className={`block text-[11px] ${RARITY_TEXT[v.rarity]}`}>
                  {rarityName(v.rarity, lang)}
                  {en ? ' · ' : '・'}
                  {sizeLabel(v.size)}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-mono text-fog tabular-nums">{money(v.price)}</span>
                <span className="block font-mono text-[11px] text-fog-mute tabular-nums">
                  {en ? `${money(v.perSlot)} ${tr.perSlotShort}` : `${tr.perSlotShort} ${money(v.perSlot)}`}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {rows.length === 0 && <p className="py-6 text-fog-mute">{tr.none}</p>}
    </div>
  );
}
