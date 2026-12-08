'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { rarityName } from '@/content/rob-run/rarity';
import {
  type Building,
  BUILDING_BY_ID,
  BUILDINGS,
  DISTRICTS,
  type DistrictId,
  KEY_BY_ID,
  KEY_KINDS,
  keyImage,
  KEYS,
  keysOf,
  type RobKey,
} from '@/content/rob-run/keys';
import { shipmentImage } from '@/content/rob-run/shipments';
import { drillTotal, MINI_DRILL, money, range, stopsFor } from '@/lib/rob-run/keys';
import { LootyMap } from './LootyMap';
import { PinTool } from './PinTool';

/**
 * 鍵と金庫の地図（2026-12-07）。持っている鍵を押すと、その鍵で開く建物が地区ボードで光り、
 * 行く建物の Mini Drill の金庫の数と、Mini Drill を買う額が出る。建物を直接押しても選べる。
 * 入力はこのブラウザの localStorage にだけ保存し、どこにも送らない。
 */

const STORE = 'gameanchor:robrun:keys';

type Saved = { keys: string[]; buildings: string[] };
const EMPTY: Saved = { keys: [], buildings: [] };

function readSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(STORE);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Saved>;
    const ids = (list: unknown, ok: (id: string) => boolean) =>
      Array.isArray(list) ? [...new Set(list.filter((x): x is string => typeof x === 'string' && ok(x)))] : [];
    return {
      keys: ids(v.keys, (id) => KEY_BY_ID.has(id)),
      buildings: ids(v.buildings, (id) => BUILDING_BY_ID.has(id)),
    };
  } catch {
    return null;
  }
}

function writeSaved(v: Saved) {
  try {
    window.localStorage.setItem(STORE, JSON.stringify(v));
  } catch {
    // 保存できない環境。その場の値で続ける
  }
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const districtJa = (b: Building) => DISTRICTS.find((d) => d.id === b.district)!.ja;

function KeyThumb({ k, className = 'h-10 w-11' }: { k: RobKey; className?: string }) {
  const src = keyImage(k);
  return (
    <span data-rarity={k.rarity} className={`loot-mat flex shrink-0 items-center justify-center rounded ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="max-h-[78%] max-w-[80%]" />
      ) : (
        // 画像がまだ無い鍵は、レア度の色の地に「?」だけ
        <span className="text-xs font-bold text-night-deep">?</span>
      )}
    </span>
  );
}

/**
 * Mini Drill の数を、ドリルの絵の数で出す。幅があるとき（1〜2本）は、多い場合の分を薄く描く。
 * guess は推定の数（「扉の奥の大きな金庫」とみたもの）であることを添える。
 */
function Drills({
  n,
  size = 'h-5',
  guess = false,
  checked = false,
}: {
  n: number | [number, number];
  size?: string;
  guess?: boolean;
  /** ゲーム内で確かめた数 */
  checked?: boolean;
}) {
  const [lo, hi] = typeof n === 'number' ? [n, n] : n;
  if (hi === 0) return <span className="text-[11px] text-fog-mute">ドリル不要</span>;
  return (
    <span
      className="flex items-center gap-0.5"
      aria-label={`Mini Drill ${range([lo, hi])}本${guess ? '（推定）' : checked ? '（ゲーム内で確認済み）' : ''}`}
    >
      {Array.from({ length: hi }, (_, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={shipmentImage(MINI_DRILL.id)} alt="" className={`${size} w-auto ${i < lo ? '' : 'opacity-35'}`} />
      ))}
      <span className="ml-1 font-mono text-xs text-fog tabular-nums">×{range([lo, hi])}</span>
      {guess && <span className="ml-0.5 text-[10px] text-fog-mute">推定</span>}
      {checked && !guess && <span className="ml-0.5 text-[10px] text-rarity-uncommon">確認済み</span>}
    </span>
  );
}

export function KeysTool() {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [pinMode, setPinMode] = useState(false);

  useEffect(() => {
    // 保存先はブラウザにしか無いので、開いた後に読む
    const v = readSaved();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (v) setSaved(v);
    setLoaded(true);
    // 印を置く道具は、開発中（npm run dev）に ?pin を付けて開いたときだけ。公開のビルドではこの分岐ごと消える
    if (process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).has('pin')) setPinMode(true);
  }, []);

  const update = (fn: (prev: Saved) => Saved) =>
    setSaved((prev) => {
      const next = fn(prev);
      writeSaved(next);
      return next;
    });

  const held = useMemo(() => new Set(saved.keys), [saved.keys]);
  const stops = useMemo(() => stopsFor(saved.keys, saved.buildings), [saved.keys, saved.buildings]);
  const lit = useMemo(() => new Set(stops.map((s) => s.building.id)), [stops]);

  const toggleBuilding = (id: string) =>
    update((p) => {
      // 1回目: 建物ごと（大きな金庫をすべて）合計に入れる。2回目: 建物も、その建物の鍵も外す（光が消えないと分かりにくいため）
      if (p.buildings.includes(id)) {
        return {
          keys: p.keys.filter((k) => KEY_BY_ID.get(k)!.building !== id),
          buildings: p.buildings.filter((b) => b !== id),
        };
      }
      return { ...p, buildings: [...p.buildings, id] };
    });

  const toDistrict = (id: DistrictId) => document.getElementById(`district-${id}`)?.scrollIntoView({ block: 'start' });

  if (process.env.NODE_ENV !== 'production' && pinMode) return <PinTool />;

  return (
    <div className="text-sm">
      {/* パソコン: 左に鍵の棚、右に地図と合計（画面に残る）。スマホ: 地図 → 鍵の棚 → 地区の一覧 */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)]">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <div className="space-y-3 lg:sticky lg:top-20">
            <LootyMap stops={loaded ? stops : []} peek={hover} onDistrict={toDistrict} />
            <div className="hidden lg:block">
              <Summary saved={saved} stops={stops} loaded={loaded} update={update} compact />
            </div>
          </div>
        </div>

        <section aria-labelledby="keys-h" className="min-w-0 lg:col-start-1 lg:row-start-1">
          <h2 id="keys-h" className="mb-1 font-bold text-fog">
            1. 持っている鍵を押す
          </h2>
          <p className="mb-4 text-xs text-fog-mute">
            押した鍵で開く建物の地区が、地図の上でオレンジに光ります。鍵にカーソルを乗せるだけでも、どの地区か分かります。
          </p>
          <div className="space-y-5">
            {KEY_KINDS.map((kind) => (
              <div key={kind.id}>
                <h3 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-xs">
                  <span className="font-bold text-fog">{kind.ja}</span>
                  <span className="text-fog-mute">{kind.what}</span>
                </h3>
                <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  {KEYS.filter((k) =>
                    kind.id === 'keycard' ? k.kind === 'keycard' || k.kind === 'idcard' : k.kind === kind.id,
                  ).map((k) => {
                    const b = BUILDING_BY_ID.get(k.building)!;
                    const on = loaded && held.has(k.id);
                    return (
                      <li key={k.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          title={k.en}
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              keys: toggle(p.keys, k.id),
                            }))
                          }
                          onMouseEnter={() => setHover(k.building)}
                          onMouseLeave={() => setHover(null)}
                          onFocus={() => setHover(k.building)}
                          onBlur={() => setHover(null)}
                          className={`flex w-full items-center gap-2 rounded-md border-2 p-1.5 text-left ${
                            on ? 'border-lamp bg-night-soft' : 'border-line bg-night-deep hover:border-fog-mute'
                          }`}
                        >
                          <KeyThumb k={k} />
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block text-xs font-bold break-words text-fog">{k.en}</span>
                            <span className="block truncate text-[11px] text-fog-dim">
                              {b.ja}・{k.opens}
                            </span>
                            <span className="block truncate text-[10px] text-fog-mute">{districtJa(b)}</span>
                            <span className="mt-1 block">
                              <Drills
                                n={k.drills}
                                size="h-4"
                                guess={k.drillBasis === 'inferred' && k.drills[1] > 0}
                                checked={k.drillBasis === 'confirmed'}
                              />
                            </span>
                          </span>
                          {on && (
                            <span aria-hidden className="mr-0.5 shrink-0 font-bold text-lamp">
                              ✓
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-6 lg:hidden">
        <Summary saved={saved} stops={stops} loaded={loaded} update={update} />
      </div>

      <section aria-labelledby="board-h" className="mt-10">
        <h2 id="board-h" className="mb-1 font-bold text-fog">
          2. 地区ごとの建物
        </h2>
        <p className="mb-4 text-xs text-fog-mute">
          建物ごとに、開けるのに使う鍵と、建物全体の大きな金庫の数（ドリルの絵の数）を並べました。建物を押すと、その建物の金庫をすべて開ける数で合計に入ります。
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {DISTRICTS.map((d) => {
            const list = BUILDINGS.filter((b) => b.district === d.id);
            const drills = list.reduce((n, b) => n + b.drills, 0);
            return (
              <section
                key={d.id}
                id={`district-${d.id}`}
                aria-label={d.ja}
                className="scroll-mt-20 rounded-md border border-line-strong bg-night-deep"
              >
                <header className="flex items-baseline justify-between gap-3 border-b border-line px-3 py-2">
                  <span className="flex items-baseline gap-2">
                    <span className="font-cond text-lg font-bold tracking-wide text-fog uppercase">{d.en}</span>
                    <span className="text-xs text-fog-dim">{d.ja}</span>
                  </span>
                  <span className="text-[11px] text-fog-mute">
                    建物 {list.length}・大きな金庫 {drills}
                  </span>
                </header>
                <ul className="grid grid-cols-2 gap-1.5 p-2 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
                  {list.map((b) => {
                    const keys = keysOf(b.id);
                    const empty = keys.length === 0 && b.drills === 0;
                    const on = loaded && lit.has(b.id);
                    const peek = hover === b.id;
                    return (
                      <li key={b.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleBuilding(b.id)}
                          className={`flex h-full w-full flex-col gap-1.5 rounded border-2 p-2 text-left ${
                            on
                              ? 'border-lamp bg-night-soft'
                              : peek
                                ? 'border-fog-dim bg-night-soft'
                                : 'border-line hover:border-fog-mute'
                          } ${empty && !on ? 'opacity-50' : ''}`}
                        >
                          <span className="leading-tight">
                            <span className="block text-xs font-bold text-fog">{b.en}</span>
                            <span className="block truncate text-[10px] text-fog-mute">{b.ja}</span>
                          </span>
                          {keys.length > 0 ? (
                            <span className="flex flex-wrap gap-1">
                              {keys.map((k) => (
                                <span
                                  key={k.id}
                                  title={`${k.en}（${k.opens}・${rarityName(k.rarity)}）`}
                                  className={`rounded ${loaded && held.has(k.id) ? 'outline-2 outline-lamp' : ''}`}
                                >
                                  <KeyThumb k={k} className="h-6 w-7" />
                                </span>
                              ))}
                            </span>
                          ) : (
                            <span className="text-[11px] text-fog-mute">鍵なし</span>
                          )}
                          <span className="mt-auto">
                            {b.drills > 0 && <span className="block text-[10px] text-fog-mute">建物の大きな金庫</span>}
                            <Drills n={b.drills} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Summary({
  saved,
  stops,
  loaded,
  update,
  compact = false,
}: {
  saved: Saved;
  stops: ReturnType<typeof stopsFor>;
  loaded: boolean;
  update: (fn: (prev: Saved) => Saved) => void;
  /** パソコンで地図の下に置くとき。内訳を短くし、スマホ用の下の帯は出さない */
  compact?: boolean;
}) {
  const t = drillTotal(stops);
  const empty = !loaded || stops.length === 0;
  const hid = compact ? 'sum-h-side' : 'sum-h';

  return (
    <aside aria-labelledby={hid}>
      <div className="rounded-md border border-line-strong bg-night-deep">
        <div className="border-b border-line px-4 py-3">
          <h2 id={hid} className="font-bold text-fog">
            持っていく Mini Drill
          </h2>
          {empty ? (
            <p className="mt-1 text-xs text-fog-mute">鍵か建物を押すと、行く建物と、要る Mini Drill の数がここに出ます。</p>
          ) : (
            <>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-4xl text-fog tabular-nums">{range([t.lo, t.hi])}</span>
                <span className="text-sm text-fog-dim">本</span>
                <span className="ml-auto font-mono text-sm text-fog-dim tabular-nums">
                  {t.lo === t.hi ? money(t.costHi) : `${money(t.costLo)}〜${money(t.costHi)}`}
                </span>
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-fog-mute">
                1本 {money(MINI_DRILL.price)}
                。鍵で開けた先の大きな金庫の分だけ数えています。
                {!compact && '金庫の鍵（緑）はドリル不要です。'}
                {t.inferred && ' 「推定」は、建物の大きな金庫が鍵の扉の奥にあるとみた数です。'}
              </p>
            </>
          )}
        </div>

        {!empty && (
          <ol className={`${compact ? 'max-h-[22vh]' : 'max-h-[52vh]'} divide-y divide-line overflow-y-auto`}>
            {stops.map((s) => {
              const b = s.building;
              return (
                <li key={b.id} className="px-4 py-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="leading-tight">
                      <span className="block text-xs font-bold text-fog">{b.en}</span>
                      <span className="block text-[11px] text-fog-mute">
                        {b.ja}・{districtJa(b)}
                        {s.whole && '・建物の金庫をすべて'}
                      </span>
                    </span>
                    <Drills n={s.drills} size="h-4" guess={s.inferred} />
                  </div>
                  {s.keys.length > 0 && (
                    <ul className="mt-1.5 space-y-1">
                      {s.keys.map((k) => (
                        <li key={k.id} className="text-[11px] text-fog-dim">
                          <span className="flex items-center gap-1.5">
                            <KeyThumb k={k} className="h-5 w-6" />
                            <span>
                              <span className="text-fog">{k.en}</span>・{k.opens}を開ける
                            </span>
                            {k.kind === 'safe' && <span className="text-fog-mute">（ドリル不要）</span>}
                          </span>
                          {k.drillNote && (
                            <span className="mt-0.5 block pl-7.5 leading-relaxed text-fog-mute">{k.drillNote}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {(s.whole || s.keys.length === 0) && b.note && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-fog-mute">{b.note}</p>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        <p className="border-t border-line px-4 py-3 text-[11px] leading-relaxed text-fog-mute">
          Mini Drill は Black Market（店 II）で1本 {money(MINI_DRILL.price)}
          。先に Shipments で研究（{money(MINI_DRILL.research)}）が要ります。
          <Link href="/rob-run/tools/shipments" className="ml-1 text-fog-dim underline hover:text-fog">
            Shipments の費用
          </Link>
        </p>
      </div>

      {loaded && (saved.keys.length > 0 || saved.buildings.length > 0) && (
        <div className="mt-2 flex justify-end text-xs">
          <button
            type="button"
            onClick={() => update(() => EMPTY)}
            className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
          >
            選んだ鍵と建物を外す
          </button>
        </div>
      )}

      {/* スマホの幅では合計の欄がずっと下になるので、画面の下に数を出し続ける */}
      {!empty && !compact && (
        <>
          <div aria-hidden className="h-14 lg:hidden" />
          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line-strong bg-night-deep px-4 py-2.5 lg:hidden">
            <span className="flex items-baseline gap-2">
              <span className="text-xs text-fog-dim">Mini Drill</span>
              <span className="font-mono text-lg text-fog tabular-nums">{range([t.lo, t.hi])}本</span>
              <span className="text-xs text-fog-mute">
                {money(t.costHi)}・{stops.length}か所
              </span>
            </span>
            <span className="flex shrink-0 gap-1.5">
              <a
                href="#map"
                className="rounded border border-line-strong px-2.5 py-1 text-xs text-fog-dim hover:border-lamp hover:text-fog"
              >
                地図
              </a>
              <a
                href="#sum-h"
                className="rounded border border-line-strong px-2.5 py-1 text-xs text-fog-dim hover:border-lamp hover:text-fog"
              >
                内訳
              </a>
            </span>
          </div>
        </>
      )}
    </aside>
  );
}
