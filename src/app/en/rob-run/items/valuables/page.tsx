import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ValuablesList } from '@/components/rob-run/ValuablesList';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import { VALUABLES, VALUABLES_SOURCE } from '@/content/rob-run/valuables';
import { enDate } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN item sell prices: every valuable, sorted by price and per slot',
  description: `All ${VALUABLES.length} ROB RUN valuables you can sell to the Fence, with sell price, price per bag slot, size, rarity and the Collection sets that use them.`,
  path: '/en/rob-run/items/valuables',
  lang: 'en',
});

/* 英語版のアイテムの売値一覧（2026-12-11）。データは日本語版と同じ。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function ValuablesPageEn() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/items', label: 'Items' },
          { href: '/rob-run/items/valuables', label: 'Item Sell Prices' },
        ]}
        lang="en"
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">Item Sell Prices</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          All {VALUABLES.length} valuables the Fence will buy, most expensive first. The tile color behind each item is its
          rarity: red for Exotic, gold for Legendary, purple for Epic, green for Uncommon and grey for Common. Click a
          column header to sort by it.
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          Verified: I checked the prices, sizes and rarities by eye on the in-game screen (
          {enDate(VALUABLES_SOURCE.confirmed.checkedAt)}, game version not recorded). The only exception is crypto_wallet,
          which isn&apos;t in the game yet. Patches can change them.
        </p>
      </header>

      <ValuablesList />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>Reading the price columns</h2>
          <p>
            Sell price is what the Fence pays at Notoriety 1. The Fence pays more as your Notoriety goes up, reportedly
            1.5× at Notoriety 5.
          </p>
          <p className="mt-3">
            Your bag is a grid, and bigger items take more slots. Per slot is the price divided by the slots the item
            takes up. For items that stack, a full stack counts as one slot. When your bag is full, drop whatever has the
            lowest per-slot value first and you walk out with more money.
          </p>
          <p className="mt-3">
            A cheap item can still be worth keeping if a Collection set needs it. Click a set name in the Collection
            column to jump to that set in the Collection Table Checklist.
          </p>
        </section>

        <RelatedLinks from="/rob-run/items/valuables" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            <li>
              Prices, sizes and rarity:{' '}
              <a
                href={VALUABLES_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                robrun-wiki.com, &quot;Rob Run valuables&quot;
              </a>{' '}
              (checked {enDate(VALUABLES_SOURCE.checkedAt)}; {VALUABLES_SOURCE.noteEn}).
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
