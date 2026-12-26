import { articleHref, findArticle, findArticleEn, type RobRunArticle } from './articles';
import { ITEM_PAGES } from './item-pages';
import { ROB_RUN_TOOLS, toolText } from './tools';
import type { Lang } from '@/lib/i18n';

/**
 * ツール・アイテムのページの下に出す「あわせて見るページ」（2026-12-14・SEO の見直し）。
 *
 * 遊ぶ流れでつながるページどうしを結ぶ（例: 鍵の地図で行く建物を決める → デコーダー計算で拠点を落とす）。
 * 検索から1ページだけ見に来た人がほかのページに行けるように、と、検索エンジンにページどうしの関係を伝えるため。
 * 並べる数は2〜3件まで。記事は公開済みのものだけ出る（下書きは公開のビルドでは出ない）。
 */
type ArticleRef = { section: RobRunArticle['section']; slug: string };

const RELATED: Record<string, { pages: string[]; articles?: ArticleRef[] }> = {
  '/rob-run/tools/collection': { pages: ['/rob-run/tools/scan', '/rob-run/items/valuables'] },
  '/rob-run/tools/scan': { pages: ['/rob-run/tools/collection', '/rob-run/items/valuables'] },
  '/rob-run/tools/decoder': {
    pages: ['/rob-run/tools/keys', '/rob-run/tools/shipments'],
    articles: [{ section: 'guides', slug: 'early-money' }, { section: 'guides', slug: 'house' }],
  },
  '/rob-run/tools/keys': {
    pages: ['/rob-run/tools/decoder', '/rob-run/items/valuables'],
    // グランドホテルの展示の車を盗む話（2026-12-18）と、鍵の要らない金庫（2026-12-25）
    articles: [{ section: 'guides', slug: 'jammer' }, { section: 'guides', slug: 'code-tablet' }],
  },
  '/rob-run/tools/shipments': {
    pages: ['/rob-run/items/jail-time', '/rob-run/items/weapons', '/rob-run/tools/grow'],
    articles: [{ section: 'guides', slug: 'weapon-picks' }],
  },
  '/rob-run/tools/grow': {
    pages: ['/rob-run/tools/shipments', '/rob-run/tools/wipe'],
    articles: [{ section: 'guides', slug: 'early-money' }],
  },
  '/rob-run/tools/players': { pages: ['/rob-run/tools/wipe'], articles: [{ section: 'news', slug: 'solo-mode' }] },
  '/rob-run/tools/wipe': {
    pages: ['/rob-run/tools/players', '/rob-run/tools/grow'],
    articles: [{ section: 'guides', slug: 'early-money' }, { section: 'guides', slug: 'change-server' }],
  },
  '/rob-run/items/valuables': {
    pages: ['/rob-run/tools/collection', '/rob-run/tools/scan'],
    articles: [{ section: 'news', slug: 'upcoming-jobs' }],
  },
  '/rob-run/items/weapons': {
    pages: ['/rob-run/tools/shipments', '/rob-run/items/valuables'],
    articles: [{ section: 'guides', slug: 'weapon-picks' }],
  },
  '/rob-run/items/jail-time': {
    pages: ['/rob-run/tools/shipments', '/rob-run/tools/wipe'],
    articles: [{ section: 'guides', slug: 'change-server' }],
  },
  // 記事（2026-12-25・SEO）。記事ページの本文の下に出る。本文ですでに大きく案内しているページは避ける
  '/rob-run/guides/change-server': {
    pages: [],
    articles: [{ section: 'news', slug: 'solo-mode' }, { section: 'guides', slug: 'clan-war' }, { section: 'guides', slug: 'house' }],
  },
  '/rob-run/guides/bank-account': {
    pages: [],
    articles: [{ section: 'guides', slug: 'laundering' }, { section: 'guides', slug: 'beginner' }, { section: 'guides', slug: 'house' }],
  },
  '/rob-run/guides/clan-war': {
    pages: [],
    articles: [{ section: 'guides', slug: 'weapon-picks' }, { section: 'guides', slug: 'first-aid-cabinet' }, { section: 'guides', slug: 'house' }],
  },
  '/rob-run/guides/house': {
    pages: ['/rob-run/tools/shipments'],
    articles: [{ section: 'guides', slug: 'laundering' }, { section: 'guides', slug: 'beginner' }, { section: 'guides', slug: 'clan-war' }],
  },
  '/rob-run/guides/weapon-picks': {
    pages: ['/rob-run/items/jail-time'],
    articles: [{ section: 'guides', slug: 'early-money' }, { section: 'guides', slug: 'clan-war' }],
  },
  '/rob-run/guides/jammer': {
    pages: ['/rob-run/items/valuables'],
    articles: [{ section: 'guides', slug: 'code-tablet' }],
  },
  '/rob-run/guides/code-tablet': {
    pages: ['/rob-run/tools/collection'],
    articles: [{ section: 'guides', slug: 'jammer' }],
  },
  // 入口の記事（2026-12-26）。本文でほとんどの記事に案内しているので、本文に無いものを出す
  '/rob-run/guides/beginner': {
    pages: ['/rob-run/tools/collection'],
    articles: [{ section: 'guides', slug: 'police' }, { section: 'news', slug: 'solo-mode' }],
  },
  '/rob-run/guides/laundering': {
    pages: ['/rob-run/tools/shipments', '/rob-run/tools/grow'],
    articles: [{ section: 'guides', slug: 'early-money' }],
  },
  '/rob-run/guides/police': {
    pages: ['/rob-run/items/jail-time'],
    articles: [{ section: 'news', slug: 'solo-mode' }, { section: 'guides', slug: 'weapon-picks' }],
  },
  '/rob-run/guides/early-money': {
    pages: [],
    articles: [{ section: 'guides', slug: 'beginner' }, { section: 'guides', slug: 'house' }, { section: 'guides', slug: 'code-tablet' }],
  },
  '/rob-run/guides/eviction-right': {
    pages: [],
    articles: [{ section: 'guides', slug: 'clan-war' }, { section: 'guides', slug: 'code-tablet' }],
  },
  '/rob-run/guides/first-aid-cabinet': {
    pages: ['/rob-run/tools/decoder'],
    articles: [{ section: 'guides', slug: 'clan-war' }],
  },
  '/rob-run/news/solo-mode': {
    pages: ['/rob-run/tools/wipe'],
    articles: [{ section: 'guides', slug: 'police' }, { section: 'guides', slug: 'change-server' }],
  },
  // 追加予定・リークの記事どうし（2026-12-25）
  '/rob-run/news/upcoming-jobs': {
    pages: ['/rob-run/tools/keys'],
    articles: [{ section: 'news', slug: 'upcoming-features' }, { section: 'news', slug: 'mansion-crypto-farm-leak' }],
  },
  '/rob-run/news/upcoming-features': {
    pages: ['/rob-run/tools/wipe'],
    articles: [{ section: 'news', slug: 'upcoming-jobs' }, { section: 'news', slug: 'weapon-table-leak' }],
  },
  '/rob-run/news/weapon-table-leak': {
    pages: [],
    articles: [{ section: 'news', slug: 'upcoming-features' }, { section: 'guides', slug: 'weapon-picks' }],
  },
  '/rob-run/news/vip-pass-leak': {
    pages: [],
    articles: [{ section: 'news', slug: 'upcoming-features' }, { section: 'news', slug: 'upcoming-jobs' }],
  },
  '/rob-run/news/christmas-update': {
    pages: [],
    articles: [{ section: 'guides', slug: 'eviction-right' }, { section: 'news', slug: 'solo-mode' }],
  },
};

export type RelatedLink = { href: string; name: string; note: string };

/** from: このページの日本語のパス。返す href も日本語のパス（英語版では部品の側で /en を付ける） */
export function relatedFor(from: string, lang: Lang = 'ja'): RelatedLink[] {
  const r = RELATED[from];
  if (!r) return [];
  const en = lang === 'en';
  const pages = r.pages.flatMap((href): RelatedLink[] => {
    const t = ROB_RUN_TOOLS.find((x) => x.href === href && x.ready);
    if (t) {
      const x = toolText(t, lang);
      return [{ href, name: x.name, note: x.note }];
    }
    const p = ITEM_PAGES.find((x) => x.href === href);
    if (p) return [{ href, name: en ? p.en.title : p.title, note: en ? p.en.sub : p.sub }];
    return [];
  });
  const articles = (r.articles ?? []).flatMap((a): RelatedLink[] => {
    const m = (en ? findArticleEn : findArticle)(a.section, a.slug)?.meta;
    return m ? [{ href: articleHref(m), name: m.title, note: m.summary }] : [];
  });
  return [...pages, ...articles];
}
