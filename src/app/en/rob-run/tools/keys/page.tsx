import type { Metadata } from 'next';
import Link from 'next/link';
import { KeysTool } from '@/components/rob-run/KeysTool';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import { BUILDINGS, KEYS, KEYS_SOURCE } from '@/content/rob-run/keys';
import { SHIPMENTS_SOURCE } from '@/content/rob-run/shipments';
import { toolJsonLd } from '@/content/rob-run/tools';
import { enDate } from '@/lib/i18n';
import { MINI_DRILL, money } from '@/lib/rob-run/keys';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN keys map: what every key opens and how many Mini Drills to bring',
  description: `Which building and door each of the ${KEYS.length} ROB RUN keys opens, by district. Click the keys you have to see the large safes waiting behind them and how many Mini Drills to buy before you go.`,
  path: '/en/rob-run/tools/keys',
  lang: 'en',
});

/* 英語版の鍵と金庫の地図（2026-12-11）。値は日本語版と同じ keys.ts。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const allDrills = BUILDINGS.reduce((n, b) => n + b.drills, 0);

export default function KeysPageEn() {
  return (
    <main className="mx-auto max-w-[1360px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/keys', label: 'Keys & Vaults Map' },
        ]}
        extra={[toolJsonLd('keys', 'en')]}
        lang="en"
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">Keys &amp; Vaults Map</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          Found a key and not sure where it goes? Click it and its building lights up on the in-game map, along with how
          many large safes are behind the door. A Room Key only gets you through the door. Every large safe inside still
          takes its own Mini Drill, so this page also counts how many to buy before you head out.
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          Verified: I checked which buildings each key opens and the safe counts in-game (
          {enDate(KEYS_SOURCE.confirmed.checkedAt)}, game version not recorded). Mini Drill counts marked
          &quot;estimate&quot; are still estimates. Patches can change it.
        </p>
      </header>

      <div className="py-8">
        <KeysTool />
        <p className="mt-4 text-xs leading-relaxed text-fog-mute">
          Your keys and buildings are saved in this browser only and never sent anywhere.
        </p>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>Where keys drop</h2>
          <p>
            Keys don&apos;t have fixed spawns. They drop at random from safes, shelves and drawers around the city. The
            location on this page is the building the key opens, not where you find it. A small safe opened with a Safe
            Key can reportedly give you a Room Key for a different building.
          </p>
          <p className="mt-3">
            Keycards drop the same way, but the two ID Cards only come from trades: the Police armory card for 20 pieces
            of evidence, and the Bank gold vault card for a completed set of Deposit Box Keys.
          </p>
        </section>

        <section>
          <h2 className={h2}>The key opens the door, the drill opens the safe</h2>
          <p>
            Room Keys and Keycards only get you into the room. Each large safe inside takes one Mini Drill, and the drill
            is used up. Small safes open with a Safe Key and need no drill. Across the whole city there are {allDrills}{' '}
            safes that need a Mini Drill.
          </p>
          <p className="mt-3">
            Mini Drills cost {money(MINI_DRILL.price)} each at Black Market Shop II, once you&apos;ve researched them under
            Gadgets in Shipments ({money(MINI_DRILL.research)}). The{' '}
            <Link href="/en/rob-run/tools/shipments" className="underline hover:text-fog">
              Shipments Cost Planner
            </Link>{' '}
            shows the research path.
          </p>
          <p className="mt-3">
            The number on each key is the large safes behind the door it opens. I counted the Gas Station hidden rooms
            in-game (one in the left room, two in the right), and the two large safes in the basement weed room of the
            north-east house in Loraine Hills (the gold key with a leaf). Same for the Keycard rooms at the Art Gallery
            vault and the Grand Hotel storeroom: two large safes each. For the Strip Club VIP room and the Police
            evidence room, the safe count is stated in the sources. Every other Room Key assumes the building&apos;s large
            safes are behind its door and is marked as an estimate. The Police armory and the bank&apos;s gold vault are set to zero because reports of what&apos;s inside list no safes. The numbers under
            Buildings by district are for the whole building, and clicking a building adds all of them to the total.
          </p>
        </section>

        <section>
          <h2 className={h2}>Before you sell a key</h2>
          <p>
            The Fence pays very little for keys: around $2,000 for a Room Key and about $8,200 for the priciest ID Card.
            What&apos;s behind the door is worth far more, so use keys the week you find them. Keys are inventory like
            anything else. They&apos;re gone after a wipe, and if you go down with your mask on you lose them with the rest
            of your bag.
          </p>
        </section>

        <RelatedLinks from="/rob-run/tools/keys" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            {KEYS_SOURCE.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {s.titleEn}
                </a>{' '}
                (used as a lead; checked {enDate(KEYS_SOURCE.checkedAt)})
              </li>
            ))}
            <li>Where the wikis above get their data: {KEYS_SOURCE.originEn}.</li>
            <li>Mini Drill price and research cost: same data as the Shipments Cost Planner (Verified, {enDate(SHIPMENTS_SOURCE.confirmed.checkedAt)}).</li>
            <li>
              Map: my own screenshot of the in-game map (ROB RUN © Kefir). The district outlines and markers are drawn by
              this site. District names follow the in-game map (Palmside); some wikis call the same district
              &quot;Parkside&quot;.
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
            <li>
              The image of the north-east house key (basement weed room) is cropped from my own in-game screenshot (©
              Kefir).
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
