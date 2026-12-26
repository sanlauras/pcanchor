import type { Metadata } from 'next';
import { articleHref, articlesFor, articlesNewestFirst, NEWS_GROUPS, newsFor, type RobRunArticle } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { findSection, sectionText, type RobRunSectionId } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { localePath, type Lang } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { SITE, absoluteUrl } from '@/lib/site';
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

/**
 * 節のページの題名（検索結果に出る題名と、画面の h1 を同じにする。2026-12-14 の SEO の見直し）。
 * 「ROB RUN のガイド」のような名前は探されないので、探される言い方にする。ここに無い節は「ROB RUN の{名前}」
 */
const JA_TITLE: Partial<Record<RobRunSectionId, string>> = {
  tools: 'ROB RUN の攻略ツール一覧',
  news: 'ROB RUN のアップデート情報とリーク',
  guides: 'ROB RUN の攻略ガイド',
  // 武器の表のページがある間だけ「武器の性能」と書く（無いページの名前を題名に入れない）
  items: ITEM_PAGES.some((p) => p.href === '/rob-run/items/weapons')
    ? 'ROB RUN のアイテム一覧と武器の性能'
    : 'ROB RUN のアイテム一覧',
};

function sectionTitle(id: RobRunSectionId, lang: Lang): string {
  const s = findSection(id);
  if (lang === 'en') return id === 'tools' ? 'ROB RUN Tools' : `ROB RUN ${s.en.label}`;
  return JA_TITLE[id] ?? `ROB RUN の${s.label}`;
}

/** 節に載せているページ（構造化データの ItemList 用。画面に並べているものと同じ） */
function sectionEntries(id: RobRunSectionId, lang: Lang): { name: string; href: string }[] {
  if (id === 'tools') {
    return ROB_RUN_TOOLS.filter((t) => t.ready).map((t) => ({ name: lang === 'en' ? t.en.name : t.name, href: t.href }));
  }
  const items = id === 'items' ? ITEM_PAGES.map((p) => ({ name: lang === 'en' ? p.en.title : p.title, href: p.href })) : [];
  const list = id === 'news' ? NEWS_GROUPS.flatMap((g) => newsFor(lang, g.id)) : articlesFor(lang, id);
  const articles = list.map((a) => ({ name: a.title, href: articleHref(a) }));
  return [...items, ...articles];
}

export function sectionMetadata(id: RobRunSectionId, lang: Lang = 'ja'): Metadata {
  const s = findSection(id);
  if (lang === 'en') {
    return pageMetadata({
      title: sectionTitle(id, 'en'),
      description: s.en.description,
      path: localePath('en', s.href),
      lang: 'en',
    });
  }
  return pageMetadata({
    // 共有画像はツールの節だけ専用（2026-12-09）
    title: sectionTitle(id, 'ja'),
    ...(id === 'tools' ? { image: { url: '/og/rob-run/tools.jpg', alt: 'ROB RUN の攻略ツール' } } : {}),
    description: s.description,
    path: s.href,
    noindex: !sectionHasContent(id),
  });
}

export function SectionPage({ id, lang = 'ja' }: { id: RobRunSectionId; lang?: Lang }) {
  const s = findSection(id);
  const t = sectionText(s, lang);
  const title = sectionTitle(id, lang);
  // 構造化データ（2026-12-14）: 一覧のページであることと、載せているページの名前と URL だけ
  const jsonLd = {
    '@type': 'CollectionPage',
    name: title,
    description: t.description,
    url: absoluteUrl(localePath(lang, s.href)),
    inLanguage: lang,
    isPartOf: { '@id': `${SITE.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: sectionEntries(id, lang).map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: e.name,
        url: absoluteUrl(localePath(lang, e.href)),
      })),
    },
  };
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs trail={[{ href: s.href, label: t.label }]} extra={[jsonLd]} lang={lang} />
      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">{title}</h1>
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
    // アイテムの節は上に一覧のページが並ぶので、「まだ記事がありません」は出さない（2026-12-18）
    if (id === 'items') return null;
    return <p className="text-sm text-fog-dim">{lang === 'en' ? 'Nothing here yet.' : 'まだ記事がありません。'}</p>;
  }
  // ニュースは、公式の話とリークを見出しで分ける（2026-12-26 ユーザー決定）
  if (id === 'news') {
    return (
      <div className="space-y-12">
        {NEWS_GROUPS.map((g) => {
          const items = newsFor(lang, g.id);
          if (items.length === 0) return null;
          return (
            <section key={g.id} aria-labelledby={g.id}>
              <h2 id={g.id} className="scroll-mt-20 text-lg font-bold">
                {g[lang].label}
              </h2>
              <p className="mt-1 mb-4 max-w-[60ch] text-sm leading-relaxed text-fog-dim">{g[lang].note}</p>
              <Cards list={items} lang={lang} />
            </section>
          );
        })}
      </div>
    );
  }
  return <Cards list={list} lang={lang} />;
}

function Cards({ list, lang }: { list: RobRunArticle[]; lang: Lang }) {
  return (
    <ul className="flex max-w-[820px] flex-col gap-4">
      {list.map((a) => (
        <ArticleCard key={a.slug} article={a} lang={lang} />
      ))}
    </ul>
  );
}
