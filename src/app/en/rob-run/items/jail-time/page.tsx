import type { Metadata } from 'next';
import Link from 'next/link';
import { JailTimeList } from '@/components/rob-run/JailTimeList';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import { JAIL_CAP_PER_SERVER, JAIL_CAP_SOURCE, JAIL_CHECKED, JAIL_LEADS, JAIL_UNLOCKS } from '@/content/rob-run/jail-time';
import { SHIPMENT_BY_ID } from '@/content/rob-run/shipments';
import { enDate } from '@/lib/i18n';
import { money } from '@/lib/rob-run/shipments';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN jail time unlocks: every item by years needed',
  description: `All ${JAIL_UNLOCKS.length} known ROB RUN jail time unlocks in order, from the AFAK at 5 years to the DRM-14 Mk3 at 1,000. Enter your total and see how far off the next one is.`,
  path: '/en/rob-run/items/jail-time',
  lang: 'en',
});

/* 英語版の刑期の一覧（2026-12-24）。データは日本語版と同じ。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const link = 'text-fog-dim underline hover:text-fog';
const plate = SHIPMENT_BY_ID.get('armor_plate_2')!;
const drm3 = SHIPMENT_BY_ID.get('drm14_m3')!;

export default function JailTimePageEn() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/items', label: 'Items' },
          { href: '/rob-run/items/jail-time', label: 'Jail Time Unlocks' },
        ]}
        lang="en"
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">Jail Time Unlocks</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          Your total jail time builds up every time you get sent down, and certain totals open up new Shipments research, a
          server type and a mask. Here&apos;s what you get and when, lowest first.
        </p>
        <p className="mt-2 max-w-[66ch] text-xs leading-relaxed text-fog-mute">
          I checked the years in-game ({enDate(JAIL_CHECKED)}, game version not recorded). The one exception is the Alarm
          System, which is marked Unverified because that number comes from other sites.
        </p>
      </header>

      <JailTimeList />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>You still have to pay for the research</h2>
          <p>
            Hitting the number only lets you research the item on Lenny&apos;s computer. You still pay for the research, then
            buy the thing. Most also need earlier research first: the DRM-14 Mk3 takes {drm3.jail!.toLocaleString('en-US')}{' '}
            years, the Mk1 and Mk2 researched, and another {money(drm3.research)}. The{' '}
            <Link href="/en/rob-run/tools/shipments" className={link}>
              Shipments Cost Planner
            </Link>{' '}
            adds up the whole path.
          </p>
          <p className="mt-3">
            The Steel Plate at {plate.jail} years is the Legendary one. The Uncommon plate has no jail time requirement.
          </p>
        </section>

        <section>
          <h2 className={h2}>{JAIL_CAP_PER_SERVER} years per server, max</h2>
          <p>
            Kefir&apos;s Dec 4 post caps the jail time you can build up on one server at {JAIL_CAP_PER_SERVER} years. The
            server count next to your next unlock assumes you hit that cap every time, so treat it as the best case.
          </p>
          <p className="mt-3">
            Jail time comes with you when you switch servers, but your Shipments research resets. See{' '}
            <Link href="/en/rob-run/guides/change-server" className={link}>
              how to change servers
            </Link>{' '}
            for what else you lose.
          </p>
        </section>

        <section>
          <h2 className={h2}>Getting into Veterans servers</h2>
          <p>
            500 years is one way in. The other is $17.99 or more in total in-game purchases. Either way your PC needs TPM 2.0
            and Secure Boot turned on.
          </p>
        </section>

        <RelatedLinks from="/rob-run/items/jail-time" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            <li>Years needed: checked in-game ({enDate(JAIL_CHECKED)}). There may be unlocks that aren&apos;t listed here.</li>
            <li>
              Alarm System (community info, unverified):{' '}
              {JAIL_LEADS.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && ', '}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>
                    {s.title}
                  </a>{' '}
                  (checked {enDate(s.checkedAt)})
                </span>
              ))}
            </li>
            <li>
              Per-server cap:{' '}
              <a href={JAIL_CAP_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {JAIL_CAP_SOURCE.titleEn}
              </a>
            </li>
            <li>The Silence mask picture is cut from my own screenshot of the Masks screen (version 0.7.4.4087).</li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
