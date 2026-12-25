import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { SavedNote } from '@/components/rob-run/SavedNote';
import { SeasonNow } from '@/components/rob-run/SeasonNow';
import { WipeNow } from '@/components/rob-run/WipeNow';
import { WipeTool } from '@/components/rob-run/WipeTool';
import { REGION_SCHEDULES, SOURCES, sourceTitle, WIPE_CYCLE_DAYS } from '@/content/rob-run/facts';
import { toolJsonLd } from '@/content/rob-run/tools';
import { enDate } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';

export const metadata: Metadata = pageMetadata({
  title: 'When is the next ROB RUN wipe? New server and wipe countdown',
  description:
    "When new ROB RUN servers open and how long until the wipe, in your local time. Enter your server's LIFETIME and the countdown to its wipe shows on the home page too. Based on Kefir's daily schedule and the 7-day cycle.",
  path: '/en/rob-run/tools/wipe',
  lang: 'en',
});

/*
 * 英語版のワイプのツール（2026-12-11）。計算と出典は日本語版と同じ（src/content/rob-run/facts.ts）。
 * 時刻は見る人の時間帯。公式の書き方（5 PM UTC / 8 PM ET）も並べる。サーバーの種類の説明はゲーム画面の英語に合わせて書いた
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function WipePageEn() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/wipe', label: 'Wipe Countdown' },
        ]}
        extra={[toolJsonLd('wipe', 'en')]}
        lang="en"
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">Wipe Countdown</h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
          When new servers open and how long until the wipe, in your local time. Save your server&apos;s age here and the
          countdown to its wipe also shows on the home page.
        </p>
      </header>

      <div className="grid gap-8 py-8 wide:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="pick">
          <h2 id="pick" className={h2}>
            Set your server
          </h2>
          <SavedNote what="Your server details" />
          <WipeTool />
          <p className="mt-4 text-xs leading-relaxed text-fog-mute">
            What you enter is stored only in this browser and never sent anywhere.
          </p>
        </section>
        <div className="space-y-4">
          <WipeNow showToolLink={false} />
          <SeasonNow />
        </div>
      </div>

      <div className="max-w-[720px] space-y-10 pb-4 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>How it&apos;s calculated</h2>
          <p>
            Kefir&apos;s FAQ says each wipe cycle is {WIPE_CYCLE_DAYS} days &quot;at the moment&quot;. The LIFETIME in the
            server list, and the time shown when you load in, is how long the server has been up. This tool takes now minus
            that age as the moment the server opened, and shows {WIPE_CYCLE_DAYS} days later as the wipe.
          </p>
          <p className="mt-3">
            Kefir also says at least one new server opens in each region every day, at these times. The new server
            countdowns show these scheduled openings:
          </p>
          <ul className="my-3 space-y-1">
            {REGION_SCHEDULES.map((r) => (
              <li key={r.id} className="border-l-2 border-line-strong pl-3">
                {r.nameEn}: <span className="font-mono">{r.official.replace(/^.*— /, '')}</span>
              </li>
            ))}
          </ul>
          <p>
            8 PM ET follows US daylight saving, so in UTC it&apos;s 01:00 in winter and 00:00 in summer. The EU opening is
            17:00 UTC all year. On top of that, extra servers open whenever it&apos;s busy; when I looked at the server
            list on Dec 3, 2026, new ones were opening roughly every hour.
          </p>
        </section>

        <section>
          <h2 className={h2}>Server types</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              <span className="font-bold text-fog">First-Timers</span>: &quot;For those just starting out.&quot; No
              requirements.
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              <span className="font-bold text-fog">Veterans</span>: &quot;For those who already know how things work around
              here.&quot; Needs 500+ years of jail time or $17.99+ spent in-game, plus a PC with TPM 2.0 and Secure Boot
              enabled.
            </li>
            <li className="border-l-2 border-line pl-3 text-fog-mute">
              <span className="font-bold">Repeat Offenders</span>: &quot;For true kingpins with a formidable
              reputation.&quot; Requirements are hidden, and as of Dec 3, 2026 it&apos;s marked as in development and
              can&apos;t be picked.
            </li>
          </ul>
          <p className="mt-3 text-xs text-fog-mute">
            Verified in-game on the server type screen (Dec 3, 2026). The Veterans requirements also match Kefir&apos;s Dec
            1, 2026 post. Nothing suggests the wipe cycle differs by server type, so the calculation is the same for all of
            them.
          </p>
        </section>

        <section>
          <h2 className={h2}>What isn&apos;t known</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              Kefir hasn&apos;t said the wipe lands exactly {WIPE_CYCLE_DAYS} days after a server opens; that&apos;s worked
              out from the cycle and the server age. If the game says otherwise, trust the game.
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              The game shows server age in minutes (sometimes only days), so the times here are only as precise as that.
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              In the week daylight saving changes, the East US scheduled opening can look an hour off.
            </li>
          </ul>
        </section>

        <ToolFaq from="/rob-run/tools/wipe" lang="en" />


        <RelatedLinks from="/rob-run/tools/wipe" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            {[SOURCES.schedule, SOURCES.faq, SOURCES.update1201].map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
                  {sourceTitle(s, 'en')}
                </a>{' '}
                (official, checked {enDate(s.checkedAt)})
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
