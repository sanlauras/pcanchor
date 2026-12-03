'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * コレクションテーブル チェックリストの進み具合（2026-12-03）。見ている人のブラウザ（localStorage）にだけ保存し、どこにも送らない。
 * キーは「セット:品」（例 base-1:alcohol）で、値は持っている数。
 * 2つのセットで使う品（神像、酒類など）は、セットごとに別々に数える。
 * 作りは my-server.ts と同じ（保存できない環境ではその場だけ使える）。
 */

export type Progress = Record<string, number>;

const KEY = 'gameanchor:robrun:collection';

export function progressKey(setId: string, itemId: string): string {
  return `${setId}:${itemId}`;
}

function read(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== 'object') return {};
    const out: Progress = {};
    for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
      if (typeof n === 'number' && n > 0) out[k] = Math.floor(n);
    }
    return out;
  } catch {
    return {};
  }
}

function write(p: Progress) {
  try {
    if (Object.keys(p).length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // 保存できない環境。表示はその場の値で続ける
  }
}

/** 読み込み前（サーバー側の描画）は undefined */
export function useCollectionProgress() {
  const [progress, setProgress] = useState<Progress | undefined>(undefined);

  useEffect(() => {
    // 保存先はブラウザにしか無いので、開いた後に読む
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(read());
    const onStorage = (e: StorageEvent) => e.key === KEY && setProgress(read());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setCount = useCallback((key: string, n: number) => {
    setProgress((prev) => {
      const next = { ...(prev ?? {}) };
      if (n > 0) next[key] = n;
      else delete next[key];
      write(next);
      return next;
    });
  }, []);

  /** 今の数に delta を足す（0〜max に収める）。連続で押しても前の値から数える */
  const bump = useCallback((key: string, delta: number, max: number) => {
    setProgress((prev) => {
      const next = { ...(prev ?? {}) };
      const n = Math.min(max, Math.max(0, (next[key] ?? 0) + delta));
      if (n > 0) next[key] = n;
      else delete next[key];
      write(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    write({});
    setProgress({});
  }, []);

  return { progress, setCount, bump, reset };
}
