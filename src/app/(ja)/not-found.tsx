import Link from 'next/link';
import { DocumentTitle } from '@/components/DocumentTitle';
import { sectionHasContent } from '@/components/rob-run/SectionPage';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';

/**
 * 404ページ。
 *
 * これが無いと Next の既定が出る。既定は英語で、しかも
 * `body{background:#fff}` を注入するため暗いサイトなのに白背景になり、
 * `height:100vh` でヘッダー・フッターと分裂して見える。
 * さらにリンクが1つも無く、来た人がそこで行き止まりになる。
 *
 * `global-not-found` ではなく `not-found` にしてあるので、
 * layout の中に描画される＝ヘッダーのナビとフッターがそのまま使える。
 *
 * なお `not-found.tsx` は metadata を export できない（できるのは
 * global-not-found の方）。<title> は layout の既定になるが、
 * Cloudflare が HTTP 404 を返すのでインデックスはされない。
 */
/**
 * 行き先の候補: ホームと、中身のある ROB RUN の節（2026-12-16 に旧 PC・fps のツールへのリンクから差し替え）。
 * 消した旧ページ（/gpu など）は Cloudflare Pages Functions が 410 を返すので、ここには来ない（functions/）
 */
const links = [
  { href: '/', label: 'ホーム', note: 'ROB RUN の攻略とツール' },
  ...ROB_RUN_SECTIONS.filter((s) => sectionHasContent(s.id)).map((s) => ({ href: s.href, label: s.label, note: s.sub })),
];

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[1240px] px-5">
      {/* 404 の題名（2026-11-09 段階6）。理由は DocumentTitle.tsx。noindex は Next.js が自動で付ける（out/404.html で確認済み） */}
      <DocumentTitle title="ページが見つかりません｜ゲームアンカー" />
      <header className="border-b border-frame pt-14 pb-8">
        <p className="mb-3 font-mono text-[11px] tracking-[0.18em] text-signal uppercase">
          404 NOT FOUND
        </p>
        <h1 className="mb-4 font-cond text-[clamp(1.8rem,5vw,3rem)] leading-none font-bold tracking-tight">
          ページが見つかりません
        </h1>
        <p className="max-w-[60ch] text-dim">
          URLが間違っているか、ページが移動・削除された可能性があります。お探しのものが下にあるかもしれません。
        </p>
      </header>

      <nav aria-label="主要ページ" className="grid gap-3 py-8 sm:grid-cols-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg block border border-rule bg-panel p-5 hover:border-accent"
          >
            <h2 className="font-cond text-lg font-bold">{l.label}</h2>
            <p className="mt-1 text-sm text-dim">{l.note}</p>
          </Link>
        ))}
      </nav>

      <section className="border-l-2 border-rule pb-10 pl-4 text-sm text-dim">
        <p className="max-w-[60ch]">
          リンク切れを見つけた場合は
          <Link href="/contact" className="text-accent underline">
            お問い合わせ
          </Link>
          から教えていただけると助かります。
        </p>
      </section>
    </main>
  );
}
