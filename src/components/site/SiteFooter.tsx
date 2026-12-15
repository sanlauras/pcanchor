import Link from 'next/link';
import type { Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import { Logo, LogoEn } from './Logo';

/**
 * フッター（2026-12-03・R1）。
 *
 * 1. 非公式であることを必ず出す（CLAUDE.md ルール7）
 * 2. サイトの情報（運営者・プライバシーポリシーなど）
 *
 * 旧コンテンツ（PC・fps のツール）への入口は、2026-12-16 に旧ページを消したので外した。
 */

const SITE_LINKS = [
  { href: '/about', label: 'このサイトについて・運営者' },
  { href: '/privacy', label: 'プライバシーポリシー' },
  { href: '/terms', label: '利用規約' },
  { href: '/contact', label: 'お問い合わせ' },
  { href: '/changelog', label: '更新履歴' },
];

export function SiteFooter({ lang = 'ja' }: { lang?: Lang }) {
  if (lang === 'en') return <SiteFooterEn />;
  return (
    <footer className="mt-16 border-t border-line bg-night-deep text-xs text-fog-dim">
      <div className="mx-auto max-w-[1240px] px-5 py-8">
        <p className="mb-2 text-fog">
          <Logo className="h-5 w-auto" />
          <span className="sr-only">{SITE.name}</span>
        </p>
        <p className="mb-5">
          ROB RUN の非公式ファンサイトです。開発元の Kefir とは関係ありません。ゲーム名・ゲーム内の名称は各権利者のものです。
        </p>

        <nav aria-label="サイトの情報" className="flex flex-wrap gap-x-5 gap-y-2">
          {SITE_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-fog">
              {l.label}
            </Link>
          ))}
        </nav>

        <p className="mt-6">© {SITE.name}</p>
      </div>
    </footer>
  );
}

/**
 * 英語版のフッター（2026-12-11）。非公式であることを必ず出す（ルール7）。
 * プライバシーポリシーと利用規約は日本語のページしか無いので、そう添えてリンクする
 */
const SITE_LINKS_EN = [
  { href: '/en/about', label: 'About this site', note: '' },
  { href: '/privacy', label: 'Privacy policy', note: ' (Japanese)' },
  { href: '/terms', label: 'Terms of use', note: ' (Japanese)' },
  { href: '/contact', label: 'Contact', note: ' (Japanese)' },
];

function SiteFooterEn() {
  return (
    <footer className="mt-16 border-t border-line bg-night-deep text-xs text-fog-dim">
      <div className="mx-auto max-w-[1240px] px-5 py-8">
        <p className="mb-3 text-fog">
          <LogoEn className="h-5" />
          <span className="sr-only">{SITE.nameEn}</span>
        </p>
        <p className="mb-5 max-w-[70ch] leading-relaxed">
          An unofficial ROB RUN fan site, not affiliated with or endorsed by Kefir. ROB RUN and all in-game names and
          icons belong to their respective owners. The site started in Japanese; this English version is kept alongside it.
        </p>
        <nav aria-label="Site information" className="flex flex-wrap gap-x-5 gap-y-2">
          {SITE_LINKS_EN.map((l) =>
            l.note ? (
              <a key={l.href} href={l.href} hrefLang="ja" className="hover:text-fog">
                {l.label}
                <span className="text-fog-mute">{l.note}</span>
              </a>
            ) : (
              <Link key={l.href} href={l.href} className="hover:text-fog">
                {l.label}
              </Link>
            ),
          )}
        </nav>
        <p className="mt-6">© {SITE.nameEn}</p>
      </div>
    </footer>
  );
}
