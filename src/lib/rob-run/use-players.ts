'use client';

import { useEffect, useState } from 'react';
import { PLAYERS_API, type PlayersData } from './players';

/**
 * 同時接続の記録を読む（2026-12-09）。ホームの「いまの同時接続」と、推移のページで共通。
 * 同じ期間は、ページを開いている間は1回だけ読む（期間を切り替えて戻ったときも読み直さない）。
 * 読めないときは error を返し、数字を作らない。
 */

export type PlayersState = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: PlayersData };

const requests = new Map<number, Promise<PlayersData>>();

function load(days: number): Promise<PlayersData> {
  let p = requests.get(days);
  if (!p) {
    p = fetch(`${PLAYERS_API}?days=${days}`).then((r) =>
      r.ok ? (r.json() as Promise<PlayersData>) : Promise.reject(new Error(String(r.status))),
    );
    // 失敗した読み込みは覚えておかない（次に開いたときにもう一度読む）
    p.catch(() => requests.delete(days));
    requests.set(days, p);
  }
  return p;
}

export function usePlayers(days: number): PlayersState {
  const [results, setResults] = useState<Record<number, PlayersState>>({});

  useEffect(() => {
    if (results[days]) return;
    let alive = true;
    load(days)
      .then((data) => alive && setResults((r) => ({ ...r, [days]: { status: 'ok', data } })))
      .catch(() => alive && setResults((r) => ({ ...r, [days]: { status: 'error' } })));
    return () => {
      alive = false;
    };
  }, [days, results]);

  return results[days] ?? { status: 'loading' };
}
