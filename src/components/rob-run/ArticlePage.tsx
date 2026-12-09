import type { Metadata } from 'next';
import Link from 'next/link';
import { articleHref, type RobRunArticleModule } from '@/content/rob-run/articles';
import { findSection } from '@/content/rob-run/sections';
import { pageMetadata } from '@/lib/seo';
import { OPERATOR, SITE, absoluteUrl } from '@/lib/site';
import { RobRunCrumbs } from './RobRunCrumbs';

/*
 * ROB RUN の記事のページ（2026-12-09・R2）。ガイドもニュースもこれを使う。
 * 並び: パンくず → 題名 → 日付と筆者 → 本文 → 出典と確認日。
 * 構造化データは Article と BreadcrumbList（中身はページに出している題名・日付・筆者だけ）。
 */

export function articleMetadata({ meta: m }: RobRunArticleModule): Metadata {
  return pageMetadata({
    title: m.title,
    description: m.description,
    path: articleHref(m),
    article: { publishedTime: m.publishedAt, modifiedTime: m.updatedAt, author: OPERATOR.name, section: findSection(m.section).label },
    image: m.ogImage ? { url: m.ogImage, alt: m.title } : undefined,
  });
}

export function ArticlePage({ article }: { article: RobRunArticleModule }) {
  const { meta: m, Body } = article;
  const section = findSection(m.section);
  const url = absoluteUrl(articleHref(m));
  const jsonLd = {
    '@type': 'Article',
    headline: m.title,
    description: m.description,
    datePublished: m.publishedAt,
    dateModified: m.updatedAt,
    inLanguage: 'ja',
    mainEntityOfPage: url,
    url,
    image: absoluteUrl(m.ogImage ?? '/opengraph-image.jpg'),
    author: { '@type': 'Person', '@id': `${SITE.url}/about#operator`, name: OPERATOR.name, url: absoluteUrl('/about') },
    publisher: { '@id': `${SITE.url}/#organization` },
  };

  return (
    <main className="mx-auto max-w-[760px] px-5 pb-14 text-fog">
      <RobRunCrumbs
        trail={[
          { href: section.href, label: section.label },
          { href: articleHref(m), label: m.title },
        ]}
        extra={[jsonLd]}
      />

      <header className="border-b border-line pt-4 pb-5">
        <h1 className="text-2xl leading-snug font-bold">{m.title}</h1>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fog-mute">
          <span>
            公開 <time dateTime={m.publishedAt}>{m.publishedAt}</time>
          </span>
          <span>
            更新 <time dateTime={m.updatedAt}>{m.updatedAt}</time>
          </span>
          {m.gameVersion && <span>ゲームのバージョン {m.gameVersion}</span>}
          <span>
            書いた人{' '}
            <Link href="/about" className="text-fog-dim underline hover:text-fog">
              {OPERATOR.name}
            </Link>
          </span>
        </p>
        {m.status === 'draft' && (
          <p className="mt-3 rounded border border-lamp px-3 py-2 text-sm font-bold text-lamp">
            下書きです（開発中だけ表示。公開のページには出ません）
          </p>
        )}
      </header>

      <article className="pt-6 text-[15px] leading-[1.9] text-fog-dim">
        <Body />
      </article>

      {m.sources.length > 0 && (
        <section className="mt-12 border-t border-line pt-5 text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            {m.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {s.title}
                </a>
                （公式・確認日 {s.checkedAt}）
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
