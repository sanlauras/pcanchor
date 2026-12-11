/**
 * 英語版の時刻（2026-12-11 ユーザー決定「見る人の時刻で」）。日本語版は今までどおり日本時間（wipe.ts・players.ts の formatJst）。
 *
 * 時刻は見ている人の端末の時間帯で出し、時間帯の短い名前を添える（「Fri, Dec 12, 8:00 PM EST」）。
 * 静的書き出しなので、書き出した時の時間帯で HTML ができないよう、ブラウザで開いてから計算する部品だけで使うこと
 * （今の部品はどれも、開くまで now が undefined で「計算中」を出している）。
 */

/** 「Fri, Dec 12, 8:00 PM EST」 */
export function formatLocal(ms: number, withWeekday = true): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: withWeekday ? 'short' : undefined,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(ms));
}

/** 「8:00 PM EST」 */
export function formatLocalTime(ms: number, withZone = true): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: withZone ? 'short' : undefined,
  }).format(new Date(ms));
}

/** 「Dec 12」「Fri, Dec 12」 */
export function formatLocalDay(ms: number, withWeekday = false): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: withWeekday ? 'short' : undefined,
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

/** いまの端末の時間帯の短い名前（「EST」「GMT+9」） */
export function localZoneName(ms: number = Date.now()): string {
  const part = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
    .formatToParts(new Date(ms))
    .find((p) => p.type === 'timeZoneName');
  return part?.value ?? '';
}

/** 残り時間「5d 03:12:09」「13:43:21」 */
export function formatRemainingEn(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const pad = (n: number) => String(n).padStart(2, '0');
  const hms = `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return d > 0 ? `${d}d ${hms}` : hms;
}

/** 端末の時間帯の datetime-local の値（"2026-12-01T02:00"）⇔ 瞬間 */
export function localInputToInstant(value: string): number | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return undefined;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime();
}

export function instantToLocalInput(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** その時刻（UNIX 秒）を含む、端末の時間帯の日の 0時（UNIX 秒）。同接のグラフの日の区切り用 */
export function localMidnight(ts: number): number {
  const d = new Date(ts * 1000);
  d.setHours(0, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}
