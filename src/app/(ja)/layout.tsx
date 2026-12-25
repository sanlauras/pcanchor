import type { Metadata, Viewport } from 'next';
import { AdSense } from '@/components/AdSense';
import { Analytics } from '@/components/Analytics';
import { GrowDock } from '@/components/rob-run/GrowDock';
import { SideNav } from '@/components/site/SideNav';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader, StatusStrip } from '@/components/site/SiteHeader';
import { ADSENSE_CLIENT, OPERATOR, SITE } from '@/lib/site';
import { NAV_RESTORE_SCRIPT } from '@/lib/nav-state';
import { searchEntries } from '@/lib/search-index';
import { siteGroups, siteTopLinks } from '@/lib/site-map';
import { fontVars } from '../fonts';
import '../globals.css';

/** ブラウザのアドレスバーなどの色。地の色（--night）に合わせる */
export const viewport: Viewport = {
  themeColor: '#151311',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}｜ROB RUN の攻略とツール（非公式）`,
    template: `%s｜${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    siteName: SITE.name,
    title: `${SITE.name}｜ROB RUN の攻略とツール（非公式）`,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
  },
  // Google Search Console の所有権確認。全ページの head に入る。
  // Cloudflare Pages は .html 拡張子を自動で落とすため、
  // ファイル方式ではなくメタタグ方式を使っている。
  verification: {
    google: 'N05x0Q_9dPRmn4rp6M4lhw9EX6ykCmzRdXGfgWgmbxs',
  },
  // AdSense のサイトの確認（2026-12-19）。タグ（AdSense.tsx）と同じ番号
  other: { 'google-adsense-account': ADSENSE_CLIENT },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  // 構造化データ。実在する情報だけを書く（存在しない情報は載せない）
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        description: SITE.description,
        inLanguage: 'ja',
      },
      {
        '@type': 'Organization',
        '@id': `${SITE.url}/#organization`,
        name: SITE.name,
        alternateName: SITE.nameEn,
        url: SITE.url,
        // 正方形の PNG（Google の要件。SVG は不可）。scripts/make-logo.mjs で icon.svg から作る
        logo: `${SITE.url}/logo.png`,
        founder: { '@id': `${SITE.url}/about#operator` },
      },
      {
        // 運営者。/about に表示している紹介と同じ内容だけを書く
        '@type': 'Person',
        '@id': `${SITE.url}/about#operator`,
        name: OPERATOR.name,
        url: `${SITE.url}/about`,
      },
    ],
  };

  return (
    <html lang="ja" className={`${fontVars} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        {/* 前に開け閉めした左メニューの状態を、描く前に戻す（あとから動いてガタつかないように） */}
        <script dangerouslySetInnerHTML={{ __html: NAV_RESTORE_SCRIPT }} />
        <Analytics />
        <AdSense />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <SiteHeader />
        {/* 左にメニュー、右に本文とフッター。メニューを開くと本文が右にずれる（重ならない） */}
        <div className="flex flex-1">
          <SideNav top={siteTopLinks('ja')} groups={siteGroups('ja')} search={searchEntries('ja')} />
          <div className="flex min-w-0 flex-1 flex-col">
            <StatusStrip />
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </div>
        </div>
        <GrowDock />
      </body>
    </html>
  );
}
