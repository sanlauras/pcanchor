import type { Metadata } from 'next';
import { PlayersChart } from '@/components/rob-run/PlayersChart';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN player count history (Steam concurrent players)',
  description:
    'ROB RUN concurrent players across Steam, logged every 10 minutes, with 24-hour, 7-day and 30-day charts in your local time. Sudden drops are marked with a cause where one is known.',
  path: '/en/rob-run/tools/players',
  lang: 'en',
});

/* 英語版の同時接続の推移（2026-12-11）。記録は日本語版と同じ（workers/players）。グラフは見る人の時間帯で区切る */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function PlayersPageEn() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/players', label: 'Player Count History' },
        ]}
        extra={[toolJsonLd('players', 'en')]}
        lang="en"
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">Player Count History</h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
          How many people are playing ROB RUN on Steam, logged by this site every 10 minutes. Useful for seeing when your
          evening is busy or quiet, and how numbers move around wipes and weekends. Charts use your local time.
        </p>
      </header>

      <section aria-label="Chart" className="py-8">
        <PlayersChart />
      </section>

      <div className="max-w-[720px] space-y-10 pb-4 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>What the number is</h2>
          <p>
            It&apos;s Steam&apos;s own count of people running the game right now. The site calls the Steam Web API&apos;s
            GetNumberOfCurrentPlayers every 10 minutes and stores the result as is. It covers the whole world, EU and East
            US servers combined.
          </p>
          <p className="mt-3">
            As Steam notes, anyone playing without a connection to Steam isn&apos;t counted. When a check fails (a Steam
            hiccup, say), the gap is left empty and the line breaks there instead of being filled in.
          </p>
        </section>

        <section>
          <h2 className={h2}>The red marks</h2>
          <p>
            Any point where the count falls more than 30% below the previous hour&apos;s peak gets a red band and a number.
            The normal evening decline is never that steep, so a mark usually means people got dropped all at once: servers
            going down, an update rolling out, or Steam having problems.
          </p>
          <p className="mt-3">
            The count can&apos;t tell you why. If I&apos;ve confirmed the cause, that&apos;s shown; otherwise any official
            Kefir post on Steam from around the same time is listed. That only means it might be related, not that it&apos;s
            the confirmed cause. With neither, the mark says cause unknown.
          </p>
        </section>

        <section>
          <h2 className={h2}>What isn&apos;t here</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              Player counts per region (EU, East US) or per server. Neither Kefir nor Steam publishes them, and this site
              doesn&apos;t guess them or read them off game traffic.
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              Anything before this site started logging, so the launch peak isn&apos;t in here. Numbers from other
              sites&apos; charts aren&apos;t copied in either.
            </li>
          </ul>
        </section>

        <ToolFaq from="/rob-run/tools/players" lang="en" />


        <RelatedLinks from="/rob-run/tools/players" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Data source</h2>
          <p>
            Player counts come from the Steam Web API (
            <a
              href="https://partner.steamgames.com/doc/webapi/ISteamUserStats"
              target="_blank"
              rel="noopener"
              className="text-fog-dim underline hover:text-fog"
            >
              ISteamUserStats / GetNumberOfCurrentPlayers
            </a>
            ). Steam is a registered trademark of Valve Corporation. This is an unofficial site, not affiliated with Valve or
            Kefir.
          </p>
        </section>
      </div>
    </main>
  );
}
