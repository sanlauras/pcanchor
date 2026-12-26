import type { Metadata } from 'next';
import Link from 'next/link';
import { FactChips } from '@/components/rob-run/FactChips';
import { ArticleRow, ImageTile, Label, ToolCard } from '@/components/rob-run/parts';
import { PlayersNow } from '@/components/rob-run/PlayersNow';
import { TimerBand } from '@/components/rob-run/TimerBand';
import { articleHref, articlesNewestFirst, newsFor, ROB_RUN_ARTICLES } from '@/content/rob-run/articles';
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
 * 左メニューの開け閉めで本文の幅が変わるので、段組みは画面の幅ではなく本文の幅（@container）で切り替える（2026-12-26）。
 *
 * **中身の無い節は出さない。** 記事が1本も無ければ、アップデート・カテゴリ・右の列はまるごと出ない。
 * 架空の記事・数字・仮の画像を置かない（CLAUDE.md ルール2・8）。
 * 「よく読まれている」は閲覧数のデータを持っていないので作らず、手で選ぶ「まず読む記事」（pick）にしている。
 */

/** カテゴリの入口に出す節（ニュースとツールは別の節で出しているので除く） */
const CATEGORY_IDS = ['items', 'guides', 'settings'] as const;

export default function Home() {
  // 「最新のアップデート」にリークを出さない（2026-12-26）
  const latestUpdate = newsFor('ja', 'official')[0];
  const newest = articlesNewestFirst().slice(0, 5);
  const picks = ROB_RUN_ARTICLES.filter((a) => a.pick).slice(0, 5);
  const updates = newsFor('ja', 'official').slice(1, 4);
  const leaks = newsFor('ja', 'leaks').slice(0, 4);
  const categories = ROB_RUN_SECTIONS.filter(
    (s) =>
      (CATEGORY_IDS as readonly string[]).includes(s.id) && articlesNewestFirst(s.id as (typeof CATEGORY_IDS)[number]).length > 0,
  );
  const hasSide = newest.length > 0 || picks.length > 0 || updates.length > 0 || leaks.length > 0;

  return (
    <main className="@container text-fog">
      {/*
        上部（2026-12-10 作り直し・見本「A 写真の表紙」をユーザーが選んだ）:
        左に見出し・紹介文・公式の事実、右に運営者が撮ったゲーム画面（ヘリと車）を画面の右端まで。
        写真の被写体を隠さないよう、文字は写真に重ねない。スマホは写真 → 見出しの順。
        その下の帯に、新サーバーとワイプの残り時間と、いまの同時接続を大きな数字で。
        紹介文の事実は facts.ts と同じ公式の出典（「出典と確認日」）。写真の切り抜きは scripts/make-covers.mjs。
      */}
      <section className="grid @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <picture className="relative block aspect-[13/8] @2xl:aspect-[5/2] @4xl:order-2 @4xl:aspect-auto @4xl:min-h-[440px]">
          <source media="(min-width: 64rem)" srcSet="/rob-run/home/hero.webp" />
          <img
            src="/rob-run/home/hero-sp.webp"
            alt="ROB RUN のゲーム画面。ヘリポートに止まった青いヘリと銀色の車"
            className="absolute inset-0 size-full object-cover object-[28%_50%]"
          />
        </picture>
        <div className="px-5 pt-7 pb-8 @4xl:flex @4xl:flex-col @4xl:justify-center @4xl:py-12 @4xl:pr-12 @4xl:pl-[max(1.25rem,calc((100cqw-1200px)/2))]">
          <h1 className="font-headline text-[clamp(1.9rem,3.6cqw,3.1rem)] leading-[1.25] font-normal tracking-[0.01em] text-balance">
            ROB RUN の攻略とツール
          </h1>
          <p className="mt-4 mb-5 max-w-[38em] text-sm leading-[1.85] text-fog-dim">
            ROB RUN は Kefir が Steam で
            2026年11月4日に早期アクセスを始めた、基本無料の強盗ゲームです。ゲームは日本語に対応していないので、アップデートの内容を日本語でまとめ、新サーバーとワイプの時刻、コレクションテーブルチェックリストやデコーダー計算などのツールを置いています。数値は公式の発表とゲーム内で確かめたものだけを使い、確かめた日を添えます。
          </p>
          <FactChips variant="line" />
        </div>
      </section>

      <div className="border-y border-line bg-night-deep">
        {/* 残り時間（自分のサーバー・地域の新サーバー・シーズン）を同じ形のマスで｜右に同接 */}
        <div className="mx-auto grid max-w-[1240px] gap-x-12 gap-y-8 px-5 py-7 @4xl:grid-cols-[minmax(0,1fr)_280px]">
          <TimerBand />
          <div className="border-t border-line pt-6 @4xl:border-t-0 @4xl:border-l @4xl:pt-0 @4xl:pl-10">
            <PlayersNow variant="band" />
          </div>
        </div>
      </div>

      <div
        className={`mx-auto max-w-[1240px] @4xl:px-5 ${hasSide ? '@4xl:grid @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : ''}`}
      >
        <div className={`px-5 py-6 @4xl:pl-0 ${hasSide ? '@4xl:border-r @4xl:border-line @4xl:pr-6' : '@4xl:max-w-[820px] @4xl:pr-0'}`}>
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
            {/* 表紙の下に名前と説明（2026-12-10）。名前を画像に重ねないので、スマホでも2列にできる */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 @2xl:grid-cols-3">
              {ROB_RUN_TOOLS.map((t) => (
                <ToolCard key={t.id} tool={t} />
              ))}
            </div>
          </section>

          {categories.length > 0 && (
            <section>
              <Label>カテゴリから探す</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {/* 表紙は、その節で新しい順に見て最初にスクショがある記事のもの（運営者が撮った画像。2026-12-17） */}
                {categories.map((s) => (
                  <ImageTile
                    key={s.id}
                    title={s.label}
                    href={s.href}
                    image={articlesNewestFirst(s.id as (typeof CATEGORY_IDS)[number]).find((a) => a.image)?.image}
                    className="min-h-28"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {hasSide && (
          <aside className="border-t border-line px-5 py-6 @4xl:border-t-0 @4xl:pr-0 @4xl:pl-6">
            {newest.length > 0 && <SideList title="新着記事" items={newest} />}
            {picks.length > 0 && <SideList title="まず読む記事" items={picks} />}
            {updates.length > 0 && <SideList title="前のアップデート" items={updates} />}
            {leaks.length > 0 && <SideList title="リーク・これからの予想" items={leaks} />}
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
