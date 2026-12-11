'use client';

import { useEffect, useMemo, useState } from 'react';
import { itemImage } from '@/content/rob-run/collections';
import {
  DECODERS,
  FUSE_IMAGE,
  FUSE_TIERS,
  FUSES,
  type FuseTier,
  STRUCTURES,
  type Structure,
} from '@/content/rob-run/decoder';
import { rarityName } from '@/content/rob-run/rarity';
import type { Lang } from '@/lib/i18n';
import { useLang } from '@/lib/use-lang';
import {
  type Bag,
  bagPoints,
  bestPlans,
  countSlots,
  decodersNeeded,
  defense,
  formatDuration,
  installSeconds,
  maxDefense,
  type Plan,
  type Slot,
  slotsFromCounts,
} from '@/lib/rob-run/decoder';

/**
 * デコーダー計算（2026-12-03）。建物を選び、警備パネルの枠を押してヒューズを入れると、防御点と必要なデコーダーが出る。
 * 手持ちのデコーダーを入れると「早さ優先」「損の少なさ優先」の2つの組み合わせを出す。
 * 入力はこのブラウザの localStorage にだけ保存し、どこにも送らない（作りは collection-progress.ts と同じ）。
 */

const KEY = 'gameanchor:robrun:decoder';
const EMPTY_BAG: Bag = { uncommon: 0, epic: 0, legendary: 0 };
const MAX_BAG = 999;
/** 早さ・損の案で、画像を並べる上限（これより多いと「+n」にまとめる） */
const MAX_ICONS = 24;

type Saved = { structure: string; slots: Record<string, Slot[]>; bag: Bag };

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** 画面の文言（日本語と英語）。建物の名前は英語版ではゲームの表記（Structure.en） */
const T = {
  ja: {
    panelTitle: (name: string) => `2. ${name}の警備パネル`,
    panelRange: (base: number, slots: number, max: number) =>
      `基本 ${base}点・枠 ${slots}・空なら ${base}点、全部レジェンダリーなら ${max}点`,
    cycleHelp: '枠を押すたびに 空 → アンコモン(+1) → エピック(+3) → レジェンダリー(+5) → 空 と替わります。',
    slotsLabel: 'ヒューズの枠',
    slotAria: (i: number, f: string | null) => `枠${i}: ${f ?? '空'}。押すと替わる`,
    fuseWithPoints: (name: string, p: number) => `${name}（+${p}）`,
    less: (name: string) => `${name}のヒューズを1つ減らす`,
    more: (name: string) => `${name}のヒューズを1つ増やす`,
    clear: '全部空にする',
    allLegendary: '全部レジェンダリー',
    pickTitle: '1. 狙う建物',
    groups: { building: '建物', fence: 'フェンス' },
    structureStats: (base: number, slots: number) => `${base}点・${slots}枠`,
    farmFence: '農場の柵（Farm Fence）にはパネルが無く、ハッキングできないとされています。',
    defense: '防御点',
    ofMax: (max: number) => `/ 最大 ${max}`,
    meterHelp:
      '灰色は建物の基本の点、色つきはヒューズの点。薄い部分は、残りの枠を全部レジェンダリーにしたときに増える分です。',
    answerTitle: '3. 落とすのに要るデコーダー（1種類だけ使う場合）',
    perDecoder: (p: number) => `1個で −${p}点`,
    unit: '個',
    install: (d: string) => `取り付け ${d}`,
    answerNote: '時間は1個12秒の取り付けだけを足したものです。移動や撃ち合い、途中で直された分は入りません。',
    bagTitle: '4. 手持ちのデコーダー（任意）',
    bagHelp: '持っている数を入れると、足りるかどうかと、使う組み合わせを2通り出します。',
    bagAria: (name: string) => `${name}のデコーダーの数`,
    fastest: '早さ優先',
    fastestNote: '取り付けの回数がいちばん少ない組み合わせ。守る人が来そうなとき向け。',
    cheapest: '損の少なさ優先',
    cheapestNote: '使うデコーダーの買取額の合計がいちばん小さい組み合わせ。誰も守りに来ないとき向け。',
    short: (have: number, gap: number, unc: number, leg: number) => (
      <>
        手持ちでは足りません。全部使っても {have}点で、あと <span className="font-mono tabular-nums">{gap}</span>
        点（アンコモンなら{unc}個、レジェンダリーなら{leg}個）要ります。
      </>
    ),
    planCount: (n: number, d: string) => `${n}回・${d}`,
    order: '使う順',
    planItem: (name: string, n: number) => `${name} ${n}個`,
    planSep: '・',
    planTail: (p: number, v: string) => `（減らす点 ${p}・売れば ${v}）`,
  },
  en: {
    panelTitle: (name: string) => `2. ${name} security panel`,
    panelRange: (base: number, slots: number, max: number) =>
      `Base ${base} · ${slots} slots · ${base} if empty, ${max} if all Legendary`,
    cycleHelp: 'Click a slot to cycle it: empty → Uncommon (+1) → Epic (+3) → Legendary (+5) → empty.',
    slotsLabel: 'Fuse slots',
    slotAria: (i: number, f: string | null) => `Slot ${i}: ${f ?? 'empty'}. Click to change`,
    fuseWithPoints: (name: string, p: number) => `${name} (+${p})`,
    less: (name: string) => `Remove one ${name} fuse`,
    more: (name: string) => `Add one ${name} fuse`,
    clear: 'Clear all',
    allLegendary: 'All Legendary',
    pickTitle: '1. Pick a structure',
    groups: { building: 'Buildings', fence: 'Fences' },
    structureStats: (base: number, slots: number) => `${base} pts · ${slots} slots`,
    farmFence: "The Farm Fence reportedly has no panel, so it can't be hacked.",
    defense: 'Defense',
    ofMax: (max: number) => `/ max ${max}`,
    meterHelp:
      'Grey is the base defense of the structure, colors are fuses. The faint part is what you would add by filling every empty slot with Legendary fuses.',
    answerTitle: '3. Decoders needed (one type only)',
    perDecoder: (p: number) => `−${p} per decoder`,
    unit: '',
    install: (d: string) => `${d} to install`,
    answerNote:
      "Time is just 12 seconds of install per decoder. Walking, fighting and the owner repairing the panel aren't included.",
    bagTitle: '4. Decoders you have (optional)',
    bagHelp: "Enter what you're carrying to see if it's enough and two ways to spend it.",
    bagAria: (name: string) => `Number of ${name} decoders`,
    fastest: 'Fastest',
    fastestNote: 'Fewest installs. Use this when the owner might show up.',
    cheapest: 'Cheapest',
    cheapestNote: 'Lowest total Fence value spent. Use this when nobody is defending.',
    short: (have: number, gap: number, unc: number, leg: number) => (
      <>
        Not enough. Everything you have only takes off {have}, so you still need{' '}
        <span className="font-mono tabular-nums">{gap}</span> more ({unc} Uncommon or {leg} Legendary).
      </>
    ),
    planCount: (n: number, d: string) => `${n} installs · ${d}`,
    order: 'Install order',
    planItem: (name: string, n: number) => `${n}× ${name}`,
    planSep: ', ',
    planTail: (p: number, v: string) => ` (−${p} defense, worth ${v} at the Fence)`,
  },
};
type Tr = (typeof T)['ja'];
const NEXT: Record<'none' | FuseTier, Slot> = { none: 'uncommon', uncommon: 'epic', epic: 'legendary', legendary: null };

function readSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Saved>;
    const structure = STRUCTURES.some((s) => s.id === v.structure) ? (v.structure as string) : STRUCTURES[0].id;
    const slots: Record<string, Slot[]> = {};
    for (const s of STRUCTURES) {
      const list = v.slots?.[s.id];
      if (Array.isArray(list)) {
        slots[s.id] = Array.from({ length: s.slots }, (_, i) =>
          FUSE_TIERS.includes(list[i] as FuseTier) ? (list[i] as FuseTier) : null,
        );
      }
    }
    const bag = { ...EMPTY_BAG };
    for (const t of FUSE_TIERS) {
      const n = v.bag?.[t];
      if (typeof n === 'number' && n > 0) bag[t] = Math.min(MAX_BAG, Math.floor(n));
    }
    return { structure, slots, bag };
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

function DecoderIcon({ tier, className = 'max-h-7 max-w-12' }: { tier: FuseTier; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={itemImage(DECODERS[tier].image)} alt="" className={className} />;
}

export function DecoderTool() {
  const lang = useLang();
  const tr = T[lang];
  const rn = (t: FuseTier) => rarityName(t, lang);
  const [saved, setSaved] = useState<Saved>({ structure: STRUCTURES[0].id, slots: {}, bag: EMPTY_BAG });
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

  const structure = STRUCTURES.find((s) => s.id === saved.structure) ?? STRUCTURES[0];
  const slots = saved.slots[structure.id] ?? slotsFromCounts(structure.slots, EMPTY_BAG);
  const counts = countSlots(slots);
  const def = defense(structure, slots);

  const setSlots = (next: Slot[]) => update((p) => ({ ...p, slots: { ...p.slots, [structure.id]: next } }));
  const cycle = (i: number) => setSlots(slots.map((f, j) => (j === i ? NEXT[f ?? 'none'] : f)));
  const bumpTier = (t: FuseTier, delta: number) => {
    const c = { ...counts };
    const used = c.uncommon + c.epic + c.legendary;
    c[t] = Math.max(0, Math.min(c[t] + delta, c[t] + structure.slots - used));
    setSlots(slotsFromCounts(structure.slots, c));
  };

  return (
    <div className="space-y-8 text-sm">
      <StructurePicker
        current={structure}
        onPick={(id) => update((p) => ({ ...p, structure: id }))}
        tr={tr}
        lang={lang}
      />

      <section aria-labelledby="panel-h" className="rounded-md border border-line-strong bg-night-deep">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-3">
          <h2 id="panel-h" className="font-bold text-fog">
            {tr.panelTitle(lang === 'en' ? structure.en : structure.ja)}
          </h2>
          <p className="text-xs text-fog-mute">{tr.panelRange(structure.base, structure.slots, maxDefense(structure))}</p>
        </div>

        <div className="px-4 py-4">
          <p className="mb-3 text-xs text-fog-dim">{tr.cycleHelp}</p>
          <ul className="flex flex-wrap gap-1.5" aria-label={tr.slotsLabel}>
            {slots.map((f, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => cycle(i)}
                  aria-label={tr.slotAria(i + 1, f ? tr.fuseWithPoints(rn(f), FUSES[f].points) : null)}
                  data-rarity={f ?? undefined}
                  className={`flex h-14 w-11 flex-col items-center justify-center rounded ${
                    f ? 'loot-mat border border-transparent' : 'border border-dashed border-line-strong hover:border-fog-mute'
                  }`}
                >
                  {f ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={itemImage(FUSE_IMAGE)} alt="" className="h-7" />
                      <span className="font-mono text-[11px] text-fog tabular-nums">+{FUSES[f].points}</span>
                    </>
                  ) : (
                    <span className="font-mono text-[11px] text-fog-mute">{i + 1}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            {(['legendary', 'epic', 'uncommon'] as const).map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 rounded-sm" style={{ background: `var(--rarity-${t})` }} />
                <span className="text-fog-dim">{rn(t)}</span>
                <button
                  type="button"
                  onClick={() => bumpTier(t, -1)}
                  aria-label={tr.less(rn(t))}
                  className="flex size-6 items-center justify-center rounded border border-line-strong text-fog-dim hover:border-lamp"
                >
                  −
                </button>
                <span className="w-5 text-center font-mono text-fog tabular-nums">{counts[t]}</span>
                <button
                  type="button"
                  onClick={() => bumpTier(t, 1)}
                  aria-label={tr.more(rn(t))}
                  className="flex size-6 items-center justify-center rounded border border-line-strong text-fog-dim hover:border-lamp"
                >
                  ＋
                </button>
              </span>
            ))}
            <span className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => setSlots(slotsFromCounts(structure.slots, EMPTY_BAG))}
                className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
              >
                {tr.clear}
              </button>
              <button
                type="button"
                onClick={() => setSlots(slotsFromCounts(structure.slots, { ...EMPTY_BAG, legendary: structure.slots }))}
                className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
              >
                {tr.allLegendary}
              </button>
            </span>
          </div>
        </div>

        <DefenseMeter structure={structure} slots={slots} def={def} tr={tr} />
      </section>

      <Answer def={def} tr={tr} lang={lang} />

      <BagSection
        tr={tr}
        lang={lang}
        def={def}
        bag={saved.bag}
        loaded={loaded}
        onChange={(t, n) => update((p) => ({ ...p, bag: { ...p.bag, [t]: n } }))}
      />
    </div>
  );
}

function StructurePicker({
  current,
  onPick,
  tr,
  lang,
}: {
  current: Structure;
  onPick: (id: string) => void;
  tr: Tr;
  lang: Lang;
}) {
  return (
    <section aria-labelledby="pick-h">
      <h2 id="pick-h" className="mb-3 font-bold text-fog">
        {tr.pickTitle}
      </h2>
      {(['building', 'fence'] as const).map((group) => (
        <div key={group} className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-xs text-fog-mute">{tr.groups[group]}</span>
          {STRUCTURES.filter((s) => s.group === group).map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={current.id === s.id}
              onClick={() => onPick(s.id)}
              className={`rounded border px-2.5 py-1.5 text-left ${
                current.id === s.id ? 'border-lamp bg-night-soft text-fog' : 'border-line-strong text-fog-dim hover:text-fog'
              }`}
            >
              <span className="block leading-tight">{lang === 'en' ? s.en : s.ja}</span>
              <span className="block font-mono text-[10px] text-fog-mute tabular-nums">
                {tr.structureStats(s.base, s.slots)}
              </span>
            </button>
          ))}
        </div>
      ))}
      <p className="mt-2 text-xs text-fog-mute">{tr.farmFence}</p>
    </section>
  );
}

/** 防御点を1点1目盛りの帯で見せる。基本の点は灰、ヒューズの点はその色 */
function DefenseMeter({ structure, slots, def, tr }: { structure: Structure; slots: Slot[]; def: number; tr: Tr }) {
  const segs: string[] = Array.from({ length: structure.base }, () => 'var(--line-strong)');
  for (const t of ['legendary', 'epic', 'uncommon'] as const) {
    for (const f of slots) if (f === t) for (let k = 0; k < FUSES[t].points; k++) segs.push(`var(--rarity-${t})`);
  }
  const max = maxDefense(structure);
  return (
    <div className="border-t border-line px-4 py-4">
      <p className="flex items-baseline gap-2">
        <span className="text-fog-dim">{tr.defense}</span>
        <span className="font-mono text-4xl text-fog tabular-nums">{def}</span>
        <span className="font-mono text-xs text-fog-mute">{tr.ofMax(max)}</span>
      </p>
      <div className="mt-2 flex h-3 gap-px" aria-hidden>
        {segs.map((c, i) => (
          <span key={i} className="h-full flex-1 rounded-[1px]" style={{ background: c }} />
        ))}
        {Array.from({ length: max - segs.length }, (_, i) => (
          <span key={`e${i}`} className="h-full flex-1 rounded-[1px] bg-line-soft" />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-fog-mute">{tr.meterHelp}</p>
    </div>
  );
}

function Answer({ def, tr, lang }: { def: number; tr: Tr; lang: Lang }) {
  const rows = (['legendary', 'epic', 'uncommon'] as const).map((t) => ({ t, n: decodersNeeded(def, t) }));
  return (
    <section aria-labelledby="answer-h">
      <h2 id="answer-h" className="mb-3 font-bold text-fog">
        {tr.answerTitle}
      </h2>
      <ul className="divide-y divide-line-soft border-y border-line">
        {rows.map(({ t, n }) => (
          <li key={t} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
            <span data-rarity={t} className="loot-mat flex h-11 items-center justify-center rounded">
              <DecoderIcon tier={t} />
            </span>
            <span className="min-w-0">
              <span className="block text-fog">{rarityName(t, lang)}</span>
              <span className="block text-xs text-fog-mute">{tr.perDecoder(DECODERS[t].points)}</span>
            </span>
            <span className="text-right">
              <span className="block font-mono text-2xl text-fog tabular-nums">
                {n}
                {tr.unit && <span className="ml-1 text-sm text-fog-dim">{tr.unit}</span>}
              </span>
              <span className="block font-mono text-xs text-fog-dim tabular-nums">
                {tr.install(formatDuration(installSeconds(n), lang))}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fog-mute">{tr.answerNote}</p>
    </section>
  );
}

function BagSection({
  tr,
  lang,
  def,
  bag,
  loaded,
  onChange,
}: {
  tr: Tr;
  lang: Lang;
  def: number;
  bag: Bag;
  loaded: boolean;
  onChange: (t: FuseTier, n: number) => void;
}) {
  const plans = useMemo(() => bestPlans(def, bag), [def, bag]);
  const have = bagPoints(bag);
  const empty = bag.uncommon + bag.epic + bag.legendary === 0;

  return (
    <section aria-labelledby="bag-h">
      <h2 id="bag-h" className="mb-1 font-bold text-fog">
        {tr.bagTitle}
      </h2>
      <p className="mb-3 text-xs text-fog-mute">{tr.bagHelp}</p>
      <div className="flex flex-wrap gap-3">
        {(['legendary', 'epic', 'uncommon'] as const).map((t) => (
          <label key={t} className="flex items-center gap-2 rounded border border-line px-2 py-1.5">
            <span data-rarity={t} className="loot-mat flex h-9 w-12 items-center justify-center rounded">
              <DecoderIcon tier={t} className="max-h-6 max-w-10" />
            </span>
            <span className="text-xs text-fog-dim">{rarityName(t, lang)}</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_BAG}
              value={loaded ? bag[t] || '' : ''}
              placeholder="0"
              onChange={(e) => {
                const n = Math.floor(Number(e.target.value));
                onChange(t, Number.isFinite(n) ? Math.max(0, Math.min(MAX_BAG, n)) : 0);
              }}
              aria-label={tr.bagAria(rarityName(t, lang))}
              className="h-8 w-16 rounded border border-line-strong bg-night-soft px-2 text-right font-mono text-fog tabular-nums"
            />
          </label>
        ))}
      </div>

      {!empty &&
        (plans ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <PlanBox title={tr.fastest} note={tr.fastestNote} plan={plans.fastest} tr={tr} lang={lang} />
            <PlanBox title={tr.cheapest} note={tr.cheapestNote} plan={plans.cheapest} tr={tr} lang={lang} />
          </div>
        ) : (
          <p className="mt-4 rounded border border-rarity-exotic/60 px-3 py-2.5 text-fog">
            {tr.short(
              have,
              def - have,
              decodersNeeded(def - have, 'uncommon'),
              decodersNeeded(def - have, 'legendary'),
            )}
          </p>
        ))}
    </section>
  );
}

function PlanBox({
  title,
  note,
  plan,
  tr,
  lang,
}: {
  title: string;
  note: string;
  plan: Plan;
  tr: Tr;
  lang: Lang;
}) {
  const icons: FuseTier[] = [];
  for (const t of ['legendary', 'epic', 'uncommon'] as const) for (let i = 0; i < plan[t]; i++) icons.push(t);
  const shown = icons.slice(0, MAX_ICONS);
  return (
    <div className="rounded-md border border-line bg-night-soft p-3">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-bold text-fog">{title}</span>
        <span className="font-mono text-xs text-fog-dim tabular-nums">
          {tr.planCount(plan.count, formatDuration(installSeconds(plan.count), lang))}
        </span>
      </p>
      <p className="mt-0.5 text-xs text-fog-mute">{note}</p>
      <ul className="mt-3 flex flex-wrap gap-1" aria-label={tr.order}>
        {shown.map((t, i) => (
          <li key={i} data-rarity={t} className="loot-mat flex h-8 w-10 items-center justify-center rounded-sm">
            <DecoderIcon tier={t} className="max-h-5 max-w-8" />
          </li>
        ))}
        {icons.length > shown.length && (
          <li className="flex h-8 items-center px-1 font-mono text-xs text-fog-dim">+{icons.length - shown.length}</li>
        )}
      </ul>
      <p className="mt-3 text-xs text-fog-dim">
        {(['legendary', 'epic', 'uncommon'] as const)
          .filter((t) => plan[t] > 0)
          .map((t) => tr.planItem(rarityName(t, lang), plan[t]))
          .join(tr.planSep)}
        <span className="text-fog-mute">{tr.planTail(plan.points, money(plan.value))}</span>
      </p>
    </div>
  );
}
