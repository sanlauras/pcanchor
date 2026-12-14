import Link from 'next/link';
import { relatedFor } from '@/content/rob-run/related';
import { localePath, type Lang } from '@/lib/i18n';

/**
 * ツール・アイテムのページの本文の最後に置く「あわせて見るページ」（2026-12-14）。
 * カードは並べず、本文の箇条と同じ左線つきの文字のリストにする（CLAUDE.md ルール8）。
 * from は日本語のパス（/rob-run/...）。英語版でも同じ値を渡す
 */
export function RelatedLinks({ from, lang = 'ja' }: { from: string; lang?: Lang }) {
  const items = relatedFor(from, lang);
  if (items.length === 0) return null;
  const en = lang === 'en';
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-fog">{en ? 'Also useful' : 'あわせて見るページ'}</h2>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.href} className="border-l-2 border-line-strong pl-3">
            <Link href={localePath(lang, i.href)} className="text-fog underline hover:text-lamp">
              {i.name}
            </Link>
            <span className="text-fog-mute">{en ? ' — ' : '　'}{i.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
