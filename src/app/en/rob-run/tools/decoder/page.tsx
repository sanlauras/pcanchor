import type { Metadata } from 'next';
import { DecoderTool } from '@/components/rob-run/DecoderTool';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ITEM_IMAGE_CREDIT_EN } from '@/content/rob-run/collections';
import { DECODER_SOURCE, DECODERS, FUSES, INSTALL_SECONDS } from '@/content/rob-run/decoder';
import { toolJsonLd } from '@/content/rob-run/tools';
import { enDate } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN decoder calculator: how many Breach Decoders to raid a base',
  description:
    'Pick a ROB RUN base structure or fence, set the fuses in its security panel, and see the defense value, how many Breach Decoders it takes and how long they take to install. Enter the decoders you carry for the fastest and cheapest way to spend them.',
  path: '/en/rob-run/tools/decoder',
  lang: 'en',
});

/* 英語版のデコーダー計算（2026-12-11）。値は日本語版と同じ decoder.ts。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function DecoderPageEn() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/decoder', label: 'Decoder Calculator' },
        ]}
        extra={[toolJsonLd('decoder', 'en')]}
        lang="en"
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">Decoder Calculator</h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
          Pick the structure you&apos;re raiding and fill its security panel with the fuses you see. You get its defense
          and how many Breach Decoders it takes to bring it to zero. Add the decoders in your bag and it tells you which
          ones to use.
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          Verified: I checked the structure values and fuse and decoder points by eye on the in-game screen (
          {enDate(DECODER_SOURCE.confirmed.checkedAt)}, game version not recorded). The install time isn&apos;t shown
          in-game, so that one is still unverified. Patches can change them.
        </p>
      </header>

      <div className="py-8">
        <DecoderTool />
        <p className="mt-4 text-xs leading-relaxed text-fog-mute">
          What you enter is saved in this browser only and never sent anywhere.
        </p>
      </div>

      <div className="max-w-[720px] space-y-10 pb-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 id="get" className={h2}>Where to get decoders</h2>
          <p>
            Your best bet is the Mini Drill safes inside the purple and gold key rooms, so farm keys and run those rooms.
            That&apos;s from my own time in the game, not a counted drop rate. The{' '}
            <Link href="/en/rob-run/tools/keys" className="text-lamp underline">
              key map
            </Link>{' '}
            shows which key opens which room and how many safes are inside.
          </p>
        </section>

        <section>
          <h2 className={h2}>How panels work</h2>
          <p>
            Every base building and fence has a security panel. Its defense is the structure&apos;s base value plus the
            fuses plugged into it: +{FUSES.uncommon.points} for Uncommon, +{FUSES.epic.points} for Epic and +
            {FUSES.legendary.points} for Legendary. Each Breach Decoder you plug in takes off {DECODERS.uncommon.points}{' '}
            (Uncommon), {DECODERS.epic.points} (Epic) or {DECODERS.legendary.points} (Legendary), and at zero you&apos;re
            in. Decoders are used up.
          </p>
          <p className="mt-3">
            Each decoder takes {INSTALL_SECONDS} seconds to install. A Small House packed with Legendary fuses sits at 150,
            which is 150 Uncommon decoders and 30 minutes, or 30 Legendary decoders and 6 minutes. The owner can repair
            the panel, and fuses don&apos;t break, so a repair puts the defense right back.
          </p>
          <p className="mt-3">
            You can&apos;t always see how a panel is fused from outside. When you can&apos;t, use the range shown above the
            panel (empty vs. all Legendary) as your estimate.
          </p>
        </section>

        <section>
          <h2 className={h2}>Fastest vs. cheapest</h2>
          <p>
            The Fence reportedly pays {money(DECODERS.legendary.sell)} for a Legendary decoder and{' '}
            {money(DECODERS.uncommon.sell)} for an Uncommon one. Per point of defense, Legendary is by far the most
            expensive to burn, so if you have time, spend Uncommons first. If the owner might come back, fewer installs is
            safer. Enter your decoders and the calculator shows both options side by side.
          </p>
          <p className="mt-3">
            The Black Market barter reportedly turns 3 Uncommon decoders plus $10,000 into one Epic. It still takes off the
            same 3 points; you only save two installs (24 seconds).
          </p>
        </section>

        <section>
          <h2 className={h2}>If you&apos;re the one defending</h2>
          <p>
            Fuse your most valuable buildings first: the Grow Room, Chemical Laboratory and Warehouse, wherever your stuff
            is. A fence adds one more panel they have to get through. Alarms don&apos;t add defense, but they reportedly
            warn you when a hack starts, and at 12 seconds a decoder that is usually enough time to get back. Safes and
            vaults can&apos;t be opened with decoders at all; they reportedly need a Master Key.
          </p>
        </section>

        <ToolFaq from="/rob-run/tools/decoder" lang="en" />


        <RelatedLinks from="/rob-run/tools/decoder" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            <li>
              Structure values, fuse and decoder points, install time and Fence prices:{' '}
              <a
                href={DECODER_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                {DECODER_SOURCE.titleEn}
              </a>{' '}
              (used as a lead; checked {enDate(DECODER_SOURCE.checkedAt)}). Points are verified in-game; install time is
              community info, unverified.
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
