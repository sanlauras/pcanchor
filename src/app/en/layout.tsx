import type { Metadata, Viewport } from 'next';
import { AdSense } from '@/components/AdSense';
import { Analytics } from '@/components/Analytics';
import { GrowDock } from '@/components/rob-run/GrowDock';
import { SideNav } from '@/components/site/SideNav';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader, StatusStrip } from '@/components/site/SiteHeader';
import { ADSENSE_CLIENT, SITE } from '@/lib/site';
import { NAV_RESTORE_SCRIPT } from '@/lib/nav-state';
import { searchEntries } from '@/lib/search-index';
import { siteGroups, siteTopLinks } from '@/lib/site-map';
import { fontVars } from '../fonts';
import '../globals.css';

/*
 * 英語版の外枠（2026-12-11 ユーザー決定。詳細は CONTEXT.md「英語版」）。
 *
 * 日本語版（src/app/(ja)/layout.tsx）とは別のルートレイアウトにして、<html lang="en"> を出す。
 * 英語版は検索に載せない: 全ページ noindex（下の robots と、各ページの pageMetadata の lang: 'en'）。サイトマップにも入れない。
 * 栽培タイマーなどのブラウザの保存（localStorage）は日本語版と同じ名前で読むので、どちらで開いても続く。
 */

export const viewport: Viewport = {
  themeColor: '#151311',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.nameEn} | ROB RUN tools and notes (unofficial)`,
    template: `%s | ${SITE.nameEn}`,
  },
  description:
    'Unofficial ROB RUN tools: wipe and new server times, a Collection Table checklist, a decoder calculator, a keys and vaults map and item sell prices, each value with its source and check date.',
  robots: { index: false, follow: true },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE.nameEn,
  },
  twitter: { card: 'summary_large_image' },
  other: { 'google-adsense-account': ADSENSE_CLIENT },
};

export default function EnglishLayout({ children }: LayoutProps<'/en'>) {
  return (
    <html lang="en" className={`${fontVars} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        {/* 前に開け閉めした左メニューの状態を、描く前に戻す（あとから動いてガタつかないように） */}
        <script dangerouslySetInnerHTML={{ __html: NAV_RESTORE_SCRIPT }} />
        <Analytics />
        <AdSense />
        <SiteHeader lang="en" />
        {/* 左にメニュー、右に本文とフッター。メニューを開くと本文が右にずれる（重ならない） */}
        <div className="flex flex-1">
          <SideNav top={siteTopLinks('en')} groups={siteGroups('en')} search={searchEntries('en')} />
          <div className="flex min-w-0 flex-1 flex-col">
            <StatusStrip lang="en" />
            <div className="flex-1">{children}</div>
            <SiteFooter lang="en" />
          </div>
        </div>
        <GrowDock />
      </body>
    </html>
  );
}
