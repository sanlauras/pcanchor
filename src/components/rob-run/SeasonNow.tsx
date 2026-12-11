'use client';

import { SEASON } from '@/content/rob-run/season';
import { useNow } from '@/lib/rob-run/my-server';
import { formatLocal, formatRemainingEn } from '@/lib/rob-run/local-time';
import { formatJst } from '@/lib/rob-run/wipe';
import { useLang } from '@/lib/use-lang';

/**
 * 今のシーズン（バトルパス）の終わりまでの残り（2026-12-10）。値は src/content/rob-run/season.ts。
 * ワイプのツールのページの横の列に置く箱。トップの帯は TimerBand.tsx（出典の開閉 SeasonSource をここから使う）。
 * 残りは秒まで「25日 11:23:45」（ユーザー指定）、1日を切ったら「11:23:45」。過ぎたら「終了しました」（マイナスにしない）。
 */

const pad = (n: number) => String(n).padStart(2, '0');

function remaining(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const hms = `${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return d >= 1 ? `${d}日 ${hms}` : hms;
}

export function SeasonSource({ prefix = '' }: { prefix?: string }) {
  const en = useLang() === 'en';
  if (en) {
    return (
      <details className="text-xs text-fog-mute">
        <summary className="cursor-pointer hover:text-fog">
          {prefix}
          {SEASON.en.status} · checked {SEASON.checkedAt}
        </summary>
        <p className="mt-1.5 max-w-[60ch] leading-relaxed">
          Kefir hasn&apos;t announced an end date. {SEASON.en.how} (
          <a href={SEASON.source.url} className="underline underline-offset-2 hover:text-fog" rel="noopener">
            {SEASON.source.name}
          </a>
          ). Updates can push it later or bring it forward.
        </p>
      </details>
    );
  }
  return (
    <details className="text-xs text-fog-mute">
      <summary className="cursor-pointer hover:text-fog">
        {prefix}
        {SEASON.status}・確認日 {SEASON.checkedAt}
      </summary>
      <p className="mt-1.5 max-w-[60ch] leading-relaxed">
        公式は終了日時を発表していません。{SEASON.how}（
        <a href={SEASON.source.url} className="underline underline-offset-2 hover:text-fog" rel="noopener">
          {SEASON.source.name}
        </a>
        ）。アップデートで延びたり縮んだりすることがあります。
      </p>
    </details>
  );
}

export function SeasonNow() {
  const now = useNow();
  const en = useLang() === 'en';
  const ended = now !== undefined && now >= SEASON.endsAt;
  const value = now === undefined ? (en ? '…' : '計算中') : en ? formatRemainingEn(SEASON.endsAt - now) : remaining(SEASON.endsAt - now);
  const endText = en
    ? now === undefined
      ? ''
      : `Ends ${formatLocal(SEASON.endsAt)}`
    : `${formatJst(SEASON.endsAt)} に終了（日本時間）`;

  return (
    <section aria-labelledby="season-now" className="rounded-md border border-line bg-night-soft p-4">
      <h2 id="season-now" className="text-sm font-bold text-fog">
        {en ? `${SEASON.en.label} ends in` : `${SEASON.label}の終了まで`}
      </h2>
      {ended ? (
        <p className="mt-2 text-sm text-fog-dim">
          {en ? "It's over. I'll add the next season's dates once they're known." : '終了しました。次のシーズンの日時は、分かりしだい載せます。'}
        </p>
      ) : (
        <>
          <p className="mt-2 flex items-baseline gap-2">
            {!en && <span className="text-sm text-fog-dim">あと</span>}
            <span className="font-cond text-[2rem] leading-none font-semibold text-lamp tabular-nums">{value}</span>
          </p>
          <p className="mt-1.5 text-xs text-fog-dim">{endText}</p>
        </>
      )}
      <div className="mt-2">
        <SeasonSource />
      </div>
    </section>
  );
}
