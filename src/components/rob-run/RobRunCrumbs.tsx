import Link from 'next/link';
import { localePath, type Lang } from '@/lib/i18n';
import { absoluteUrl } from '@/lib/site';

/**
 * ROB RUN のページのパンくず（2026-12-09）。見た目と BreadcrumbList の構造化データを同じ配列から出す
 * （表示と構造化データが食い違わないように。旧 src/components/Breadcrumbs.tsx と同じ考え方）。
 * trail の最後がこのページ。ホームは先頭に自動で付く。
 * extra には、同じページの構造化データ（ツールの WebApplication など）を足せる。1つの script にまとめて出す。
 */
export type Crumb = { href: string; label: string };

/**
 * lang: 'en' のときは、trail の href に日本語のアドレス（/rob-run/...）を渡せば、英語のアドレス（/en/rob-run/...）に直して出す。
 * label は英語で渡す
 */
export function RobRunCrumbs({ trail, extra = [], lang = 'ja' }: { trail: Crumb[]; extra?: object[]; lang?: Lang }) {
  const en = lang === 'en';
  const items = [{ href: '/', label: en ? 'Home' : 'ホーム' }, ...trail].map((c) => ({ ...c, href: localePath(lang, c.href) }));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: items.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.label,
          item: absoluteUrl(c.href),
        })),
      },
      // 各部品が付けている @context は @graph の中では要らないので外す
      ...extra.map((o) => {
        const { '@context': _ctx, ...rest } = o as Record<string, unknown>;
        void _ctx;
        return rest;
      }),
    ],
  };
  return (
    <>
      <nav aria-label={en ? 'Breadcrumb' : 'パンくず'} className="pt-5 text-xs text-fog-mute">
        {items.map((c, i) =>
          i < items.length - 1 ? (
            <span key={c.href}>
              <Link href={c.href} className="hover:text-fog">
                {c.label}
              </Link>
              <span aria-hidden> › </span>
            </span>
          ) : (
            <span key={c.href}>{c.label}</span>
          ),
        )}
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
