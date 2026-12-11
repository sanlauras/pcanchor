'use client';

import Link from 'next/link';
import { SeasonSource } from '@/components/rob-run/SeasonNow';
import { REGION_SCHEDULES, SERVER_TYPES } from '@/content/rob-run/facts';
import { SEASON } from '@/content/rob-run/season';
import { useMyServer, useNow } from '@/lib/rob-run/my-server';
import { localePath } from '@/lib/i18n';
import { formatLocal } from '@/lib/rob-run/local-time';
import { findRegion, formatJst, nextScheduledOpen, nextWipeFrom } from '@/lib/rob-run/wipe';
import { useLang } from '@/lib/use-lang';

/**
 * トップの写真の下の帯の残り時間（2026-12-10）。自分のサーバーのワイプ・地域ごとの定期の新サーバー・シーズンの終了を、
 * 同じ形のマス（名前1行 → あと＋大きな数字 → 時刻1行）で1つの格子に並べる。
 * ユーザー指摘「ずれがすごい気になる」: 別々の箱に分けていたため高さと位置がそろわず、狭い列で名前・数字が折り返していた。
 * 名前は1行に収め（はみ出たら … で省略）、数字は折り返さない。マスが4つなら2×2、3つなら横3つ。
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** 残りの数字。日があるときは「日」を小さくして幅を抑える */
function Count({ ms, en }: { ms: number | undefined; en: boolean }) {
  if (ms === undefined) return <span className="text-fog-dim">{en ? '…' : '計算中'}</span>;
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const hms = `${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return (
    <>
      {d > 0 && (
        <>
          {d}
          <span className="mr-1.5 ml-0.5 text-[0.55em]">{en ? 'd' : '日'}</span>
        </>
      )}
      {hms}
    </>
  );
}

type Cell = { id: string; name: string; at: number | undefined; sub: string; ended?: boolean; saved?: boolean };

export function TimerBand() {
  const now = useNow();
  const mine = useMyServer();
  const lang = useLang();
  const en = lang === 'en';
  const fmt = (ms: number) => (en ? formatLocal(ms) : formatJst(ms));

  const cells: Cell[] = [
    ...(mine && now !== undefined
      ? [
          (() => {
            const at = nextWipeFrom(mine.openedAt, now);
            const region = findRegion(mine.region);
            const where = [mine.serverId || mine.name, en ? region.nameEn : region.name, SERVER_TYPES.find((t) => t.id === mine.type)?.name]
              .filter(Boolean)
              .join(en ? ' · ' : '・');
            return en
              ? { id: 'mine', name: 'Your server wipes in', at, sub: `${fmt(at)} · ${where}`, saved: true }
              : { id: 'mine', name: '自分のサーバーのワイプ', at, sub: `${formatJst(at)}・${where}`, saved: true };
          })(),
        ]
      : []),
    ...REGION_SCHEDULES.map((r) => {
      const at = now === undefined ? undefined : nextScheduledOpen(r, now);
      return en
        ? { id: r.id, name: `Next ${r.nameEn} server`, at, sub: at === undefined ? '—' : `Scheduled ${fmt(at)}` }
        : { id: r.id, name: `${r.name}の新サーバー`, at, sub: at === undefined ? '—' : `${formatJst(at)} に定期の開設` };
    }),
    {
      id: 'season',
      name: en ? 'Season ends (Battle Pass)' : 'シーズンの終了（バトルパス）',
      at: SEASON.endsAt,
      sub: en ? (now === undefined ? '—' : `Ends ${fmt(SEASON.endsAt)}`) : `${formatJst(SEASON.endsAt)} に終了`,
      ended: now !== undefined && now >= SEASON.endsAt,
    },
  ];

  return (
    <section aria-labelledby="timers-now">
      <h2 id="timers-now" className="text-xs font-bold tracking-wide text-lamp">
        {en ? 'Countdowns (your local time)' : '残り時間（日本時間）'}
      </h2>
      <ul className={`mt-3 grid gap-x-8 gap-y-6 sm:grid-cols-2 ${cells.length === 3 ? 'lg:grid-cols-3' : ''}`}>
        {cells.map((c) => (
          <li key={c.id} className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold text-fog">
              <span className="truncate" title={c.name}>
                {c.name}
              </span>
              {/* 自分のサーバーはブラウザに保存してあり、閉じても続く（SavedNote と同じ印） */}
              {c.saved && (
                <span className="flex shrink-0 items-center gap-1 text-[11px] font-normal text-lamp">
                  <span aria-hidden className="size-1.5 rounded-full bg-lamp" />
                  {en ? 'Saved' : '保存済み'}
                </span>
              )}
            </p>
            {c.ended ? (
              <p className="mt-1 text-sm leading-[2.6rem] text-fog-dim">
                {en ? 'Over (next dates to come)' : '終了しました（次の日時は分かりしだい）'}
              </p>
            ) : (
              <p className="mt-1 flex items-baseline gap-2 whitespace-nowrap">
                {!en && <span className="text-sm text-fog-dim">あと</span>}
                <span className="font-cond text-[clamp(1.9rem,2.5vw,2.6rem)] leading-none font-semibold text-lamp tabular-nums">
                  <Count en={en} ms={c.at === undefined || now === undefined ? undefined : c.at - now} />
                </span>
              </p>
            )}
            <p className="mt-1.5 truncate text-xs text-fog-mute" title={c.sub}>
              {c.sub}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-2 text-xs leading-relaxed text-fog-mute">
        {en ? (
          <p>
            New server times come from Kefir&apos;s daily schedule (EU 5 PM UTC, East US 8 PM ET) plus the 7-day wipe
            cycle: a server that opened at the same time a week earlier gets wiped. Extra servers also open whenever
            it&apos;s busy.{' '}
            <Link href={localePath(lang, '/rob-run/tools/wipe')} className="text-fog-dim underline underline-offset-2 hover:text-lamp">
              {mine ? 'Change your server' : 'Set your server'}
            </Link>
          </p>
        ) : (
          <p>
            新サーバーは、公式が発表している毎日の定期開設の時刻と、7日のワイプ周期からの計算です。7日前の同じ時刻に開いたサーバーがワイプされます。混雑に合わせて、これ以外の時刻にも新サーバーが開きます。{' '}
            <Link href="/rob-run/tools/wipe" className="text-fog-dim underline underline-offset-2 hover:text-lamp">
              {mine ? '自分のサーバーを変える' : '自分のサーバーを設定する'}
            </Link>
          </p>
        )}
        <SeasonSource prefix={en ? 'Season end: ' : 'シーズンの終了: '} />
      </div>
    </section>
  );
}
