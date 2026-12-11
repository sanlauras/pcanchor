import Link from 'next/link';
import { AMAZON_DISCLOSURE, hasAmazonTag } from '@/lib/affiliate';
import type { Lang } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import { Logo, LogoEn } from './Logo';

/**
 * フッター（2026-12-03・R1）。
 *
 * 1. 非公式であることを必ず出す（CLAUDE.md ルール7）
 * 2. サイトの情報（運営者・プライバシーポリシーなど）
 * 3. 旧コンテンツ（PC・fps）への入口。メニューからは外したので、ここが唯一の入口（ROADMAP.md 現行の計画）。
 *    推定fpsの注意書きは旧ページのためのもの（ルール3）なので、この欄に残す
 */

const SITE_LINKS = [
  { href: '/about', label: 'このサイトについて・運営者' },
  { href: '/privacy', label: 'プライバシーポリシー' },
  { href: '/terms', label: '利用規約' },
  { href: '/contact', label: 'お問い合わせ' },
  { href: '/changelog', label: '更新履歴' },
];

const LEGACY_LINKS = [
  { href: '/tools', label: 'PC診断・ツール' },
  { href: '/games', label: 'ゲーム別の推奨GPU' },
  { href: '/gpu', label: 'GPU一覧' },
  { href: '/cpu', label: 'CPU一覧' },
  { href: '/blog', label: 'PC選びのガイド' },
  { href: '/methodology', label: '算出方法' },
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

        <nav aria-label="サイトの情報" className="mb-8 flex flex-wrap gap-x-5 gap-y-2">
          {SITE_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-fog">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-line-soft pt-5">
          <p className="mb-2 text-fog">PC・fps のツール（旧コンテンツ）</p>
          <nav aria-label="PC・fps のツール" className="mb-3 flex flex-wrap gap-x-5 gap-y-2">
            {LEGACY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-fog">
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="leading-relaxed text-fog-mute">
            性能指数と推定fpsは推定値で、誤差は ±15〜20% です。モデル別の性能はメーカー公式スペック（NVIDIA / AMD / Intel）から自前で計算し、クロックはリファレンス仕様値を使っています。ゲーム別の係数は、自前の実測と、許諾を得た第三者の測定から算出した値です。他社のfps数値表の転載はしていません。
          </p>
          {/*
            アソシエイト運営規約で表示が義務づけられている文言。文言を勝手に変えないこと。
            タグ未設定のときは出さない（リンクが無いのに「収入を得ています」と書くと事実に反するため）
          */}
          {hasAmazonTag() && <p className="mt-2 text-fog">{AMAZON_DISCLOSURE}</p>}
        </div>

        <p className="mt-6">© {SITE.name}</p>
      </div>
    </footer>
  );
}

/**
 * 英語版のフッター（2026-12-11）。非公式であることを必ず出す（ルール7）。
 * プライバシーポリシーと利用規約は日本語のページしか無いので、そう添えてリンクする。旧 PC・fps のページへの入口は置かない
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
