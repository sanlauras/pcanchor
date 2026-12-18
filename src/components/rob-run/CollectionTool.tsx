'use client';

import { useMemo, useState } from 'react';
import {
  COLLECTION_SETS,
  COLLECTION_SOURCE,
  type CollectionSet,
  findItem,
  findTier,
  itemImage,
  type Tier,
  TIERS,
  type TierId,
} from '@/content/rob-run/collections';
import { type Progress, progressKey, useCollectionProgress } from '@/lib/rob-run/collection-progress';
import { useLang } from '@/lib/use-lang';

/**
 * 画面の文言（2026-12-11 英語版）。英語版では品の名前はゲームの英語名だけを出す（このサイトで付けた日本語名は出さない）
 */
const T = {
  ja: {
    tier: (t: Tier) => t.name,
    crate: (t: Tier) => t.crate,
    unlock: (t: Tier) => t.unlock,
    progress: '進み具合',
    done: '完成',
    ofSets: (n: number) => `/ ${n} セット`,
    collected: '集めた品',
    reward: '受け取れる報酬',
    nextTitle: '次に探すもの',
    nextHelp: 'あと1つで完成するセットが多い品から並べています。セットの名前を押すと、そのカードへ移ります。',
    filters: '絞り込み',
    tierGroup: '段',
    all: 'すべて',
    hideDone: '完成したセットを隠す',
    searchPh: '品の名前（日本語・英語）',
    searchLabel: '品の名前で探す',
    tierSets: (t: Tier) => `${t.name}のセット`,
    tierDone: (d: string, n: number) => `${d} / ${n} 完成`,
    tierReward: (t: Tier, price: string) => `報酬 ${t.crate}（${price}）${t.unlock ? `・${t.unlock}` : ''}`,
    noMatch: '条件に合うセットがありません。',
    resetConfirm: 'チェックをすべて消します。元に戻せません。よろしいですか？',
    reset: 'チェックをすべて消す',
    setDone: '完成',
    verified: (d: string) => `ゲーム内で確認 ${d}`,
    unverified: 'コミュニティ情報・未確認',
    less: (n: string) => `${n}を1つ減らす`,
    more: (n: string) => `${n}を1つ増やす`,
  },
  en: {
    tier: (t: Tier) => t.en,
    crate: (t: Tier) => t.crateEn,
    unlock: (t: Tier) => t.unlockEn,
    progress: 'Progress',
    done: 'Done',
    ofSets: (n: number) => `/ ${n} sets`,
    collected: 'Items collected',
    reward: 'Rewards earned',
    nextTitle: 'What to look for next',
    nextHelp: 'Items that would finish the most sets come first. Tap a set name to jump to its card.',
    filters: 'Filters',
    tierGroup: 'Tier',
    all: 'All',
    hideDone: 'Hide finished sets',
    searchPh: 'Item name',
    searchLabel: 'Search by item name',
    tierSets: (t: Tier) => `${t.en} sets`,
    tierDone: (d: string, n: number) => `${d} / ${n} done`,
    tierReward: (t: Tier, price: string) => `Reward: ${t.crateEn} (${price})${t.unlockEn ? ` · ${t.unlockEn}` : ''}`,
    noMatch: 'No sets match.',
    resetConfirm: "This clears every checkmark and can't be undone. Continue?",
    reset: 'Clear all checkmarks',
    setDone: 'Done',
    verified: (d: string) => `Verified in-game ${d}`,
    unverified: 'Community info (unverified)',
    less: (n: string) => `One fewer ${n}`,
    more: (n: string) => `One more ${n}`,
  },
};
type Tr = (typeof T)['ja'];

/**
 * コレクションテーブル チェックリスト（2026-12-03）。品を押すと「持っている」になり、セットの完成と報酬の合計が出る。
 * 見た目: 品はレア度の色の無地の上に置く（rarity.ts）。持っていない品は暗くする（透けさせると地の色が絵に混ざるので、明るさを落とす）。
 * 持っている品は明るく、オレンジの枠と右上の丸い ✓（レジェンダリーの金と見分けるため丸い札にした）。
 * 光・グラデーション・すりガラスは使わない（CLAUDE.md ルール8）。画像は許可を得た切り抜き（collections.ts）。
 */

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

function have(p: Progress, setId: string, itemId: string, count: number) {
  return Math.min(p[progressKey(setId, itemId)] ?? 0, count);
}

function isDone(p: Progress, s: CollectionSet) {
  return s.needs.every((n) => have(p, s.id, n.item, n.count) >= n.count);
}

const setLabel = (s: CollectionSet, tr: Tr) => `${tr.tier(findTier(s.tier))} ${s.no}`;

/** 足りない品を「完成させるセットの数 → 使うセットの数」の順に並べる */
function nextToFind(p: Progress) {
  const score = new Map<string, { finishes: number; sets: CollectionSet[] }>();
  for (const s of COLLECTION_SETS) {
    const missing = s.needs.filter((n) => have(p, s.id, n.item, n.count) < n.count);
    if (missing.length === 0) continue;
    for (const n of missing) {
      const e = score.get(n.item) ?? { finishes: 0, sets: [] };
      if (missing.length === 1) e.finishes += 1;
      e.sets.push(s);
      score.set(n.item, e);
    }
  }
  return [...score.entries()]
    .sort((a, b) => b[1].finishes - a[1].finishes || b[1].sets.length - a[1].sets.length)
    .slice(0, 8);
}

export function CollectionTool() {
  const { progress, setCount, bump, reset } = useCollectionProgress();
  const p = useMemo(() => progress ?? {}, [progress]);
  const [tier, setTier] = useState<TierId | 'all'>('all');
  const [hideDone, setHideDone] = useState(false);
  const [query, setQuery] = useState('');
  const lang = useLang();
  const en = lang === 'en';
  const tr = T[lang];

  const totals = useMemo(() => {
    let items = 0;
    let got = 0;
    let done = 0;
    let reward = 0;
    for (const s of COLLECTION_SETS) {
      for (const n of s.needs) {
        items += n.count;
        got += have(p, s.id, n.item, n.count);
      }
      if (isDone(p, s)) {
        done += 1;
        reward += findTier(s.tier).price;
      }
    }
    return { items, got, done, reward };
  }, [p]);

  const next = useMemo(() => nextToFind(p), [p]);

  const q = query.trim().toLowerCase();
  const matches = (itemId: string) => {
    if (!q) return false;
    const i = findItem(itemId);
    return i.en.toLowerCase().includes(q) || (!en && i.ja.toLowerCase().includes(q));
  };
  const visible = COLLECTION_SETS.filter(
    (s) =>
      (tier === 'all' || s.tier === tier) &&
      !(hideDone && isDone(p, s)) &&
      (!q || s.needs.some((n) => matches(n.item))),
  );

  const loaded = progress !== undefined;

  return (
    <div className="space-y-8 text-sm">
      {/* 進み具合 */}
      <section aria-label={tr.progress} className="grid gap-4 border-y border-line py-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <p className="flex items-baseline gap-2">
          <span className="text-fog-dim">{tr.done}</span>
          <span className="font-mono text-4xl text-fog tabular-nums">{loaded ? totals.done : '–'}</span>
          <span className="font-mono text-fog-dim">{tr.ofSets(COLLECTION_SETS.length)}</span>
        </p>
        <div className="sm:pl-8">
          <div className="flex flex-wrap justify-between gap-x-4 text-xs text-fog-dim">
            <span>
              {tr.collected} <span className="font-mono text-fog tabular-nums">{loaded ? totals.got : '–'}</span> / {totals.items}
            </span>
            <span>
              {tr.reward} <span className="font-mono text-lamp tabular-nums">{money(totals.reward)}</span>
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full bg-lamp" style={{ width: `${(totals.got / totals.items) * 100}%` }} />
          </div>
        </div>
      </section>

      {/* 次に探すもの */}
      {loaded && next.length > 0 && (
        <section aria-labelledby="next-find">
          <h2 id="next-find" className="mb-1 font-bold text-fog">
            {tr.nextTitle}
          </h2>
          <p className="mb-3 text-xs text-fog-mute">{tr.nextHelp}</p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {next.map(([id, e]) => {
              const item = findItem(id);
              return (
                <li key={id} className="flex gap-3 rounded-md border border-line p-2">
                  <span data-rarity={item.rarity} className="loot-mat flex size-14 shrink-0 items-center justify-center rounded">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={itemImage(id)} alt="" className="max-h-10 max-w-12" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-fog">{en ? item.en : item.ja}</span>
                    {!en && <span className="block truncate text-xs text-fog-mute">{item.en}</span>}
                    <span className="mt-1 flex flex-wrap gap-1">
                      {e.sets.map((s) => (
                        <a key={s.id} href={`#col-${s.id}`} className="rounded border border-line-strong px-1.5 text-xs text-fog-dim hover:border-lamp hover:text-fog">
                          {setLabel(s, tr)}
                        </a>
                      ))}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 絞り込み */}
      <section aria-label={tr.filters} className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div role="group" aria-label={tr.tierGroup} className="flex overflow-hidden rounded border border-line-strong">
          {([['all', tr.all] as const, ...TIERS.map((t) => [t.id, tr.tier(t)] as const)]).map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tier === id}
              onClick={() => setTier(id)}
              className={`px-3 py-1.5 ${tier === id ? 'bg-lamp text-night' : 'text-fog-dim hover:text-fog'}`}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-fog-dim">
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} className="size-4 accent-[var(--lamp)]" />
          {tr.hideDone}
        </label>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr.searchPh}
          aria-label={tr.searchLabel}
          className="h-9 min-w-0 flex-1 rounded border border-line-strong bg-night-soft px-2 text-fog sm:max-w-64"
        />
      </section>

      {/* セットのカード（段ごと） */}
      {TIERS.filter((t) => visible.some((s) => s.tier === t.id)).map((t) => {
        const inTier = COLLECTION_SETS.filter((s) => s.tier === t.id);
        const doneInTier = inTier.filter((s) => isDone(p, s)).length;
        return (
          <section key={t.id} aria-labelledby={`tier-${t.id}`}>
            <div className="mb-3 flex flex-wrap items-baseline gap-x-3 border-b border-line pb-2">
              <h2 id={`tier-${t.id}`} className="text-lg font-bold text-fog">
                {tr.tierSets(t)}
              </h2>
              {!en && <span className="text-xs text-fog-mute">{t.en}</span>}
              <span className="font-mono text-xs text-fog-dim tabular-nums">
                {tr.tierDone(loaded ? String(doneInTier) : '–', inTier.length)}
              </span>
              <span className="ml-auto text-xs text-fog-dim">{tr.tierReward(t, money(t.price))}</span>
            </div>
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visible
                .filter((s) => s.tier === t.id)
                .map((s) => (
                  <SetCard
                    key={s.id}
                    set={s}
                    progress={p}
                    loaded={loaded}
                    setCount={setCount}
                    bump={bump}
                    highlight={matches}
                    tr={tr}
                    en={en}
                  />
                ))}
            </ul>
          </section>
        );
      })}
      {visible.length === 0 && <p className="text-fog-mute">{tr.noMatch}</p>}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            if (window.confirm(tr.resetConfirm)) reset();
          }}
          className="rounded border border-line-strong px-3 py-1.5 text-xs text-fog-dim hover:border-lamp hover:text-fog"
        >
          {tr.reset}
        </button>
      </div>
    </div>
  );
}

function SetCard({
  set: s,
  progress: p,
  loaded,
  setCount,
  bump,
  highlight,
  tr,
  en,
}: {
  set: CollectionSet;
  progress: Progress;
  loaded: boolean;
  setCount: (key: string, n: number) => void;
  bump: (key: string, delta: number, max: number) => void;
  highlight: (itemId: string) => boolean;
  tr: Tr;
  en: boolean;
}) {
  const t = findTier(s.tier);
  const done = loaded && isDone(p, s);
  const got = s.needs.filter((n) => have(p, s.id, n.item, n.count) >= n.count).length;

  return (
    <li
      id={`col-${s.id}`}
      className={`flex scroll-mt-28 flex-col rounded-md border bg-night-soft ${done ? 'border-lamp' : 'border-line'}`}
    >
      <div className="flex items-baseline justify-between gap-2 px-3 pt-2.5 pb-2">
        <h3 className="font-bold text-fog">
          {tr.tier(t)} {s.no}
        </h3>
        <span className={`font-mono text-xs tabular-nums ${done ? 'text-lamp' : 'text-fog-dim'}`}>
          {done ? tr.setDone : `${loaded ? got : '–'} / ${s.needs.length}`}
        </span>
      </div>

      <ul className={`grid gap-1.5 px-3 ${s.needs.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {s.needs.map((n) => {
          const item = findItem(n.item);
          const key = progressKey(s.id, n.item);
          const h = have(p, s.id, n.item, n.count);
          const full = h >= n.count;
          const many = n.count > 1;
          return (
            <li key={n.item} className="flex min-w-0 flex-col">
              <button
                type="button"
                aria-pressed={full}
                aria-label={`${en ? item.en : `${item.ja}（${item.en}）`}${many ? ` ${h}/${n.count}` : ''}`}
                onClick={() => setCount(key, full ? 0 : n.count)}
                data-rarity={item.rarity}
                className={`loot-mat relative flex h-16 items-center justify-center rounded border-2 ${
                  full ? 'border-lamp' : 'border-transparent hover:border-fog-mute'
                } ${highlight(n.item) ? 'outline-2 outline-offset-1 outline-fog' : ''}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={itemImage(n.item)} alt="" loading="lazy" className={`max-h-11 max-w-[85%] ${full ? '' : 'brightness-50 saturate-50'}`} />
                {full && (
                  <span
                    aria-hidden
                    className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-lamp text-xs font-bold text-night"
                  >
                    ✓
                  </span>
                )}
                {many && (
                  <span className="absolute bottom-1 right-1 rounded-sm bg-night-deep/80 px-0.5 font-mono text-[11px] text-fog tabular-nums">
                    {h}/{n.count}
                  </span>
                )}
              </button>
              <span className="mt-1 text-[11px] leading-tight text-fog [overflow-wrap:anywhere]">{en ? item.en : item.ja}</span>
              {!en && <span className="text-[10px] leading-tight text-fog-mute [overflow-wrap:anywhere]">{item.en}</span>}
              {many && (
                <span className="mt-1 flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={tr.less(en ? item.en : item.ja)}
                    onClick={() => bump(key, -1, n.count)}
                    className="flex size-6 items-center justify-center rounded border border-line-strong text-fog-dim hover:border-lamp"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    aria-label={tr.more(en ? item.en : item.ja)}
                    onClick={() => bump(key, 1, n.count)}
                    className="flex size-6 items-center justify-center rounded border border-line-strong text-fog-dim hover:border-lamp"
                  >
                    ＋
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 border-t border-line-soft px-3 py-2 text-xs">
        <span className="text-fog-dim">{tr.crate(t)}</span>
        <span className="font-mono text-fog tabular-nums">{money(t.price)}</span>
      </p>
      <p className="px-3 pb-2 text-[10px] text-fog-mute">{/* 全セットの中身は運営者が画面で確かめた（2026-12-18）。セットごとの verified があればそちらの日付 */}
        {tr.verified((s.verified ?? COLLECTION_SOURCE.confirmed).checkedAt)}</p>
    </li>
  );
}
