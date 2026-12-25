import type { Metadata } from 'next';
import Link from 'next/link';
import { GrowTable8, GrowTimer } from '@/components/rob-run/GrowTimer';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { SavedNote } from '@/components/rob-run/SavedNote';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import { BASE_GROW_SECONDS, GROW_CONFIRMED, GROW_MODS, GROW_SOURCE } from '@/content/rob-run/grow';
import { SHIPMENTS_SOURCE } from '@/content/rob-run/shipments';
import { toolJsonLd } from '@/content/rob-run/tools';
import { enDate, statusLabel } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN weed grow timer: Fan, Water Pump and UV Lamp grow times',
  description: `How long weed takes on a ROB RUN Grow Table with each modification setup. ${BASE_GROW_SECONDS / 60} minutes with nothing attached. Set a timer per table and see the harvest time in your local time.`,
  path: '/en/rob-run/tools/grow',
  lang: 'en',
});

/* 英語版の栽培タイマー（2026-12-11）。値と出典は日本語版（src/app/(ja)/rob-run/tools/grow/page.tsx）と同じ。文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const pct = GROW_MODS.map((m) => `${m.shipment.en} +${Math.round(m.speed * 100)}%`).join(', ');
const base = BASE_GROW_SECONDS / 60;

export default function GrowPageEn() {
  return (
    <main className="mx-auto max-w-[1100px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/grow', label: 'Weed Grow Timer' },
        ]}
        extra={[toolJsonLd('grow', 'en')]}
        lang="en"
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">Weed Grow Timer</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          Counts down to harvest for each Grow Table in your Grow Room. Pick the modifications on the table and the grow
          time adjusts, with the harvest time shown in your local time. Plants keep growing while you&apos;re logged out,
          so you can plant and walk away.
        </p>
        <p className="mt-2 max-w-[66ch] text-xs leading-relaxed text-fog-mute">
          The modification percentages are verified: I checked them by eye on the in-game screen (
          {enDate(GROW_SOURCE.confirmed.checkedAt)}, game version not recorded). The base grow time for a table with no mods
          isn&apos;t shown in-game, so that one is community info and unverified. Patches can change them.
        </p>
      </header>

      <div className="grid gap-10 py-8 wide:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="timers">
          <h2 id="timers" className={h2}>
            Your timers
          </h2>
          <SavedNote what="Your tables and planting times" />
          <GrowTimer />
          <p className="mt-4 text-xs leading-relaxed text-fog-mute">
            Tables and planting times are stored only in this browser and never sent anywhere. On other pages of this
            site, the time left shows in the bottom-right corner, and notifications still fire while the site is open.
          </p>
        </section>

        <section aria-labelledby="table">
          <h2 id="table" className={h2}>
            Grow time by modification
          </h2>
          <GrowTable8 />
          <p className="mt-2 text-xs leading-relaxed text-fog-mute">
            Percentages: Verified ({enDate(GROW_SOURCE.confirmed.checkedAt)}) · base time:{' '}
            {statusLabel(GROW_SOURCE.status, 'en')} (checked {enDate(GROW_SOURCE.checkedAt)})
          </p>
        </section>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>How grow time works</h2>
          <p>
            On a bare Grow Table, one plant takes {base} minutes. Uncommon, Epic and Legendary plants all take the same
            time; only the value of the harvested bag differs.
          </p>
          <p className="mt-3">
            A table holds up to three modifications, and their bonuses add up: {pct}. Grow time is {base} minutes × (1 −
            the total), so with all three you get 50% off and a 30-minute grow. It&apos;s not 60 divided by 1.5, which
            would be 40.
          </p>
          <p className="mt-3">
            Modifications are researched and bought through Shipments on Lenny&apos;s computer. The
            <Link href="/en/rob-run/tools/shipments" className="mx-1 text-lamp underline">
              Shipments Cost Planner
            </Link>
            has the research and purchase costs.
          </p>
        </section>

        <section>
          <h2 className={h2}>Matching the in-game bar</h2>
          <p>
            In the game you only get a white bar that fills up, with no time shown. Hitting &quot;Just planted&quot; the
            moment you plant is the most accurate. If you forgot, use &quot;Sync with the game&quot; and drag the slider to
            roughly where the bar is.
          </p>
          <p className="mt-3">
            If you swap modifications mid-grow, swap them on the timer too. Progress so far is kept and only the time left
            is recalculated at the new speed.
          </p>
        </section>

        <section>
          <h2 className={h2}>What&apos;s confirmed and what isn&apos;t</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-lamp pl-3">
              {GROW_CONFIRMED.offlineGrowthEn} ({statusLabel(GROW_CONFIRMED.status, 'en')}, {enDate(GROW_CONFIRMED.checkedAt)}
              ).
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              The {base} minutes for a bare table comes from one source that timed it. The 30 minutes with all three mods
              is calculated from game data; I haven&apos;t found a solid source that actually timed it. I&apos;ll add it
              here once it&apos;s measured.
            </li>
          </ul>
        </section>

        <ToolFaq from="/rob-run/tools/grow" lang="en" />


        <RelatedLinks from="/rob-run/tools/grow" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            {GROW_SOURCE.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {s.titleEn}
                </a>{' '}
                (used as a lead; checked {enDate(GROW_SOURCE.checkedAt)})
              </li>
            ))}
            <li>
              Modification names and images: same data as the Shipments Cost Planner (Verified,{' '}
              {enDate(SHIPMENTS_SOURCE.confirmed.checkedAt)}).
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
