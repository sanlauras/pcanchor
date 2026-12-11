import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { fontVars } from './fonts';
import './globals.css';

/*
 * どのページにも当たらないアドレスの 404（2026-12-11）。
 * 英語版を足して外枠が2つになったので、ここだけはどちらの外枠も通らない（ヘッダーとフッターが無い）。
 * 日本語と英語の両方で書き、それぞれのトップへ戻れるようにする。非公式の表示も出す（ルール7）。
 * Cloudflare が HTTP 404 を返すので検索には載らない。
 */

export const metadata: Metadata = {
  title: `ページが見つかりません / Page not found｜${SITE.name}`,
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <html lang="ja" className={`${fontVars} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-night text-fog">
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-5 pt-16 pb-12">
          <p className="mb-3 font-mono text-xs text-fog-mute">404</p>
          <h1 className="font-headline text-[clamp(1.6rem,4vw,2.4rem)] leading-tight">ページが見つかりません</h1>
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-fog-dim">
            アドレスが間違っているか、ページが移動・削除された可能性があります。
          </p>
          <Link href="/" className="mt-4 inline-block text-sm text-lamp underline">
            ゲームアンカーのトップへ
          </Link>

          <div lang="en" className="mt-12 border-t border-line pt-8">
            <h2 className="font-headline text-[clamp(1.3rem,3vw,1.8rem)] leading-tight">Page not found</h2>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-fog-dim">
              The address may be mistyped, or the page has moved or been removed.
            </p>
            <Link href="/en" className="mt-4 inline-block text-sm text-lamp underline">
              Back to Game Anchor (English)
            </Link>
          </div>
        </main>
        <footer className="border-t border-line bg-night-deep px-5 py-6 text-xs text-fog-dim">
          <p className="mx-auto max-w-[1240px]">
            ROB RUN の非公式ファンサイトです。開発元の Kefir とは関係ありません。
            <span lang="en"> Unofficial fan site, not affiliated with Kefir.</span>
          </p>
        </footer>
      </body>
    </html>
  );
}
