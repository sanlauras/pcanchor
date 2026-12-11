import { articleHref, ROB_RUN_ARTICLES, ROB_RUN_ARTICLES_EN } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import type { SearchEntry } from '@/components/site/SiteSearch';
import { localePath, type Lang } from './i18n';

/**
 * サイト内検索の候補（2026-12-03・R1）。layout がビルド時に作り、検索窓に渡す。
 * 候補にするのは ROB RUN のページだけ。準備中のツール（ページが無い）は入れない。
 * 旧コンテンツ（PC・fps）はフッターから入る扱いなので入れない。
 */
export function searchEntries(lang: Lang = 'ja'): SearchEntry[] {
  if (lang === 'en') {
    return [
      ...ROB_RUN_SECTIONS.map((s) => ({ href: localePath('en', s.href), title: s.en.label, sub: s.en.sub })),
      ...ROB_RUN_TOOLS.filter((t) => t.ready).map((t) => ({ href: localePath('en', t.href), title: t.en.name, sub: t.en.note })),
      ...ITEM_PAGES.map((p) => ({ href: localePath('en', p.href), title: p.en.title, sub: p.en.sub })),
      ...ROB_RUN_ARTICLES_EN.map((a) => ({ href: localePath('en', articleHref(a)), title: a.title, sub: a.summary })),
      { href: '/en/about', title: 'About this site', sub: 'Who runs it and how the data is handled' },
    ];
  }
  return [
    ...ROB_RUN_SECTIONS.map((s) => ({ href: s.href, title: s.label, sub: s.sub })),
    ...ROB_RUN_TOOLS.filter((t) => t.ready).map((t) => ({ href: t.href, title: t.name, sub: t.note })),
    ...ITEM_PAGES.map((p) => ({ href: p.href, title: p.title, sub: p.sub })),
    ...ROB_RUN_ARTICLES.map((a) => ({ href: articleHref(a), title: a.title, sub: a.summary })),
    { href: '/about', title: 'このサイトについて', sub: '運営者とデータの方針' },
  ];
}
