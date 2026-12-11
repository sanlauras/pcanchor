import type { Metadata } from 'next';
import { articlesFor, articlesNewestFirst } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { findSection, sectionText, type RobRunSectionId } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { localePath, type Lang } from '@/lib/i18n';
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

export function sectionMetadata(id: RobRunSectionId, lang: Lang = 'ja'): Metadata {
  const s = findSection(id);
  if (lang === 'en') {
    return pageMetadata({
      title: id === 'tools' ? 'ROB RUN Tools' : `ROB RUN ${s.en.label}`,
      description: s.en.description,
      path: localePath('en', s.href),
      lang: 'en',
    });
  }
  return pageMetadata({
    // ツールの節だけは「攻略ツール一覧」で探されるので題名を変える。共有画像もツールの節だけ専用（2026-12-09）
    title: id === 'tools' ? 'ROB RUN の攻略ツール一覧' : `ROB RUN の${s.label}`,
    ...(id === 'tools' ? { image: { url: '/og/rob-run/tools.jpg', alt: 'ROB RUN の攻略ツール' } } : {}),
    description: s.description,
    path: s.href,
    noindex: !sectionHasContent(id),
  });
}

export function SectionPage({ id, lang = 'ja' }: { id: RobRunSectionId; lang?: Lang }) {
  const s = findSection(id);
  const t = sectionText(s, lang);
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs trail={[{ href: s.href, label: t.label }]} lang={lang} />
      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">{lang === 'en' ? `ROB RUN ${t.label}` : `ROB RUN の${t.label}`}</h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-fog-dim">{t.description}</p>
      </header>
      {id === 'items' && <ItemPageList lang={lang} />}
      <div className="py-6">{id === 'tools' ? <ToolList lang={lang} /> : <ArticleList id={id} lang={lang} />}</div>
    </main>
  );
}

/** アイテムの節の一覧ページ（アイテムの売値一覧など）。表紙の図つきのタイルで出す */
function ItemPageList({ lang }: { lang: Lang }) {
  return (
    <ul className="grid gap-3 border-b border-line py-6 sm:grid-cols-2 lg:grid-cols-3">
      {ITEM_PAGES.map((p) => (
        <li key={p.href} className="flex flex-col gap-2">
          <ImageTile
            title={lang === 'en' ? p.en.title : p.title}
            image={p.image}
            href={localePath(lang, p.href)}
            className="aspect-[16/9]"
          />
          <p className="text-xs leading-relaxed text-fog-dim">{lang === 'en' ? p.en.description : p.description}</p>
        </li>
      ))}
    </ul>
  );
}

function ToolList({ lang }: { lang: Lang }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ROB_RUN_TOOLS.map((t) => (
        <li key={t.id} className="flex flex-col gap-2">
          <ToolTile tool={t} className="aspect-[12/5]" lang={lang} />
          <p className="text-xs leading-relaxed text-fog-dim">{lang === 'en' ? t.en.description : t.description}</p>
        </li>
      ))}
    </ul>
  );
}

function ArticleList({ id, lang }: { id: Exclude<RobRunSectionId, 'tools'>; lang: Lang }) {
  const list = articlesFor(lang, id);
  if (list.length === 0) {
    return <p className="text-sm text-fog-dim">{lang === 'en' ? 'Nothing here yet.' : 'まだ記事がありません。'}</p>;
  }
  return (
    <ul className="flex max-w-[820px] flex-col gap-4">
      {list.map((a) => (
        <ArticleCard key={a.slug} article={a} lang={lang} />
      ))}
    </ul>
  );
}
