/**
 * 左メニュー（SideNav）に並べるサイトの中身（2026-12-26）。
 *
 * 元はツール（tools.ts）・アイテムのページ（item-pages.ts）・記事（articles.ts）。足せばここにも自動で出る。
 * ここで決めるのは、並べて読むための短い名前・アイコン・ガイドの並び順だけ。
 * 短い名前を書いていないものは、元の名前・題名のまま、最後に出る。
 */
import type { NavIconId } from '@/components/site/NavIcon';
import { articleHref, articlesNewestFirst, articlesNewestFirstEn, NEWS_GROUPS, newsFor } from '@/content/rob-run/articles';
import { ITEM_PAGES } from '@/content/rob-run/item-pages';
import { findSection, sectionText } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS, toolText } from '@/content/rob-run/tools';
import { localePath, type Lang } from './i18n';

export type SiteLink = {
  href: string;
  /** 並べて読むための短い名前 */
  label: string;
  icon: NavIconId;
  /** href のほかに、開いているとき印を付けるページ（ニュースの分類の下の記事） */
  match?: string[];
};

export type SiteGroup = { id: 'news' | 'tools' | 'items' | 'guides'; label: string; href: string; icon: NavIconId; links: SiteLink[] };

type Short = { ja: string; en: string; icon: NavIconId };

const TOOLS: Record<string, Short> = {
  collection: { ja: 'コレクション', en: 'Collection checklist', icon: 'collection' },
  decoder: { ja: 'デコーダー計算', en: 'Decoder calculator', icon: 'decoder' },
  shipments: { ja: 'Shipments の費用', en: 'Shipments costs', icon: 'shipments' },
  keys: { ja: '鍵と金庫の地図', en: 'Keys & vaults map', icon: 'keys' },
  grow: { ja: '大麻の栽培タイマー', en: 'Weed grow timer', icon: 'grow' },
  players: { ja: '同接の推移', en: 'Player count', icon: 'players' },
  wipe: { ja: 'ワイプの残り時間', en: 'Wipe countdown', icon: 'wipe' },
};

const ITEMS: Record<string, Short> = {
  '/rob-run/items/valuables': { ja: 'アイテムの売値', en: 'Sell prices', icon: 'price' },
  '/rob-run/items/weapons': { ja: '武器の性能', en: 'Weapon stats', icon: 'weapon' },
  '/rob-run/items/jail-time': { ja: '刑期で開放される物', en: 'Jail time unlocks', icon: 'jail' },
};

/** ガイドは、遊び始めてから必要になる順に手で並べる */
const GUIDES: Record<string, Short> = {
  beginner: { ja: '初心者の始め方', en: 'Getting started', icon: 'flag' },
  'early-money': { ja: '序盤の金策', en: 'Early money', icon: 'cash' },
  house: { ja: '家の買い方', en: 'Base guide', icon: 'house' },
  'bank-account': { ja: '銀行口座の作り方', en: 'Bank account', icon: 'bank' },
  laundering: { ja: '資金洗浄のやり方', en: 'Money laundering', icon: 'launder' },
  police: { ja: '警察のなり方', en: 'Becoming a cop', icon: 'police' },
  'weapon-picks': { ja: '武器の選び方', en: 'Weapon guide', icon: 'weapon' },
  'code-tablet': { ja: 'コードタブレット', en: 'Code Tablet', icon: 'tablet' },
  jammer: { ja: 'ジャマーとランボ', en: 'Jammer & the Lambo', icon: 'jammer' },
  'first-aid-cabinet': { ja: 'First Aid Cabinet', en: 'First Aid Cabinet', icon: 'aid' },
  'eviction-right': { ja: 'Eviction Right', en: 'Eviction Right', icon: 'evict' },
  'clan-war': { ja: 'クラン戦のやり方', en: 'Clan wars', icon: 'clan' },
  'change-server': { ja: 'サーバーの変え方', en: 'Changing servers', icon: 'server' },
};

export function siteGroups(lang: Lang): SiteGroup[] {
  const newest = lang === 'en' ? articlesNewestFirstEn : articlesNewestFirst;
  const order = Object.keys(GUIDES);
  const rank = (slug: string) => (slug in GUIDES ? order.indexOf(slug) : order.length);
  const group = (id: SiteGroup['id'], icon: NavIconId, links: SiteLink[]): SiteGroup => {
    const s = findSection(id);
    return { id, label: sectionText(s, lang).label, href: localePath(lang, s.href), icon, links };
  };
  return [
    // ニュースは、公式のアップデートとリークの2つに分けて、一覧のページの見出しへ案内する（2026-12-26 ユーザー決定）
    group(
      'news',
      'news',
      NEWS_GROUPS.flatMap((g) => {
        const list = newsFor(lang, g.id);
        if (list.length === 0) return [];
        return [
          {
            href: `${localePath(lang, findSection('news').href)}#${g.id}`,
            label: g[lang].short,
            icon: g.id === 'official' ? ('update' as const) : ('leak' as const),
            match: list.map((a) => localePath(lang, articleHref(a))),
          },
        ];
      }),
    ),
    group(
      'tools',
      'tools',
      ROB_RUN_TOOLS.filter((t) => t.ready).map((t) => {
        const s = TOOLS[t.id];
        const x = toolText(t, lang);
        return { href: localePath(lang, t.href), label: s?.[lang] ?? x.name, icon: s?.icon ?? 'doc' };
      }),
    ),
    group(
      'items',
      'items',
      ITEM_PAGES.map((p) => {
        const s = ITEMS[p.href];
        const x = lang === 'en' ? p.en : p;
        return { href: localePath(lang, p.href), label: s?.[lang] ?? x.title, icon: s?.icon ?? 'doc' };
      }),
    ),
    group(
      'guides',
      'guides',
      newest('guides')
        .sort((a, b) => rank(a.slug) - rank(b.slug))
        .map((a) => ({
          href: localePath(lang, articleHref(a)),
          label: GUIDES[a.slug]?.[lang] ?? a.title,
          icon: GUIDES[a.slug]?.icon ?? 'doc',
        })),
    ),
  ].filter((g) => g.links.length > 0);
}

/** 左メニューのいちばん上（ホームと、中身があれば設定・デバイス）。空の節へは案内しない */
export function siteTopLinks(lang: Lang): SiteLink[] {
  const newest = lang === 'en' ? articlesNewestFirstEn : articlesNewestFirst;
  const section = (id: 'settings', icon: NavIconId): SiteLink[] => {
    const s = findSection(id);
    return newest(id).length > 0 ? [{ href: localePath(lang, s.href), label: sectionText(s, lang).label, icon }] : [];
  };
  return [
    { href: lang === 'en' ? '/en' : '/', label: lang === 'en' ? 'Home' : 'ホーム', icon: 'home' },
    ...section('settings', 'settings'),
  ];
}
