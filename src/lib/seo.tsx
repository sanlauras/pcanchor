import type { Metadata } from 'next';
import type { Lang } from './i18n';
import { SITE, absoluteUrl } from './site';

/**
 * ページごとの検索・SNS向けメタデータを1か所で組み立てる。
 *
 * 以前はページで title と description だけを書いていたため、SNS 用の
 * og:title / og:description / X（Twitter）の文言がレイアウトの既定値のまま、
 * **全ページがホームと同じ**になっていた（og:url も無かった）。2026-09-26 に修正。
 *
 * title・description・canonical・OGP・X の値を同じ引数から出すので、食い違わない。
 *
 * **OGP 画像はここで明示する。** app/opengraph-image.jpg（ファイルでの指定）は、ページ側で
 * openGraph を書くと引き継がれなくなる（Next.js の仕様。一度全ページで画像が消えたのを確認した）。
 */
const OG_IMAGE = {
  url: '/opengraph-image.jpg',
  width: 1200,
  height: 630,
  alt: `${SITE.name} — ROB RUN の攻略とツール（非公式）`,
};

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  article,
  noindex = false,
  image,
  lang = 'ja',
}: {
  /** 検索結果に出る題名。absoluteTitle でなければ末尾に「｜ゲームアンカー」が付く */
  title: string;
  description: string;
  /** このページの正規のパス（例: /rob-run/tools/keys）。canonical と og:url に使う */
  path: string;
  /** サイト名を付け足さない（ホームのように、題名にサイト名が既に入っているページ用） */
  absoluteTitle?: boolean;
  /**
   * 記事のページ（2026-11-09 の全面再設計・段階6）。渡すと og:type を article にし、公開日・更新日を添える。
   * 日付は記事の記録（meta.publishedAt / updatedAt）をそのまま渡す。渡さないページは今までどおり website
   */
  article?: { publishedTime: string; modifiedTime: string; author: string; section?: string };
  /**
   * 検索結果に出さないページ（2026-11-09。ガイドのカテゴリ一覧。ユーザーの承認）。
   * index: false・follow: true。リンクはたどってもらう。robots.txt では止めない（止めると noindex が読まれないため）。
   * canonical は自分自身のまま。サイトマップからは外す（sitemap.ts）
   */
  noindex?: boolean;
  /**
   * このページ専用の共有画像（2026-12-09。scripts/make-og.mjs が public/og/ に書き出す 1200×630）。
   * 渡さないページはサイト共通の画像
   */
  image?: { url: string; alt: string };
  /**
   * 英語版のページ（2026-12-11）。path は英語のアドレス（/en/...）を渡す。
   * 英語版は検索に載せないので、必ず noindex になる。題名の後ろは「 | Game Anchor」。hreflang は付けない（CONTEXT.md「英語版」）
   */
  lang?: Lang;
}): Metadata {
  const en = lang === 'en';
  const og = image ? { ...OG_IMAGE, ...image } : en ? { ...OG_IMAGE, alt: `${SITE.nameEn} — ROB RUN tools and notes (unofficial)` } : OG_IMAGE;
  const fullTitle = absoluteTitle ? title : en ? `${title} | ${SITE.nameEn}` : `${title}｜${SITE.name}`;
  const common = {
    locale: en ? 'en_US' : 'ja_JP',
    siteName: en ? SITE.nameEn : SITE.name,
    title: fullTitle,
    description,
    url: absoluteUrl(path),
    images: [og],
  };
  return {
    // 英語版は layout の題名の型（｜ゲームアンカー）を使わないので、常に組み立てた題名をそのまま出す
    title: absoluteTitle || en ? { absolute: fullTitle } : title,
    description,
    alternates: { canonical: path },
    ...(noindex || en ? { robots: { index: false, follow: true } } : {}),
    openGraph: article
      ? {
          ...common,
          type: 'article',
          publishedTime: article.publishedTime,
          modifiedTime: article.modifiedTime,
          authors: [article.author],
          ...(article.section ? { section: article.section } : {}),
        }
      : { ...common, type: 'website' },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [og.url],
    },
  };
}

/**
 * ツールページの構造化データ（WebApplication）。
 *
 * 事実だけを書く: ブラウザで動く・無料・登録不要。評価（星）などは持っていないので書かない
 * （Google のガイドラインで、ページに無い情報を構造化データだけに書くのは禁止）。
 */
export function webApplicationJsonLd({
  name,
  description,
  path,
  lang = 'ja',
}: {
  name: string;
  description: string;
  path: string;
  lang?: Lang;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: absoluteUrl(path),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    inLanguage: lang,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
    publisher: { '@id': `${SITE.url}/#organization` },
  };
}

/**
 * 一覧表の構造化データ（Dataset。2026-09-27 追加。今は ROB RUN のアイテムの表で使う）。
 *
 * 表に実際に載せている項目だけを variableMeasured に書く。ライセンスは定めていないので書かない
 * （無い情報を構造化データだけに書かない）。更新日は更新履歴から決めた日付（ページの表示と同じ）。
 */
export function datasetJsonLd({
  name,
  description,
  path,
  dateModified,
  variables,
}: {
  name: string;
  description: string;
  path: string;
  dateModified: string;
  variables: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: 'ja',
    isAccessibleForFree: true,
    dateModified,
    creator: { '@id': `${SITE.url}/#organization` },
    variableMeasured: variables,
  };
}

/** 構造化データを <script> で埋め込む。中身はページに表示している内容と一致させること */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
