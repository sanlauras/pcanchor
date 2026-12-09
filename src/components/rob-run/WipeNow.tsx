'use client';

import Link from 'next/link';
import { REGION_SCHEDULES } from '@/content/rob-run/facts';
import { serverLabel, useMyServer, useNow } from '@/lib/rob-run/my-server';
import { formatJst, formatRemaining, nextScheduledOpen, nextWipeFrom } from '@/lib/rob-run/wipe';

/**
 * 今日の定期ワイプと次の新サーバー（2026-12-03・R2）。トップの右上と、ワイプのツールの上で使う。
 *
 * 地域ごとの「次の定期開設」の時刻は、7日前の同じ時刻に開いたサーバーがワイプされる計算の時刻でもあるので、1行で両方を示す。
 * 時刻はブラウザで開いた時点で計算する（静的書き出しなので、ビルド時の時刻を出さない）。計算前は「計算中」。
 * 自分のサーバーを設定していれば、その残り時間を一番上に出す。
 * サーバーは混雑に合わせてほぼ1時間おきにも開くので、地域の行は「定期開設」の時刻だと書く（2026-12-03 にゲーム内の一覧で確認）。
 */
export function WipeNow({ showToolLink = true, variant = 'box' }: { showToolLink?: boolean; variant?: 'box' | 'band' }) {
  const now = useNow();
  const mine = useMyServer();

  if (variant === 'band') return <WipeBand now={now} mine={mine} />;

  return (
    <section aria-labelledby="wipe-now" className="rounded-md border border-line bg-night-soft text-sm">
      <h2 id="wipe-now" className="border-b border-line px-4 py-2.5 text-xs font-bold tracking-wide text-lamp">
        新サーバーとワイプ（日本時間）
      </h2>

      {mine && now !== undefined && (
        <div className="border-b border-line px-4 py-3">
          <p className="text-xs text-fog-dim">自分のサーバー：{serverLabel(mine)}</p>
          <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-fog">ワイプ {formatJst(nextWipeFrom(mine.openedAt, now))}</span>
            <span className="font-mono text-xl text-lamp tabular-nums">
              あと {formatRemaining(nextWipeFrom(mine.openedAt, now) - now)}
            </span>
          </p>
        </div>
      )}

      <ul>
        {REGION_SCHEDULES.map((r) => {
          const at = now === undefined ? undefined : nextScheduledOpen(r, now);
          return (
            <li key={r.id} className="border-b border-line-soft px-4 py-3 last:border-0">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-fog">{r.name}</span>
                <span className="font-mono text-lg text-fog tabular-nums">
                  {at === undefined || now === undefined ? '計算中' : `あと ${formatRemaining(at - now)}`}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-fog-mute">
                {at === undefined ? '—' : `${formatJst(at)} に定期の新サーバー開設・7日前の同時刻に開いたサーバーがワイプ`}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-line px-4 py-2.5 text-xs leading-relaxed text-fog-mute">
        公式が発表している毎日の定期開設の時刻と、7日のワイプ周期からの計算です。混雑に合わせて、これ以外の時刻にも新サーバーが頻繁に開きます。
        {showToolLink && (
          <>
            {' '}
            <Link href="/rob-run/tools/wipe" className="text-fog underline hover:text-lamp">
              {mine ? '自分のサーバーを変える' : '自分のサーバーを設定する'}
            </Link>
          </>
        )}
      </div>
    </section>
  );
}

/**
 * トップの写真の下の帯（2026-12-10・見本「A 写真の表紙」）。枠の箱をやめ、残り時間を大きな数字で横に並べる。
 * 計算は上の箱と同じ。自分のサーバーを設定していれば先頭に出す。
 */
function WipeBand({ now, mine }: { now: number | undefined; mine: ReturnType<typeof useMyServer> }) {
  const rows = [
    ...(mine && now !== undefined
      ? [{ id: 'mine', name: `自分のサーバー（${serverLabel(mine)}）`, at: nextWipeFrom(mine.openedAt, now), what: 'にワイプ' }]
      : []),
    ...REGION_SCHEDULES.map((r) => ({
      id: r.id,
      name: r.name,
      at: now === undefined ? undefined : nextScheduledOpen(r, now),
      what: 'に定期の新サーバー開設',
    })),
  ];
  return (
    <section aria-labelledby="wipe-now">
      <h2 id="wipe-now" className="text-xs font-bold tracking-wide text-lamp">
        次の新サーバーとワイプ（日本時間）
      </h2>
      <ul className="mt-3 grid gap-x-10 gap-y-5 sm:auto-cols-fr sm:grid-flow-col">
        {rows.map((r) => (
          <li key={r.id}>
            <p className="text-sm font-bold text-fog">{r.name}</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="text-sm text-fog-dim">あと</span>
              <span className="font-cond text-[2.6rem] leading-none font-semibold text-lamp tabular-nums">
                {r.at === undefined || now === undefined ? '計算中' : formatRemaining(r.at - now)}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-fog-mute">{r.at === undefined ? '—' : `${formatJst(r.at)} ${r.what}`}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-fog-mute">
        公式が発表している毎日の定期開設の時刻と、7日のワイプ周期からの計算です。7日前の同じ時刻に開いたサーバーがワイプされます。混雑に合わせて、これ以外の時刻にも新サーバーが開きます。{' '}
        <Link href="/rob-run/tools/wipe" className="text-fog-dim underline underline-offset-2 hover:text-lamp">
          {mine ? '自分のサーバーを変える' : '自分のサーバーを設定する'}
        </Link>
      </p>
    </section>
  );
}
