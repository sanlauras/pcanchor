import { faqFor } from '@/content/rob-run/faq';
import type { Lang } from '@/lib/i18n';

/**
 * ツールのページの「よくある質問」（2026-12-14）。中身は src/content/rob-run/faq.ts。
 * 開け閉めできる details で、本文と同じ左線の並びにする（カードにしない。CLAUDE.md ルール8）。
 * 構造化データ（FAQPage）は、ページ側で faqJsonLd を RobRunCrumbs の extra に渡す
 */
export function ToolFaq({ from, lang = 'ja' }: { from: string; lang?: Lang }) {
  const items = faqFor(from, lang);
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-fog">{lang === 'en' ? 'Questions' : 'よくある質問'}</h2>
      <div className="space-y-2">
        {items.map((f) => (
          <details key={f.q} className="group border-l-2 border-line-strong pl-3 open:border-lamp">
            <summary className="cursor-pointer list-none text-fog marker:hidden hover:text-lamp">
              <span aria-hidden className="mr-1.5 inline-block text-fog-mute transition-transform group-open:rotate-90">
                ›
              </span>
              {f.q}
            </summary>
            <p className="mt-1.5 pb-1 pl-4">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
