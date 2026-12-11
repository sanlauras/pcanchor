'use client';

import { useEffect, useState } from 'react';
import { BASE_GROW_SECONDS, GROW_MODS, type GrowModId } from '@/content/rob-run/grow';

/**
 * 大麻の栽培タイマー（2026-12-09）の計算と保存。
 * 保存は見ている人のブラウザ（localStorage）だけで、どこにも送らない。
 * 台ごとに「植えた瞬間」を持つ（終わる時刻は modification から毎回計算する）。ページを閉じても、ゲームから抜けても時間は合う
 * （抜けている間も育つのは運営者が確認済み）。
 */

/** 付けている modification での、1株が育つ秒数。時間 = 基本 × (1 − 合計) */
export function growSeconds(mods: GrowModId[]): number {
  const sum = GROW_MODS.filter((m) => mods.includes(m.id)).reduce((n, m) => n + m.speed, 0);
  return Math.round(BASE_GROW_SECONDS * (1 - sum));
}

/** 「52:48」「1:00:00」 */
export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, '0');
  const ss = String(r).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export type GrowTable = {
  id: string;
  name: string;
  mods: GrowModId[];
  /** 植えた瞬間（ミリ秒）。まだ植えていなければ null */
  plantedAt: number | null;
};

/** 終わる時刻（ミリ秒） */
export const doneAt = (t: GrowTable) => (t.plantedAt === null ? null : t.plantedAt + growSeconds(t.mods) * 1000);

/**
 * 収穫までの残り（ミリ秒・0以下なら育ちきった）。植えていない台は null。
 * 画面の now は1秒に1回しか進まないので、植えた直後は doneAt - now が育つ時間より少し長くなる（「1:00:01」と出ていた。2026-12-10）。
 * 育つ時間で頭打ちにする
 */
export const leftMs = (t: GrowTable, now: number) =>
  t.plantedAt === null ? null : Math.min(t.plantedAt + growSeconds(t.mods) * 1000 - now, growSeconds(t.mods) * 1000);

/** 育ち具合（0〜1） */
export function progress(t: GrowTable, now: number): number {
  if (t.plantedAt === null) return 0;
  return Math.min(1, Math.max(0, (now - t.plantedAt) / (growSeconds(t.mods) * 1000)));
}

/** 育ち具合 p（0〜1）のところだと決めて、植えた瞬間を逆算する */
export const plantedAtFor = (mods: GrowModId[], p: number, now: number) => now - p * growSeconds(mods) * 1000;

/** modification を変えても育ち具合を保つ（その時点の割合から、植えた瞬間を新しい速さで逆算し直す） */
export function changeMods(t: GrowTable, mods: GrowModId[], now: number): GrowTable {
  if (t.plantedAt === null) return { ...t, mods };
  return { ...t, mods, plantedAt: plantedAtFor(mods, progress(t, now), now) };
}

export const MAX_TABLES = 12;

/**
 * 台の名前を、見ている言語で出す（2026-12-11 英語版）。名前は入力した文字のまま保存しているので、
 * 最初に付く名前（「栽培台1」／「Table 1」）のまま変えていない台だけ、もう一方の言語の形に置き換える。自分で付けた名前はそのまま。
 */
export function tableName(name: string, lang: 'ja' | 'en'): string {
  if (lang === 'en') return name.replace(/^栽培台(\d+)$/, 'Table $1');
  return name.replace(/^Table (\d+)$/, '栽培台$1');
}

const KEY = 'gameanchor:robrun:grow-tables';
const EVENT = 'gameanchor:grow-tables-change';
const MOD_IDS = new Set<string>(GROW_MODS.map((m) => m.id));

function read(): GrowTable[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const v = JSON.parse(raw) as GrowTable[];
    if (!Array.isArray(v)) return [];
    return v
      .filter((t) => typeof t.id === 'string' && typeof t.name === 'string' && Array.isArray(t.mods))
      .map((t) => ({
        ...t,
        mods: t.mods.filter((m) => MOD_IDS.has(m)),
        plantedAt: typeof t.plantedAt === 'number' ? t.plantedAt : null,
      }))
      .slice(0, MAX_TABLES);
  } catch {
    return [];
  }
}

/**
 * いちばん新しい台の並び。続けて押したとき、画面がまだ古い並びのまま次の変更を足して、前の変更を消さないようにする
 */
let current: GrowTable[] | null = null;

export function saveGrowTables(v: GrowTable[]) {
  current = v;
  try {
    if (v.length) window.localStorage.setItem(KEY, JSON.stringify(v));
    else window.localStorage.removeItem(KEY);
  } catch {
    // 保存できない環境（プライベートウィンドウなど）。その場だけ使える
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: v }));
}

/** 今の並びに変更を当てて保存する（押した順に必ず積み重なる） */
export function updateGrowTables(f: (v: GrowTable[]) => GrowTable[]) {
  saveGrowTables(f(current ?? read()));
}

/** 保存されている台。読み込み前（サーバー側の描画）は undefined */
export function useGrowTables(): GrowTable[] | undefined {
  const [value, setValue] = useState<GrowTable[] | undefined>(undefined);
  useEffect(() => {
    // 保存先はブラウザにしか無いので、開いた後に読む
    current = read();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(current);
    const onChange = (e: Event) => setValue((e as CustomEvent<GrowTable[]>).detail);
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
