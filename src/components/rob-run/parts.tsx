import Link from 'next/link';
import { articleHref, type RobRunArticle } from '@/content/rob-run/articles';
import type { RobRunTool } from '@/content/rob-run/tools';

/**
 * ROB RUN のページで共通に使う小さな部品（2026-12-03・R1）。
 * 見た目は承認された見本（B 夜の街の地図）に合わせる。光・影・グラデーションは使わない（ルール8）。
 */

/** 節の小見出し（街灯のオレンジの小さな文字） */
export function Label({ children, as: Tag = 'h2' }: { children: React.ReactNode; as?: 'h2' | 'h3' | 'p' }) {
  return <Tag className="mb-2.5 text-xs font-bold tracking-wide text-lamp">{children}</Tag>;
}

/**
 * スクショを敷いたタイル。
 * 画像が無いうちは灰色の地に名前だけ（仮の画像を作らない。CLAUDE.md ルール8）。
 * 画像は静的書き出しで自動変換が使えないので <img> をそのまま使う（旧ホームと同じ理由）。
 * 名前の帯は --night-deep の地なので、補足の文字に fog-mute を使ってよい（tile の上には置かない）。
 */
export function ImageTile({
  title,
  note,
  image,
  href,
  status,
  className = '',
}: {
  title: string;
  note?: string;
  image?: string;
  href?: string;
  /** 「準備中」など、名前の右に添える札 */
  status?: string;
  className?: string;
}) {
  const body = (
    <>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      )}
      <span className="relative mt-auto flex w-full flex-wrap items-baseline gap-x-2 bg-night-deep px-3 py-2">
        <span className="text-sm text-fog">{title}</span>
        {note && <span className="text-xs text-fog-mute">{note}</span>}
        {status && <span className="ml-auto text-xs text-fog-mute">{status}</span>}
      </span>
    </>
  );
  const cls = `relative flex min-h-24 overflow-hidden rounded-md border border-line bg-tile ${className}`;
  return href ? (
    <Link href={href} className={`${cls} hover:border-lamp`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** ツールのタイル。ready でないツールはリンクを付けず「準備中」と出す */
export function ToolTile({ tool, className }: { tool: RobRunTool; className?: string }) {
  return (
    <ImageTile
      title={tool.name}
      note={tool.note}
      image={tool.image}
      href={tool.ready ? tool.href : undefined}
      status={tool.ready ? undefined : '準備中'}
      className={className}
    />
  );
}

/** ツールの控えめなボタン（同接の推移・ワイプ） */
export function ToolButton({ tool }: { tool: RobRunTool }) {
  const inner = (
    <>
      <span className="text-fog">{tool.name}</span>
      <span className="text-xs text-fog-mute">{tool.ready ? tool.note : '準備中'}</span>
    </>
  );
  const cls = 'flex flex-1 flex-wrap items-baseline gap-x-2 rounded border border-line-strong px-3 py-2 text-sm';
  return tool.ready ? (
    <Link href={tool.href} className={`${cls} hover:border-lamp`}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

/** 記事の1行（題名と日付） */
export function ArticleRow({ article, showSummary = false }: { article: RobRunArticle; showSummary?: boolean }) {
  return (
    <li className="border-b border-line-soft last:border-0">
      <Link href={articleHref(article)} className="flex justify-between gap-3 py-2 text-sm hover:text-lamp">
        <span className="min-w-0">
          <span className="block text-fog">{article.title}</span>
          {showSummary && <span className="mt-0.5 block text-xs text-fog-dim">{article.summary}</span>}
        </span>
        <time dateTime={article.publishedAt} className="shrink-0 font-mono text-xs text-fog-mute">
          {article.publishedAt.slice(5).replace('-', '/')}
        </time>
      </Link>
    </li>
  );
}
