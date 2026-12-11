import Link from 'next/link';

/** 英語のページの中で notFound() になったとき（記事が無いなど。2026-12-11） */
export default function NotFoundEn() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 pt-14 pb-12 text-fog">
      <p className="mb-3 font-mono text-xs text-fog-mute">404</p>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-fog-dim">
        The address may be mistyped, or the page has moved or been removed.
      </p>
      <Link href="/en" className="mt-4 inline-block text-sm text-lamp underline">
        Back to the home page
      </Link>
    </main>
  );
}
