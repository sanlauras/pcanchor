import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticlePage, articleMetadata } from '@/components/rob-run/ArticlePage';
import { articlesNewestFirstEn, findArticleEn } from '@/content/rob-run/articles';

// 英語の記事（2026-12-11）。作りは日本語の src/app/(ja)/rob-run/guides/[slug]/page.tsx と同じ
export const dynamicParams = false;

const EMPTY = '_none';

export function generateStaticParams() {
  const slugs = articlesNewestFirstEn('guides').map((a) => ({ slug: a.slug }));
  return slugs.length > 0 ? slugs : [{ slug: EMPTY }];
}

export async function generateMetadata({ params }: PageProps<'/en/rob-run/guides/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const a = findArticleEn('guides', slug);
  return a ? articleMetadata(a, 'en') : {};
}

export default async function Page({ params }: PageProps<'/en/rob-run/guides/[slug]'>) {
  const { slug } = await params;
  const a = findArticleEn('guides', slug);
  if (!a) notFound();
  return <ArticlePage article={a} lang="en" />;
}
