import type { Metadata } from 'next';
import Link from 'next/link';
import { articleHref, type RobRunArticleModule } from '@/content/rob-run/articles';
import { sourceTitle } from '@/content/rob-run/facts';
import { findSection, sectionText } from '@/content/rob-run/sections';
import { enDate, localePath, type Lang } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { OPERATOR, SITE, absoluteUrl } from '@/lib/site';
import { ArticleToc, collectHeadings } from './ArticleToc';
import { RelatedLinks } from './RelatedLinks';
import { RobRunCrumbs } from './RobRunCrumbs';

/*
 * ROB RUN の記事のページ（2026-12-09・R2）。ガイドもニュースもこれを使う。
 * 並び: パンくず → 題名 → 日付と筆者 → 目次（本文の h2 から自動で作る。2026-12-18）→ 本文 → 出典と確認日。
 * 構造化データは Article と BreadcrumbList（中身はページに出している題名・日付・筆者だけ）。
 */

export function articleMetadata({ meta: m }: RobRunArticleModule, lang: Lang = 'ja'): Metadata {
  return pageMetadata({
    title: m.title,
    description: m.description,
    path: localePath(lang, articleHref(m)),
    article: {
      publishedTime: m.publishedAt,
      modifiedTime: m.updatedAt,
      author: OPERATOR.name,
      section: sectionText(findSection(m.section), lang).label,
    },
    image: m.ogImage ? { url: m.ogImage, alt: m.title } : undefined,
    lang,
  });
}

/**
 * lang: 'en' のときは英語の記事（src/content/rob-run/articles/en/）を渡す。日付・筆者・出典の見出しが英語になる
 */
export function ArticlePage({ article, lang = 'ja' }: { article: RobRunArticleModule; lang?: Lang }) {
  const { meta: m, Body } = article;
  const en = lang === 'en';
  const section = findSection(m.section);
  const sectionLabel = sectionText(section, lang).label;
  const url = absoluteUrl(localePath(lang, articleHref(m)));
  const d = (ymd: string) => (en ? enDate(ymd) : ymd);
  const toc = collectHeadings(Body());
  const jsonLd = {
    '@type': 'Article',
    headline: m.title,
    description: m.description,
    datePublished: m.publishedAt,
    dateModified: m.updatedAt,
    inLanguage: lang,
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
          { href: section.href, label: sectionLabel },
          { href: articleHref(m), label: m.title },
        ]}
        extra={[jsonLd]}
        lang={lang}
      />

      <header className="border-b border-line pt-4 pb-5">
        <h1 className="text-2xl leading-snug font-bold">{m.title}</h1>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fog-mute">
          <span>
            {en ? 'Published ' : '公開 '}
            <time dateTime={m.publishedAt}>{d(m.publishedAt)}</time>
          </span>
          <span>
            {en ? 'Updated ' : '更新 '}
            <time dateTime={m.updatedAt}>{d(m.updatedAt)}</time>
          </span>
          {m.gameVersion && <span>{en ? `Game version ${m.gameVersion}` : `ゲームのバージョン ${m.gameVersion}`}</span>}
          <span>
            {en ? 'By ' : '書いた人 '}
            <Link href={en ? '/en/about' : '/about'} className="text-fog-dim underline hover:text-fog">
              {OPERATOR.name}
            </Link>
          </span>
        </p>
        {m.status === 'draft' && (
          <p className="mt-3 rounded border border-lamp px-3 py-2 text-sm font-bold text-lamp">
            {en ? 'Draft (only shown in development)' : '下書きです（開発中だけ表示。公開のページには出ません）'}
          </p>
        )}
        <ArticleToc items={toc} lang={lang} />
      </header>

      <article className="pt-6 text-[15px] leading-[1.9] text-fog-dim [&_h2]:scroll-mt-28">
        <Body />
      </article>

      {/* 記事から次に読むページへ（2026-12-25・SEO）。中身は related.ts。登録の無い記事では何も出ない */}
      <div className="mt-12 text-sm leading-relaxed">
        <RelatedLinks from={articleHref(m)} lang={lang} />
      </div>

      {m.sources.length > 0 && (
        <section className="mt-12 border-t border-line pt-5 text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">{en ? 'Sources' : '出典と確認日'}</h2>
          <ul className="space-y-1">
            {m.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {sourceTitle(s, lang)}
                </a>
                {s.kind === 'community'
                  ? en
                    ? ` (community info, unverified, checked ${enDate(s.checkedAt)})`
                    : `（コミュニティ情報・未確認・確認日 ${s.checkedAt}）`
                  : en
                    ? ` (official, checked ${enDate(s.checkedAt)})`
                    : `（公式・確認日 ${s.checkedAt}）`}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
