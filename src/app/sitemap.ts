import type { MetadataRoute } from 'next';

// メタデータのルートは内部的に Route Handler なので、
// 静的書き出し（output: 'export'）では静的化を明示する必要がある
export const dynamic = 'force-static';
import { sectionHasContent } from '@/components/rob-run/SectionPage';
import { articleHref, ROB_RUN_ARTICLES } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { lastUpdated } from '@/lib/changelog';
import { absoluteUrl } from '@/lib/site';

/**
 * サイトマップ。公開中の正規 URL を列挙する。
 * ページを増やしたらここにも足すこと（個別ページはデータから自動で入る）。
 *
 * 2026-12-16: 旧コンテンツ（PC・fps のツール・GPU/CPU 一覧・ゲーム別・ブログ・算出方法）を消した。
 * 旧 URL は 410 を返す（functions/）ので、ここには入れない。残るのは ROB RUN のページとサイトの情報のページだけ。
 *
 * lastmod（最終更新日）は、更新履歴（src/lib/changelog.ts）から決めた日付を入れる（2026-09-27）。
 * ページに表示している「最終更新」と同じ値。以前はビルドした時刻を全ページに入れていて、
 * 公開のたびに全ページが「更新された」ことになっていたため、一度外していた（2026-09-26）。
 *
 * priority と changefreq は入れない。Google はどちらも使っていないと公表している（2026-09-27 に外した）。
 */
const FIXED = [
  '/',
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
  ];
  const site = paths.map((path) => ({ url: absoluteUrl(path), lastModified: lastUpdated(path) }));

  // ROB RUN の記事（2026-12-09）。公開済みだけ。日付は記事の更新日
  const robRun = ROB_RUN_ARTICLES.filter((a) => a.status === 'published').map((a) => ({
    url: absoluteUrl(articleHref(a)),
    lastModified: a.updatedAt,
  }));

  return [...site, ...robRun];
}
