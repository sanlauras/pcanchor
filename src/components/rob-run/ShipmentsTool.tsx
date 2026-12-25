'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { rarityName } from '@/content/rob-run/rarity';
import { type Lang, localePath } from '@/lib/i18n';
import { useLang } from '@/lib/use-lang';
import { withNick } from '@/content/rob-run/weapon-nicknames';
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
const EXAMPLES: { label: string; labelEn: string; id: string }[] = [
  { label: '拠点を固める（ヒューズのレジェンダリー）', labelEn: 'Lock down your base (Legendary fuses)', id: 'defense_module_3' },
  { label: 'コレクションの段をすべて開ける', labelEn: 'Unlock every Collection tier', id: 'collection_upgrade_3' },
  { label: 'いちばん大きい金庫', labelEn: 'Biggest safe', id: 'storage_3' },
  { label: '最上位の車 Buletti Soltempra', labelEn: 'Top car: Buletti Soltempra', id: 'buletti_soltempra' },
];

/** 画面の文言（日本語と英語）。品の名前は英語版ではゲームの表記（Shipment.en） */
const T = {
  ja: {
    branchTitle: '1. 分野を選ぶ',
    branchHelp: '押した分野の研究の木が、下に出ます。オレンジの数字は、その分野で選んだ欲しい物の数です。',
    branchLabel: '分野',
    count: (n: number) => `${n}件`,
    treeTitle: (b: string) => `2. 欲しい物を押す（${b}）`,
    treeHelp:
      '左から右へ、研究できる順に伸びています。品を押すと「欲しい物」になり、そこまでの道すじがオレンジで光ります。すでに研究した物は右上の「済」を押してください。',
    examples: '迷ったら例から:',
    research: '研究',
    free: '無料',
    shop: '店',
    jail: (n: number) => `刑期${n}年`,
    sep: '・',
    goalOn: '（欲しい物。押すと外す）',
    goalOff: '（押すと欲しい物に入れる）',
    markDone: (name: string) => `${name}を研究済みにする`,
    doneTitle: '研究済み',
    doneMark: '済',
    want: '欲しい',
    total: '合計',
    emptySum: '木の中から欲しい物を押すと、ここに合計が出ます。',
    researchCost: '研究費',
    researchCount: (n: number) => `（${n}件）`,
    purchaseCost: '購入費',
    goalCount: (n: number) => `（欲しい物 ${n}件）`,
    shopTier: '店のティア',
    tierOrHigher: (t: string) => `${t} 以上の地区`,
    unknown: '不明',
    jailNeeded: '必要な刑期',
    jailValue: (n: number, item: string) => `${n}年（${item}）`,
    none: 'なし',
    cash: '今の所持金',
    enough: '研究も購入も、今の所持金で足ります。',
    reach: (r: number, n: number, gap: string) => `研究は ${r} / ${n} 歩目まで進めます。全部そろえるにはあと ${gap}。`,
    order: '研究の順番',
    allDone: '研究はすべて済んでいます。あとは買うだけです。',
    running: (m: string) => `計 ${m}`,
    buy: '買う物',
    collectionNote: (link: ReactNode) => <>開けたコレクションの段は{link}で集める物を確かめられます。</>,
    collectionLink: 'コレクションテーブル チェックリスト',
    clearGoals: '欲しい物を外す',
    clearDone: '研究済みを外す',
    barResearch: (n: number) => `研究${n}件`,
    details: '内訳と順番',
  },
  en: {
    branchTitle: '1. Pick a category',
    branchHelp: 'The research tree for that category appears below. The orange number is how many goals you picked in it.',
    branchLabel: 'Category',
    count: (n: number) => `${n} items`,
    treeTitle: (b: string) => `2. Click what you want (${b})`,
    treeHelp:
      'Research unlocks left to right. Click an item to make it a goal and the path to it lights up orange. Mark anything you already researched with the ✓ box in its corner.',
    examples: 'Not sure? Try one:',
    research: 'Research',
    free: 'Free',
    shop: 'Shop',
    jail: (n: number) => `${n} yrs jail`,
    sep: ' · ',
    goalOn: ' (goal, click to remove)',
    goalOff: ' (click to add as a goal)',
    markDone: (name: string) => `Mark ${name} as researched`,
    doneTitle: 'Researched',
    doneMark: '',
    want: 'GOAL',
    total: 'Total',
    emptySum: 'Click items in the tree and the total shows up here.',
    researchCost: 'Research',
    researchCount: (n: number) => ` (${n})`,
    purchaseCost: 'Purchase',
    goalCount: (n: number) => ` (${n} goal${n === 1 ? '' : 's'})`,
    shopTier: 'Shop tier',
    tierOrHigher: (t: string) => `Tier ${t}+ district`,
    unknown: 'Unknown',
    jailNeeded: 'Jail time needed',
    jailValue: (n: number, item: string) => `${n} yrs (${item})`,
    none: 'None',
    cash: 'Cash on hand',
    enough: 'You can afford all the research and purchases right now.',
    reach: (r: number, n: number, gap: string) => `You can afford ${r} of ${n} research steps. ${gap} more to get everything.`,
    order: 'Research order',
    allDone: "All research is done. You just need to buy it.",
    running: (m: string) => `${m} total`,
    buy: 'To buy',
    collectionNote: (link: ReactNode) => <>See what the unlocked tiers need in the {link}.</>,
    collectionLink: 'Collection Table Checklist',
    clearGoals: 'Clear goals',
    clearDone: 'Clear researched',
    barResearch: (n: number) => `${n} research`,
    details: 'Breakdown',
  },
};
type Tr = (typeof T)['ja'];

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
  const lang = useLang();
  const tr = T[lang];
  const en = lang === 'en';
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

  const currentBranch = BRANCHES.find((b) => b.id === saved.branch)!;

  const pickExample = (id: string) =>
    update((p) => ({ ...p, branch: SHIPMENT_BY_ID.get(id)!.branch, goals: p.goals.includes(id) ? p.goals : [...p.goals, id] }));

  return (
    <div className="grid gap-8 text-sm wide:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <section aria-labelledby="branch-h">
          <h2 id="branch-h" className="mb-1 font-bold text-fog">
            {tr.branchTitle}
          </h2>
          <p className="mb-3 text-xs text-fog-mute">{tr.branchHelp}</p>
          <div role="tablist" aria-label={tr.branchLabel} className="grid grid-cols-4 gap-1.5 md:grid-cols-8">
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
                  <span className="text-center text-xs leading-tight font-bold">{en ? b.en : b.ja}</span>
                  <span className="font-mono text-[10px] text-fog-mute tabular-nums">{tr.count(st.count)}</span>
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
            {tr.treeTitle(en ? currentBranch.en : currentBranch.ja)}
          </h2>
          <p className="text-xs leading-relaxed text-fog-mute">{tr.treeHelp}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            <span className="text-fog-mute">{tr.examples}</span>
            {EXAMPLES.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => pickExample(e.id)}
                className="rounded border border-line-strong px-2 py-1 text-fog-dim hover:border-lamp hover:text-fog"
              >
                {en ? e.labelEn : e.label}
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
                  tr={tr}
                  lang={lang}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Summary saved={saved} done={done} loaded={loaded} update={update} tr={tr} lang={lang} />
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
  tr: Tr;
  lang: Lang;
};

/** 木の1つの枝。パソコンの幅では右へ、スマホの幅では下へ字下げして伸びる */
function Branch({ node, ...rest }: BranchProps) {
  const { path } = rest;
  const kids = node.children;
  const lit = (id: string) => path.has(id);
  return (
    <div className="flex flex-col wide:flex-row wide:items-center">
      <ItemTile s={node.item} {...rest} />
      {kids.length > 0 && (
        <>
          <span
            aria-hidden
            className={`hidden h-0.5 w-5 shrink-0 wide:block ${kids.some((k) => lit(k.item.id)) ? 'bg-lamp' : 'bg-line-strong'}`}
          />
          <ul className="ml-5 wide:ml-0">
            {kids.map((k) => (
              <li
                key={k.item.id}
                className={`relative py-1 pl-4 before:absolute before:left-0 before:top-[34px] before:h-0.5 before:w-4 wide:pl-5 wide:before:w-5 after:absolute after:top-0 after:bottom-0 after:left-0 after:w-0.5 after:bg-line-strong last:after:bottom-auto last:after:h-[35px] wide:before:top-1/2 wide:first:after:top-1/2 wide:last:after:top-0 wide:last:after:bottom-1/2 wide:last:after:h-auto wide:only:after:hidden ${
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

function ItemTile({ s, path, goals, done, loaded, onGoal, onDone, tr, lang }: Omit<BranchProps, 'node'> & { s: Shipment }) {
  const name = withNick(lang === 'en' ? s.en : s.ja, s.id, lang);
  const isGoal = loaded && goals.has(s.id);
  const onPath = loaded && path.has(s.id);
  const isDone = loaded && done.has(s.id);
  const border = isGoal ? 'border-lamp border-2' : onPath ? 'border-lamp/60 border-dashed' : 'border-line';
  return (
    <div className={`relative w-full min-w-0 shrink-0 rounded-md wide:w-[232px] border bg-night-soft ${border} ${isDone ? 'opacity-55' : ''}`}>
      <button
        type="button"
        onClick={() => onGoal(s.id)}
        aria-pressed={isGoal}
        aria-label={`${name}${isGoal ? tr.goalOn : tr.goalOff}`}
        className="flex w-full items-center gap-2.5 p-1.5 pr-8 text-left"
      >
        <Thumb s={s} />
        <span className="min-w-0">
          <span className="block text-[13px] leading-tight text-fog [overflow-wrap:anywhere]">{name}</span>
          <span className="mt-0.5 block font-mono text-[11px] text-fog-dim tabular-nums">
            {tr.research} {s.research === 0 ? tr.free : money(s.research)}
          </span>
          <span className="block text-[10px] text-fog-mute">
            {rarityName(s.rarity, lang)}
            {tr.sep}
            {tr.shop} {s.tier === 0 ? tr.unknown : TIER_LABEL[s.tier]}
            {s.jail ? `${tr.sep}${tr.jail(s.jail)}` : ''}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => onDone(s.id)}
        aria-pressed={isDone}
        aria-label={tr.markDone(name)}
        title={tr.doneTitle}
        className={`absolute top-1 right-1 flex h-6 min-w-6 items-center justify-center rounded px-1 text-[11px] ${
          isDone ? 'bg-fog-mute text-night' : 'border border-line-strong text-fog-mute hover:border-fog-dim hover:text-fog'
        }`}
      >
        {isDone ? '✓' : tr.doneMark}
      </button>
      {isGoal && (
        <span className="absolute -top-2 left-2 rounded-sm bg-lamp px-1 text-[10px] font-bold text-night">{tr.want}</span>
      )}
    </div>
  );
}

function Summary({
  saved,
  done,
  loaded,
  update,
  tr,
  lang,
}: {
  saved: Saved;
  done: Set<string>;
  loaded: boolean;
  update: (fn: (prev: Saved) => Saved) => void;
  tr: Tr;
  lang: Lang;
}) {
  const nameOf = (s: Shipment) => withNick(lang === 'en' ? s.en : s.ja, s.id, lang);
  const order = useMemo(() => researchOrder(saved.goals, done), [saved.goals, done]);
  const t = useMemo(() => totals(saved.goals, done), [saved.goals, done]);
  const { cumulative, reach } = useMemo(() => stepsWithin(order, saved.cash), [order, saved.cash]);
  const total = t.research + t.purchase;
  const empty = !loaded || saved.goals.length === 0;

  return (
    <aside aria-labelledby="sum-h" className="wide:sticky wide:top-24 wide:self-start">
      <div className="rounded-md border border-line-strong bg-night-deep">
        <div className="border-b border-line px-4 py-3">
          <h2 id="sum-h" className="font-bold text-fog">
            {tr.total}
          </h2>
          {empty ? (
            <p className="mt-1 text-xs text-fog-mute">{tr.emptySum}</p>
          ) : (
            <>
              <p className="mt-1 font-mono text-3xl text-fog tabular-nums">{money(total)}</p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <dt className="text-fog-dim">{tr.researchCost}</dt>
                <dd className="text-right font-mono text-fog tabular-nums">
                  {money(t.research)}
                  <span className="text-fog-mute">{tr.researchCount(t.researchCount)}</span>
                </dd>
                <dt className="text-fog-dim">{tr.purchaseCost}</dt>
                <dd className="text-right font-mono text-fog tabular-nums">
                  {money(t.purchase)}
                  <span className="text-fog-mute">{tr.goalCount(saved.goals.length)}</span>
                </dd>
                <dt className="text-fog-dim">{tr.shopTier}</dt>
                <dd className="text-right text-fog">{t.tier ? tr.tierOrHigher(TIER_LABEL[t.tier]) : tr.unknown}</dd>
                <dt className="text-fog-dim">{tr.jailNeeded}</dt>
                <dd className="text-right text-fog">
                  {t.jail && t.jailItem ? tr.jailValue(t.jail, nameOf(t.jailItem)) : tr.none}
                </dd>
              </dl>
            </>
          )}
        </div>

        {!empty && (
          <>
            <div className="border-b border-line px-4 py-3">
              <label className="flex items-center justify-between gap-3 text-xs text-fog-dim">
                {tr.cash}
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
                    {saved.cash >= total ? tr.enough : tr.reach(reach, order.length, money(total - saved.cash))}
                  </p>
                </>
              )}
            </div>

            <div className="px-4 py-3">
              <h3 className="text-xs font-bold text-fog">{tr.order}</h3>
              {order.length === 0 ? (
                <p className="mt-1 text-xs text-fog-mute">{tr.allDone}</p>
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
                        <span className="min-w-0 flex-1 truncate text-xs text-fog">{nameOf(s)}</span>
                        <span className="shrink-0 text-right font-mono text-[11px] tabular-nums">
                          <span className="block text-fog-dim">{s.research === 0 ? tr.free : money(s.research)}</span>
                          <span className="block text-fog-mute">{tr.running(money(cumulative[i]))}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
              <h3 className="mt-3 text-xs font-bold text-fog">{tr.buy}</h3>
              <ul className="mt-1 space-y-0.5 text-xs">
                {saved.goals.map((g) => {
                  const s = SHIPMENT_BY_ID.get(g)!;
                  return (
                    <li key={g} className="flex justify-between gap-2">
                      <span className="truncate text-fog-dim">{nameOf(s)}</span>
                      <span className="shrink-0 font-mono text-fog tabular-nums">{money(s.price)}</span>
                    </li>
                  );
                })}
              </ul>
              {saved.goals.some((g) => g.startsWith('collection_upgrade')) && (
                <p className="mt-2 text-[11px] text-fog-mute">
                  {tr.collectionNote(
                    <Link
                      href={localePath(lang, '/rob-run/tools/collection')}
                      className="text-fog-dim underline hover:text-fog"
                    >
                      {tr.collectionLink}
                    </Link>,
                  )}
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
              {tr.clearGoals}
            </button>
          )}
          {saved.done.length > 0 && (
            <button
              type="button"
              onClick={() => update((p) => ({ ...p, done: [] }))}
              className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
            >
              {tr.clearDone}
            </button>
          )}
        </div>
      )}

      {/* スマホの幅では合計の欄が木のずっと下になるので、画面の下に合計を出し続ける */}
      {!empty && (
        <>
          <div aria-hidden className="h-14 wide:hidden" />
          <div className="fixed right-0 bottom-0 left-(--nav-w) z-30 flex items-center justify-between gap-3 border-t border-line-strong bg-night-deep px-4 py-2.5 wide:hidden">
            <span className="flex items-baseline gap-2">
              <span className="text-xs text-fog-dim">{tr.total}</span>
              <span className="font-mono text-lg text-fog tabular-nums">{money(total)}</span>
              <span className="text-xs text-fog-mute">{tr.barResearch(t.researchCount)}</span>
            </span>
            <a href="#sum-h" className="shrink-0 rounded border border-line-strong px-2.5 py-1 text-xs text-fog-dim hover:border-lamp hover:text-fog">
              {tr.details}
            </a>
          </div>
        </>
      )}
    </aside>
  );
}
