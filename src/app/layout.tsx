import type { Metadata, Viewport } from 'next';
import {
  BIZ_UDPGothic,
  Dela_Gothic_One,
  Exo_2,
  IBM_Plex_Mono,
  IBM_Plex_Sans_Condensed,
} from 'next/font/google';
import { Analytics } from '@/components/Analytics';
import { GrowDock } from '@/components/rob-run/GrowDock';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader, StatusStrip } from '@/components/site/SiteHeader';
import { OPERATOR, SITE } from '@/lib/site';
import './globals.css';

// 日本語本文は端末のシステムフォントを使う（日本語ウェブフォントは重いため）。
// 数値と欧文の見出しはプロトタイプと同じ IBM Plex。
const plexMono = IBM_Plex_Mono({
  variable: '--font-plex-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

const plexCond = IBM_Plex_Sans_Condensed({
  variable: '--font-plex-cond',
  subsets: ['latin'],
  weight: ['600', '700'],
});

/*
 * 見出しの日本語フォント。
 *
 * IBM Plex Sans Condensed には日本語のグリフが1文字も無いため、
 * これが無いと日本語の見出しは端末の既定フォントで出てしまう。
 *
 * 2026-09-22 のデザインの作り直しで Zen Kaku Gothic New から BIZ UDPGothic に替えた。
 * 読みやすさを目的に作られた書体（ユニバーサルデザイン）で、技術資料風の見た目にも合う。
 * 「見出しが見にくい」という指摘が作り直しのきっかけだったため。
 *
 * subsets は「preload するファイル」を選ぶ指定で、日本語のグリフ自体は
 * unicode-range 付きで全部入る。latin だけを preload させ、日本語は
 * 実際に使う文字のぶんだけ遅延取得させている。
 * display:'swap' なのでフォント待ちで表示は止まらない。
 *
 * preload はしない（2026-09-27）。見出しの欧文は先に並ぶ Plex で出るので、この書体の
 * latin ファイルはほぼ使われない。先読みさせると、表示に必要な CSS と回線を取り合うだけだった。
 */
const jpHeading = BIZ_UDPGothic({
  variable: '--font-jp',
  subsets: ['latin'],
  weight: ['700'],
  display: 'swap',
  preload: false,
});

/*
 * ロゴ（ヘッダー左上とトップのヒーロー）に使う欧文フォント。
 *
 * 2026-09-27 の暗いデザインへの作り直しで、ざらついた Rubik Distressed（欧文だけで約200KB）から、
 * イメージ画像のようなすっきりした太字の Exo 2 に替えた（ユーザーの判断）。
 * 使うのはロゴの太さ1つ・欧文だけなので軽い。ロゴは最初の画面に必ず出るので先読みする。
 */
const logoFont = Exo_2({
  variable: '--font-logo',
  subsets: ['latin'],
  weight: '800',
  display: 'swap',
});

/*
 * トップの大見出し（2026-12-10・見本「A 写真の表紙」）。ロゴと同じ Dela Gothic One（SIL Open Font License）。
 * 日本語のグリフは unicode-range で、使う文字のぶんだけ遅れて取得される（上の BIZ UDPGothic と同じ）。先読みはしない
 */
const headline = Dela_Gothic_One({
  variable: '--font-dela',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
});

const fontVars = [
  plexMono.variable,
  plexCond.variable,
  jpHeading.variable,
  logoFont.variable,
  headline.variable,
].join(' ');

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
    <html lang="ja" className={`${fontVars} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <SiteHeader />
        <StatusStrip />

        <div className="flex-1">{children}</div>

        <SiteFooter />
        <GrowDock />
      </body>
    </html>
  );
}
