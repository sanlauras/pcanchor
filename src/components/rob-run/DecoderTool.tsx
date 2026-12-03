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
      <StructurePicker current={structure} onPick={(id) => update((p) => ({ ...p, structure: id }))} />

      <section aria-labelledby="panel-h" className="rounded-md border border-line-strong bg-night-deep">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-3">
          <h2 id="panel-h" className="font-bold text-fog">
            2. {structure.ja}の警備パネル
          </h2>
          <p className="text-xs text-fog-mute">
            基本 {structure.base}点・枠 {structure.slots}・空なら {structure.base}点、全部レジェンダリーなら {maxDefense(structure)}点
          </p>
        </div>

        <div className="px-4 py-4">
          <p className="mb-3 text-xs text-fog-dim">枠を押すたびに 空 → アンコモン(+1) → エピック(+3) → レジェンダリー(+5) → 空 と替わります。</p>
          <ul className="flex flex-wrap gap-1.5" aria-label="ヒューズの枠">
            {slots.map((f, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => cycle(i)}
                  aria-label={`枠${i + 1}: ${f ? `${rarityName(f)}（+${FUSES[f].points}）` : '空'}。押すと替わる`}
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
                <span className="text-fog-dim">{rarityName(t)}</span>
                <button
                  type="button"
                  onClick={() => bumpTier(t, -1)}
                  aria-label={`${rarityName(t)}のヒューズを1つ減らす`}
                  className="flex size-6 items-center justify-center rounded border border-line-strong text-fog-dim hover:border-lamp"
                >
                  −
                </button>
                <span className="w-5 text-center font-mono text-fog tabular-nums">{counts[t]}</span>
                <button
                  type="button"
                  onClick={() => bumpTier(t, 1)}
                  aria-label={`${rarityName(t)}のヒューズを1つ増やす`}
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
                全部空にする
              </button>
              <button
                type="button"
                onClick={() => setSlots(slotsFromCounts(structure.slots, { ...EMPTY_BAG, legendary: structure.slots }))}
                className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
              >
                全部レジェンダリー
              </button>
            </span>
          </div>
        </div>

        <DefenseMeter structure={structure} slots={slots} def={def} />
      </section>

      <Answer def={def} />

      <BagSection
        def={def}
        bag={saved.bag}
        loaded={loaded}
        onChange={(t, n) => update((p) => ({ ...p, bag: { ...p.bag, [t]: n } }))}
      />
    </div>
  );
}

function StructurePicker({ current, onPick }: { current: Structure; onPick: (id: string) => void }) {
  return (
    <section aria-labelledby="pick-h">
      <h2 id="pick-h" className="mb-3 font-bold text-fog">
        1. 狙う建物
      </h2>
      {(
        [
          ['building', '建物'],
          ['fence', 'フェンス'],
        ] as const
      ).map(([group, label]) => (
        <div key={group} className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="w-16 shrink-0 text-xs text-fog-mute">{label}</span>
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
              <span className="block leading-tight">{s.ja}</span>
              <span className="block font-mono text-[10px] text-fog-mute tabular-nums">
                {s.base}点・{s.slots}枠
              </span>
            </button>
          ))}
        </div>
      ))}
      <p className="mt-2 text-xs text-fog-mute">農場の柵（Farm Fence）にはパネルが無く、ハッキングできないとされています。</p>
    </section>
  );
}

/** 防御点を1点1目盛りの帯で見せる。基本の点は灰、ヒューズの点はその色 */
function DefenseMeter({ structure, slots, def }: { structure: Structure; slots: Slot[]; def: number }) {
  const segs: string[] = Array.from({ length: structure.base }, () => 'var(--line-strong)');
  for (const t of ['legendary', 'epic', 'uncommon'] as const) {
    for (const f of slots) if (f === t) for (let k = 0; k < FUSES[t].points; k++) segs.push(`var(--rarity-${t})`);
  }
  const max = maxDefense(structure);
  return (
    <div className="border-t border-line px-4 py-4">
      <p className="flex items-baseline gap-2">
        <span className="text-fog-dim">防御点</span>
        <span className="font-mono text-4xl text-fog tabular-nums">{def}</span>
        <span className="font-mono text-xs text-fog-mute">/ 最大 {max}</span>
      </p>
      <div className="mt-2 flex h-3 gap-px" aria-hidden>
        {segs.map((c, i) => (
          <span key={i} className="h-full flex-1 rounded-[1px]" style={{ background: c }} />
        ))}
        {Array.from({ length: max - segs.length }, (_, i) => (
          <span key={`e${i}`} className="h-full flex-1 rounded-[1px] bg-line-soft" />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-fog-mute">灰色は建物の基本の点、色つきはヒューズの点。薄い部分は、残りの枠を全部レジェンダリーにしたときに増える分です。</p>
    </div>
  );
}

function Answer({ def }: { def: number }) {
  const rows = (['legendary', 'epic', 'uncommon'] as const).map((t) => ({ t, n: decodersNeeded(def, t) }));
  return (
    <section aria-labelledby="answer-h">
      <h2 id="answer-h" className="mb-3 font-bold text-fog">
        3. 落とすのに要るデコーダー（1種類だけ使う場合）
      </h2>
      <ul className="divide-y divide-line-soft border-y border-line">
        {rows.map(({ t, n }) => (
          <li key={t} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
            <span data-rarity={t} className="loot-mat flex h-11 items-center justify-center rounded">
              <DecoderIcon tier={t} />
            </span>
            <span className="min-w-0">
              <span className="block text-fog">{rarityName(t)}</span>
              <span className="block text-xs text-fog-mute">1個で −{DECODERS[t].points}点</span>
            </span>
            <span className="text-right">
              <span className="block font-mono text-2xl text-fog tabular-nums">
                {n}
                <span className="ml-1 text-sm text-fog-dim">個</span>
              </span>
              <span className="block font-mono text-xs text-fog-dim tabular-nums">取り付け {formatDuration(installSeconds(n))}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fog-mute">時間は1個12秒の取り付けだけを足したものです。移動や撃ち合い、途中で直された分は入りません。</p>
    </section>
  );
}

function BagSection({
  def,
  bag,
  loaded,
  onChange,
}: {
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
        4. 手持ちのデコーダー（任意）
      </h2>
      <p className="mb-3 text-xs text-fog-mute">持っている数を入れると、足りるかどうかと、使う組み合わせを2通り出します。</p>
      <div className="flex flex-wrap gap-3">
        {(['legendary', 'epic', 'uncommon'] as const).map((t) => (
          <label key={t} className="flex items-center gap-2 rounded border border-line px-2 py-1.5">
            <span data-rarity={t} className="loot-mat flex h-9 w-12 items-center justify-center rounded">
              <DecoderIcon tier={t} className="max-h-6 max-w-10" />
            </span>
            <span className="text-xs text-fog-dim">{rarityName(t)}</span>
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
              aria-label={`${rarityName(t)}のデコーダーの数`}
              className="h-8 w-16 rounded border border-line-strong bg-night-soft px-2 text-right font-mono text-fog tabular-nums"
            />
          </label>
        ))}
      </div>

      {!empty &&
        (plans ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <PlanBox
              title="早さ優先"
              note="取り付けの回数がいちばん少ない組み合わせ。守る人が来そうなとき向け。"
              plan={plans.fastest}
            />
            <PlanBox
              title="損の少なさ優先"
              note="使うデコーダーの買取額の合計がいちばん小さい組み合わせ。誰も守りに来ないとき向け。"
              plan={plans.cheapest}
            />
          </div>
        ) : (
          <p className="mt-4 rounded border border-rarity-exotic/60 px-3 py-2.5 text-fog">
            手持ちでは足りません。全部使っても {have}点で、あと <span className="font-mono tabular-nums">{def - have}</span>点（アンコモンなら{decodersNeeded(def - have, 'uncommon')}個、レジェンダリーなら{decodersNeeded(def - have, 'legendary')}個）要ります。
          </p>
        ))}
    </section>
  );
}

function PlanBox({ title, note, plan }: { title: string; note: string; plan: Plan }) {
  const icons: FuseTier[] = [];
  for (const t of ['legendary', 'epic', 'uncommon'] as const) for (let i = 0; i < plan[t]; i++) icons.push(t);
  const shown = icons.slice(0, MAX_ICONS);
  return (
    <div className="rounded-md border border-line bg-night-soft p-3">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-bold text-fog">{title}</span>
        <span className="font-mono text-xs text-fog-dim tabular-nums">
          {plan.count}回・{formatDuration(installSeconds(plan.count))}
        </span>
      </p>
      <p className="mt-0.5 text-xs text-fog-mute">{note}</p>
      <ul className="mt-3 flex flex-wrap gap-1" aria-label="使う順">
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
          .map((t) => `${rarityName(t)} ${plan[t]}個`)
          .join('・')}
        <span className="text-fog-mute">（減らす点 {plan.points}・売れば {money(plan.value)}）</span>
      </p>
    </div>
  );
}
