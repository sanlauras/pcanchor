import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CHANGELOG } from '@/lib/changelog';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '更新履歴',
  description:
    'ゲームアンカーの更新履歴です。ROB RUN のツールや記事の追加、アップデートに合わせた値の直しを、公開した日付とあわせて記録しています。',
  path: '/changelog',
});

/*
 * 更新履歴（2026-09-27 追加）。中身は src/lib/changelog.ts。
 * 各ページの「最終更新」の日付も同じデータから決めているので、ここと食い違わない。
 */
export default function ChangelogPage() {
  // 同じ日付の記録を1つにまとめる（新しい順）
  const byDate = new Map<string, typeof CHANGELOG>();
  for (const e of CHANGELOG) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e]);
  const days = [...byDate.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));

  return (
    <main className="mx-auto max-w-[820px] px-5 text-fog">
      <Breadcrumbs trail={[{ href: '/changelog', label: '更新履歴' }]} />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">
          更新履歴
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-fog-dim">
          読む人に関係のある変更を、公開した日付とあわせて記録しています。各ページの「最終更新」も、ここに書いた日付から決めています。
        </p>
      </header>

      <ol className="py-6">
        {days.map(([date, entries]) => (
          <li key={date} className="grid gap-x-6 gap-y-2 border-b border-line-soft py-5 sm:grid-cols-[7.5rem_1fr]">
            <time dateTime={date} className="text-sm font-bold text-fog tabular-nums">
              {date}
            </time>
            <ul className="space-y-3">
              {entries.map((e) => (
                <li key={e.title}>
                  <p className="text-base font-bold text-fog">{e.title}</p>
                  {e.body && <p className="mt-1 max-w-[70ch] text-sm text-fog-dim">{e.body}</p>}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </main>
  );
}
