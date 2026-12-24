import type { Metadata } from 'next';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ShipmentsTool } from '@/components/rob-run/ShipmentsTool';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import { BRANCHES, SHIPMENTS, SHIPMENTS_SOURCE } from '@/content/rob-run/shipments';
import { toolJsonLd } from '@/content/rob-run/tools';
import { enDate } from '@/lib/i18n';
import { money } from '@/lib/rob-run/shipments';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN Shipments planner: research tree and total cost to any item',
  description: `All ${SHIPMENTS.length} ROB RUN Shipments (research on Lenny's computer) laid out as trees. Pick what you want and see the research and purchase cost including every prerequisite, the order to research in, and the shop tier and jail time you need.`,
  path: '/en/rob-run/tools/shipments',
  lang: 'en',
});

/* 英語版の Shipments の費用（2026-12-11）。値は日本語版と同じ shipments.ts。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const allResearch = SHIPMENTS.reduce((n, s) => n + s.research, 0);

export default function ShipmentsPageEn() {
  return (
    <main className="mx-auto max-w-[1360px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/shipments', label: 'Shipments Cost Planner' },
        ]}
        extra={[toolJsonLd('shipments', 'en')]}
        lang="en"
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">Shipments Cost Planner</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          Anything sold on the Black Market has to be researched first on Lenny&apos;s computer (Shipments). Research
          comes in chains, so you also pay for everything in front of the item you actually want. This page draws those
          chains as trees and adds up what your goals really cost.
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          Verified: I checked the research and purchase costs by eye on the in-game screen (
          {enDate(SHIPMENTS_SOURCE.confirmed.checkedAt)}, game version not recorded). Patches and servers can change them.
        </p>
      </header>

      <div className="py-8">
        <ShipmentsTool />
        <p className="mt-4 text-xs leading-relaxed text-fog-mute">
          Your goals, researched marks and cash are saved in this browser only and never sent anywhere.
        </p>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>Research and purchase are separate costs</h2>
          <p>
            Research is a one-time fee that puts an item on the Black Market. Purchase is what you pay every time you buy
            one. The Longhorn Van, for example, is $50,000 to research and $180,000 per van. The planner&apos;s purchase
            total assumes you buy one of each goal. Items earlier in the chain only need to be researched, not bought.
          </p>
          <p className="mt-3">
            Researching all {SHIPMENTS.length} items across the {BRANCHES.length} categories costs{' '}
            {money(allResearch)} in research alone. Picking a few goals and following only their paths is far more
            realistic. Research and everything you bought are gone after a wipe.
          </p>
        </section>

        <section>
          <h2 className={h2}>Shop tier and jail time</h2>
          <p>
            Shop I to III on each item is the tier of the shop that sells it. Shop tiers follow the district level, and
            Tier III items reportedly only show up in Tier III districts.
          </p>
          <p className="mt-3">
            Some items also need time served in jail before you can research them. The total box shows the longest jail
            requirement on your chosen paths. The DRM-14 line needs close to 1,000 years, so check that early if you&apos;re
            going for it. The{' '}
            <Link href="/en/rob-run/items/jail-time" className="underline hover:text-fog">
              jail time unlocks
            </Link>{' '}
            page lists everything by years needed.
          </p>
        </section>

        <section>
          <h2 className={h2}>Tips</h2>
          <p>
            Tick the box on anything you&apos;ve already researched and it drops out of the total and the research order.
            Clear the marks after a wipe. Enter your cash to see how far down the research order you can get right now.
            The order puts prerequisites first, then lower shop tiers and cheaper research.
          </p>
          <p className="mt-3">
            The extra Collection Table tiers (Additional, Special, Unique) are in the Furniture tree. Once they&apos;re open,
            the{' '}
            <Link href="/en/rob-run/tools/collection" className="underline hover:text-fog">
              Collection Table Checklist
            </Link>{' '}
            shows what each tier asks for.
          </p>
        </section>

        <ToolFaq from="/rob-run/tools/shipments" lang="en" />


        <RelatedLinks from="/rob-run/tools/shipments" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            <li>
              Research and purchase costs, prerequisites, shop tiers, jail time and rarity:{' '}
              <a
                href={SHIPMENTS_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                {SHIPMENTS_SOURCE.titleEn}
              </a>{' '}
              (used as a lead; checked {enDate(SHIPMENTS_SOURCE.checkedAt)}). Research and purchase costs are verified in-game.
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
