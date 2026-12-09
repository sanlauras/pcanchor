import type { Metadata } from 'next';
import { articlesNewestFirst } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { findSection, type RobRunSectionId } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { pageMetadata } from '@/lib/seo';
import { ArticleCard, ImageTile, ToolTile } from './parts';
import { RobRunCrumbs } from './RobRunCrumbs';

/**
 * ROB RUN の節のページ（/rob-run/news など5つ）の共通の中身（2026-12-03・R1）。
 *
 * **中身が無いうちは noindex**（薄いページを検索に出さない）。サイトマップにも入れない（sitemap.ts が sectionHasContent を見る）。
 * 中身 = ツールの節なら公開済み（ready）のツール、それ以外はその節の記事。
 */

export function sectionHasContent(id: RobRunSectionId): boolean {
  if (id === 'tools') return ROB_RUN_TOOLS.some((t) => t.ready);
  if (id === 'items' && ITEM_PAGES.length > 0) return true;
  return articlesNewestFirst(id).length > 0;
}

export function sectionMetadata(id: RobRunSectionId): Metadata {
  const s = findSection(id);
  return pageMetadata({
    // ツールの節だけは「攻略ツール一覧」で探されるので題名を変える。共有画像もツールの節だけ専用（2026-12-09）
    title: id === 'tools' ? 'ROB RUN の攻略ツール一覧' : `ROB RUN の${s.label}`,
    ...(id === 'tools' ? { image: { url: '/og/rob-run/tools.jpg', alt: 'ROB RUN の攻略ツール' } } : {}),
    description: s.description,
    path: s.href,
    noindex: !sectionHasContent(id),
  });
}

export function SectionPage({ id }: { id: RobRunSectionId }) {
  const s = findSection(id);
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs trail={[{ href: s.href, label: s.label }]} />
      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の{s.label}</h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-fog-dim">{s.description}</p>
      </header>
      {id === 'items' && <ItemPageList />}
      <div className="py-6">{id === 'tools' ? <ToolList /> : <ArticleList id={id} />}</div>
    </main>
  );
}

/** アイテムの節の一覧ページ（アイテムの売値一覧など）。表紙の図つきのタイルで出す */
function ItemPageList() {
  return (
    <ul className="grid gap-3 border-b border-line py-6 sm:grid-cols-2 lg:grid-cols-3">
      {ITEM_PAGES.map((p) => (
        <li key={p.href} className="flex flex-col gap-2">
          <ImageTile title={p.title} image={p.image} href={p.href} className="aspect-[16/9]" />
          <p className="text-xs leading-relaxed text-fog-dim">{p.description}</p>
        </li>
      ))}
    </ul>
  );
}

function ToolList() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ROB_RUN_TOOLS.map((t) => (
        <li key={t.id} className="flex flex-col gap-2">
          <ToolTile tool={t} className="aspect-[12/5]" />
          <p className="text-xs leading-relaxed text-fog-dim">{t.description}</p>
        </li>
      ))}
    </ul>
  );
}

function ArticleList({ id }: { id: Exclude<RobRunSectionId, 'tools'> }) {
  const list = articlesNewestFirst(id);
  if (list.length === 0) {
    return <p className="text-sm text-fog-dim">まだ記事がありません。</p>;
  }
  return (
    <ul className="flex max-w-[820px] flex-col gap-4">
      {list.map((a) => (
        <ArticleCard key={a.slug} article={a} />
      ))}
    </ul>
  );
}
