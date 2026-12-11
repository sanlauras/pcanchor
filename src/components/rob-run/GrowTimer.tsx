'use client';

import { useEffect, useRef, useState } from 'react';
import { DockFace, summarize } from '@/components/rob-run/GrowDock';
import { GROW_MODS, type GrowModId } from '@/content/rob-run/grow';
import { shipmentImage } from '@/content/rob-run/shipments';
import {
  changeMods,
  doneAt,
  formatDuration,
  type GrowTable,
  growSeconds,
  leftMs,
  MAX_TABLES,
  plantedAtFor,
  progress,
  tableName,
  updateGrowTables,
  useGrowTables,
} from '@/lib/rob-run/grow';
import { useNow } from '@/lib/rob-run/my-server';
import { formatLocalTime } from '@/lib/rob-run/local-time';
import { formatJstTime } from '@/lib/rob-run/wipe';
import { useLang } from '@/lib/use-lang';

/**
 * 大麻の栽培タイマー（2026-12-09）。栽培台ごとに modification を選び、「今植えた」から収穫までを数える。
 * 途中からは、ゲームの線の伸び具合を目分量でつまみに合わせる（ゲームには数字が出ないため）。
 * ページを開いている間は、タブの題名にいちばん早い残り時間を出す。通知は押した人だけ（ブラウザが許可を聞く）。
 * ほかのページでは右下の札（GrowDock）に残り時間が出る。収穫の通知も GrowDock が鳴らす（2026-12-10）。
 */

/** 画面の文言（2026-12-11 英語版）。英語版の収穫の時刻は見る人の時間帯 */
const T = {
  ja: {
    loading: '読み込み中',
    tableName: (n: number) => `栽培台${n}`,
    empty: 'まだ台がありません。「栽培台を足す」から、育てている台を足してください。',
    add: '＋ 栽培台を足す',
    count: (n: number, max: number) => `${n} / ${max} 台`,
    nameLabel: '台の名前',
    remove: '消す',
    modsLabel: '付けている modification',
    growTime: '1株が育つ時間: ',
    notPlanted: 'まだ植えていません',
    ready: '収穫できます',
    left: (d: string) => `あと ${d}`,
    harvestAt: (ms: number) => `${formatJstTime(ms)} に収穫（日本時間）`,
    plantNow: '今植えた',
    replant: '収穫してまた植えた',
    adjust: '途中から合わせる',
    adjustHelp: 'ゲームの線（白い部分）が、だいたいどこまで伸びているかに合わせてください。目分量なので、数分ずれることがあります。',
    adjustTo: (p: number, d: string) => `${p}% → あと ${d}`,
    adjustOk: 'これで合わせる',
    titleReady: (n: number) => `収穫できます（${n}台）`,
    titleLeft: (d: string) => `あと ${d}`,
    hint: 'ほかのページを見ている間も、画面の右下にこのような札で残り時間が出ます。押すとここに戻れます。',
    gotIt: '分かった',
    notifyOn: '収穫できたら通知します（このサイトを開いている間）',
    notifyDenied: '通知はブラウザの設定で止まっています',
    notifyAsk: '収穫できたら通知する',
    colTime: '1株が育つ時間',
    has: (n: string) => `${n} あり`,
    hasNot: (n: string) => `${n} なし`,
  },
  en: {
    loading: 'Loading',
    tableName: (n: number) => `Table ${n}`,
    empty: 'No tables yet. Use "Add a grow table" for each table you have growing.',
    add: '+ Add a grow table',
    count: (n: number, max: number) => `${n} / ${max} tables`,
    nameLabel: 'Table name',
    remove: 'Remove',
    modsLabel: 'Modifications on this table',
    growTime: 'Grow time per plant: ',
    notPlanted: 'Nothing planted',
    ready: 'Ready to harvest',
    left: (d: string) => `${d} left`,
    harvestAt: (ms: number) => `Ready at ${formatLocalTime(ms)}`,
    plantNow: 'Just planted',
    replant: 'Harvested and replanted',
    adjust: 'Sync with the game',
    adjustHelp:
      "Drag to match how far the white bar has filled in the game. It's an eyeball estimate, so it can be off by a few minutes.",
    adjustTo: (p: number, d: string) => `${p}% → ${d} left`,
    adjustOk: 'Set',
    titleReady: (n: number) => `Ready to harvest (${n})`,
    titleLeft: (d: string) => `${d} left`,
    hint: "While you're on other pages, a little card like this shows the time left in the bottom-right corner. Tap it to come back here.",
    gotIt: 'Got it',
    notifyOn: "You'll get a notification when it's ready (while this site is open)",
    notifyDenied: 'Notifications are blocked in your browser settings',
    notifyAsk: 'Notify me when ready',
    colTime: 'Grow time per plant',
    has: (n: string) => `with ${n}`,
    hasNot: (n: string) => `without ${n}`,
  },
};

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function GrowTimer() {
  const tables = useGrowTables();
  const now = useNow();
  const lang = useLang();
  const tr = T[lang];
  useTabTitle(tables, now, tr);

  if (tables === undefined || now === undefined) return <p className="text-sm text-fog-mute">{tr.loading}</p>;

  const update = (id: string, f: (t: GrowTable) => GrowTable) => updateGrowTables((v) => v.map((t) => (t.id === id ? f(t) : t)));
  const add = () =>
    updateGrowTables((v) => {
      if (v.length >= MAX_TABLES) return v;
      const last = v[v.length - 1];
      return [
        ...v,
        // 新しい台は、ひとつ前の台と同じ modification から始める（同じ部屋の台はそろえていることが多いため）
        { id: newId(), name: tr.tableName(v.length + 1), mods: last ? [...last.mods] : [], plantedAt: null },
      ];
    });

  return (
    <div>
      {tables.length === 0 && (
        <p className="rounded-md border border-dashed border-line-strong px-4 py-6 text-center text-sm text-fog-dim">
          {tr.empty}
        </p>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {tables.map((t) => (
          <li key={t.id}>
            <TableCard
              table={t}
              now={now}
              tr={tr}
              lang={lang}
              onChange={(f) => update(t.id, f)}
              onRemove={() => updateGrowTables((v) => v.filter((x) => x.id !== t.id))}
            />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={add}
          disabled={tables.length >= MAX_TABLES}
          className="rounded-md border border-lamp px-4 py-2 text-sm font-bold text-lamp hover:bg-lamp hover:text-night-deep disabled:opacity-40"
        >
          {tr.add}
        </button>
        <span className="text-xs text-fog-mute">{tr.count(tables.length, MAX_TABLES)}</span>
        <NotifyButton tr={tr} />
      </div>
      <DockHint tables={tables} now={now} tr={tr} lang={lang} />
    </div>
  );
}

function TableCard({
  table: t,
  now,
  tr,
  lang,
  onChange,
  onRemove,
}: {
  table: GrowTable;
  now: number;
  tr: (typeof T)['ja'];
  lang: 'ja' | 'en';
  onChange: (f: (t: GrowTable) => GrowTable) => void;
  onRemove: () => void;
}) {
  const [adjust, setAdjust] = useState<number | null>(null);
  const end = doneAt(t);
  const p = progress(t, now);
  const ready = end !== null && now >= end;
  const toggle = (id: GrowModId) =>
    onChange((x) => changeMods(x, x.mods.includes(id) ? x.mods.filter((m) => m !== id) : [...x.mods, id], Date.now()));

  return (
    <div className={`rounded-md border bg-night-soft p-4 ${ready ? 'border-lamp' : 'border-line'}`}>
      <div className="flex items-center gap-2">
        <input
          value={tableName(t.name, lang)}
          onChange={(e) => onChange((x) => ({ ...x, name: e.target.value.slice(0, 20) }))}
          aria-label={tr.nameLabel}
          className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-bold text-fog hover:border-line focus:border-line-strong focus:outline-none"
        />
        <button type="button" onClick={onRemove} className="text-xs text-fog-mute hover:text-rarity-exotic">
          {tr.remove}
        </button>
      </div>

      {/* 付けている modification */}
      <div role="group" aria-label={tr.modsLabel} className="mt-3 grid grid-cols-3 gap-1.5">
        {GROW_MODS.map((m) => {
          const on = t.mods.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(m.id)}
              className={`flex flex-col items-center rounded border px-1 py-1.5 text-[11px] leading-tight ${
                on ? 'border-lamp bg-night text-fog' : 'border-line text-fog-mute hover:border-line-strong'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shipmentImage(m.id)} alt="" className={`h-8 w-8 object-contain ${on ? '' : 'opacity-40 grayscale'}`} />
              <span className="mt-1">{m.shipment.en}</span>
              <span className={on ? 'text-lamp' : ''}>+{Math.round(m.speed * 100)}%</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-xs text-fog-mute">{tr.growTime}
        {formatDuration(growSeconds(t.mods))}</p>

      {/* 育ち具合。ゲームの線と見比べやすいよう、同じく左から伸びる線で出す */}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-night-deep" aria-hidden>
        <div className={`h-full ${ready ? 'bg-lamp' : 'bg-fog-dim'}`} style={{ width: `${p * 100}%` }} />
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
        {t.plantedAt === null ? (
          <span className="text-sm text-fog-mute">{tr.notPlanted}</span>
        ) : ready ? (
          <span className="text-lg font-bold text-lamp">{tr.ready}</span>
        ) : (
          <span className="font-mono text-2xl font-bold text-fog tabular-nums">
            {tr.left(formatDuration(leftMs(t, now)! / 1000))}
          </span>
        )}
        {end !== null && <span className="text-xs text-fog-dim">{tr.harvestAt(end)}</span>}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            setAdjust(null);
            onChange((x) => ({ ...x, plantedAt: Date.now() }));
          }}
          className="rounded bg-lamp px-3 py-1.5 font-bold text-night-deep"
        >
          {t.plantedAt === null ? tr.plantNow : tr.replant}
        </button>
        <button
          type="button"
          onClick={() => setAdjust(adjust === null ? Math.round(p * 100) : null)}
          aria-expanded={adjust !== null}
          className="rounded border border-line-strong px-3 py-1.5 text-fog-dim hover:text-fog"
        >
          {tr.adjust}
        </button>
      </div>

      {adjust !== null && (
        <div className="mt-3 rounded border border-line bg-night p-3">
          <label className="block text-xs leading-relaxed text-fog-dim" htmlFor={`adj-${t.id}`}>
            {tr.adjustHelp}
          </label>
          <input
            id={`adj-${t.id}`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={adjust}
            onChange={(e) => setAdjust(Number(e.target.value))}
            className="mt-2 w-full accent-lamp"
          />
          <div className="flex items-center justify-between text-xs">
            <span className="text-fog-dim">
              {tr.adjustTo(adjust, formatDuration(growSeconds(t.mods) * (1 - adjust / 100)))}
            </span>
            <button
              type="button"
              onClick={() => {
                const at = plantedAtFor(t.mods, adjust / 100, Date.now());
                onChange((x) => ({ ...x, plantedAt: at }));
                setAdjust(null);
              }}
              className="rounded bg-lamp px-3 py-1 font-bold text-night-deep"
            >
              {tr.adjustOk}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** ページを開いている間、タブの題名にいちばん早い残り時間か「収穫できます」を出す */
function useTabTitle(tables: GrowTable[] | undefined, now: number | undefined, tr: (typeof T)['ja']) {
  const base = useRef<string | null>(null);
  useEffect(() => {
    if (base.current === null) base.current = document.title;
    return () => {
      if (base.current !== null) document.title = base.current;
    };
  }, []);
  useEffect(() => {
    if (!tables || now === undefined || base.current === null) return;
    const s = summarize(tables, now);
    if (!s.count) {
      document.title = base.current;
      return;
    }
    document.title = `${s.ready ? tr.titleReady(s.ready) : tr.titleLeft(formatDuration(s.next / 1000))}｜${base.current}`;
  }, [tables, now, tr]);
}

const HINT_KEY = 'gameanchor:robrun:grow-dock-hint';

/** 初めて植えたときに一度だけ、ほかのページでも右下に残り時間が出ることを知らせる（札の見本つき） */
function DockHint({
  tables,
  now,
  tr,
  lang,
}: {
  tables: GrowTable[];
  now: number;
  tr: (typeof T)['ja'];
  lang: 'ja' | 'en';
}) {
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    try {
      // 見たかどうかはブラウザにしか無いので、開いた後に読む
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeen(window.localStorage.getItem(HINT_KEY) === '1');
    } catch {
      // 保存できない環境では出さない
    }
  }, []);
  const s = summarize(tables, now);
  if (seen || !s.count) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-md border border-lamp bg-night p-4">
      <p className="min-w-[16rem] flex-1 text-sm leading-relaxed text-fog">
        {tr.hint}
      </p>
      <span aria-hidden className="flex items-baseline gap-2.5 rounded-md border border-line-strong bg-night-soft px-3 py-2.5">
        <DockFace {...s} lang={lang} />
      </span>
      <button
        type="button"
        onClick={() => {
          setSeen(true);
          try {
            window.localStorage.setItem(HINT_KEY, '1');
          } catch {
            // 同上
          }
        }}
        className="rounded bg-lamp px-3 py-1.5 text-xs font-bold text-night-deep"
      >
        {tr.gotIt}
      </button>
    </div>
  );
}

function NotifyButton({ tr }: { tr: (typeof T)['ja'] }) {
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported' | undefined>(undefined);
  useEffect(() => {
    // 通知の可否はブラウザにしか無いので、開いた後に読む
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPerm(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  }, []);
  if (perm === undefined || perm === 'unsupported') return null;
  if (perm === 'granted')
    return <span className="text-xs text-fog-mute">{tr.notifyOn}</span>;
  if (perm === 'denied') return <span className="text-xs text-fog-mute">{tr.notifyDenied}</span>;
  return (
    <button
      type="button"
      onClick={() => Notification.requestPermission().then(setPerm)}
      className="text-xs text-fog-dim underline hover:text-fog"
    >
      {tr.notifyAsk}
    </button>
  );
}

/** modification の組み合わせ8通りの時間（ページの早見表） */
export function GrowTable8() {
  const tr = T[useLang()];
  const combos: GrowModId[][] = [];
  for (let mask = 0; mask < 8; mask++) combos.push(GROW_MODS.filter((_, i) => mask & (1 << i)).map((m) => m.id));
  combos.sort((a, b) => growSeconds(b) - growSeconds(a));
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line text-left text-xs text-fog-mute">
          {GROW_MODS.map((m) => (
            <th key={m.id} className="py-1.5 pr-2 text-center font-normal">
              {m.shipment.en}
              <span className="block">+{Math.round(m.speed * 100)}%</span>
            </th>
          ))}
          <th className="py-1.5 text-right font-normal">{tr.colTime}</th>
        </tr>
      </thead>
      <tbody>
        {combos.map((c) => (
          <tr key={c.join('+') || 'none'} className="border-b border-line-soft">
            {GROW_MODS.map((m) => (
              <td key={m.id} className="py-1.5 pr-2 text-center">
                {c.includes(m.id) ? <span className="text-lamp">●</span> : <span className="text-fog-mute">—</span>}
                <span className="sr-only">{c.includes(m.id) ? tr.has(m.shipment.en) : tr.hasNot(m.shipment.en)}</span>
              </td>
            ))}
            <td className="py-1.5 text-right font-mono text-fog tabular-nums">{formatDuration(growSeconds(c))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
