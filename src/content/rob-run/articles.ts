import type { Source } from './facts';
import type { RobRunSectionId } from './sections';
import { article as changeServer } from './articles/change-server';
import { article as bankAccount } from './articles/bank-account';
import { article as clanWar } from './articles/clan-war';
import { article as soloMode } from './articles/solo-mode';
import { article as weaponPicks } from './articles/weapon-picks';
import { article as mansionCryptoFarmLeak } from './articles/mansion-crypto-farm-leak';
import { article as house } from './articles/house';
import { article as jammer } from './articles/jammer';
import { article as vipPassLeak } from './articles/vip-pass-leak';
import { article as christmasUpdate } from './articles/christmas-update';
import { article as evictionRight } from './articles/eviction-right';
import { article as firstAidCabinet } from './articles/first-aid-cabinet';
import { article as codeTablet } from './articles/code-tablet';
import { article as weaponTableLeak } from './articles/weapon-table-leak';
import { article as earlyMoney } from './articles/early-money';
import { article as upcomingJobs } from './articles/upcoming-jobs';
import { article as beginner } from './articles/beginner';
import { article as laundering } from './articles/laundering';
import { article as police } from './articles/police';
import { article as upcomingFeatures } from './articles/upcoming-features';
import { article as changeServerEn } from './articles/en/change-server';
import { article as soloModeEn } from './articles/en/solo-mode';
import { article as christmasUpdateEn } from './articles/en/christmas-update';
import { article as weaponPicksEn } from './articles/en/weapon-picks';
import { article as clanWarEn } from './articles/en/clan-war';
import { article as bankAccountEn } from './articles/en/bank-account';
import { article as houseEn } from './articles/en/house';
import { article as jammerEn } from './articles/en/jammer';
import { article as mansionCryptoFarmLeakEn } from './articles/en/mansion-crypto-farm-leak';
import { article as vipPassLeakEn } from './articles/en/vip-pass-leak';
import { article as evictionRightEn } from './articles/en/eviction-right';
import { article as firstAidCabinetEn } from './articles/en/first-aid-cabinet';
import { article as codeTabletEn } from './articles/en/code-tablet';
import { article as weaponTableLeakEn } from './articles/en/weapon-table-leak';

/**
 * ROB RUN の記事の一覧（2026-12-03 に型だけ、2026-12-09 に記事の仕組み・R2）。
 * 記事1本 = `src/content/rob-run/articles/<slug>.tsx` のファイル1つ。`meta` と本文の `Body` を export する。
 * 記事を足したら、下の ALL に import を1行足す。ここに入った記事がトップ・節のページ・サイト内検索・サイトマップに出る。
 *
 * 下書き（status: 'draft'）は開発中（npm run dev）だけ出す。公開のビルドではページも作らず、一覧にもサイトマップにも出さない
 * （旧ブログ src/content/blog と同じ）。架空の記事を入れない。中身と出典を運営者が確かめてから published にする。
 */

/**
 * ニュースの記事の種類（2026-12-26 ユーザー決定: 公式の話とリークを分けて見せる）。URL はどれも /rob-run/news/ のまま。
 * - official: 公式のアップデート（もうゲームに入ったもの）
 * - leak: ゲームのファイルなどから出た、まだ実装されていないもの
 * - preview: 公式の予告と、そこからの推測が混ざるもの
 * 一覧とメニューでは leak と preview を「リーク・これからの予想」にまとめる
 */
export type NewsKind = 'official' | 'leak' | 'preview';

export const NEWS_TAG: Record<NewsKind, { ja: string; en: string }> = {
  official: { ja: '公式のアップデート', en: 'Official update' },
  leak: { ja: 'リーク・未実装', en: 'Leak, not in the game' },
  preview: { ja: '予告と推測', en: 'Preview and guesswork' },
};

export type NewsGroupId = 'official' | 'leaks';

/** ニュースの一覧の2つの見出し。id は一覧のページの中の行き先（/rob-run/news#leaks など）にもなる */
export const NEWS_GROUPS: { id: NewsGroupId; ja: { label: string; short: string; note: string }; en: { label: string; short: string; note: string } }[] = [
  {
    id: 'official',
    ja: { label: '公式のアップデート', short: '公式のアップデート', note: 'Kefir が発表して、もうゲームに入ったものです。' },
    en: { label: 'Official updates', short: 'Official updates', note: 'Announced by Kefir and already live in the game.' },
  },
  {
    id: 'leaks',
    ja: {
      label: 'リーク・これからの予想',
      short: 'リーク・予想',
      note: 'まだゲームで使えないものです。ファイルから見つかっただけの話もあり、実装されるか、いつ来るかは分かりません。',
    },
    en: {
      label: 'Leaks and what might be next',
      short: 'Leaks',
      note: "None of this is playable yet. Some of it was only found in the game files, so it could change or never ship.",
    },
  },
];

export type RobRunArticle = {
  slug: string;
  section: Exclude<RobRunSectionId, 'tools'>;
  /** ニュースの記事の種類。section が 'news' の記事には必ず書く（無いとビルドが止まる） */
  news?: NewsKind;
  title: string;
  /** 一覧で題名の下に添える一文 */
  summary: string;
  /** 検索結果と共有に出す説明文 */
  description: string;
  /** YYYY-MM-DD */
  publishedAt: string;
  updatedAt: string;
  status: 'draft' | 'published';
  /** 公式の出典（Steam のお知らせなど）と確認日 */
  sources: Source[];
  /** その記事が扱うゲームのバージョン（アップデート情報など） */
  gameVersion?: string;
  /** 自分で撮ったスクショ（public/ からのパス） */
  image?: string;
  /** 共有画像（scripts/make-og.mjs が書き出す public/og/ のパス） */
  ogImage?: string;
  /** トップの「まず読む記事」に出す（手で選ぶ。閲覧数のデータは持っていないので「人気」とは書かない） */
  pick?: boolean;
};

export type RobRunArticleModule = { meta: RobRunArticle; Body: () => React.ReactNode };

/**
 * 一覧は公開日・更新日の新しい順に並べる（下の byNewest）。日付が同じ記事どうしは、ここに書いた順（前ほど上）になる。
 * 2026-12-19 ユーザー決定: 同じ 12-18 に出したクリスマスのニュースを VIP パスより上に出すため、vipPassLeak の前に置く
 */
const ALL: RobRunArticleModule[] = [
  changeServer,
  soloMode,
  weaponPicks,
  clanWar,
  bankAccount,
  mansionCryptoFarmLeak,
  house,
  jammer,
  christmasUpdate,
  vipPassLeak,
  evictionRight,
  firstAidCabinet,
  codeTablet,
  weaponTableLeak,
  earlyMoney,
  upcomingJobs,
  beginner,
  laundering,
  police,
  upcomingFeatures,
];

const showDrafts = process.env.NODE_ENV === 'development';

/** 見せてよい記事（公開済み。開発中は下書きも） */
export const ROB_RUN_ARTICLE_MODULES: RobRunArticleModule[] = ALL.filter((a) => showDrafts || a.meta.status === 'published');

export const ROB_RUN_ARTICLES: RobRunArticle[] = ROB_RUN_ARTICLE_MODULES.map((a) => a.meta);

/**
 * 英語の記事（2026-12-11）。`articles/en/<slug>.tsx` に、日本語の記事と同じ slug・同じ section で書く。
 * 日本語の記事の訳ではなく、英語のプレイヤー向けに書き直したもの。出典と画像は日本語の記事と同じものを使う。
 * 英語版は検索に載せないので、サイトマップには入れない。
 */
const ALL_EN: RobRunArticleModule[] = [
  changeServerEn,
  soloModeEn,
  christmasUpdateEn,
  weaponPicksEn,
  clanWarEn,
  bankAccountEn,
  houseEn,
  jammerEn,
  mansionCryptoFarmLeakEn,
  vipPassLeakEn,
  evictionRightEn,
  firstAidCabinetEn,
  codeTabletEn,
  weaponTableLeakEn,
];

export const ROB_RUN_ARTICLE_MODULES_EN: RobRunArticleModule[] = ALL_EN.filter(
  (a) => showDrafts || a.meta.status === 'published',
);

export const ROB_RUN_ARTICLES_EN: RobRunArticle[] = ROB_RUN_ARTICLE_MODULES_EN.map((a) => a.meta);

export function findArticleEn(section: RobRunArticle['section'], slug: string): RobRunArticleModule | undefined {
  return ROB_RUN_ARTICLE_MODULES_EN.find((a) => a.meta.section === section && a.meta.slug === slug);
}

/** 英語の記事を新しい順に（並べ方は articlesNewestFirst と同じ） */
export function articlesNewestFirstEn(section?: RobRunArticle['section']): RobRunArticle[] {
  return ROB_RUN_ARTICLES_EN.filter((a) => !section || a.section === section).sort(byNewest);
}

/** ニュースの記事を、公式とリークに分けて新しい順に */
export function newsFor(lang: 'ja' | 'en', group: NewsGroupId): RobRunArticle[] {
  return articlesFor(lang, 'news').filter((a) => {
    // 書き忘れた記事が黙って「公式」に混ざらないように止める
    if (!a.news) throw new Error(`ニュースの記事 ${a.slug} に news（official / leak / preview）がありません`);
    return (a.news === 'official') === (group === 'official');
  });
}

/** 言語に合わせた記事の一覧 */
export function articlesFor(lang: 'ja' | 'en', section?: RobRunArticle['section']): RobRunArticle[] {
  return lang === 'en' ? articlesNewestFirstEn(section) : articlesNewestFirst(section);
}

export function findArticle(section: RobRunArticle['section'], slug: string): RobRunArticleModule | undefined {
  return ROB_RUN_ARTICLE_MODULES.find((a) => a.meta.section === section && a.meta.slug === slug);
}

export function articleHref(a: RobRunArticle): string {
  return `/rob-run/${a.section}/${a.slug}`;
}

/** 公開日と更新日のうち、新しい方の日付 */
function latestDate(a: RobRunArticle): string {
  return a.updatedAt > a.publishedAt ? a.updatedAt : a.publishedAt;
}

/**
 * 新しい順。公開日と更新日のうち新しい方で並べる（2026-12-15 ユーザー決定。それまでは公開日だけで並べていた）。
 * 同じ日なら、公開日が新しい方を上にする
 */
function byNewest(a: RobRunArticle, b: RobRunArticle): number {
  return latestDate(b).localeCompare(latestDate(a)) || b.publishedAt.localeCompare(a.publishedAt);
}

/** 新しい順（公開日と更新日のうち新しい方で並べる） */
export function articlesNewestFirst(section?: RobRunArticle['section']): RobRunArticle[] {
  return ROB_RUN_ARTICLES.filter((a) => !section || a.section === section).sort(byNewest);
}
