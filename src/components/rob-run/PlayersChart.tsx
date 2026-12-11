'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { PLAYER_EVENTS } from '@/content/rob-run/player-events';
import { usePlayers } from '@/lib/rob-run/use-players';
import {
  dailyStats,
  detectDrops,
  type Drop,
  dropPct,
  gaps,
  reasonFor,
  type Reason,
  formatCount,
  formatDay,
  formatJst,
  nightBands,
  type PlayersData,
  RANGES,
  type Sample,
  segments,
  shortCount,
  shortCountEn,
  smoothPath,
  xTicks,
  yTicks,
} from '@/lib/rob-run/players';
import { formatLocal, formatLocalDay, formatLocalTime, localMidnight } from '@/lib/rob-run/local-time';
import { useLang } from '@/lib/use-lang';
import type { Lang } from '@/lib/i18n';

/**
 * 画面の文言と時刻の出し方（2026-12-11 英語版）。英語版は見る人の時間帯で日を区切り、夜の網かけもその 0〜6時。
 * 記録の時刻は UNIX 秒
 */
const T = {
  ja: {
    count: formatCount,
    short: shortCount,
    time: (ts: number) => formatJst(ts, false),
    dateTime: (ts: number) => formatJst(ts),
    day: (ts: number, short = false) => formatDay(ts, short),
    midnight: undefined as ((ts: number) => number) | undefined,
    people: '人',
    nowLabel: 'いまの同時接続（Steam 全体）',
    fetched: (ts: number) => `${formatJst(ts)} に取得（日本時間）`,
    loading: '読み込み中',
    none: '記録なし',
    peak: 'この期間の最大',
    range: '期間',
    rangeLabel: (days: number) => ({ 1: '24時間', 7: '7日', 30: '30日' })[days] ?? `${days}日`,
    loadingChart: '記録を読み込んでいます',
    error: 'いまは記録を読み込めません。少し待ってから開き直してください。',
    empty: 'この期間の記録はまだありません。',
    legend:
      '網かけは日本時間の 0〜6時。赤い帯と番号は、人数が急に減った所（下の一覧に理由）。斜線は、Steam から人数を取れなかった時間です。',
    chartLabel: '同時接続数の推移のグラフ',
    mark: (n: number, pct: number) => `印${n}: 急な減り −${pct}%`,
    dropsTitle: 'グラフの印（人数が急に減った所）',
    noDrops: 'この期間に急な減りはありません。',
    markSr: (n: number) => `印${n}: `,
    span: (from: number, to: number, ongoing: boolean) =>
      `${formatJst(from)}〜${ongoing ? 'いまも続いています' : formatJst(to, false)}`,
    openNews: 'お知らせを開く',
    source: '出典',
    dropsNote:
      '直前1時間の最大から3割以上減った所を、記録から自動で見つけています。理由は人数からは分からないので、運営者が確かめたもの、同じ時間帯に出た公式のお知らせ、の順に添えます。どちらも無ければ「原因は未確認」です。',
    tableCaption:
      '日ごとの最大と最小（日本時間で区切る）。記録は1日144回（10分ごと）で、少ない日はその日の途中からか、取れなかった回がある日です。',
    cols: ['日', '最大', '最小', '記録'],
    times: (n: number) => `${n}回`,
  },
  en: {
    count: (n: number) => n.toLocaleString('en-US'),
    short: shortCountEn,
    time: (ts: number) => formatLocalTime(ts * 1000, false),
    dateTime: (ts: number) => formatLocal(ts * 1000),
    day: (ts: number, short = false) => formatLocalDay(ts * 1000, !short),
    midnight: localMidnight as ((ts: number) => number) | undefined,
    people: 'players',
    nowLabel: 'Players right now (all of Steam)',
    fetched: (ts: number) => `Logged ${formatLocal(ts * 1000)}`,
    loading: 'Loading',
    none: 'No data',
    peak: 'Peak in this range',
    range: 'Range',
    rangeLabel: (days: number) => ({ 1: '24h', 7: '7 days', 30: '30 days' })[days] ?? `${days} days`,
    loadingChart: 'Loading the log',
    error: "Couldn't load the log right now. Try again in a bit.",
    empty: 'Nothing logged for this range yet.',
    legend:
      'Shading is midnight to 6 AM in your time zone. Red bands with numbers mark sudden drops (causes listed below). Hatching means Steam returned no count.',
    chartLabel: 'Chart of concurrent players over time',
    mark: (n: number, pct: number) => `#${n}: sudden drop −${pct}%`,
    dropsTitle: 'Marked drops',
    noDrops: 'No sudden drops in this range.',
    markSr: (n: number) => `Drop ${n}: `,
    span: (from: number, to: number, ongoing: boolean) =>
      `${formatLocal(from * 1000)} – ${ongoing ? 'still going' : formatLocalTime(to * 1000)}`,
    openNews: 'Open the post',
    source: 'Source',
    dropsNote:
      "Drops are flagged automatically when the count falls more than 30% below the previous hour's peak. The numbers alone don't say why, so I add a cause I've confirmed if there is one, otherwise any official post from around the same time. With neither, it says cause unknown.",
    tableCaption:
      "Daily peak and low, split by days in your time zone. The log has 144 entries a day (every 10 minutes); fewer means logging started partway through that day or some checks failed.",
    cols: ['Day', 'Peak', 'Low', 'Entries'],
    times: (n: number) => `${n}`,
  },
};
type Tr = (typeof T)['ja'];

/**
 * Steam 全体の同時接続数の推移（2026-12-09・R4）。記録は workers/players の Worker から読む。
 * 読めないとき・記録が無いときは、そう出すだけで数字を作らない（ルール2）。
 * 系列は1本なので凡例は付けない。線はランプ色、触れた所に縦線と人数を出す。日ごとの表がグラフの文字の代わりになる。
 */

/** globals.css の --lamp と同じ値（SVG の属性では var() が効かない環境があるため、値で書く） */
const LAMP = '#d9b98c';
/** グラフは画面の幅そのままの大きさで描く（縮めて描くと、スマホで文字が小さくなりすぎるため）。高さは幅で決める */
const chartHeight = (w: number) => (w < 520 ? 220 : 300);
const PAD = { l: 52, r: 14, t: 22, b: 30 };
/** globals.css の --rarity-exotic。急な減りの印。線のランプ色と見分けやすい赤 */
const ALERT = '#e0564e';

/** 急な減りと、その理由 */
export type Marked = { n: number; drop: Drop; reason: Reason };

/** 期間の中の急な減りに番号と理由を付ける（ホームの箱でも使う） */
export function markDrops(data: PlayersData, lang: Lang = 'ja'): Marked[] {
  return detectDrops(data.samples).map((drop, i) => ({
    n: i + 1,
    drop,
    reason: reasonFor(drop, PLAYER_EVENTS, data.news, lang),
  }));
}

export function PlayersChart() {
  const [days, setDays] = useState<number>(7);
  const state = usePlayers(days);
  const lang = useLang();
  const tr = T[lang];
  const marked = useMemo(() => (state.status === 'ok' ? markDrops(state.data, lang) : []), [state, lang]);

  const samples = state.status === 'ok' ? state.data.samples : [];
  const latest = samples[samples.length - 1];
  const peak = samples.reduce<Sample | undefined>((m, s) => (!m || s[1] > m[1] ? s : m), undefined);

  return (
    <div>
      {/* いまの人数と、期間の中の最大 */}
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <div className="text-xs text-fog-mute">{tr.nowLabel}</div>
          <div className="font-mono text-4xl leading-tight font-bold text-lamp tabular-nums">
            {latest ? tr.count(latest[1]) : '—'}
            {latest && <span className="ml-1 text-base text-fog-dim">{tr.people}</span>}
          </div>
          <div className="text-xs text-fog-mute">
            {latest ? tr.fetched(latest[0]) : state.status === 'loading' ? tr.loading : tr.none}
          </div>
        </div>
        {peak && (
          <div>
            <div className="text-xs text-fog-mute">{tr.peak}</div>
            <div className="font-mono text-xl font-bold text-fog tabular-nums">
              {tr.count(peak[1])}
              <span className="ml-1 text-sm text-fog-dim">{tr.people}</span>
            </div>
            <div className="text-xs text-fog-mute">{tr.dateTime(peak[0])}</div>
          </div>
        )}
        <div role="group" aria-label={tr.range} className="ml-auto flex overflow-hidden rounded-md border border-line-strong text-xs">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              aria-pressed={days === r.days}
              onClick={() => setDays(r.days)}
              className={`px-3 py-1.5 ${days === r.days ? 'bg-lamp font-bold text-night-deep' : 'text-fog-dim hover:bg-night-soft hover:text-fog'}`}
            >
              {tr.rangeLabel(r.days)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-md border border-line bg-night-deep p-2">
        {state.status === 'loading' && <Placeholder text={tr.loadingChart} />}
        {state.status === 'error' && <Placeholder text={tr.error} />}
        {state.status === 'ok' && samples.length === 0 && <Placeholder text={tr.empty} />}
        {state.status === 'ok' && samples.length > 0 && <Chart data={state.data} days={days} marked={marked} tr={tr} />}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-fog-mute">{tr.legend}</p>

      {state.status === 'ok' && samples.length > 0 && <DropList marked={marked} tr={tr} />}

      {state.status === 'ok' && samples.length > 0 && <DailyTable samples={samples} tr={tr} />}
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div className="flex h-[220px] items-center justify-center px-4 text-center text-sm text-fog-mute sm:h-[300px]">{text}</div>
  );
}

function Chart({ data, days, marked, tr }: { data: PlayersData; days: number; marked: Marked[]; tr: Tr }) {
  const { samples, intervalSec } = data;
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Sample | null>(null);
  const [W, setW] = useState(800);
  const H = chartHeight(W);
  const narrow = W < 520;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const g = useMemo(() => {
    const now = samples[samples.length - 1][0];
    // 記録を始めてまもないときは、空白を広く取らず記録のある所から描く
    const from = Math.max(now - days * 86400, samples[0][0]);
    const to = Math.max(now, from + 3600);
    const ticksY = yTicks(Math.max(...samples.map((s) => s[1])));
    const top = ticksY[ticksY.length - 1] || 1;
    const x = (t: number) => PAD.l + ((t - from) / (to - from)) * (W - PAD.l - PAD.r);
    const y = (v: number) => H - PAD.b - (v / top) * (H - PAD.t - PAD.b);
    return { from, to, ticksY, x, y };
  }, [samples, days, W, H]);

  const segs = segments(samples, intervalSec);
  const lines = segs.filter((seg) => seg.length > 1).map((seg) => smoothPath(seg.map((s) => [g.x(s[0]), g.y(s[1])])));
  // 前後がつながらない1回だけの記録は、線にならないので点で出す（記録を始めた直後など）
  const dots = segs.filter((seg) => seg.length === 1).map((seg) => seg[0]);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const box = svg.getBoundingClientRect();
    const vx = ((e.clientX - box.left) / box.width) * W;
    const t = g.from + ((vx - PAD.l) / (W - PAD.l - PAD.r)) * (g.to - g.from);
    // いちばん近い記録（並びは時刻順なので二分探索）
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid][0] < t) lo = mid + 1;
      else hi = mid;
    }
    const near = lo > 0 && Math.abs(samples[lo - 1][0] - t) < Math.abs(samples[lo][0] - t) ? samples[lo - 1] : samples[lo];
    setHover(near);
  }

  const hx = hover ? g.x(hover[0]) : 0;
  const hoverDrop = hover ? marked.find((m) => hover[0] >= m.drop.from && hover[0] <= m.drop.to) : undefined;
  const holes = gaps(samples);

  return (
    <div ref={boxRef} className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={tr.chartLabel}
      >
        {nightBands(g.from, g.to, tr.midnight).map(([a, b]) => (
          <rect key={a} x={g.x(a)} y={PAD.t} width={g.x(b) - g.x(a)} height={H - PAD.t - PAD.b} fill="#1d1a17" />
        ))}
        <defs>
          <pattern id="players-gap" width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={6} stroke="#3a4553" strokeWidth={2} />
          </pattern>
        </defs>
        {holes.map(([a, b]) => (
          <rect key={a} x={g.x(a)} y={PAD.t} width={g.x(b) - g.x(a)} height={H - PAD.t - PAD.b} fill="url(#players-gap)" />
        ))}
        {marked.map((m) => (
          <rect
            key={m.n}
            x={g.x(m.drop.from)}
            y={PAD.t}
            width={Math.max(4, g.x(m.drop.to) - g.x(m.drop.from))}
            height={H - PAD.t - PAD.b}
            fill={ALERT}
            fillOpacity={0.18}
          />
        ))}
        {g.ticksY.map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={g.y(v)} y2={g.y(v)} stroke={v === 0 ? '#3a4553' : '#222a34'} strokeWidth={1} />
            <text x={PAD.l - 8} y={g.y(v) + 4} textAnchor="end" fontSize={11} fill="#a09385">
              {tr.short(v)}
            </text>
          </g>
        ))}
        {xTicks(g.from, g.to, narrow, tr.midnight).map((t) => (
          // 端の目盛りは、文字が枠からはみ出さないよう内側に寄せる
          <text
            key={t}
            x={g.x(t)}
            y={H - 10}
            textAnchor={g.x(t) > W - 40 ? 'end' : g.x(t) < PAD.l + 30 ? 'start' : 'middle'}
            fontSize={11}
            fill="#a09385"
          >
            {days === 1 ? tr.time(t) : tr.day(t, narrow)}
          </text>
        ))}
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={LAMP} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {dots.map((s) => (
          <circle key={s[0]} cx={g.x(s[0])} cy={g.y(s[1])} r={3} fill={LAMP} />
        ))}
        {marked.map((m) => {
          // 番号の丸は、枠の端で欠けないよう内側に収める
          const cx = Math.min(
            W - 10,
            Math.max(PAD.l + 10, (g.x(m.drop.from) + Math.max(g.x(m.drop.from) + 4, g.x(m.drop.to))) / 2),
          );
          return (
            <g key={m.n} pointerEvents="none">
              <line x1={cx} x2={cx} y1={PAD.t} y2={g.y(m.drop.low[1])} stroke={ALERT} strokeWidth={1} strokeDasharray="2 3" />
              <circle cx={cx} cy={PAD.t - 2} r={9} fill={ALERT} stroke="#100e0d" strokeWidth={2} />
              <text x={cx} y={PAD.t + 2} textAnchor="middle" fontSize={11} fontWeight={700} fill="#100e0d">
                {m.n}
              </text>
            </g>
          );
        })}
        {hover && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={PAD.t} y2={H - PAD.b} stroke="#b8ad9f" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={hx} cy={g.y(hover[1])} r={5} fill={LAMP} stroke="#100e0d" strokeWidth={2} />
          </g>
        )}
        {/* 触れる範囲は線より広く、グラフ全体 */}
        <rect
          x={PAD.l}
          y={PAD.t}
          width={W - PAD.l - PAD.r}
          height={H - PAD.t - PAD.b}
          fill="transparent"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        />
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute top-1 rounded border border-line-strong bg-night px-2 py-1 text-xs whitespace-nowrap shadow-lg"
          style={{
            left: `${(hx / W) * 100}%`,
            transform: hx > W * 0.7 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)',
          }}
        >
          <div className="text-fog-mute">{tr.dateTime(hover[0])}</div>
          <div className="font-mono font-bold text-fog tabular-nums">
            {tr.count(hover[1])} {tr.people}
          </div>
          {hoverDrop && (
            <div className="mt-1 max-w-[16rem] border-t border-line pt-1 whitespace-normal">
              <span className="font-bold text-rarity-exotic">
                {tr.mark(hoverDrop.n, dropPct(hoverDrop.drop))}
              </span>
              <span className="block text-fog-dim">{hoverDrop.reason.badge}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const BADGE: Record<Reason['kind'], string> = {
  checked: 'border-lamp text-lamp',
  official: 'border-lamp text-lamp',
  news: 'border-line-strong text-fog',
  unknown: 'border-line-strong text-fog-mute',
};

/** グラフの印の一覧。理由は札の文字で分ける（色だけに頼らない） */
function DropList({ marked, tr }: { marked: Marked[]; tr: Tr }) {
  return (
    <section className="mt-6" aria-labelledby="drops-title">
      <h3 id="drops-title" className="text-sm font-bold text-fog">
        {tr.dropsTitle}
      </h3>
      {marked.length === 0 ? (
        <p className="mt-2 text-sm text-fog-mute">{tr.noDrops}</p>
      ) : (
        <ol className="mt-2 divide-y divide-line-soft border-y border-line-soft">
          {marked.map(({ n, drop, reason }) => (
            <li key={n} id={`drop-${n}`} className="flex gap-3 py-3">
              <span
                aria-hidden
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rarity-exotic font-mono text-xs font-bold text-night-deep"
              >
                {n}
              </span>
              <div className="min-w-0 text-sm">
                <div className="text-fog">
                  <span className="sr-only">{tr.markSr(n)}</span>
                  {tr.span(drop.from, drop.to, drop.ongoing)}
                </div>
                <div className="font-mono text-fog-dim tabular-nums">
                  {tr.count(drop.before)} {tr.people} → {tr.count(drop.low[1])} {tr.people}
                  <span className="ml-2 font-bold text-rarity-exotic">−{dropPct(drop)}%</span>
                </div>
                <p className="mt-1 leading-relaxed text-fog-dim">
                  <span className={`mr-2 inline-block rounded border px-1.5 text-[11px] leading-5 ${BADGE[reason.kind]}`}>
                    {reason.badge}
                  </span>
                  {reason.text}
                  {reason.source && (
                    <a href={reason.source.url} target="_blank" rel="noopener noreferrer" className="ml-1 text-lamp underline">
                      {reason.kind === 'news' ? tr.openNews : tr.source}
                    </a>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-2 text-[11px] leading-relaxed text-fog-mute">{tr.dropsNote}</p>
    </section>
  );
}

function DailyTable({ samples, tr }: { samples: Sample[]; tr: Tr }) {
  const rows = dailyStats(samples, tr.midnight);
  return (
    <div className="mt-6">
      <table className="w-full text-sm">
        <caption className="mb-2 text-left text-xs leading-relaxed text-fog-mute">
          {tr.tableCaption}
        </caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-1.5 pr-3 font-normal">{tr.cols[0]}</th>
            <th className="py-1.5 pr-3 text-right font-normal">{tr.cols[1]}</th>
            <th className="py-1.5 pr-3 text-right font-normal">{tr.cols[2]}</th>
            <th className="py-1.5 text-right font-normal">{tr.cols[3]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.day} className="border-b border-line-soft">
              <td className="py-1.5 pr-3 align-top text-fog-dim">{tr.day(r.day)}</td>
              <td className="py-1.5 pr-3 text-right font-mono text-fog tabular-nums">
                {tr.count(r.max[1])}
                <span className="block text-xs text-fog-mute sm:ml-2 sm:inline">{tr.time(r.max[0])}</span>
              </td>
              <td className="py-1.5 pr-3 text-right font-mono text-fog-dim tabular-nums">
                {tr.count(r.min[1])}
                <span className="block text-xs text-fog-mute sm:ml-2 sm:inline">{tr.time(r.min[0])}</span>
              </td>
              <td className="py-1.5 text-right text-xs text-fog-mute tabular-nums">{tr.times(r.n)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
