/**
 * 同時接続の推移（2026-12-09・R4）の計算。画面を持たない関数だけを置く。
 *
 * 記録は Cloudflare Worker（workers/players）が10分ごとに Steam Web API から取った [時刻, 人数]。
 * 時刻は UTC の UNIX 秒で受け取り、画面では日本時間（UTC+9。夏時間は無い）に直して区切る。
 */

/** [時刻（UTC の UNIX 秒）, 人数] */
export type Sample = [number, number];

export type PlayersData = {
  appId: number;
  intervalSec: number;
  /** いちばん古い記録の時刻。記録がまだ無ければ null */
  firstTs: number | null;
  samples: Sample[];
};

/** 本番はサイトと同じドメインの Worker。ローカルでは別のポートで動かす（.claude/launch.json の players-worker） */
export const PLAYERS_API = process.env.NODE_ENV === 'production' ? '/api/players' : 'http://localhost:8788/api/players';

export const RANGES = [
  { days: 1, label: '24時間' },
  { days: 7, label: '7日' },
  { days: 30, label: '30日' },
] as const;

const JST = 9 * 3600;

/** 日本時間の年月日・時・分 */
export function jst(ts: number) {
  const d = new Date((ts + JST) * 1000);
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    w: d.getUTCDay(),
    h: d.getUTCHours(),
    min: d.getUTCMinutes(),
  };
}

const WEEK = ['日', '月', '火', '水', '木', '金', '土'];

/** 「12/9（火） 21:40」 */
export function formatJst(ts: number, withDate = true): string {
  const t = jst(ts);
  const hm = `${String(t.h).padStart(2, '0')}:${String(t.min).padStart(2, '0')}`;
  return withDate ? `${t.m}/${t.d}（${WEEK[t.w]}） ${hm}` : hm;
}

/** 「12/9（火）」。short なら「12/9」（幅の狭いグラフの目盛り用） */
export function formatDay(ts: number, short = false): string {
  const t = jst(ts);
  return short ? `${t.m}/${t.d}` : `${t.m}/${t.d}（${WEEK[t.w]}）`;
}

/** その時刻を含む日本時間の日の 0時（UTC の UNIX 秒） */
export function jstMidnight(ts: number): number {
  return Math.floor((ts + JST) / 86400) * 86400 - JST;
}

export function formatCount(n: number): string {
  return n.toLocaleString('ja-JP');
}

/**
 * 線を切る場所で分ける。間隔の1.5倍より空いたら、取れなかった回があったとみて線をつながない。
 * （取れなかった回の人数を作らないため。ルール2）
 */
export function segments(samples: Sample[], intervalSec: number): Sample[][] {
  const out: Sample[][] = [];
  let cur: Sample[] = [];
  for (const s of samples) {
    const prev = cur[cur.length - 1];
    if (prev && s[0] - prev[0] > intervalSec * 1.5) {
      out.push(cur);
      cur = [];
    }
    cur.push(s);
  }
  if (cur.length) out.push(cur);
  return out;
}

export type DayStat = {
  /** 日本時間のその日の 0時 */
  day: number;
  max: Sample;
  min: Sample;
  /** その日の記録の数（10分ごとなら1日144） */
  n: number;
};

/** 日本時間の日ごとの最大と最小。新しい日が先 */
export function dailyStats(samples: Sample[]): DayStat[] {
  const map = new Map<number, DayStat>();
  for (const s of samples) {
    const day = jstMidnight(s[0]);
    const cur = map.get(day);
    if (!cur) map.set(day, { day, max: s, min: s, n: 1 });
    else {
      if (s[1] > cur.max[1]) cur.max = s;
      if (s[1] < cur.min[1]) cur.min = s;
      cur.n++;
    }
  }
  return [...map.values()].sort((a, b) => b.day - a.day);
}

/** 縦軸の目盛り。0 から、1・2・5 の刻みで4〜6本 */
export function yTicks(max: number): number[] {
  if (max <= 0) return [0];
  const raw = max / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((k) => k * pow).find((s) => s >= raw)!;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return ticks;
}

/** 「30万」「1.5万」のような短い表記（縦軸用） */
export function shortCount(n: number): string {
  if (n === 0) return '0';
  if (n >= 10000) {
    const man = n / 10000;
    return `${Number.isInteger(man) ? man : man.toFixed(1)}万`;
  }
  return n.toLocaleString('ja-JP');
}

/**
 * 横軸の目盛り（日本時間）。24時間なら6時間ごと、それより長ければ日ごと（30日は5日ごと）。
 * narrow（スマホの幅）では文字が重ならないよう、7日を2日ごと、30日を10日ごとにする
 */
export function xTicks(from: number, to: number, narrow = false): number[] {
  const span = to - from;
  const day = 86400;
  const step = span <= 2 * day ? 6 * 3600 : span <= 10 * day ? (narrow ? 2 : 1) * day : (narrow ? 10 : 5) * day;
  const ticks: number[] = [];
  // 日本時間の区切りにそろえる
  let t = jstMidnight(from);
  while (t < from) t += step;
  for (; t <= to; t += step) ticks.push(t);
  return ticks;
}

/** 日本時間の 0〜6時の帯（グラフの背景） */
export function nightBands(from: number, to: number): [number, number][] {
  const bands: [number, number][] = [];
  for (let t = jstMidnight(from); t < to; t += 86400) {
    const a = Math.max(from, t);
    const b = Math.min(to, t + 6 * 3600);
    if (b > a) bands.push([a, b]);
  }
  return bands;
}
