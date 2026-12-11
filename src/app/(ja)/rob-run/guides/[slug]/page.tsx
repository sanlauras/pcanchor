import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticlePage, articleMetadata } from '@/components/rob-run/ArticlePage';
import { articlesNewestFirst, findArticle } from '@/content/rob-run/articles';

// 静的書き出しでは、ここで作った記事のページだけが存在する（下書きは公開のビルドでは作らない）
export const dynamicParams = false;

/**
 * 静的書き出しでは、作るページが0件だとビルドが止まる。公開済みのガイドがまだ無い間だけ、
 * 中身の無い1件（開くと「ページが見つかりません」・noindex）を作ってしのぐ。記事が公開されれば自然に消える
 */
const EMPTY = '_none';

export function generateStaticParams() {
  const slugs = articlesNewestFirst('guides').map((a) => ({ slug: a.slug }));
  return slugs.length > 0 ? slugs : [{ slug: EMPTY }];
}

export async function generateMetadata({ params }: PageProps<'/rob-run/guides/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const a = findArticle('guides', slug);
  return a ? articleMetadata(a) : {};
}

export default async function Page({ params }: PageProps<'/rob-run/guides/[slug]'>) {
  const { slug } = await params;
  const a = findArticle('guides', slug);
  if (!a) notFound();
  return <ArticlePage article={a} />;
}
