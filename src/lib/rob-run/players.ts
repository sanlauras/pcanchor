/**
 * 同時接続の推移（2026-12-09・R4）の計算。画面を持たない関数だけを置く。
 *
 * 記録は Cloudflare Worker（workers/players）が10分ごとに Steam Web API から取った [時刻, 人数]。
 * 時刻は UTC の UNIX 秒で受け取り、画面では日本時間（UTC+9。夏時間は無い）に直して区切る。
 */

/** [時刻（UTC の UNIX 秒）, 人数] */
export type Sample = [number, number];

/** Kefir の公式のお知らせ（Steam の Community Announcements）。題名とリンクだけ */
export type NewsItem = { ts: number; title: string; url: string };

export type PlayersData = {
  appId: number;
  intervalSec: number;
  /** いちばん古い記録の時刻。記録がまだ無ければ null */
  firstTs: number | null;
  samples: Sample[];
  /** その期間（と、その3時間前から）のお知らせ。Worker の古い版では無いことがある */
  news?: NewsItem[];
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
export function dailyStats(samples: Sample[], midnight: (ts: number) => number = jstMidnight): DayStat[] {
  const map = new Map<number, DayStat>();
  for (const s of samples) {
    const day = midnight(s[0]);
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
/** 英語版の縦軸（「300k」「15k」。2026-12-11） */
export function shortCountEn(n: number): string {
  if (n === 0) return '0';
  if (n >= 1000) {
    const k = n / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return n.toLocaleString('en-US');
}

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
export function xTicks(from: number, to: number, narrow = false, midnight: (ts: number) => number = jstMidnight): number[] {
  const span = to - from;
  const day = 86400;
  const step = span <= 2 * day ? 6 * 3600 : span <= 10 * day ? (narrow ? 2 : 1) * day : (narrow ? 10 : 5) * day;
  const ticks: number[] = [];
  // 日本時間の区切りにそろえる
  let t = midnight(from);
  while (t < from) t += step;
  for (; t <= to; t += step) ticks.push(t);
  return ticks;
}

/** 日本時間の 0〜6時の帯（グラフの背景） */
export function nightBands(from: number, to: number, midnight: (ts: number) => number = jstMidnight): [number, number][] {
  const bands: [number, number][] = [];
  for (let t = midnight(from); t < to; t += 86400) {
    const a = Math.max(from, t);
    const b = Math.min(to, t + 6 * 3600);
    if (b > a) bands.push([a, b]);
  }
  return bands;
}

/*
 * 急な減りの印（2026-12-09 ユーザーの要望）。
 * サーバーが落ちたときなどの「極端な減り」を、人数だけから機械的に見つける。理由は人数からは分からないので、
 * 運営者の記録（player-events.ts）→ 近い時刻の公式のお知らせ → 「原因は未確認」の順に添える（推測を事実として書かない）。
 */

/** 直前の何秒を「ふだん」とみるか */
const DROP_WINDOW_SEC = 3600;
/**
 * ふだん（直前60分の最大）のこの割合を下回ったら「急な減り」。
 * 夜にかけての自然な減りは60分で1〜2割ほどなので、3割の減りで線を引いた（記録が増えたら見直す）
 */
const DROP_RATIO = 0.7;
/**
 * ふだんのこの割合まで戻ったら、急な減りの終わり。
 * 9割にすると、夜にかけて自然に減る時間帯では戻りきらず、帯が何時間も続いてしまうので8割にした
 */
const RECOVER_RATIO = 0.8;
/** これより長く記録が空いた所は「記録なし」 */
const GAP_SEC = 30 * 60;
/** お知らせを結び付ける範囲: 減りの始まりの3時間前から、終わりの1時間後まで */
const NEWS_BEFORE_SEC = 3 * 3600;
const NEWS_AFTER_SEC = 3600;

export type Drop = {
  /** 減る直前の記録の時刻（帯の左端） */
  from: number;
  /** 戻った記録の時刻（帯の右端）。続いているなら最後の記録の時刻 */
  to: number;
  ongoing: boolean;
  /** 減る前のふだんの人数（直前60分の最大） */
  before: number;
  /** いちばん少なかった記録 */
  low: Sample;
};

export function detectDrops(samples: Sample[]): Drop[] {
  const drops: Drop[] = [];
  let cur: Drop | null = null;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (!cur) {
      let base = 0;
      for (let j = i - 1; j >= 0 && samples[j][0] >= s[0] - DROP_WINDOW_SEC; j--) base = Math.max(base, samples[j][1]);
      if (base > 0 && s[1] < base * DROP_RATIO) cur = { from: samples[i - 1][0], to: s[0], ongoing: true, before: base, low: s };
    } else {
      if (s[1] < cur.low[1]) cur.low = s;
      cur.to = s[0];
      if (s[1] >= cur.before * RECOVER_RATIO) {
        cur.ongoing = false;
        drops.push(cur);
        cur = null;
      }
    }
  }
  if (cur) drops.push(cur);
  return drops;
}

/** 記録が空いた区間（Steam から人数を取れなかった時間）。[空く前の記録, 空いた後の記録] */
export function gaps(samples: Sample[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 1; i < samples.length; i++)
    if (samples[i][0] - samples[i - 1][0] > GAP_SEC) out.push([samples[i - 1][0], samples[i][0]]);
  return out;
}

export type ReasonKind = 'checked' | 'official' | 'news' | 'unknown';

export type Reason = {
  kind: ReasonKind;
  /** 画面に出す札 */
  badge: string;
  text: string;
  source?: { title: string; url: string };
};

/** 運営者の記録の時刻（ISO）を UNIX 秒に */
const isoSec = (s: string) => Math.floor(Date.parse(s) / 1000);

/** 急な減りの理由。運営者の記録 → 近い時刻の公式のお知らせ → 未確認 の順 */
export function reasonFor(
  drop: Drop,
  events: { from: string; to?: string; reason: string; reasonEn?: string; status: '確認済み' | '公式'; source?: { title: string; url: string } }[],
  news: NewsItem[] = [],
  lang: 'ja' | 'en' = 'ja',
): Reason {
  const en = lang === 'en';
  const ev = events.find((e) => {
    const a = isoSec(e.from);
    const b = e.to ? isoSec(e.to) : a + 3600;
    return a <= drop.to && b >= drop.from;
  });
  if (ev)
    return {
      kind: ev.status === '確認済み' ? 'checked' : 'official',
      badge: en ? (ev.status === '確認済み' ? 'Verified' : 'Official') : ev.status,
      text: en ? (ev.reasonEn ?? 'The cause is noted on the Japanese version of this page.') : ev.reason,
      source: ev.source,
    };
  const near = news.filter((n) => n.ts >= drop.from - NEWS_BEFORE_SEC && n.ts <= drop.to + NEWS_AFTER_SEC);
  if (near.length) {
    const n = near[near.length - 1];
    return {
      kind: 'news',
      badge: en ? 'Official post nearby (unverified)' : 'お知らせあり・未確認',
      text: en
        ? `Kefir posted "${n.title}" around the same time. Servers may have gone down for an update, but that isn't confirmed.`
        : `同じ時間帯に公式のお知らせ「${n.title}」（${formatJst(n.ts)}）が出ています。アップデートの配信などでサーバーが止まった可能性がありますが、確かめていません。`,
      source: { title: n.title, url: n.url },
    };
  }
  return {
    kind: 'unknown',
    badge: en ? 'Cause unknown' : '原因は未確認',
    text: en
      ? drop.ongoing
        ? "Player count is dropping fast right now. No idea why yet."
        : 'Cause unknown. Server problems, maintenance or a Steam outage all look like this.'
      : drop.ongoing
        ? 'いま人数が急に減っています。理由はまだ分かっていません。'
        : '理由は分かっていません。サーバーの不具合やメンテナンスのほか、Steam 側の不調でも同じように減ります。',
  };
}

/** 減った割合（%・整数） */
export function dropPct(d: Drop): number {
  return Math.round((1 - d.low[1] / d.before) * 100);
}

/**
 * 点を通る滑らかな線の SVG パス（2026-12-09 ユーザーの要望「かくかくしすぎ」）。
 * 単調な3次補間（Fritsch–Carlson。d3 の curveMonotoneX と同じ考え方）。どの記録の点も必ず通り、
 * 点と点の間で前後の記録より上や下にふくらまない。記録に無い山や谷を描かない（数字を作らない）ため、この方式にした。
 */
export function smoothPath(pts: [number, number][]): string {
  const n = pts.length;
  if (n === 0) return '';
  const f = (v: number) => v.toFixed(1);
  if (n < 3) return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join('');
  const dx: number[] = [];
  const sl: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    sl.push(dx[i] ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0);
  }
  const m: number[] = [sl[0]];
  for (let i = 1; i < n - 1; i++) {
    // 向きが変わる点（山・谷）は平らにする。そうでなければ両側の傾きの調和平均
    if (sl[i - 1] * sl[i] <= 0) m.push(0);
    else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      m.push((w1 + w2) / (w1 / sl[i - 1] + w2 / sl[i]));
    }
  }
  m.push(sl[n - 2]);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += `C${f(x0 + h)},${f(y0 + m[i] * h)},${f(x1 - h)},${f(y1 - m[i + 1] * h)},${f(x1)},${f(y1)}`;
  }
  return d;
}
