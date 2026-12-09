import type { MetadataRoute } from 'next';

// メタデータのルートは内部的に Route Handler なので、
// 静的書き出し（output: 'export'）では静的化を明示する必要がある
export const dynamic = 'force-static';
import { sectionHasContent } from '@/components/rob-run/SectionPage';
import { publishedPosts } from '@/content/blog';
import { articleHref, ROB_RUN_ARTICLES } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { lastUpdated } from '@/lib/changelog';
import { cpus, gpus } from '@/lib/data';
import { GAMES } from '@/lib/fps/games';
import { absoluteUrl } from '@/lib/site';

/**
 * サイトマップ。全ページを列挙する。
 * ページを増やしたらここにも足すこと（個別ページはデータから自動で入る）。
 *
 * lastmod（最終更新日）は、更新履歴（src/lib/changelog.ts）から決めた日付を入れる（2026-09-27）。
 * ページに表示している「最終更新」と同じ値。以前はビルドした時刻を全ページに入れていて、
 * 公開のたびに全ページが「更新された」ことになっていたため、一度外していた（2026-09-26）。
 *
 * priority と changefreq は入れない。Google はどちらも使っていないと公表している（2026-09-27 に外した）。
 */
const FIXED = [
  '/',
  '/tools',
  '/tools/fps',
  '/tools/build',
  '/tools/sensitivity',
  '/gpu',
  '/cpu',
  '/games',
  '/methodology',
  '/about',
  '/changelog',
  '/privacy',
  '/terms',
  '/contact',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...FIXED,
    // ROB RUN の節のページ（2026-12-03・R1）。中身が無いうちは noindex なので入れない
    ...ROB_RUN_SECTIONS.filter((s) => sectionHasContent(s.id)).map((s) => s.href),
    // ROB RUN のツール（公開済みのものだけ）と、アイテムの一覧のページ（2026-12-03）
    ...ROB_RUN_TOOLS.filter((t) => t.ready).map((t) => t.href),
    ...ITEM_PAGES.map((p) => p.href),
    ...GAMES.filter((g) => g.supported).map((g) => `/games/${g.id}`),
    ...gpus.map((g) => `/gpu/${g.slug}`),
    ...cpus.map((c) => `/cpu/${c.slug}`),
  ];
  const site = paths.map((path) => ({ url: absoluteUrl(path), lastModified: lastUpdated(path) }));

  // ブログ（2026-10-13）。公開済みの記事だけを入れる（下書きは入れない）。
  // 日付は記事の更新日（updatedAt）。ブログトップは、その中の記事のいちばん新しい更新日。
  // カテゴリの一覧は 2026-11-09 から noindex にしたので入れない（noindex のページをサイトマップに載せない）
  const posts = publishedPosts();
  const newest = (list: typeof posts) => list.map((p) => p.meta.updatedAt).sort().at(-1);
  const blog =
    posts.length === 0
      ? []
      : [
          { url: absoluteUrl('/blog'), lastModified: newest(posts) },
          ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.meta.slug}`), lastModified: p.meta.updatedAt })),
        ];

  // ROB RUN の記事（2026-12-09）。公開済みだけ。日付は記事の更新日
  const robRun = ROB_RUN_ARTICLES.filter((a) => a.status === 'published').map((a) => ({
    url: absoluteUrl(articleHref(a)),
    lastModified: a.updatedAt,
  }));

  return [...site, ...robRun, ...blog];
}
