'use client';

import { useEffect, useState } from 'react';
import { type RegionId, SERVER_TYPES, type ServerTypeId } from '@/content/rob-run/facts';
import { findRegion } from '@/lib/rob-run/wipe';

/**
 * 「自分のサーバー」の設定（2026-12-03・R2）。見ている人のブラウザ（localStorage）にだけ保存し、どこにも送らない。
 * プライベートウィンドウなどで保存できないときは、保存せずにその場だけ使える（例外を握りつぶす）。
 * 同じページの別の部品（トップの枠とツール）にも変更が伝わるよう、保存したら独自のイベントを出す。
 */

export type MyServer = {
  region: RegionId;
  type: ServerTypeId;
  /** 開設の瞬間（ミリ秒） */
  openedAt: number;
  /** ゲーム内のサーバー ID（例 EU-0 2111）。見ている人が書く（任意） */
  serverId?: string;
  /** ゲーム内のサーバー名（例 San Springs）。見ている人が書く（任意） */
  name?: string;
};

/** 「EU-0 2111 San Springs・ヨーロッパ（EU）・First-Timers」。ID と名前は入れたものだけ */
export function serverLabel(v: MyServer, lang: 'ja' | 'en' = 'ja'): string {
  const own = [v.serverId, v.name].filter(Boolean).join(' ');
  const type = SERVER_TYPES.find((t) => t.id === v.type)?.name;
  const region = lang === 'en' ? findRegion(v.region).nameEn : findRegion(v.region).name;
  return [own, region, type].filter(Boolean).join(lang === 'en' ? ' · ' : '・');
}

const KEY = 'gameanchor:robrun:my-server';
const EVENT = 'gameanchor:my-server-change';

function read(): MyServer | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as MyServer;
    if (typeof v.openedAt !== 'number' || !v.region) return null;
    // 最初の版（2026-12-03 の公開前）は「通常（standard）」という種類があった。今の First-Timers として読む
    if ((v.type as string) !== 'veterans') v.type = 'first-timers';
    return v;
  } catch {
    return null;
  }
}

export function saveMyServer(v: MyServer | null) {
  try {
    if (v) window.localStorage.setItem(KEY, JSON.stringify(v));
    else window.localStorage.removeItem(KEY);
  } catch {
    // 保存できない環境。表示はイベントで伝えた値で続ける
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: v }));
}

/** 保存されている自分のサーバー。読み込み前（サーバー側の描画）は undefined */
export function useMyServer(): MyServer | null | undefined {
  const [value, setValue] = useState<MyServer | null | undefined>(undefined);
  useEffect(() => {
    // 保存先はブラウザにしか無いので、開いた後に読む
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(read());
    const onChange = (e: Event) => setValue((e as CustomEvent<MyServer | null>).detail);
    const onStorage = (e: StorageEvent) => e.key === KEY && setValue(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  return value;
}

/** 1秒ごとの現在時刻。読み込み前は undefined（ビルド時の時刻を焼き込まないため） */
export function useNow(intervalMs = 1000): number | undefined {
  const [now, setNow] = useState<number | undefined>(undefined);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
