import { FACTS } from '@/content/rob-run/facts';

/**
 * 公式の事実の札（2026-12-03・R2）。札の下の「出典と確認日」を開くと、1件ずつ出典と確認日が見える（ルール6）。
 * 開閉は <details> に任せる（JavaScript が無くても開く）。
 */
export function FactChips({ variant = 'chips' }: { variant?: 'chips' | 'line' }) {
  const sources = [...new Map(FACTS.map((f) => [f.source.url, f.source])).values()];
  return (
    <div>
      {variant === 'line' ? (
        // トップ（2026-12-10）: 枠の札をやめ、文字を間を空けて並べる（折り返しの行頭に区切り記号が来ないよう、記号は使わない）
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-lamp">
          {FACTS.map((f) => (
            <li key={f.label} title={f.detail}>
              {f.label}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {FACTS.map((f) => (
            <li key={f.label} title={f.detail} className="rounded border border-line-strong px-2.5 py-1 text-xs text-fog">
              {f.label}
            </li>
          ))}
        </ul>
      )}
      <details className="mt-2 text-xs text-fog-mute">
        <summary className="cursor-pointer hover:text-fog">出典と確認日</summary>
        <ul className="mt-2 space-y-1 leading-relaxed">
          {FACTS.map((f) => (
            <li key={f.label}>
              {f.detail}
            </li>
          ))}
        </ul>
        <ul className="mt-2 space-y-1">
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                {s.title}
              </a>
              （確認日 {s.checkedAt}）
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
