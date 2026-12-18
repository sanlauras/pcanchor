import type { Metadata } from 'next';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { pageMetadata } from '@/lib/seo';
import { OPERATOR, SITE } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'About this site',
  description: `Who runs ${SITE.nameEn}, why there is an English version, and how the ROB RUN data on this site is checked and labeled.`,
  path: '/en/about',
  lang: 'en',
});

/*
 * 英語版の About（2026-12-11 ユーザー決定「ROB RUN＋短い About」）。
 * 運営者の紹介は、日本語の /about と同じ事実だけ（ユーザー本人から聞いたこと）。
 * データの扱いは CLAUDE.md ルール6 の今の決まり（確認済み／公式／コミュニティ情報・未確認）に合わせて書く。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function AboutEn() {
  return (
    <main className="mx-auto max-w-[820px] px-5 text-fog">
      <RobRunCrumbs trail={[{ href: '/about', label: 'About this site' }]} lang="en" />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">About this site</h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-fog-dim">
          {SITE.nameEn} is a one-person ROB RUN fan site run by {OPERATOR.name}. It isn&apos;t affiliated with or endorsed by
          Kefir.
        </p>
      </header>

      <div className="space-y-10 py-8 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>Who runs it</h2>
          <div className="rounded-md border border-line bg-night-soft p-5">
            <p className="text-base font-bold text-fog">{OPERATOR.name}</p>
            <p className="mt-2">
              I&apos;ve been playing shooters since elementary school, so a bit over ten years now. Fortnite and VALORANT
              are my favorites, and I play plenty of other stuff too, Minecraft and Apex Legends among them.
            </p>
            <p className="mt-3">
              ROB RUN is where most of my time goes right now: 418.3 hours on Steam as of December 19, 2026. I mostly run
              the KL-545 (AK) and the SR Reaper (ASVAL), plus grenades. After this many years of shooters I&apos;m pretty
              confident in gunfights, so a lot of my money comes from fighting other players rather than avoiding them.
              More on loadouts in the{' '}
              <Link href="/en/rob-run/guides/weapon-picks" className="text-lamp underline">
                weapon guide
              </Link>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className={h2}>Why there&apos;s an English version</h2>
          <p>
            The site started in Japanese, since there wasn&apos;t much written about ROB RUN in Japanese. Players asked on X for
            a version they could read, so the tools and news posts are now here in English too.
            The English pages aren&apos;t a word-for-word translation, but they use the same data, sources and check dates
            as the Japanese ones.
          </p>
          <p className="mt-3">
            Anything you save in a tool, like grow timers, your server or Collection Table progress, stays in your browser
            and carries over if you switch languages. None of it is sent anywhere.
          </p>
        </section>

        <section>
          <h2 className={h2}>How the data is labeled</h2>
          <p className="mb-3">
            ROB RUN is in Early Access and values change between patches, so every value on the site carries one of three
            labels, plus the date it was checked:
          </p>
          <dl className="space-y-3">
            <div className="border-l-2 border-lamp pl-4">
              <dt className="font-bold text-fog">Verified in-game</dt>
              <dd className="mt-1">I checked it myself in the game. The date and game version are noted.</dd>
            </div>
            <div className="border-l-2 border-lamp pl-4">
              <dt className="font-bold text-fog">Official</dt>
              <dd className="mt-1">From Kefir: Steam news posts, the store page or other announcements, with a link.</dd>
            </div>
            <div className="border-l-2 border-line-strong pl-4">
              <dt className="font-bold text-fog">Community info (unverified)</dt>
              <dd className="mt-1">
                Taken from community sources such as wikis and datamines, and not yet checked in-game. The source is
                listed, and the label changes once I&apos;ve confirmed it.
              </dd>
            </div>
          </dl>
          <p className="mt-3">
            Numbers that aren&apos;t public, like player counts per region or per server, aren&apos;t guessed at or
            scraped. If something isn&apos;t known, the page says so.
          </p>
        </section>

        <section>
          <h2 className={h2}>Images</h2>
          <p>
            Screenshots are my own. Item icons are cutouts from robrun-wiki.com, used with permission; the icons
            themselves are © Kefir. Maps and diagrams are drawn for this site.
          </p>
        </section>

        <section>
          <h2 className={h2}>Contact and policies</h2>
          <p>
            The contact form, privacy policy and terms of use are only available in Japanese for now:{' '}
            <a href="/contact" hrefLang="ja" className="text-lamp underline">
              contact
            </a>
            ,{' '}
            <a href="/privacy" hrefLang="ja" className="text-lamp underline">
              privacy policy
            </a>
            ,{' '}
            <a href="/terms" hrefLang="ja" className="text-lamp underline">
              terms
            </a>
            . The site uses Google Analytics to count visits. Messages in English are fine.
          </p>
        </section>
      </div>
    </main>
  );
}
