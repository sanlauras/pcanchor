import Link from 'next/link';
import { articleHref, NEWS_TAG, type RobRunArticle } from '@/content/rob-run/articles';
import { findSection, sectionText } from '@/content/rob-run/sections';
import { toolText, type RobRunTool } from '@/content/rob-run/tools';
import { enDate, localePath, type Lang } from '@/lib/i18n';
import { PlayersCover } from './PlayersCover';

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
  cover,
  href,
  status,
  className = '',
}: {
  title: string;
  note?: string;
  image?: string;
  /** 画像の代わりに敷く部品（その場で描く表紙） */
  cover?: React.ReactNode;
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
      {cover}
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
export function ToolTile({ tool, className, lang = 'ja' }: { tool: RobRunTool; className?: string; lang?: Lang }) {
  const t = toolText(tool, lang);
  return (
    <ImageTile
      title={t.name}
      note={t.note}
      image={tool.image}
      cover={tool.cover === 'players-live' ? <PlayersCover /> : undefined}
      href={tool.ready ? localePath(lang, tool.href) : undefined}
      status={tool.ready ? undefined : lang === 'en' ? 'Coming soon' : '準備中'}
      className={className}
    />
  );
}

/**
 * トップのツールの札（2026-12-10・見本「A 写真の表紙」）。表紙の画像の下に名前と短い説明を置く
 * （画像の上に帯を重ねないので、スクショが隠れない）。ツール一覧のページは ToolTile のまま。
 */
export function ToolCard({ tool, lang = 'ja' }: { tool: RobRunTool; lang?: Lang }) {
  const t = toolText(tool, lang);
  const body = (
    <>
      <span className="relative block aspect-video overflow-hidden rounded-sm bg-tile">
        {tool.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tool.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        ) : tool.cover === 'players-live' ? (
          <PlayersCover />
        ) : null}
      </span>
      <span className="mt-2.5 block text-[0.95rem] leading-snug font-bold text-fog group-hover:text-lamp">{t.name}</span>
      <span className="mt-0.5 block text-xs text-fog-dim">{tool.ready ? t.note : lang === 'en' ? 'Coming soon' : '準備中'}</span>
    </>
  );
  return tool.ready ? (
    <Link href={localePath(lang, tool.href)} className="group block">
      {body}
    </Link>
  ) : (
    <div>{body}</div>
  );
}

/** ニュースの種類の札（2026-12-26）。まだゲームに無い話は点線の枠にして、公式のアップデートと見分ける */
function NewsTag({ article, lang }: { article: RobRunArticle; lang: Lang }) {
  if (!article.news) return null;
  const official = article.news === 'official';
  return (
    <span
      className={`inline-block w-fit rounded-sm border px-1.5 py-px text-[11px] leading-snug ${
        official ? 'border-lamp text-lamp' : 'border-dashed border-line-strong text-fog-dim'
      }`}
    >
      {NEWS_TAG[article.news][lang]}
    </span>
  );
}

/** 記事の1行（題名と日付）。ホームの横の狭い一覧用。表紙があれば左に小さく出す */
export function ArticleRow({
  article,
  showSummary = false,
  lang = 'ja',
}: {
  article: RobRunArticle;
  showSummary?: boolean;
  lang?: Lang;
}) {
  return (
    <li className="border-b border-line-soft last:border-0">
      <Link href={localePath(lang, articleHref(article))} className="group flex items-start gap-3 py-2 text-sm">
        {article.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.image} alt="" loading="lazy" className="mt-0.5 h-9 w-16 shrink-0 rounded-sm border border-line object-cover" />
        )}
        <span className="min-w-0 flex-1">
          {article.news && article.news !== 'official' && <NewsTag article={article} lang={lang} />}
          <span className="block text-fog group-hover:text-lamp">{article.title}</span>
          {showSummary && <span className="mt-0.5 block text-xs text-fog-dim">{article.summary}</span>}
        </span>
        <time dateTime={article.publishedAt} className="shrink-0 font-mono text-xs text-fog-mute">
          {lang === 'en' ? enDate(article.publishedAt).replace(/, \d+$/, '') : article.publishedAt.slice(5).replace('-', '/')}
        </time>
      </Link>
    </li>
  );
}

/**
 * 記事のカード（2026-12-09）。ガイド・ニュースの一覧で使う。カード全体が1つのリンク。
 * 文字だけの行だと記事だと分からず、押せることも伝わらなかったため（ユーザー指摘）、表紙と「記事を読む」を付ける。
 * 表紙は運営者のスクショ。無い記事は夜の地に節の名前だけの箱（生成画像は使わない・ルール8）。
 */
export function ArticleCard({ article, lang = 'ja' }: { article: RobRunArticle; lang?: Lang }) {
  const section = sectionText(findSection(article.section), lang).label;
  const en = lang === 'en';
  return (
    <li>
      <Link
        href={localePath(lang, articleHref(article))}
        className="group grid overflow-hidden rounded-md border border-line bg-night-deep transition-colors hover:border-lamp sm:grid-cols-[260px_minmax(0,1fr)]"
      >
        <span className="relative block aspect-[16/9] border-b border-line bg-night sm:border-r sm:border-b-0">
          {article.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-sm text-fog-mute">{section}</span>
          )}
        </span>
        <span className="flex min-w-0 flex-col gap-1.5 p-4">
          {article.news ? <NewsTag article={article} lang={lang} /> : <span className="text-xs text-lamp">{section}</span>}
          <span className="text-base leading-snug font-bold text-fog group-hover:text-lamp">{article.title}</span>
          <span className="text-sm leading-relaxed text-fog-dim">{article.summary}</span>
          <span className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-fog-mute">
            <span className="font-mono">
              <time dateTime={article.publishedAt}>{en ? enDate(article.publishedAt) : article.publishedAt}</time>
              {article.updatedAt !== article.publishedAt && (
                <>
                  {' '}
                  {en ? '· updated ' : '・ 更新 '}
                  <time dateTime={article.updatedAt}>{en ? enDate(article.updatedAt) : article.updatedAt}</time>
                </>
              )}
            </span>
            <span className="text-fog-dim group-hover:text-lamp">{en ? 'Read →' : '記事を読む →'}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}
