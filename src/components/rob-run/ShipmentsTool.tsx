'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { rarityName } from '@/content/rob-run/rarity';
import { BRANCHES, type BranchId, SHIPMENT_BY_ID, type Shipment, shipmentImage, SHIPMENTS } from '@/content/rob-run/shipments';
import {
  branchTree,
  money,
  pathIds,
  researchOrder,
  stepsWithin,
  TIER_LABEL,
  totals,
  type TreeNode,
} from '@/lib/rob-run/shipments';

/**
 * Shipments の費用（2026-12-04）。分野ごとの研究の木を描き、欲しい物を押すと、そこまでの道すじが光って合計に入る。
 * 研究済みの印を付けた物は合計から外す。所持金を入れると、研究の順番の何歩目まで進めるかを出す。
 * 入力はこのブラウザの localStorage にだけ保存し、どこにも送らない。
 */

const KEY = 'gameanchor:robrun:shipments';

type Saved = { branch: BranchId; goals: string[]; done: string[]; cash: number };
const EMPTY: Saved = { branch: 'vehicles', goals: [], done: [], cash: 0 };

/** 分野のボタンに出す代表の品 */
const BRANCH_ICON: Record<BranchId, string> = {
  vehicles: 'longhorn_van',
  weapons: 'kl545_m1',
  equipment: 'vest3_m1',
  gadgets: 'lockpick_1',
  furniture: 'storage_3',
  production: 'meth_lab_1',
  titles: 'police_badge_1',
  construction: 'home_2',
};

/** よく狙われる物。押すと欲しい物に足す（その分野へ移る） */
const EXAMPLES: { label: string; id: string }[] = [
  { label: '拠点を固める（ヒューズのレジェンダリー）', id: 'defense_module_3' },
  { label: 'コレクションの段をすべて開ける', id: 'collection_upgrade_3' },
  { label: 'いちばん大きい金庫', id: 'storage_3' },
  { label: '最上位の車 Buletti Soltempra', id: 'buletti_soltempra' },
];

function readSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Saved>;
    const ids = (list: unknown) =>
      Array.isArray(list) ? [...new Set(list.filter((x): x is string => typeof x === 'string' && SHIPMENT_BY_ID.has(x)))] : [];
    return {
      branch: BRANCHES.some((b) => b.id === v.branch) ? (v.branch as BranchId) : 'vehicles',
      goals: ids(v.goals),
      done: ids(v.done),
      cash: typeof v.cash === 'number' && v.cash > 0 ? Math.floor(v.cash) : 0,
    };
  } catch {
    return null;
  }
}

function writeSaved(v: Saved) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    // 保存できない環境。その場の値で続ける
  }
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function Thumb({ s, className = 'h-12 w-14' }: { s: Shipment; className?: string }) {
  return (
    <span data-rarity={s.rarity} className={`loot-mat flex shrink-0 items-center justify-center rounded ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shipmentImage(s.id)} alt="" loading="lazy" className="max-h-[80%] max-w-[85%]" />
    </span>
  );
}

export function ShipmentsTool() {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // 保存先はブラウザにしか無いので、開いた後に読む
    const v = readSaved();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (v) setSaved(v);
    setLoaded(true);
  }, []);

  const update = (fn: (prev: Saved) => Saved) =>
    setSaved((prev) => {
      const next = fn(prev);
      writeSaved(next);
      return next;
    });

  const done = useMemo(() => new Set(saved.done), [saved.done]);
  const path = useMemo(() => pathIds(saved.goals), [saved.goals]);
  const goals = useMemo(() => new Set(saved.goals), [saved.goals]);
  const tree = useMemo(() => branchTree(saved.branch), [saved.branch]);

  const branchStats = useMemo(
    () =>
      Object.fromEntries(
        BRANCHES.map((b) => {
          const items = SHIPMENTS.filter((s) => s.branch === b.id);
          return [b.id, { count: items.length, picked: items.filter((s) => goals.has(s.id)).length }];
        }),
      ) as Record<BranchId, { count: number; picked: number }>,
    [goals],
  );

  const pickExample = (id: string) =>
    update((p) => ({ ...p, branch: SHIPMENT_BY_ID.get(id)!.branch, goals: p.goals.includes(id) ? p.goals : [...p.goals, id] }));

  return (
    <div className="grid gap-8 text-sm lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <section aria-labelledby="branch-h">
          <h2 id="branch-h" className="mb-1 font-bold text-fog">
            1. 分野を選ぶ
          </h2>
          <p className="mb-3 text-xs text-fog-mute">押した分野の研究の木が、下に出ます。オレンジの数字は、その分野で選んだ欲しい物の数です。</p>
          <div role="tablist" aria-label="分野" className="grid grid-cols-4 gap-1.5 md:grid-cols-8">
            {BRANCHES.map((b) => {
              const st = branchStats[b.id];
              const on = saved.branch === b.id;
              const icon = SHIPMENT_BY_ID.get(BRANCH_ICON[b.id])!;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => update((p) => ({ ...p, branch: b.id }))}
                  className={`relative flex flex-col items-center gap-1 rounded-md border-2 px-1 pt-2 pb-1.5 ${
                    on ? 'border-lamp bg-night-soft text-fog' : 'border-line bg-night-deep text-fog-dim hover:border-fog-mute hover:text-fog'
                  }`}
                >
                  <Thumb s={icon} className={`h-11 w-14 ${on ? '' : 'opacity-75'}`} />
                  <span className="text-center text-xs leading-tight font-bold">{b.ja}</span>
                  <span className="font-mono text-[10px] text-fog-mute tabular-nums">{st.count}件</span>
                  {loaded && st.picked > 0 && (
                    <span className="absolute -top-2 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-lamp px-1 font-mono text-[11px] font-bold text-night tabular-nums">
                      {st.picked}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="tree-h" className="mt-8">
          <h2 id="tree-h" className="mb-1 font-bold text-fog">
            2. 欲しい物を押す（{BRANCHES.find((b) => b.id === saved.branch)!.ja}）
          </h2>
          <p className="text-xs leading-relaxed text-fog-mute">
            左から右へ、研究できる順に伸びています。品を押すと「欲しい物」になり、そこまでの道すじがオレンジで光ります。すでに研究した物は右上の「済」を押してください。
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            <span className="text-fog-mute">迷ったら例から:</span>
            {EXAMPLES.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => pickExample(e.id)}
                className="rounded border border-line-strong px-2 py-1 text-fog-dim hover:border-lamp hover:text-fog"
              >
                {e.label}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-4 overflow-x-auto pb-4">
          <ul className="space-y-3">
            {tree.map((n) => (
              <li key={n.item.id} className="border-b border-line-soft pb-3 last:border-0">
                <Branch
                  node={n}
                  path={path}
                  goals={goals}
                  done={done}
                  loaded={loaded}
                  onGoal={(id) => update((p) => ({ ...p, goals: toggle(p.goals, id) }))}
                  onDone={(id) => update((p) => ({ ...p, done: toggle(p.done, id) }))}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Summary saved={saved} done={done} loaded={loaded} update={update} />
    </div>
  );
}

type BranchProps = {
  node: TreeNode;
  path: Set<string>;
  goals: Set<string>;
  done: Set<string>;
  loaded: boolean;
  onGoal: (id: string) => void;
  onDone: (id: string) => void;
};

/** 木の1つの枝。パソコンの幅では右へ、スマホの幅では下へ字下げして伸びる */
function Branch({ node, ...rest }: BranchProps) {
  const { path } = rest;
  const kids = node.children;
  const lit = (id: string) => path.has(id);
  return (
    <div className="flex flex-col lg:flex-row lg:items-center">
      <ItemTile s={node.item} {...rest} />
      {kids.length > 0 && (
        <>
          <span
            aria-hidden
            className={`hidden h-0.5 w-5 shrink-0 lg:block ${kids.some((k) => lit(k.item.id)) ? 'bg-lamp' : 'bg-line-strong'}`}
          />
          <ul className="ml-5 lg:ml-0">
            {kids.map((k) => (
              <li
                key={k.item.id}
                className={`relative py-1 pl-4 before:absolute before:left-0 before:top-[34px] before:h-0.5 before:w-4 lg:pl-5 lg:before:w-5 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-0.5 after:bg-line-strong last:after:bottom-auto last:after:h-[35px] lg:before:top-1/2 lg:first:after:top-1/2 lg:last:after:top-0 lg:last:after:bottom-1/2 lg:last:after:h-auto lg:only:after:hidden ${
                  lit(k.item.id) ? 'before:bg-lamp' : 'before:bg-line-strong'
                }`}
              >
                <Branch node={k} {...rest} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ItemTile({ s, path, goals, done, loaded, onGoal, onDone }: Omit<BranchProps, 'node'> & { s: Shipment }) {
  const isGoal = loaded && goals.has(s.id);
  const onPath = loaded && path.has(s.id);
  const isDone = loaded && done.has(s.id);
  const border = isGoal ? 'border-lamp border-2' : onPath ? 'border-lamp/60 border-dashed' : 'border-line';
  return (
    <div className={`relative w-full min-w-0 shrink-0 rounded-md lg:w-[232px] border bg-night-soft ${border} ${isDone ? 'opacity-55' : ''}`}>
      <button
        type="button"
        onClick={() => onGoal(s.id)}
        aria-pressed={isGoal}
        aria-label={`${s.ja}${isGoal ? '（欲しい物。押すと外す）' : '（押すと欲しい物に入れる）'}`}
        className="flex w-full items-center gap-2.5 p-1.5 pr-8 text-left"
      >
        <Thumb s={s} />
        <span className="min-w-0">
          <span className="block text-[13px] leading-tight text-fog [overflow-wrap:anywhere]">{s.ja}</span>
          <span className="mt-0.5 block font-mono text-[11px] text-fog-dim tabular-nums">
            研究 {s.research === 0 ? '無料' : money(s.research)}
          </span>
          <span className="block text-[10px] text-fog-mute">
            {rarityName(s.rarity)}・店 {TIER_LABEL[s.tier]}
            {s.jail ? `・刑期${s.jail}年` : ''}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => onDone(s.id)}
        aria-pressed={isDone}
        aria-label={`${s.ja}を研究済みにする`}
        title="研究済み"
        className={`absolute top-1 right-1 flex h-6 min-w-6 items-center justify-center rounded px-1 text-[11px] ${
          isDone ? 'bg-fog-mute text-night' : 'border border-line-strong text-fog-mute hover:border-fog-dim hover:text-fog'
        }`}
      >
        {isDone ? '✓' : '済'}
      </button>
      {isGoal && (
        <span className="absolute -top-2 left-2 rounded-sm bg-lamp px-1 text-[10px] font-bold text-night">欲しい</span>
      )}
    </div>
  );
}

function Summary({
  saved,
  done,
  loaded,
  update,
}: {
  saved: Saved;
  done: Set<string>;
  loaded: boolean;
  update: (fn: (prev: Saved) => Saved) => void;
}) {
  const order = useMemo(() => researchOrder(saved.goals, done), [saved.goals, done]);
  const t = useMemo(() => totals(saved.goals, done), [saved.goals, done]);
  const { cumulative, reach } = useMemo(() => stepsWithin(order, saved.cash), [order, saved.cash]);
  const total = t.research + t.purchase;
  const empty = !loaded || saved.goals.length === 0;

  return (
    <aside aria-labelledby="sum-h" className="lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-md border border-line-strong bg-night-deep">
        <div className="border-b border-line px-4 py-3">
          <h2 id="sum-h" className="font-bold text-fog">
            合計
          </h2>
          {empty ? (
            <p className="mt-1 text-xs text-fog-mute">木の中から欲しい物を押すと、ここに合計が出ます。</p>
          ) : (
            <>
              <p className="mt-1 font-mono text-3xl text-fog tabular-nums">{money(total)}</p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <dt className="text-fog-dim">研究費</dt>
                <dd className="text-right font-mono text-fog tabular-nums">
                  {money(t.research)}
                  <span className="text-fog-mute">（{t.researchCount}件）</span>
                </dd>
                <dt className="text-fog-dim">購入費</dt>
                <dd className="text-right font-mono text-fog tabular-nums">
                  {money(t.purchase)}
                  <span className="text-fog-mute">（欲しい物 {saved.goals.length}件）</span>
                </dd>
                <dt className="text-fog-dim">店のティア</dt>
                <dd className="text-right text-fog">{t.tier ? `${TIER_LABEL[t.tier]} 以上の地区` : '不明'}</dd>
                <dt className="text-fog-dim">必要な刑期</dt>
                <dd className="text-right text-fog">
                  {t.jail ? `${t.jail}年（${t.jailItem?.ja}）` : 'なし'}
                </dd>
              </dl>
            </>
          )}
        </div>

        {!empty && (
          <>
            <div className="border-b border-line px-4 py-3">
              <label className="flex items-center justify-between gap-3 text-xs text-fog-dim">
                今の所持金
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={saved.cash || ''}
                  placeholder="0"
                  onChange={(e) => {
                    const n = Math.floor(Number(e.target.value));
                    update((p) => ({ ...p, cash: Number.isFinite(n) && n > 0 ? n : 0 }));
                  }}
                  className="h-8 w-36 rounded border border-line-strong bg-night-soft px-2 text-right font-mono text-fog tabular-nums"
                />
              </label>
              {saved.cash > 0 && (
                <>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                    <div className="h-full bg-lamp" style={{ width: `${Math.min(100, (saved.cash / total) * 100)}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-fog-dim">
                    {saved.cash >= total
                      ? '研究も購入も、今の所持金で足ります。'
                      : `研究は ${reach} / ${order.length} 歩目まで進めます。全部そろえるにはあと ${money(total - saved.cash)}。`}
                  </p>
                </>
              )}
            </div>

            <div className="px-4 py-3">
              <h3 className="text-xs font-bold text-fog">研究の順番</h3>
              {order.length === 0 ? (
                <p className="mt-1 text-xs text-fog-mute">研究はすべて済んでいます。あとは買うだけです。</p>
              ) : (
                <ol className="mt-2 max-h-[46vh] space-y-1 overflow-y-auto pr-1">
                  {order.map((s, i) => {
                    const ok = saved.cash > 0 && i < reach;
                    return (
                      <li key={s.id} className="flex items-center gap-2">
                        <span
                          className={`w-5 shrink-0 text-right font-mono text-[11px] tabular-nums ${ok ? 'text-lamp' : 'text-fog-mute'}`}
                        >
                          {i + 1}
                        </span>
                        <Thumb s={s} className="h-7 w-8" />
                        <span className="min-w-0 flex-1 truncate text-xs text-fog">{s.ja}</span>
                        <span className="shrink-0 text-right font-mono text-[11px] tabular-nums">
                          <span className="block text-fog-dim">{s.research === 0 ? '無料' : money(s.research)}</span>
                          <span className="block text-fog-mute">計 {money(cumulative[i])}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
              <h3 className="mt-3 text-xs font-bold text-fog">買う物</h3>
              <ul className="mt-1 space-y-0.5 text-xs">
                {saved.goals.map((g) => {
                  const s = SHIPMENT_BY_ID.get(g)!;
                  return (
                    <li key={g} className="flex justify-between gap-2">
                      <span className="truncate text-fog-dim">{s.ja}</span>
                      <span className="shrink-0 font-mono text-fog tabular-nums">{money(s.price)}</span>
                    </li>
                  );
                })}
              </ul>
              {saved.goals.some((g) => g.startsWith('collection_upgrade')) && (
                <p className="mt-2 text-[11px] text-fog-mute">
                  開けたコレクションの段は
                  <Link href="/rob-run/tools/collection" className="text-fog-dim underline hover:text-fog">
                    コレクションテーブル チェックリスト
                  </Link>
                  で集める物を確かめられます。
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {loaded && (saved.goals.length > 0 || saved.done.length > 0) && (
        <div className="mt-2 flex justify-end gap-2 text-xs">
          {saved.goals.length > 0 && (
            <button
              type="button"
              onClick={() => update((p) => ({ ...p, goals: [] }))}
              className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
            >
              欲しい物を外す
            </button>
          )}
          {saved.done.length > 0 && (
            <button
              type="button"
              onClick={() => update((p) => ({ ...p, done: [] }))}
              className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
            >
              研究済みを外す
            </button>
          )}
        </div>
      )}

      {/* スマホの幅では合計の欄が木のずっと下になるので、画面の下に合計を出し続ける */}
      {!empty && (
        <>
          <div aria-hidden className="h-14 lg:hidden" />
          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line-strong bg-night-deep px-4 py-2.5 lg:hidden">
            <span className="flex items-baseline gap-2">
              <span className="text-xs text-fog-dim">合計</span>
              <span className="font-mono text-lg text-fog tabular-nums">{money(total)}</span>
              <span className="text-xs text-fog-mute">研究{t.researchCount}件</span>
            </span>
            <a href="#sum-h" className="shrink-0 rounded border border-line-strong px-2.5 py-1 text-xs text-fog-dim hover:border-lamp hover:text-fog">
              内訳と順番
            </a>
          </div>
        </>
      )}
    </aside>
  );
}
