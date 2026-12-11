'use client';

import Link from 'next/link';
import { markDrops } from '@/components/rob-run/PlayersChart';
import { formatCount, formatJst, type Sample, smoothPath } from '@/lib/rob-run/players';
import { localePath } from '@/lib/i18n';
import { formatLocal, formatLocalTime } from '@/lib/rob-run/local-time';
import { usePlayers } from '@/lib/rob-run/use-players';
import { useLang } from '@/lib/use-lang';

/**
 * ホームの「いまの同時接続」（2026-12-09 ユーザーの要望）。詳しいグラフは /rob-run/tools/players。
 * 直近24時間の記録から、いまの人数・24時間前との差・小さな折れ線を出す。急な減りの最中なら赤い文字で知らせる。
 * 読めないときはそう出すだけで、数字を作らない（ルール2）。
 */

const LAMP = '#d9b98c';
const ALERT = '#e0564e';
const W = 320;
const H = 48;

export function PlayersNow({ variant = 'box' }: { variant?: 'box' | 'band' }) {
  const state = usePlayers(1);
  const lang = useLang();
  const en = lang === 'en';
  const data = state.status === 'ok' ? state.data : undefined;
  const samples = data?.samples ?? [];
  const latest = samples[samples.length - 1];
  const marked = data ? markDrops(data) : [];
  const live = marked.find((m) => m.drop.ongoing);

  // 24時間前にいちばん近い記録（記録を始めて24時間たっていなければ比べない）
  const dayAgo = latest ? samples.find((s) => s[0] >= latest[0] - 86400 && s[0] <= latest[0] - 86400 + 1800) : undefined;
  const diff = latest && dayAgo ? Math.round((latest[1] / dayAgo[1] - 1) * 100) : undefined;

  // トップの写真の下の帯（2026-12-10）。枠の箱をやめ、人数を大きな数字で出す。中身は下の箱と同じ
  if (variant === 'band') {
    return (
      <section aria-labelledby="players-now">
        <h2 id="players-now" className="text-xs font-bold tracking-wide text-lamp">
          {en ? 'Players right now (all of Steam)' : 'いまの同時接続（Steam 全体）'}
        </h2>
        {state.status === 'error' && (
          <p className="mt-3 text-sm text-fog-mute">{en ? "Couldn't load the numbers right now." : 'いまは読み込めません。'}</p>
        )}
        {state.status === 'loading' && <p className="mt-3 text-sm text-fog-mute">{en ? 'Loading' : '読み込み中'}</p>}
        {state.status === 'ok' && !latest && (
          <p className="mt-3 text-sm text-fog-mute">{en ? 'Nothing logged yet.' : '記録はまだありません。'}</p>
        )}
        {latest && (
          <>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
              <span className="font-cond text-[2.6rem] leading-none font-semibold text-fog tabular-nums">
                {en ? latest[1].toLocaleString('en-US') : formatCount(latest[1])}
              </span>
              <span className="text-sm text-fog-dim">{en ? 'players' : '人'}</span>
              {diff !== undefined && (
                <span className="text-xs text-fog-dim tabular-nums">
                  {en ? '' : '24時間前より '}
                  {diff > 0 ? '+' : diff < 0 ? '−' : '±'}
                  {Math.abs(diff)}%{en ? ' vs. 24h ago' : ''}
                </span>
              )}
            </p>
            {live && (
              <p className="mt-1.5 text-xs font-bold text-rarity-exotic">
                {en
                  ? `Dropping sharply since ${formatLocalTime(live.drop.from * 1000)}`
                  : `${formatJst(live.drop.from, false)} から急に減っています`}
              </p>
            )}
            {en && <p className="sr-only">Logged {formatLocal(latest[0] * 1000)}</p>}
            <Spark samples={samples} drops={marked.map((m) => [m.drop.from, m.drop.to] as [number, number])} />
          </>
        )}
        <Link
          href={localePath(lang, '/rob-run/tools/players')}
          className="mt-2 inline-block text-xs text-fog-dim underline underline-offset-2 hover:text-lamp"
        >
          {en ? 'See the history' : '推移のグラフを見る'}
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="players-now" className="rounded-md border border-line bg-night-soft text-sm">
      <h2 id="players-now" className="border-b border-line px-4 py-2.5 text-xs font-bold tracking-wide text-lamp">
        いまの同時接続（Steam 全体）
      </h2>
      <div className="px-4 py-3">
        {state.status === 'error' && <p className="text-fog-mute">いまは読み込めません。</p>}
        {state.status === 'loading' && <p className="text-fog-mute">読み込み中</p>}
        {state.status === 'ok' && !latest && <p className="text-fog-mute">記録はまだありません。</p>}
        {latest && (
          <>
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-mono text-3xl leading-tight font-bold text-lamp tabular-nums">
                {formatCount(latest[1])}
                <span className="ml-1 text-sm font-normal text-fog-dim">人</span>
              </span>
              {diff !== undefined && (
                <span className="text-xs text-fog-dim tabular-nums">
                  24時間前より {diff > 0 ? '+' : diff < 0 ? '−' : '±'}
                  {Math.abs(diff)}%
                </span>
              )}
            </p>
            <p className="text-xs text-fog-mute">{formatJst(latest[0])} に取得</p>
            {live && (
              <p className="mt-2 text-xs leading-relaxed font-bold text-rarity-exotic">
                {formatJst(live.drop.from, false)} から人数が急に減っています（−
                {Math.round((1 - latest[1] / live.drop.before) * 100)}
                %）。
                <span className="font-normal text-fog-dim">
                  {live.reason.kind === 'unknown' ? '理由はまだ分かっていません。' : `${live.reason.badge}: ${live.reason.text}`}
                </span>
              </p>
            )}
            <Spark samples={samples} drops={marked.map((m) => [m.drop.from, m.drop.to] as [number, number])} />
          </>
        )}
      </div>
      <Link href="/rob-run/tools/players" className="block border-t border-line px-4 py-2 text-xs text-fog-dim hover:text-lamp">
        推移のグラフを見る →
      </Link>
    </section>
  );
}

/** 24時間の小さな折れ線（軸なし）。急な減りの時間は赤く塗る */
function Spark({ samples, drops }: { samples: Sample[]; drops: [number, number][] }) {
  if (samples.length < 2) return null;
  const from = samples[0][0];
  const to = Math.max(samples[samples.length - 1][0], from + 3600);
  const max = Math.max(...samples.map((s) => s[1])) || 1;
  const x = (t: number) => ((t - from) / (to - from)) * W;
  const y = (v: number) => H - 2 - (v / max) * (H - 6);
  const d = smoothPath(samples.map((s) => [x(s[0]), y(s[1])]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block h-12 w-full" preserveAspectRatio="none" aria-hidden>
      {drops.map(([a, b]) => (
        <rect key={a} x={x(a)} y={0} width={Math.max(3, x(b) - x(a))} height={H} fill={ALERT} fillOpacity={0.25} />
      ))}
      <path d={d} fill="none" stroke={LAMP} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
