'use client';

import { useState } from 'react';
import { REGION_SCHEDULES, type RegionId, SERVER_TYPES, type ServerTypeId, WIPE_CYCLE_DAYS } from '@/content/rob-run/facts';
import { saveMyServer, serverLabel, useMyServer, useNow } from '@/lib/rob-run/my-server';
import {
  CYCLE_MS,
  formatJst,
  formatRemaining,
  instantToJstInput,
  jstInputToInstant,
  nextWipeFrom,
  openedAtFromElapsed,
} from '@/lib/rob-run/wipe';
import { formatLocal, formatRemainingEn, instantToLocalInput, localInputToInstant, localZoneName } from '@/lib/rob-run/local-time';
import { useLang } from '@/lib/use-lang';

/**
 * 自分のサーバーを設定する（2026-12-03・R2。ユーザーの要望「自分のサーバーを直接選んで時間を出したい」）。
 *
 * Kefir はサーバーの一覧を公開していないが、ゲーム内のサーバー一覧には LIFETIME（開いてからの経過時間）が出る。
 * ゲームを開いたときにも、自分のサーバーの経過時間が出る。この経過時間をそのまま入れてもらい、開設の瞬間を逆算する。
 * サーバーは混雑に合わせてほぼ1時間おきに開くので、「開設日の一覧から選ぶ」形はやめた（2026-12-03）。
 * 開設日時が分かっている人向けに、日時を直接入れる欄も残す。
 * 選んだ内容は見ている人のブラウザにだけ保存する（my-server.ts）。
 */

/**
 * 画面の文言（2026-12-11 英語版）。英語版では時刻を見る人の時間帯で出し、日時の直接入力も見る人の時間帯で読む
 */
const T = {
  ja: {
    fmt: (ms: number) => formatJst(ms),
    remaining: (ms: number) => `あと ${formatRemaining(ms)}`,
    toInput: instantToJstInput,
    fromInput: jstInputToInstant,
    badNumber: '0以上の整数で入れてください',
    tooOld: `${WIPE_CYCLE_DAYS}日を超えるサーバーは、もうワイプされています`,
    current: '設定中：',
    openedAround: (s: string) => `・開設 ${s} ごろ`,
    clear: '設定を消す',
    step1: '1. 経過時間を入れる',
    step1Help:
      'サーバー一覧の LIFETIME（例 2h 10m）か、ゲームを開いたときに出る経過時間を、そのまま入れてください。無い単位は空欄でかまいません。',
    units: ['日', '時間', '分'] as const,
    unitLabel: (u: string) => `経過時間（${u}）`,
    precision: '表示が分単位なら1分ほど、日だけの表示なら最大で1日ずれます。',
    step2: '2. サーバーの情報（任意）',
    region: '地域',
    type: 'サーバーの種類',
    id: 'ID（例 EU-0 2111）',
    name: '名前（例 San Springs）',
    calculating: '計算中',
    prompt: '経過時間を入れると、ここにワイプの日時が出ます。',
    opened: (s: string) => `開設 ${s} ごろ →`,
    wipe: (s: string) => `ワイプ ${s}`,
    save: 'この内容で保存',
    manualSummary: '開設日時が分かっているときは、日時で入れる',
    manualHelp: '開設日時を日本時間で入れてください。地域・種類・ID・名前は上の「2.」の内容で保存します。',
    manualLabel: '開設日時（日本時間）',
    manualEmpty: '開設日時を入れてください',
    manualFuture: 'まだ来ていない日時です',
    manualSave: 'この日時で保存',
    manualFill: '設定中の日時を入れる',
  },
  en: {
    fmt: (ms: number) => formatLocal(ms),
    remaining: (ms: number) => `${formatRemainingEn(ms)} left`,
    toInput: instantToLocalInput,
    fromInput: localInputToInstant,
    badNumber: 'Use whole numbers, 0 or more',
    tooOld: `A server older than ${WIPE_CYCLE_DAYS} days has already been wiped`,
    current: 'Saved: ',
    openedAround: (s: string) => ` · opened around ${s}`,
    clear: 'Clear',
    step1: "1. Enter your server's age",
    step1Help:
      'Type in the LIFETIME from the server list (e.g. 2h 10m), or the time the game shows when you load in. Leave any unit blank if it isn’t shown.',
    units: ['days', 'hours', 'min'] as const,
    unitLabel: (u: string) => `Server age (${u})`,
    precision: "If the game shows minutes it's accurate to about a minute; if it only shows days, it can be up to a day off.",
    step2: '2. Server details (optional)',
    region: 'Region',
    type: 'Server type',
    id: 'ID (e.g. EU-0 2111)',
    name: 'Name (e.g. San Springs)',
    calculating: '…',
    prompt: 'Enter the age and the wipe time shows up here.',
    opened: (s: string) => `Opened around ${s} →`,
    wipe: (s: string) => `wipes ${s}`,
    save: 'Save',
    manualSummary: 'Know when it opened? Enter the date and time instead',
    manualHelp: 'Enter when the server opened, in your local time. Region, type, ID and name come from step 2 above.',
    manualLabel: 'Server opened at (your local time)',
    manualEmpty: 'Enter a date and time',
    manualFuture: "That time hasn't happened yet",
    manualSave: 'Save this time',
    manualFill: 'Fill in the saved time',
  },
};

const field = 'h-10 rounded border border-line-strong bg-night-soft px-2 text-fog';

/** 空欄は 0。整数でない・負の数は undefined */
function toCount(v: string): number | undefined {
  if (v.trim() === '') return 0;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : undefined;
}

export function WipeTool() {
  const now = useNow();
  const saved = useMyServer();
  const lang = useLang();
  const tr = T[lang];

  const [days, setDays] = useState('');
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [region, setRegion] = useState<RegionId>('eu');
  const [type, setType] = useState<ServerTypeId>('first-timers');
  const [serverId, setServerId] = useState('');
  const [name, setName] = useState('');
  const [manual, setManual] = useState('');
  const [manualError, setManualError] = useState('');

  // 入れている経過時間から出した開設の瞬間（入力が無い・正しくないときは undefined と理由）
  const d = toCount(days);
  const h = toCount(hours);
  const m = toCount(minutes);
  const empty = days.trim() === '' && hours.trim() === '' && minutes.trim() === '';
  let elapsedProblem = '';
  let openedAt: number | undefined;
  if (d === undefined || h === undefined || m === undefined) elapsedProblem = tr.badNumber;
  else if (!empty && now !== undefined) {
    const t = openedAtFromElapsed(now, d, h, m);
    if (now - t >= CYCLE_MS) elapsedProblem = tr.tooOld;
    else openedAt = t;
  }

  function save(at: number) {
    saveMyServer({
      region,
      type,
      openedAt: at,
      serverId: serverId.trim() || undefined,
      name: name.trim() || undefined,
    });
  }

  return (
    <div className="space-y-6 text-sm">
      {saved && now !== undefined && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-lamp px-4 py-3">
          <p>
            <span className="text-fog-dim">{tr.current}</span>
            {serverLabel(saved, lang)}
            {tr.openedAround(tr.fmt(saved.openedAt))}
          </p>
          <button
            type="button"
            onClick={() => saveMyServer(null)}
            className="rounded border border-line-strong px-3 py-1.5 text-xs hover:border-lamp"
          >
            {tr.clear}
          </button>
        </div>
      )}

      <fieldset>
        <legend className="mb-1 font-bold text-fog">{tr.step1}</legend>
        <p className="mb-3 text-xs leading-relaxed text-fog-dim">
          {tr.step1Help}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {(
            [
              [tr.units[0], days, setDays, 6],
              [tr.units[1], hours, setHours, 23],
              [tr.units[2], minutes, setMinutes, 59],
            ] as const
          ).map(([unit, value, set, max]) => (
            <label key={unit} className="flex items-center gap-1.5">
              <input
                type="number"
                inputMode="numeric"
                aria-label={tr.unitLabel(unit)}
                min={0}
                max={max}
                value={value}
                onChange={(e) => set(e.target.value)}
                className={`${field} w-20 text-right font-mono tabular-nums`}
              />
              <span className="text-fog-dim">{unit}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-fog-mute">
          {tr.precision}
        </p>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-bold text-fog">{tr.step2}</legend>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">{tr.region}</span>
          <select value={region} onChange={(e) => setRegion(e.target.value as RegionId)} className={field}>
            {REGION_SCHEDULES.map((x) => (
              <option key={x.id} value={x.id}>
                {lang === 'en' ? x.nameEn : x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">{tr.type}</span>
          <select value={type} onChange={(e) => setType(e.target.value as ServerTypeId)} className={field}>
            {SERVER_TYPES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">{tr.id}</span>
          <input value={serverId} onChange={(e) => setServerId(e.target.value)} maxLength={20} className={field} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">{tr.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={field} />
        </label>
      </fieldset>

      <div className="rounded-md border border-line px-4 py-3">
        {now === undefined ? (
          <p className="text-fog-mute">{tr.calculating}</p>
        ) : elapsedProblem ? (
          <p className="text-lamp">{elapsedProblem}</p>
        ) : openedAt === undefined ? (
          <p className="text-fog-mute">{tr.prompt}</p>
        ) : (
          <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span>
              <span className="text-fog-dim">{tr.opened(tr.fmt(openedAt))}</span>{' '}
              <span className="text-fog">{tr.wipe(tr.fmt(nextWipeFrom(openedAt, now)))}</span>
            </span>
            <span className="font-mono text-lg text-lamp tabular-nums">{tr.remaining(nextWipeFrom(openedAt, now) - now)}</span>
          </p>
        )}
        <button
          type="button"
          disabled={openedAt === undefined}
          onClick={() => openedAt !== undefined && save(openedAt)}
          className="mt-3 h-10 rounded border border-lamp px-4 text-fog hover:bg-night-soft disabled:border-line-strong disabled:text-fog-mute"
        >
          {tr.save}
        </button>
      </div>

      <details className="rounded-md border border-line px-4 py-3">
        <summary className="cursor-pointer text-fog-dim hover:text-fog">{tr.manualSummary}</summary>
        <p className="mt-3 mb-2 text-xs text-fog-dim">
          {tr.manualHelp}
          {lang === 'en' && now !== undefined && ` (${localZoneName(now)})`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="datetime-local"
            value={manual}
            onChange={(e) => {
              setManual(e.target.value);
              setManualError('');
            }}
            aria-label={tr.manualLabel}
            className={`${field} [color-scheme:dark]`}
          />
          <button
            type="button"
            onClick={() => {
              const t = tr.fromInput(manual);
              if (t === undefined) return setManualError(tr.manualEmpty);
              if (now !== undefined && t > now) return setManualError(tr.manualFuture);
              setManualError('');
              save(t);
            }}
            className="h-10 rounded border border-line-strong px-4 hover:border-lamp"
          >
            {tr.manualSave}
          </button>
          {saved && (
            <button
              type="button"
              onClick={() => setManual(tr.toInput(saved.openedAt))}
              className="text-xs text-fog-mute underline hover:text-fog"
            >
              {tr.manualFill}
            </button>
          )}
        </div>
        {manualError && <p className="mt-1.5 text-xs text-lamp">{manualError}</p>}
      </details>
    </div>
  );
}
