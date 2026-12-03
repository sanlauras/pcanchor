import type { Metadata } from 'next';
import Link from 'next/link';
import { FactChips } from '@/components/rob-run/FactChips';
import { ArticleRow, ImageTile, Label, ToolButton, ToolTile } from '@/components/rob-run/parts';
import { WipeNow } from '@/components/rob-run/WipeNow';
import { articleHref, articlesNewestFirst, ROB_RUN_ARTICLES } from '@/content/rob-run/articles';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { SITE } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: `${SITE.name}｜ROB RUN の攻略とツール（非公式）`,
  description: SITE.description,
  path: '/',
  absoluteTitle: true,
});

/*
 * ホーム（2026-12-03・R1。ROB RUN のホーム）。配置はユーザーが承認した見本のとおり:
 *   左の広い列: 最新のアップデート → ツールの画像タイル → カテゴリの入口
 *   右の細い列: 新着記事 → まず読む記事 → ニュース
 * スマホでは右の列がメインの下に回る。
 *
 * **中身の無い節は出さない。** 記事が1本も無ければ、アップデート・カテゴリ・右の列はまるごと出ない。
 * 架空の記事・数字・仮の画像を置かない（CLAUDE.md ルール2・8）。
 * 「よく読まれている」は閲覧数のデータを持っていないので作らず、手で選ぶ「まず読む記事」（pick）にしている。
 */

/** カテゴリの入口に出す節（ニュースとツールは別の節で出しているので除く） */
const CATEGORY_IDS = ['items', 'guides', 'settings'] as const;

export default function Home() {
  const latestUpdate = articlesNewestFirst('news')[0];
  const newest = articlesNewestFirst().slice(0, 5);
  const picks = ROB_RUN_ARTICLES.filter((a) => a.pick).slice(0, 5);
  const news = articlesNewestFirst('news').slice(1, 4);
  const categories = ROB_RUN_SECTIONS.filter(
    (s) => (CATEGORY_IDS as readonly string[]).includes(s.id) && articlesNewestFirst(s.id as (typeof CATEGORY_IDS)[number]).length > 0,
  );
  const hasSide = newest.length > 0 || picks.length > 0 || news.length > 0;

  const large = ROB_RUN_TOOLS.filter((t) => t.size === 'large');
  const small = ROB_RUN_TOOLS.filter((t) => t.size === 'small');
  const buttons = ROB_RUN_TOOLS.filter((t) => t.size === 'button');

  return (
    <main className="mx-auto max-w-[1240px] text-fog lg:px-5">
      {/*
        上部（2026-12-03・R2）: 左に見出し・紹介文・公式の事実の札、右に新サーバーとワイプの残り時間。
        紹介文の事実は facts.ts と同じ公式の出典（札の「出典と確認日」）。
      */}
      <section className="grid gap-6 border-b border-line px-5 py-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-0">
        <div>
          <h1 className="text-[clamp(1.75rem,4.5vw,2.6rem)] leading-tight font-bold">ROB RUN の攻略とツール</h1>
          <p className="mt-3 mb-5 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
            ROB RUN は Kefir が Steam で 2026年11月4日に早期アクセスを始めた、基本無料の強盗ゲームです。ゲームは日本語に対応していないので、アップデートの内容を日本語でまとめ、新サーバーとワイプの時刻、コレクションテーブル チェックリストやデコーダー計算などのツールを置いています。数値は公式の発表とゲーム内で確かめたものだけを使い、確かめた日を添えます。
          </p>
          <FactChips />
        </div>
        <WipeNow />
      </section>

      <div className={hasSide ? 'lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : ''}>
        <div className={`px-5 py-6 lg:pl-0 ${hasSide ? 'lg:border-r lg:border-line lg:pr-6' : 'lg:max-w-[820px] lg:pr-0'}`}>

          {latestUpdate && (
            <section className="mb-8">
              <Label>最新のアップデート</Label>
              <Link
                href={articleHref(latestUpdate)}
                className={`group grid gap-3 ${latestUpdate.image ? 'sm:grid-cols-[160px_minmax(0,1fr)]' : ''}`}
              >
                {/* スクショがある記事だけ左に出す（無い記事に灰色の枠を置かない） */}
                {latestUpdate.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={latestUpdate.image} alt="" className="hidden h-24 w-full rounded-md object-cover sm:block" />
                )}
                <span>
                  <span className="block font-mono text-xs text-fog-mute">
                    {latestUpdate.publishedAt}
                    {latestUpdate.gameVersion && ` ・ ${latestUpdate.gameVersion}`}
                  </span>
                  <span className="mt-1 block text-base font-bold group-hover:text-lamp">{latestUpdate.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-fog-dim">{latestUpdate.summary}</span>
                </span>
              </Link>
            </section>
          )}

          <section className="mb-8">
            <Label>ツール</Label>
            <div className="grid grid-cols-2 gap-2">
              {large.map((t) => (
                <ToolTile key={t.id} tool={t} className="row-span-2 min-h-48" />
              ))}
              {small.map((t) => (
                <ToolTile key={t.id} tool={t} />
              ))}
            </div>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              {buttons.map((t) => (
                <ToolButton key={t.id} tool={t} />
              ))}
            </div>
          </section>

          {categories.length > 0 && (
            <section>
              <Label>カテゴリから探す</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {categories.map((s) => (
                  <ImageTile key={s.id} title={s.label} href={s.href} className="min-h-16" />
                ))}
              </div>
            </section>
          )}
        </div>

        {hasSide && (
          <aside className="border-t border-line px-5 py-6 lg:border-t-0 lg:pr-0 lg:pl-6">
            {newest.length > 0 && <SideList title="新着記事" items={newest} />}
            {picks.length > 0 && <SideList title="まず読む記事" items={picks} />}
            {news.length > 0 && <SideList title="ニュース" items={news} />}
          </aside>
        )}
      </div>
    </main>
  );
}

function SideList({ title, items }: { title: string; items: typeof ROB_RUN_ARTICLES }) {
  return (
    <section className="mb-7 last:mb-0">
      <Label>{title}</Label>
      <ul>
        {items.map((a) => (
          <ArticleRow key={a.slug} article={a} />
        ))}
      </ul>
    </section>
  );
}
