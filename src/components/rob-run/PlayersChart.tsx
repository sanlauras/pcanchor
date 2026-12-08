'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  dailyStats,
  formatCount,
  formatDay,
  formatJst,
  nightBands,
  PLAYERS_API,
  type PlayersData,
  RANGES,
  type Sample,
  segments,
  shortCount,
  xTicks,
  yTicks,
} from '@/lib/rob-run/players';

/**
 * Steam 全体の同時接続数の推移（2026-12-09・R4）。記録は workers/players の Worker から読む。
 * 読めないとき・記録が無いときは、そう出すだけで数字を作らない（ルール2）。
 * 系列は1本なので凡例は付けない。線はランプ色、触れた所に縦線と人数を出す。日ごとの表がグラフの文字の代わりになる。
 */

/** globals.css の --lamp と同じ値（SVG の属性では var() が効かない環境があるため、値で書く） */
const LAMP = '#f0a33a';
/** グラフは画面の幅そのままの大きさで描く（縮めて描くと、スマホで文字が小さくなりすぎるため）。高さは幅で決める */
const chartHeight = (w: number) => (w < 520 ? 220 : 300);
const PAD = { l: 52, r: 14, t: 14, b: 30 };

type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: PlayersData };

export function PlayersChart() {
  const [days, setDays] = useState<number>(7);
  // 期間ごとに読んだ結果を持つ。まだ無い期間は「読み込み中」。一度読んだ期間に戻るときは読み直さない
  const [results, setResults] = useState<Record<number, State>>({});
  const state: State = results[days] ?? { status: 'loading' };

  useEffect(() => {
    if (results[days]) return;
    let alive = true;
    const done = (s: State) => alive && setResults((p) => ({ ...p, [days]: s }));
    fetch(`${PLAYERS_API}?days=${days}`)
      .then((r) => (r.ok ? (r.json() as Promise<PlayersData>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => done({ status: 'ok', data }))
      .catch(() => done({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, [days, results]);

  const samples = state.status === 'ok' ? state.data.samples : [];
  const latest = samples[samples.length - 1];
  const peak = samples.reduce<Sample | undefined>((m, s) => (!m || s[1] > m[1] ? s : m), undefined);

  return (
    <div>
      {/* いまの人数と、期間の中の最大 */}
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <div className="text-xs text-fog-mute">いまの同時接続（Steam 全体）</div>
          <div className="font-mono text-4xl leading-tight font-bold text-lamp tabular-nums">
            {latest ? formatCount(latest[1]) : '—'}
            {latest && <span className="ml-1 text-base text-fog-dim">人</span>}
          </div>
          <div className="text-xs text-fog-mute">
            {latest ? `${formatJst(latest[0])} に取得（日本時間）` : state.status === 'loading' ? '読み込み中' : '記録なし'}
          </div>
        </div>
        {peak && (
          <div>
            <div className="text-xs text-fog-mute">この期間の最大</div>
            <div className="font-mono text-xl font-bold text-fog tabular-nums">
              {formatCount(peak[1])}
              <span className="ml-1 text-sm text-fog-dim">人</span>
            </div>
            <div className="text-xs text-fog-mute">{formatJst(peak[0])}</div>
          </div>
        )}
        <div role="group" aria-label="期間" className="ml-auto flex overflow-hidden rounded-md border border-line-strong text-xs">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              aria-pressed={days === r.days}
              onClick={() => setDays(r.days)}
              className={`px-3 py-1.5 ${days === r.days ? 'bg-lamp font-bold text-night-deep' : 'text-fog-dim hover:bg-night-soft hover:text-fog'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-md border border-line bg-night-deep p-2">
        {state.status === 'loading' && <Placeholder text="記録を読み込んでいます" />}
        {state.status === 'error' && <Placeholder text="いまは記録を読み込めません。少し待ってから開き直してください。" />}
        {state.status === 'ok' && samples.length === 0 && <Placeholder text="この期間の記録はまだありません。" />}
        {state.status === 'ok' && samples.length > 0 && <Chart data={state.data} days={days} />}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-fog-mute">
        網かけは日本時間の 0〜6時。線が途切れている所は、Steam から人数を取れなかった時間です。
      </p>

      {state.status === 'ok' && samples.length > 0 && <DailyTable samples={samples} />}
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div className="flex h-[220px] items-center justify-center px-4 text-center text-sm text-fog-mute sm:h-[300px]">{text}</div>
  );
}

function Chart({ data, days }: { data: PlayersData; days: number }) {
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
  const lines = segs
    .filter((seg) => seg.length > 1)
    .map((seg) => seg.map((s, i) => `${i ? 'L' : 'M'}${g.x(s[0]).toFixed(1)},${g.y(s[1]).toFixed(1)}`).join(''));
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

  return (
    <div ref={boxRef} className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label="同時接続数の推移のグラフ"
      >
        {nightBands(g.from, g.to).map(([a, b]) => (
          <rect key={a} x={g.x(a)} y={PAD.t} width={g.x(b) - g.x(a)} height={H - PAD.t - PAD.b} fill="#1b2129" />
        ))}
        {g.ticksY.map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={g.y(v)} y2={g.y(v)} stroke={v === 0 ? '#3a4553' : '#222a34'} strokeWidth={1} />
            <text x={PAD.l - 8} y={g.y(v) + 4} textAnchor="end" fontSize={11} fill="#808a99">
              {shortCount(v)}
            </text>
          </g>
        ))}
        {xTicks(g.from, g.to, narrow).map((t) => (
          // 端の目盛りは、文字が枠からはみ出さないよう内側に寄せる
          <text
            key={t}
            x={g.x(t)}
            y={H - 10}
            textAnchor={g.x(t) > W - 40 ? 'end' : g.x(t) < PAD.l + 30 ? 'start' : 'middle'}
            fontSize={11}
            fill="#808a99"
          >
            {days === 1 ? formatJst(t, false) : formatDay(t, narrow)}
          </text>
        ))}
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={LAMP} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {dots.map((s) => (
          <circle key={s[0]} cx={g.x(s[0])} cy={g.y(s[1])} r={3} fill={LAMP} />
        ))}
        {hover && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={PAD.t} y2={H - PAD.b} stroke="#9aa4b1" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={hx} cy={g.y(hover[1])} r={5} fill={LAMP} stroke="#0e1116" strokeWidth={2} />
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
          <div className="text-fog-mute">{formatJst(hover[0])}</div>
          <div className="font-mono font-bold text-fog tabular-nums">{formatCount(hover[1])} 人</div>
        </div>
      )}
    </div>
  );
}

function DailyTable({ samples }: { samples: Sample[] }) {
  const rows = dailyStats(samples);
  return (
    <div className="mt-6">
      <table className="w-full text-sm">
        <caption className="mb-2 text-left text-xs leading-relaxed text-fog-mute">
          日ごとの最大と最小（日本時間で区切る）。記録は1日144回（10分ごと）で、少ない日はその日の途中からか、取れなかった回がある日です。
        </caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-1.5 pr-3 font-normal">日</th>
            <th className="py-1.5 pr-3 text-right font-normal">最大</th>
            <th className="py-1.5 pr-3 text-right font-normal">最小</th>
            <th className="py-1.5 text-right font-normal">記録</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.day} className="border-b border-line-soft">
              <td className="py-1.5 pr-3 align-top text-fog-dim">{formatDay(r.day)}</td>
              <td className="py-1.5 pr-3 text-right font-mono text-fog tabular-nums">
                {formatCount(r.max[1])}
                <span className="block text-xs text-fog-mute sm:ml-2 sm:inline">{formatJst(r.max[0], false)}</span>
              </td>
              <td className="py-1.5 pr-3 text-right font-mono text-fog-dim tabular-nums">
                {formatCount(r.min[1])}
                <span className="block text-xs text-fog-mute sm:ml-2 sm:inline">{formatJst(r.min[0], false)}</span>
              </td>
              <td className="py-1.5 text-right text-xs text-fog-mute tabular-nums">{r.n}回</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
