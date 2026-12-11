'use client';

import Link from 'next/link';
import { REGION_SCHEDULES } from '@/content/rob-run/facts';
import { serverLabel, useMyServer, useNow } from '@/lib/rob-run/my-server';
import { localePath } from '@/lib/i18n';
import { formatLocal, formatRemainingEn } from '@/lib/rob-run/local-time';
import { formatJst, formatRemaining, nextScheduledOpen, nextWipeFrom } from '@/lib/rob-run/wipe';
import { useLang } from '@/lib/use-lang';

/**
 * 今日の定期ワイプと次の新サーバー（2026-12-03・R2）。トップの右上と、ワイプのツールの上で使う。
 *
 * 地域ごとの「次の定期開設」の時刻は、7日前の同じ時刻に開いたサーバーがワイプされる計算の時刻でもあるので、1行で両方を示す。
 * 時刻はブラウザで開いた時点で計算する（静的書き出しなので、ビルド時の時刻を出さない）。計算前は「計算中」。
 * 自分のサーバーを設定していれば、その残り時間を一番上に出す。
 * サーバーは混雑に合わせてほぼ1時間おきにも開くので、地域の行は「定期開設」の時刻だと書く（2026-12-03 にゲーム内の一覧で確認）。
 */
export function WipeNow({ showToolLink = true }: { showToolLink?: boolean }) {
  const now = useNow();
  const mine = useMyServer();
  const lang = useLang();
  const en = lang === 'en';
  const fmt = (ms: number) => (en ? formatLocal(ms) : formatJst(ms));
  const left = (ms: number) => (en ? `${formatRemainingEn(ms)} left` : `あと ${formatRemaining(ms)}`);
  return (
    <section aria-labelledby="wipe-now" className="rounded-md border border-line bg-night-soft text-sm">
      <h2 id="wipe-now" className="border-b border-line px-4 py-2.5 text-xs font-bold tracking-wide text-lamp">
        {en ? 'New servers and wipes (your local time)' : '新サーバーとワイプ（日本時間）'}
      </h2>

      {mine && now !== undefined && (
        <div className="border-b border-line px-4 py-3">
          <p className="text-xs text-fog-dim">
            {en ? 'Your server: ' : '自分のサーバー：'}
            {serverLabel(mine, lang)}
          </p>
          <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-fog">
              {en ? 'Wipes ' : 'ワイプ '}
              {fmt(nextWipeFrom(mine.openedAt, now))}
            </span>
            <span className="font-mono text-xl text-lamp tabular-nums">{left(nextWipeFrom(mine.openedAt, now) - now)}</span>
          </p>
        </div>
      )}

      <ul>
        {REGION_SCHEDULES.map((r) => {
          const at = now === undefined ? undefined : nextScheduledOpen(r, now);
          return (
            <li key={r.id} className="border-b border-line-soft px-4 py-3 last:border-0">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-fog">{en ? r.nameEn : r.name}</span>
                <span className="font-mono text-lg text-fog tabular-nums">
                  {at === undefined || now === undefined ? (en ? '…' : '計算中') : left(at - now)}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-fog-mute">
                {at === undefined
                  ? '—'
                  : en
                    ? `Scheduled new server ${fmt(at)}. Servers that opened at this time a week ago get wiped`
                    : `${formatJst(at)} に定期の新サーバー開設・7日前の同時刻に開いたサーバーがワイプ`}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-line px-4 py-2.5 text-xs leading-relaxed text-fog-mute">
        {en
          ? "Based on Kefir's daily schedule and the 7-day wipe cycle. Extra servers open often whenever it's busy."
          : '公式が発表している毎日の定期開設の時刻と、7日のワイプ周期からの計算です。混雑に合わせて、これ以外の時刻にも新サーバーが頻繁に開きます。'}
        {showToolLink && (
          <>
            {' '}
            <Link href={localePath(lang, '/rob-run/tools/wipe')} className="text-fog underline hover:text-lamp">
              {en ? (mine ? 'Change your server' : 'Set your server') : mine ? '自分のサーバーを変える' : '自分のサーバーを設定する'}
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
