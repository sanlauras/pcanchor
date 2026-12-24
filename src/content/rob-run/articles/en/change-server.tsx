import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import { REGION_SCHEDULES, SOURCES } from '../../facts';

/*
 * 英語の記事「サーバーの変え方」（2026-12-11）。日本語の記事（../change-server.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの。
 * 手順と、消えるもの・残るものは運営者がゲーム内で確かめた（確認済み・2026-12-09）。画像は日本語の記事と同じ。
 * 公式のお知らせの英語の言い方（surrender・jail time）に合わせ、文そのものは写さない。
 */

const CHECKED = '2026-12-09';
const UPDATED = '2026-12-25';

const NEWS = {
  faq1113: {
    title: 'Official post: "ROB RUN: Answering Your Most Frequently Asked Questions" (Nov 13, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1849192144187218',
    checkedAt: CHECKED,
  },
  patch1120: {
    title: 'Official post: "Patch Notes" (Nov 20, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1849827110432538',
    checkedAt: CHECKED,
  },
  update1204: {
    title: 'Official post: "Update" (Dec 4, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1851095567578528',
    checkedAt: CHECKED,
  },
  update1218: {
    title: 'Official post: "Update" (Dec 18, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1852363463737177',
    checkedAt: '2026-12-18',
  },
};

const meta: RobRunArticle = {
  slug: 'change-server',
  section: 'guides',
  title: 'How to change servers in ROB RUN, and what you lose',
  summary: 'Surrender, go to prison and pick a new server when you escape. Your cars, properties, land and bank money stay behind',
  description:
    "How to switch servers in ROB RUN, step by step with screenshots. There's no menu option: you surrender to the feds, go to prison and pick a server when you escape. Possessions, vehicles, properties, land and your bank balance are confiscated, Shipments unlocks reset, and your jail time carries over.",
  publishedAt: CHECKED,
  updatedAt: UPDATED,
  status: 'published',
  sources: [NEWS.faq1113, NEWS.patch1120, NEWS.update1204, NEWS.update1218, SOURCES.schedule, SOURCES.update1201],
  gameVersion: '0.7.2.4073',
  image: '/rob-run/guides/change-server/prison.webp',
  ogImage: '/og/rob-run/change-server-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const IMG = '/rob-run/guides/change-server';

function Step({
  n,
  title,
  children,
  shots,
}: {
  n: number;
  title: string;
  children?: React.ReactNode;
  shots: { src: string; alt: string }[];
}) {
  return (
    <li className="border-l-2 border-lamp pl-4">
      <h3 className="font-bold text-fog">
        <span className="mr-2 font-mono text-lamp">{n}</span>
        {title}
      </h3>
      {children && <div className="mt-1">{children}</div>}
      <div className={`mt-3 grid gap-2 ${shots.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {shots.map((s) => (
          <figure key={s.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${IMG}/${s.src}.webp`}
              alt={s.alt}
              width={1280}
              height={720}
              loading="lazy"
              className="w-full rounded border border-line"
            />
          </figure>
        ))}
      </div>
    </li>
  );
}

const LOST: { what: string; screen?: string; result: string; keeps?: boolean }[] = [
  { what: 'Items you carry', screen: 'Possessions', result: 'Confiscated' },
  { what: 'Cars', screen: 'Vehicles', result: 'Confiscated' },
  { what: 'Houses and buildings', screen: 'Properties', result: 'Confiscated' },
  { what: 'Bank money', screen: 'Bank Account', result: 'Confiscated' },
  { what: 'Land', screen: 'Land ownership', result: 'Confiscated' },
  { what: 'Shipments unlocks', result: 'Start over' },
  { what: 'Jail time', result: 'Carries over', keeps: true },
];

function Body() {
  return (
    <>
      <p>
        ROB RUN has no option to switch servers mid-game. To move, you get yourself arrested on purpose (surrender), go to
        prison, and choose a new server when you break out. Kefir admitted in a Nov 13 post that having to surrender and go
        back to prison is a hassle, and said they plan to make switching easier.
      </p>
      <p className="mt-3">
        The screenshots are from a video I recorded while switching servers on Dec 9, 2026 (game version 0.7.2.4073). Names
        and chat are blurred.
      </p>

      <h2 id="steps" className={h2}>Step by step</h2>
      <ol className="space-y-10">
        <Step
          n={1}
          title="Head out to the EXIT ZONE"
          shots={[{ src: 'exit-zone', alt: 'EXIT ZONE text shown past the edge of the map' }]}
        >
          The EXIT ZONE is everything past the map border. I drove out from my plot in Highlands. Once you cross it, you
          switch to the global map.
        </Step>
        <Step
          n={2}
          title="Pick PRISON on the global map and hit SURRENDER TO FEDS"
          shots={[{ src: 'prison', alt: 'Global map with PRISON selected and a red SURRENDER TO FEDS button' }]}
        >
          The prison description warns that coming here costs you everything you own. The red button is the surrender.
        </Step>
        <Step
          n={3}
          title="Confirm"
          shots={[{ src: 'surrender', alt: 'SURRENDER TO FEDS confirmation screen' }]}
        >
          The confirmation says everything you own in your current state (server) will be confiscated and you&apos;ll get
          jail time. There&apos;s no going back after this.
        </Step>
        <Step
          n={4}
          title="Read the COURT RULING and hit ACCEPT"
          shots={[{ src: 'court', alt: 'Court ruling screen listing confiscated items and a 40 YEARS sentence' }]}
        >
          The CONFISCATED column lists what you lose on this server. A VOLUNTARY SURRENDER got me 40 years. After ACCEPT the
          TOTAL JAIL TIME shows up and you&apos;re moved into the prison.
        </Step>
        <Step
          n={5}
          title="Find something with the running-man icon"
          shots={[
            { src: 'toilet', alt: 'Cell toilet with an EXIT: Escape prompt' },
            { src: 'poster', alt: 'Wall poster with an EXIT: Escape prompt' },
          ]}
        >
          Walk up to the toilet in your cell or the poster on the wall and you&apos;ll get the running-man icon with EXIT
          (Escape). Press E to go to server selection.
        </Step>
        <Step
          n={6}
          title="Pick a server type, then a server, and CONFIRM"
          shots={[
            { src: 'server-type', alt: 'CHOOSE WHO TO ESCAPE WITH screen: FIRST-TIMERS, VETERANS, REPEAT OFFENDERS' },
            { src: 'server-list', alt: 'Server list with ID, NAME, FRIENDS ONLINE, POPULATION, SIZE and LIFETIME columns' },
          ]}
        >
          CHOOSE WHO TO ESCAPE WITH comes first: FIRST-TIMERS or VETERANS. In the server list, LIFETIME is how long that
          server has been up. Hit CONFIRM and you load in on the new server, right after your escape.
        </Step>
      </ol>
      <p className="mt-6 text-xs text-fog-mute">Verified in-game: steps checked on Dec 9, 2026 (version 0.7.2.4073).</p>

      <h2 id="lose-keep" className={h2}>What you lose and what you keep</h2>
      <p>
        Almost nothing comes with you. If you&apos;ve built a base or sunk a lot into Shipments on your current server, think
        it over before you go.
      </p>
      <table className="mt-4 w-full max-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 font-normal">On your old server</th>
            <th className="py-2 font-normal">On the court screen</th>
            <th className="py-2 font-normal">After switching</th>
          </tr>
        </thead>
        <tbody>
          {LOST.map((r) => (
            <tr key={r.what} className="border-b border-line-soft">
              <td className="py-2 text-fog">{r.what}</td>
              <td className="py-2 font-mono text-xs text-fog-mute">{r.screen ?? '—'}</td>
              <td className={`py-2 ${r.keeps ? 'text-lamp' : 'text-fog-dim'}`}>{r.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fog-mute">
        The five confiscated rows are as shown on the court screen. Shipments and jail time: verified in-game (Dec 9, 2026).
      </p>
      <p className="mt-4">
        Jail time is capped, too. Per Kefir&apos;s Dec 4 post, the jail time you can stack up for progression on one server
        is limited to 40 years in total, and the daily 40-year limit stays as it was. Here&apos;s{' '}
        <Link href="/en/rob-run/items/jail-time" className="text-lamp underline">
          what each jail time total unlocks
        </Link>
        .
      </p>

      <h2 id="friends" className={h2}>Joining your friends&apos; server</h2>
      <p>
        The server list has a FRIENDS ONLINE column showing where your online friends are playing (official patch notes, Nov
        20, 2026). Tick Show only servers with friends at the top to filter the list down to those.
      </p>
      <p className="mt-3">
        You can also search the list by server ID. Your friend&apos;s ID is in the top-left corner of their global map, next
        to STATE (mine read US-01900, with the name PINE CERRO under it).
      </p>
      <p className="mt-3">
        One warning since the Dec 18 update: if you surrender while your base is raid blocked, what&apos;s inside can drop as
        loot, and its value won&apos;t count toward your jail time (official).
      </p>
      <p className="mt-3">
        There are two server regions, {REGION_SCHEDULES.map((r) => r.nameEn).join(' and ')} (official, Nov 4, 2026). The
        list shows the region and your ping at the top.
      </p>

      <h2 id="wipe" className={h2}>New servers and wipes</h2>
      <p>
        VETERANS needs 500+ years of jail time or $17.99+ spent in-game, plus a PC with TPM 2.0 and Secure Boot turned on
        (as shown on the screen). The
        <Link href="/en/rob-run/tools/wipe" className="mx-1 text-lamp underline">
          wipe countdown
        </Link>
        shows when new servers open and how long your current one has left, in your local time. If you&apos;re switching
        anyway, a server with a short LIFETIME gives you the most time before the next wipe.
      </p>

      <p className="mt-12 text-xs text-fog-mute">
        Kefir says server switching will get easier. If the steps change, I&apos;ll rewrite this.
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
