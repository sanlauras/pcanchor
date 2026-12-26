import type { Metadata } from 'next';
import Link from 'next/link';
import { FactChips } from '@/components/rob-run/FactChips';
import { ArticleRow, ImageTile, Label, ToolCard } from '@/components/rob-run/parts';
import { PlayersNow } from '@/components/rob-run/PlayersNow';
import { TimerBand } from '@/components/rob-run/TimerBand';
import { articleHref, articlesNewestFirstEn, newsFor, ROB_RUN_ARTICLES_EN, type RobRunArticle } from '@/content/rob-run/articles';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { ROB_RUN_TOOLS } from '@/content/rob-run/tools';
import { enDate, localePath } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: `${SITE.nameEn} | ROB RUN tools and notes (unofficial)`,
  description:
    'Unofficial ROB RUN tools: wipe and new server countdowns, a Collection Table checklist, a decoder calculator, a keys and vaults map, a grow timer and item sell prices.',
  path: '/en',
  absoluteTitle: true,
  lang: 'en',
});

/*
 * 英語版のトップ（2026-12-11）。配置は日本語のトップ（src/app/(ja)/page.tsx）と同じ。
 * 文は日本語の訳ではなく英語のプレイヤー向けに書いたもの（日本語版の「ゲームが日本語に対応していないので」は英語版では言わない）。
 * 中身の無い節は出さない（日本語版と同じ）。
 */

const CATEGORY_IDS = ['items', 'guides', 'settings'] as const;

export default function HomeEn() {
  const latestUpdate = newsFor('en', 'official')[0];
  const newest = articlesNewestFirstEn().slice(0, 5);
  const picks = ROB_RUN_ARTICLES_EN.filter((a) => a.pick).slice(0, 5);
  const updates = newsFor('en', 'official').slice(1, 4);
  const leaks = newsFor('en', 'leaks').slice(0, 4);
  const categories = ROB_RUN_SECTIONS.filter(
    (s) =>
      (CATEGORY_IDS as readonly string[]).includes(s.id) &&
      articlesNewestFirstEn(s.id as (typeof CATEGORY_IDS)[number]).length > 0,
  );
  const hasSide = newest.length > 0 || picks.length > 0 || updates.length > 0 || leaks.length > 0;

  return (
    <main className="@container text-fog">
      <section className="grid @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <picture className="relative block aspect-[13/8] @2xl:aspect-[5/2] @4xl:order-2 @4xl:aspect-auto @4xl:min-h-[440px]">
          <source media="(min-width: 64rem)" srcSet="/rob-run/home/hero.webp" />
          <img
            src="/rob-run/home/hero-sp.webp"
            alt="ROB RUN screenshot: a blue helicopter and a silver car parked on a helipad"
            className="absolute inset-0 size-full object-cover object-[28%_50%]"
          />
        </picture>
        <div className="px-5 pt-7 pb-8 @4xl:flex @4xl:flex-col @4xl:justify-center @4xl:py-12 @4xl:pr-12 @4xl:pl-[max(1.25rem,calc((100cqw-1200px)/2))]">
          <h1 className="font-headline text-[clamp(1.9rem,3.6cqw,3.1rem)] leading-[1.2] font-normal tracking-[0.01em] text-balance">
            ROB RUN tools and notes
          </h1>
          <p className="mt-4 mb-5 max-w-[38em] text-sm leading-[1.75] text-fog-dim">
            ROB RUN is Kefir&apos;s free-to-play heist game, in Steam Early Access since November 4, 2026. This is an
            unofficial fan site with tools for the things that are a pain to keep track of: when your server wipes,
            which Collection Table items you&apos;re still missing, how many decoders a base will eat, how long your weed
            has left. Numbers come from Kefir&apos;s own posts or from checking in-game, and each one shows when it was
            last checked.
          </p>
          <FactChips variant="line" lang="en" />
        </div>
      </section>

      <div className="border-y border-line bg-night-deep">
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
              <Label>Latest update</Label>
              <Link
                href={localePath('en', articleHref(latestUpdate))}
                className={`group grid gap-3 ${latestUpdate.image ? 'sm:grid-cols-[160px_minmax(0,1fr)]' : ''}`}
              >
                {latestUpdate.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={latestUpdate.image} alt="" className="hidden h-24 w-full rounded-md object-cover sm:block" />
                )}
                <span>
                  <span className="block font-mono text-xs text-fog-mute">
                    {enDate(latestUpdate.publishedAt)}
                    {latestUpdate.gameVersion && ` · ${latestUpdate.gameVersion}`}
                  </span>
                  <span className="mt-1 block text-base font-bold group-hover:text-lamp">{latestUpdate.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-fog-dim">{latestUpdate.summary}</span>
                </span>
              </Link>
            </section>
          )}

          <section className="mb-8">
            <Label>Tools</Label>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 @2xl:grid-cols-3">
              {ROB_RUN_TOOLS.map((t) => (
                <ToolCard key={t.id} tool={t} lang="en" />
              ))}
            </div>
          </section>

          {categories.length > 0 && (
            <section>
              <Label>Browse</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {categories.map((s) => (
                  <ImageTile
                    key={s.id}
                    title={s.en.label}
                    href={localePath('en', s.href)}
                    image={articlesNewestFirstEn(s.id as (typeof CATEGORY_IDS)[number]).find((a) => a.image)?.image}
                    className="min-h-28"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {hasSide && (
          <aside className="border-t border-line px-5 py-6 @4xl:border-t-0 @4xl:pr-0 @4xl:pl-6">
            {newest.length > 0 && <SideList title="Latest posts" items={newest} />}
            {picks.length > 0 && <SideList title="Start here" items={picks} />}
            {updates.length > 0 && <SideList title="Older updates" items={updates} />}
            {leaks.length > 0 && <SideList title="Leaks" items={leaks} />}
          </aside>
        )}
      </div>
    </main>
  );
}

function SideList({ title, items }: { title: string; items: RobRunArticle[] }) {
  return (
    <section className="mb-7 last:mb-0">
      <Label>{title}</Label>
      <ul>
        {items.map((a) => (
          <ArticleRow key={a.slug} article={a} lang="en" />
        ))}
      </ul>
    </section>
  );
}
