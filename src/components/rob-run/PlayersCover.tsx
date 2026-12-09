'use client';

import { smoothPath } from '@/lib/rob-run/players';
import { usePlayers } from '@/lib/rob-run/use-players';

/**
 * 「同接の推移」のタイルの表紙（2026-12-09）。作った線の画像ではなく、このサイトの直近24時間の記録をその場で描く
 * （本物の記録に見える偽の線を出さないため）。軸・数字は付けない。読めないとき・読み込み中は地の色だけ。
 * 記録の読み込みはホームの「いまの同時接続」と共通（usePlayers は同じ期間を1回だけ読む）。
 */

const W = 960;
const H = 540;
/** 線を置く高さ。ホームの横長の箱でも、下の名前の帯に隠れない範囲（ほかの表紙と同じ） */
const TOP = 150;
const BOTTOM = 330;

export function PlayersCover() {
  const state = usePlayers(1);
  const samples = state.status === 'ok' ? state.data.samples : [];
  if (samples.length < 2) return null;
  const from = samples[0][0];
  const to = samples[samples.length - 1][0];
  const lo = Math.min(...samples.map((s) => s[1]));
  const hi = Math.max(...samples.map((s) => s[1]));
  const x = (t: number) => 80 + ((t - from) / (to - from || 1)) * (W - 160);
  const y = (v: number) => BOTTOM - ((v - lo) / (hi - lo || 1)) * (BOTTOM - TOP);
  const d = smoothPath(samples.map((s) => [x(s[0]), y(s[1])]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      {/* ほかの表紙と同じ夜の地の色（--night-deep） */}
      <rect width={W} height={H} fill="#100e0d" />
      <path
        d={`${d}L${x(to).toFixed(1)},${BOTTOM + 40}L${x(from).toFixed(1)},${BOTTOM + 40}Z`}
        fill="#d9b98c"
        fillOpacity={0.12}
      />
      <path d={d} fill="none" stroke="#d9b98c" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
