import type { Metadata } from 'next';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { WeaponsTable } from '@/components/rob-run/WeaponsTable';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import {
  dps,
  emptySeconds,
  HEAD_MULTIPLIER,
  PELLETS_SOURCE,
  PRICE_SOURCE,
  SHOTGUN_PELLETS,
  sustainedDps,
  WEAPON_BY_ID,
  WEAPON_FAMILIES,
  WEAPONS,
  WEAPONS_SOURCE,
  OPERATOR_CHECK,
} from '@/content/rob-run/weapons';
import { enDate } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN weapon stats: DPS, damage, fire rate, mag size, reload and price for every gun',
  description: `All ${WEAPONS.length} ROB RUN weapons including Mk2 and Mk3, sortable by DPS, sustained DPS, damage, fire rate, magazine, damage per mag, reload, ADS and draw time, full-damage range, size and price, with a source and check date for every value.`,
  path: '/en/rob-run/items/weapons',
  lang: 'en',
});

/* 英語版の武器の性能比較表（2026-12-14）。データは日本語版と同じ。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const link = 'text-fog-dim underline hover:text-fog';
const kl1 = WEAPON_BY_ID.get('kl545_m1')!;
const kl3 = WEAPON_BY_ID.get('kl545_m3')!;
const ap = WEAPON_BY_ID.get('apscalar_m1')!;
const rc = WEAPON_BY_ID.get('rc556_m1')!;
const pistolSize = WEAPON_BY_ID.get('dp9_m1')!.extra.size.replace('x', '×');
const rifleSize = WEAPON_BY_ID.get('rc556_m1')!.extra.size.replace('x', '×');

export default function WeaponsPageEn() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/items', label: 'Items' },
          { href: '/rob-run/items/weapons', label: 'Weapon Stats' },
        ]}
        lang="en"
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">Weapon Stats</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          Every gun in ROB RUN, one row per weapon ({WEAPON_FAMILIES.length} weapons, {WEAPONS.length} counting Mk2 and
          Mk3). Use the Mk1 / Mk2 / Mk3 switch at the top left to pick which Mk the
          whole table shows. Highest DPS comes first; click a column header to sort by it. The colored line under each name is its
          rarity.
        </p>
        <p className="mt-2 max-w-[66ch] text-xs leading-relaxed text-fog-mute">
          Damage, fire rate, mag size, reload, size and price are verified: I checked them by eye on the in-game screen (
          {enDate(OPERATOR_CHECK.date)}, game version not recorded). Things the game doesn&apos;t show, like ADS and draw
          time, fast reload and range, are community info and unverified. Hit &quot;Partly verified&quot; on any row to
          see the status and source of each value.
        </p>
      </header>

      <WeaponsTable />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>Reading the numbers</h2>
          <p>
            DPS is worked out here as damage per shot × fire rate (rounds per minute) ÷ 60. It&apos;s the on-paper number
            for holding the trigger and landing every shot, so reloads, misses and damage falloff aren&apos;t in it. Mag
            size matters just as much in a real fight, so the table also has sustained DPS, which counts reloads
            (more on that below).
          </p>
          <p className="mt-3">
            Shotgun damage is per pellet. Each shell is said to fire {SHOTGUN_PELLETS} pellets (also unverified), and
            shotgun DPS assumes all of them hit. Pellets spread out fast, so treat that as a point-blank number.
          </p>
          <p className="mt-3">
            Headshots are listed as {HEAD_MULTIPLIER}× for every gun (unverified). The &quot;head&quot; number under DPS is DPS if every
            shot lands on the head, so it&apos;s simply DPS × {HEAD_MULTIPLIER}. Range is how far the full damage reaches before it starts to drop.
            The source doesn&apos;t give a unit, so use it to compare guns, not to measure distances.
          </p>
          <p className="mt-3">
            &quot;Fast reload&quot; (in the panel that opens from &quot;Partly verified&quot;) is what the source lists as the fast reload time. It doesn&apos;t say when the
            fast reload kicks in. The Harris 500 and ORDR-12 are listed at 0.35s, and the source doesn&apos;t say whether
            that&apos;s per shell or the full reload.
          </p>
          <p className="mt-3">
            Sustained DPS is one mag&apos;s worth of damage divided by the time to empty it plus a normal (not fast)
            reload, which is closer to what you get in a long fight. The AP Scalar (Vector), for example, has {dps(ap)} DPS but
            empties in {emptySeconds(ap)}s, so it drops to {sustainedDps(ap)} sustained (the RC 5.56 goes from{' '}
            {dps(rc)} to {sustainedDps(rc)}). The Harris 500 and ORDR-12 are left blank for the reason above. Damage per
            mag is what a full mag does if every shot lands, a rough check on whether you can finish someone without
            reloading.
          </p>
          <p className="mt-3">
            ADS is the time to aim down sights, and Draw is the time to swap to that gun. Both decide who wins when you
            bump into someone around a corner. Size is slots in your bag (width × height): a {pistolSize} pistol versus
            a {rifleSize} rifle is loot space you don&apos;t get back.
          </p>
        </section>

        <section>
          <h2 className={h2}>What changes with Mk2 and Mk3</h2>
          <p>
            In the source data, Mk3 gets a bigger mag and longer full-damage range (the KL-545 (AK) goes from{' '}
            {kl1.stats.magazine} to {kl3.stats.magazine} rounds). Mk2 looks almost the same as Mk1 in this table; the
            difference seems to be in how damage falls off with distance. I couldn&apos;t make sense of how the source
            lists the falloff steps, so they&apos;re left out here.
          </p>
          <p className="mt-3">
            You unlock Mk2 and Mk3 on Lenny&apos;s laptop (Shipments) after researching the model before it. The
            &quot;research&quot; line under each price is that research cost, and &quot;tier&quot; is the shop tier that
            sells it. To plan the order and total cost, use the{' '}
            <Link href="/en/rob-run/tools/shipments" className={link}>
              Shipments Planner
            </Link>
            . The LM 249 and PDW90 aren&apos;t sold in shops: you find them as loot or in the police armory.
          </p>
        </section>

        <RelatedLinks from="/rob-run/items/weapons" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            <li>
              Damage, fire rate, mag, range, reload, ADS and draw time, size, fire mode, ammo and rarity:{' '}
              <a href={WEAPONS_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {WEAPONS_SOURCE.titleEn}
              </a>{' '}
              (checked {enDate(WEAPONS_SOURCE.checkedAt)}; each weapon&apos;s page is linked from its row).
            </li>
            <li>
              Shotgun pellet count:{' '}
              <a href={PELLETS_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {PELLETS_SOURCE.titleEn}
              </a>{' '}
              (checked {enDate(PELLETS_SOURCE.checkedAt)}).
            </li>
            <li>
              Price, research cost and shop tier:{' '}
              <a href={PRICE_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {PRICE_SOURCE.titleEn}
              </a>{' '}
              (checked {enDate(PRICE_SOURCE.checkedAt)}).
            </li>
            <li>
              Damage, fire rate, mag size, reload, size and price were checked by eye in-game (
              {enDate(OPERATOR_CHECK.date)}, game version not recorded). Everything else is unverified.
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
