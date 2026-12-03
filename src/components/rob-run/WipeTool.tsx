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

/**
 * 自分のサーバーを設定する（2026-12-03・R2。ユーザーの要望「自分のサーバーを直接選んで時間を出したい」）。
 *
 * Kefir はサーバーの一覧を公開していないが、ゲーム内のサーバー一覧には LIFETIME（開いてからの経過時間）が出る。
 * ゲームを開いたときにも、自分のサーバーの経過時間が出る。この経過時間をそのまま入れてもらい、開設の瞬間を逆算する。
 * サーバーは混雑に合わせてほぼ1時間おきに開くので、「開設日の一覧から選ぶ」形はやめた（2026-12-03）。
 * 開設日時が分かっている人向けに、日時を直接入れる欄も残す。
 * 選んだ内容は見ている人のブラウザにだけ保存する（my-server.ts）。
 */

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
  if (d === undefined || h === undefined || m === undefined) elapsedProblem = '0以上の整数で入れてください';
  else if (!empty && now !== undefined) {
    const t = openedAtFromElapsed(now, d, h, m);
    if (now - t >= CYCLE_MS) elapsedProblem = `${WIPE_CYCLE_DAYS}日を超えるサーバーは、もうワイプされています`;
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
            <span className="text-fog-dim">設定中：</span>
            {serverLabel(saved)}・開設 {formatJst(saved.openedAt)} ごろ
          </p>
          <button
            type="button"
            onClick={() => saveMyServer(null)}
            className="rounded border border-line-strong px-3 py-1.5 text-xs hover:border-lamp"
          >
            設定を消す
          </button>
        </div>
      )}

      <fieldset>
        <legend className="mb-1 font-bold text-fog">1. 経過時間を入れる</legend>
        <p className="mb-3 text-xs leading-relaxed text-fog-dim">
          サーバー一覧の LIFETIME（例 2h 10m）か、ゲームを開いたときに出る経過時間を、そのまま入れてください。無い単位は空欄でかまいません。
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {(
            [
              ['日', days, setDays, 6],
              ['時間', hours, setHours, 23],
              ['分', minutes, setMinutes, 59],
            ] as const
          ).map(([unit, value, set, max]) => (
            <label key={unit} className="flex items-center gap-1.5">
              <input
                type="number"
                inputMode="numeric"
                aria-label={`経過時間（${unit}）`}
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
          表示が分単位なら1分ほど、日だけの表示なら最大で1日ずれます。
        </p>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-bold text-fog">2. サーバーの情報（任意）</legend>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">地域</span>
          <select value={region} onChange={(e) => setRegion(e.target.value as RegionId)} className={field}>
            {REGION_SCHEDULES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">サーバーの種類</span>
          <select value={type} onChange={(e) => setType(e.target.value as ServerTypeId)} className={field}>
            {SERVER_TYPES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">ID（例 EU-0 2111）</span>
          <input value={serverId} onChange={(e) => setServerId(e.target.value)} maxLength={20} className={field} />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs text-fog-dim">名前（例 San Springs）</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={field} />
        </label>
      </fieldset>

      <div className="rounded-md border border-line px-4 py-3">
        {now === undefined ? (
          <p className="text-fog-mute">計算中</p>
        ) : elapsedProblem ? (
          <p className="text-lamp">{elapsedProblem}</p>
        ) : openedAt === undefined ? (
          <p className="text-fog-mute">経過時間を入れると、ここにワイプの日時が出ます。</p>
        ) : (
          <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span>
              <span className="text-fog-dim">開設 {formatJst(openedAt)} ごろ →</span>{' '}
              <span className="text-fog">ワイプ {formatJst(nextWipeFrom(openedAt, now))}</span>
            </span>
            <span className="font-mono text-lg text-lamp tabular-nums">
              あと {formatRemaining(nextWipeFrom(openedAt, now) - now)}
            </span>
          </p>
        )}
        <button
          type="button"
          disabled={openedAt === undefined}
          onClick={() => openedAt !== undefined && save(openedAt)}
          className="mt-3 h-10 rounded border border-lamp px-4 text-fog hover:bg-night-soft disabled:border-line-strong disabled:text-fog-mute"
        >
          この内容で保存
        </button>
      </div>

      <details className="rounded-md border border-line px-4 py-3">
        <summary className="cursor-pointer text-fog-dim hover:text-fog">開設日時が分かっているときは、日時で入れる</summary>
        <p className="mt-3 mb-2 text-xs text-fog-dim">
          開設日時を日本時間で入れてください。地域・種類・ID・名前は上の「2.」の内容で保存します。
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="datetime-local"
            value={manual}
            onChange={(e) => {
              setManual(e.target.value);
              setManualError('');
            }}
            aria-label="開設日時（日本時間）"
            className={`${field} [color-scheme:dark]`}
          />
          <button
            type="button"
            onClick={() => {
              const t = jstInputToInstant(manual);
              if (t === undefined) return setManualError('開設日時を入れてください');
              if (now !== undefined && t > now) return setManualError('まだ来ていない日時です');
              setManualError('');
              save(t);
            }}
            className="h-10 rounded border border-line-strong px-4 hover:border-lamp"
          >
            この日時で保存
          </button>
          {saved && (
            <button
              type="button"
              onClick={() => setManual(instantToJstInput(saved.openedAt))}
              className="text-xs text-fog-mute underline hover:text-fog"
            >
              設定中の日時を入れる
            </button>
          )}
        </div>
        {manualError && <p className="mt-1.5 text-xs text-lamp">{manualError}</p>}
      </details>
    </div>
  );
}
