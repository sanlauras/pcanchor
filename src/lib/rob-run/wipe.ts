import { REGION_SCHEDULES, type RegionId, type RegionSchedule, WIPE_CYCLE_DAYS } from '@/content/rob-run/facts';

/**
 * ワイプと新サーバーの時刻の計算（2026-12-03・R2）。ブラウザで動く純粋な関数だけを置く。
 *
 * 元にするのは公式の2つの事実だけ（src/content/rob-run/facts.ts）:
 *   1. 各地域で毎日、決まった時刻に新しいサーバーが開く（EU 17:00 UTC / East US 20:00 ET）
 *   2. ワイプの周期は7日
 * 「ワイプの時刻＝開設から7日ちょうど後」は公式に明言されていない。上の2つからの計算なので、画面では「計算」と書く。
 * 混雑で予定外の時刻に開いたサーバーは、この計算の対象外（自分のサーバーは開設日時を手で入れられる）。
 *
 * 7日は「7×24時間」として足している。East US は夏時間の切り替わりをまたぐと、壁時計の時刻が1時間ずれる計算になる。
 * 実際にどちらで動いているかは未確認。切り替わりの週（3月・11月）にゲーム内で確かめること。
 */

const DAY_MS = 24 * 60 * 60 * 1000;
export const CYCLE_MS = WIPE_CYCLE_DAYS * DAY_MS;

/** あるタイムゾーンでの壁時計の年月日時分 */
function wallParts(ms: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour'), min: get('minute'), s: get('second') };
}

/** そのタイムゾーンが UTC より何ミリ秒進んでいるか（その瞬間の値。夏時間を含む） */
function zoneOffset(ms: number, timeZone: string): number {
  const p = wallParts(ms, timeZone);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(ms / 1000) * 1000;
}

/** タイムゾーンの壁時計の日時 → 実際の瞬間（ミリ秒） */
export function zonedToInstant(y: number, m: number, d: number, h: number, min: number, timeZone: string): number {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const first = guess - zoneOffset(guess, timeZone);
  // 切り替わり付近では、求めた瞬間のずれで計算し直す
  return guess - zoneOffset(first, timeZone);
}

function scheduleOn(region: RegionSchedule, y: number, m: number, d: number): number {
  return zonedToInstant(y, m, d, region.hour, region.minute, region.timeZone);
}

/** 次の定期開設の時刻（=7日前の同じ時刻に開いたサーバーがワイプされる計算の時刻） */
export function nextScheduledOpen(region: RegionSchedule, now: number): number {
  const t = wallParts(now, region.timeZone);
  const today = scheduleOn(region, t.y, t.m, t.d);
  if (today > now) return today;
  const tomorrow = wallParts(now + DAY_MS, region.timeZone);
  return scheduleOn(region, tomorrow.y, tomorrow.m, tomorrow.d);
}

/**
 * ゲームに出る経過時間（サーバー一覧の LIFETIME、またはゲームを開いたときの表示）から開設の瞬間を逆算する。
 * 開設 = 今 − 経過時間。表示が分単位なので、1分ほどの誤差は残る。
 */
export function openedAtFromElapsed(now: number, days: number, hours: number, minutes: number): number {
  return now - ((days * 24 + hours) * 60 + minutes) * 60_000;
}

/** 開設の瞬間から、now より後の最初のワイプ（開設＋7日×n） */
export function nextWipeFrom(openedAt: number, now: number): number {
  if (openedAt > now) return openedAt + CYCLE_MS;
  const n = Math.floor((now - openedAt) / CYCLE_MS) + 1;
  return openedAt + n * CYCLE_MS;
}

export function findRegion(id: RegionId): RegionSchedule {
  const r = REGION_SCHEDULES.find((x) => x.id === id);
  if (!r) throw new Error(`地域が見つかりません: ${id}`);
  return r;
}

/** 日本時間の「12/5（金）02:00」 */
export function formatJst(ms: number, withWeekday = true): string {
  const f = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    month: 'numeric',
    day: 'numeric',
    weekday: withWeekday ? 'short' : undefined,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(ms));
  const get = (t: string) => f.find((p) => p.type === t)?.value ?? '';
  const wd = withWeekday ? `（${get('weekday')}）` : '';
  return `${get('month')}/${get('day')}${wd} ${get('hour')}:${get('minute')}`;
}

/** 日本時間の「02:00」 */
export function formatJstTime(ms: number): string {
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(ms));
}

/** 残り時間「5日 03:12:09」「13:43:21」 */
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d > 0 ? `${d}日 ` : ''}${pad(h)}:${pad(m)}:${pad(s)}`;
}

/** 日本時間の datetime-local の値（"2026-12-01T02:00"）⇔ 瞬間 */
export function jstInputToInstant(value: string): number | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return undefined;
  return zonedToInstant(+m[1], +m[2], +m[3], +m[4], +m[5], 'Asia/Tokyo');
}

export function instantToJstInput(ms: number): string {
  const p = wallParts(ms, 'Asia/Tokyo');
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.min)}`;
}
