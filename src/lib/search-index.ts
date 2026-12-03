import { articleHref, ROB_RUN_ARTICLES } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import type { SearchEntry } from '@/components/site/SiteSearch';

/**
 * サイト内検索の候補（2026-12-03・R1）。layout がビルド時に作り、検索窓に渡す。
 * 候補にするのは ROB RUN のページだけ。準備中のツール（ページが無い）は入れない。
 * 旧コンテンツ（PC・fps）はフッターから入る扱いなので入れない。
 */
export function searchEntries(): SearchEntry[] {
  return [
    ...ROB_RUN_SECTIONS.map((s) => ({ href: s.href, title: s.label, sub: s.sub })),
    ...ROB_RUN_TOOLS.filter((t) => t.ready).map((t) => ({ href: t.href, title: t.name, sub: t.note })),
    ...ITEM_PAGES.map((p) => ({ href: p.href, title: p.title, sub: p.sub })),
    ...ROB_RUN_ARTICLES.map((a) => ({ href: articleHref(a), title: a.title, sub: a.summary })),
    { href: '/about', title: 'このサイトについて', sub: '運営者とデータの方針' },
  ];
}
