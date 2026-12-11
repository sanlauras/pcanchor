'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { doneAt, formatDuration, type GrowTable, leftMs, tableName, useGrowTables } from '@/lib/rob-run/grow';
import { basePath, localePath, type Lang } from '@/lib/i18n';
import { useNow } from '@/lib/rob-run/my-server';
import { useLang } from '@/lib/use-lang';

/**
 * 栽培タイマーの札（2026-12-10・ユーザー「ほかのページを見ていても、常にどこかにタイマーが出ていると便利」）。
 * layout.tsx からどのページにも置く。植えた台が1つ以上ある人にだけ、画面の右下に一番早い残り時間を出す。
 * 栽培タイマーのページでは本体が出ているので札は出さないが、収穫の通知はここ1か所で鳴らす（どのページでも届くように）。
 */

export const GROW_PATH = '/rob-run/tools/grow';
const FOLD_KEY = 'gameanchor:robrun:grow-dock-folded';

/** 札の中身。タイマーのページの案内でも見本として使う */
export function DockFace({ next, count, ready, lang = 'ja' }: { next: number; count: number; ready: number; lang?: Lang }) {
  if (lang === 'en') {
    return ready ? (
      <span className="font-bold text-lamp">Ready to harvest ({ready})</span>
    ) : (
      <>
        <span className="text-xs text-fog-dim">Weed</span>
        <span className="font-mono text-lg leading-none font-bold text-lamp tabular-nums">{formatDuration(next / 1000)} left</span>
        {count > 1 && <span className="text-xs text-fog-dim">{count} tables</span>}
      </>
    );
  }
  return ready ? (
    <span className="font-bold text-lamp">収穫できます（{ready}台）</span>
  ) : (
    <>
      <span className="text-xs text-fog-dim">大麻</span>
      <span className="font-mono text-lg leading-none font-bold text-lamp tabular-nums">あと {formatDuration(next / 1000)}</span>
      {count > 1 && <span className="text-xs text-fog-dim">{count}台</span>}
    </>
  );
}

/** 植えた台の残りをまとめる（一番早い残り・台の数・育ちきった台の数） */
export function summarize(tables: GrowTable[], now: number) {
  const left = tables.map((t) => leftMs(t, now)).filter((ms): ms is number => ms !== null);
  const growing = left.filter((ms) => ms > 0);
  return { count: left.length, ready: left.length - growing.length, next: growing.length ? Math.min(...growing) : 0 };
}

export function GrowDock() {
  const tables = useGrowTables();
  const now = useNow();
  const path = usePathname();
  const lang = useLang();
  const en = lang === 'en';
  const [folded, setFolded] = useState(false);
  useHarvestNotice(tables, now, lang);

  useEffect(() => {
    // たたんだかどうかはブラウザにしか無いので、開いた後に読む
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFolded(window.localStorage.getItem(FOLD_KEY) === '1');
    } catch {
      // 保存できない環境では毎回開いた状態から
    }
  }, []);
  const fold = (v: boolean) => {
    setFolded(v);
    try {
      if (v) window.localStorage.setItem(FOLD_KEY, '1');
      else window.localStorage.removeItem(FOLD_KEY);
    } catch {
      // 同上
    }
  };

  if (!tables || now === undefined || basePath(path.replace(/\/$/, '')) === GROW_PATH) return null;
  const s = summarize(tables, now);
  if (!s.count) return null;

  const label = en
    ? s.ready
      ? `Weed grow timer: ready to harvest (${s.ready})`
      : `Weed grow timer: ${formatDuration(s.next / 1000)} left${s.count > 1 ? `, ${s.count} tables` : ''}`
    : s.ready
    ? `大麻の栽培タイマー: 収穫できます（${s.ready}台）`
    : `大麻の栽培タイマー: あと ${formatDuration(s.next / 1000)}${s.count > 1 ? `、${s.count}台` : ''}`;
  const pos = 'fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 motion-safe:animate-[dock-in_.3s_ease-out]';
  const frame = `border bg-night-soft shadow-[0_6px_20px_rgb(0_0_0/0.45)] ${s.ready ? 'border-lamp' : 'border-line-strong'}`;

  return (
    <>
      {/* 札でフッターの最後の行が隠れないよう、ページの下に札の高さぶんの余白 */}
      <div aria-hidden className="h-20" />
      {/* 収穫できた時だけ短く読み上げる（秒ごとには読まない） */}
      <span className="sr-only" aria-live="polite">
        {s.ready ? (en ? 'Your weed is ready to harvest' : '大麻が収穫できます') : ''}
      </span>
      {folded ? (
        <button
          type="button"
          onClick={() => fold(false)}
          aria-label={en ? `${label} (tap to expand)` : `${label}（押すと広げる）`}
          className={`${pos} ${frame} flex size-14 items-center justify-center rounded-full font-mono text-sm font-bold text-lamp tabular-nums`}
        >
          {en ? (s.ready ? 'Ready' : `${Math.ceil(s.next / 60000)}m`) : s.ready ? '収穫' : `${Math.ceil(s.next / 60000)}分`}
        </button>
      ) : (
        <div className={`${pos} ${frame} flex items-stretch rounded-md text-fog`}>
          <button
            type="button"
            onClick={() => fold(true)}
            aria-label={en ? 'Minimize the grow timer' : '栽培タイマーの札を小さくする'}
            className="border-r border-line px-2.5 text-fog-mute hover:text-fog"
          >
            ×
          </button>
          <Link
            href={localePath(lang, GROW_PATH)}
            aria-label={en ? `${label}. Open the grow timer` : `${label}。栽培タイマーを開く`}
            className="flex items-baseline gap-2.5 py-2.5 pr-3 pl-3 hover:bg-night"
          >
            <DockFace {...s} lang={lang} />
            <span aria-hidden className="text-fog-mute">
              ›
            </span>
          </Link>
        </div>
      )}
    </>
  );
}

/** 通知を許可した人にだけ、収穫できた瞬間に1回知らせる（このサイトのどこかを開いている間） */
function useHarvestNotice(tables: GrowTable[] | undefined, now: number | undefined, lang: Lang) {
  const notified = useRef(new Set<string>());
  useEffect(() => {
    if (!tables || now === undefined) return;
    for (const t of tables) {
      const end = doneAt(t);
      const key = `${t.id}:${end}`;
      if (end === null || now < end || notified.current.has(key)) continue;
      notified.current.add(key);
      // 開いた時点で既に終わっていた台は知らせない（今まさに終わったものだけ）
      if (now - end > 5000) continue;
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const name = tableName(t.name, lang);
        if (lang === 'en') new Notification('Ready to harvest', { body: `${name}: your weed is fully grown (Game Anchor)` });
        else new Notification('収穫できます', { body: `${name} の大麻が育ちました（ゲームアンカー）` });
      }
    }
  }, [tables, now, lang]);
}
