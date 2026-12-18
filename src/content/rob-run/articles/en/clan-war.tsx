import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import { SOURCES } from '../../facts';

/*
 * 英語の記事「クラン戦のやり方」（2026-12-19）。日本語の記事（../clan-war.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 確認済み・公式・コミュニティ情報の分け方、画像、確認日は日本語の記事と同じ。
 * 手がかりの動画は日本語の動画なので、英語版では「日本語の動画」と書いて、時刻のリンクだけ残す。
 */

const CHECKED = '2026-12-14';

const SHOT_DATE = '2026-12-15';
const SHOT_VERSION = '0.7.3.4079';

const VIDEO_URL = 'https://www.youtube.com/watch?v=8UFrnG5lg9Y';

const NEWS = {
  globalMap: {
    title: 'Official post: "ROB RUN: Global Map" (Sep 24, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1844751498222037',
    checkedAt: CHECKED,
  },
  pyramid: {
    title: 'Official post: "ROB RUN\'s Power Pyramid: From a Hobo to the Shadow Governor" (Oct 28, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1847920302231404',
    checkedAt: CHECKED,
  },
  video: {
    title: 'YouTube video by ドパガキよしぴ on taking over Looty Bay businesses (Japanese, Dec 11, 2026)',
    url: VIDEO_URL,
    checkedAt: CHECKED,
  },
};

const meta: RobRunArticle = {
  slug: 'clan-war',
  section: 'guides',
  title: 'How clan wars work in ROB RUN: claiming a business and the 3v3 fight',
  summary: 'Claim a business with clan funds, wait for the sit-down, win the 3v3, get paid every 3 hours',
  description:
    'How to take over a Looty Bay business with your clan in ROB RUN: getting laundered money into Clan Balance, claiming from the sign out front, the 3v3 fight, and the payout every 3 hours. Solo clans can claim too.',
  publishedAt: SHOT_DATE,
  updatedAt: '2026-12-19',
  status: 'published',
  sources: [SOURCES.faq, NEWS.globalMap, NEWS.pyramid, NEWS.video],
  image: '/rob-run/guides/clan-war/business.webp',
  ogImage: '/og/rob-run/clan-war-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';

type Level = 'verified' | 'official' | 'community';

function Basis({ level, children }: { level: Level; children: React.ReactNode }) {
  const label = { verified: 'Verified', official: 'Official', community: 'Community, unverified' }[level];
  const tone = {
    verified: 'border-lamp text-lamp',
    official: 'border-line-strong text-fog-dim',
    community: 'border-line-strong text-fog-mute border-dashed',
  }[level];
  return (
    <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-fog-mute">
      <span className={`shrink-0 rounded-sm border px-1.5 py-px ${tone}`}>{label}</span>
      <span>{children}</span>
    </p>
  );
}

const VERIFIED_NOTE = `Checked in-game myself (${CHECKED}; didn't note the game version).`;

function At({ t, label }: { t: number; label: string }) {
  return (
    <a href={`${VIDEO_URL}&t=${t}s`} target="_blank" rel="noopener noreferrer" className="text-lamp underline">
      {label}
    </a>
  );
}

const FLOW: { where: string; what: string }[] = [
  { where: 'Bank', what: 'Open your own bank account' },
  { where: 'House', what: 'Wash money at the laundering desk' },
  { where: 'Your account', what: 'Clean money lands here' },
  { where: 'Clan screen', what: 'Move it into Clan Balance' },
  { where: 'Business in Looty Bay', what: 'Claim it from the sign, wait out the timer, fight 3v3' },
  { where: 'Clan Balance', what: 'The business pays out every 3 hours' },
];

function Flow() {
  return (
    <ol className="mt-4 max-w-[560px]">
      {FLOW.map((s, i) => (
        <li key={s.where} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0">
          {i < FLOW.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-[0.95rem] w-px bg-line-strong" />}
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-lamp font-mono text-xs text-lamp">
            {i + 1}
          </span>
          <div className="pt-0.5">
            <p className="text-sm font-bold text-fog">{s.where}</p>
            <p className="text-sm text-fog-dim">{s.what}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Body() {
  return (
    <>
      <p>
        Clan wars in ROB RUN are fights over who owns the businesses in Looty Bay: convenience stores, the jewelry store,
        the strip club and so on. Whichever clan holds a business gets paid on a timer. People also just call it turf.
      </p>
      <figure className="mt-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/rob-run/guides/clan-war/business.webp"
          alt="CONTROL OVER BUSINESSES screen for a convenience store: 3V3, profit per hour and the claim requirements"
          width={1280}
          height={366}
          fetchPriority="high"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          The screen you get from the sign outside a business (convenience store, {SHOT_DATE}). This is where you claim it.
        </figcaption>
      </figure>
      <p className="mt-3">
        I picked up how this works from a Japanese YouTube video (Dec 11), then claimed and fought for a store myself.
        Each section is tagged with whether I checked it in-game or only saw it in the video.
      </p>

      <h2 id="flow" className={h2}>The short version</h2>
      <p>
        Claims are paid from clan funds, not your own pocket, so it all starts with getting laundered money into the clan.
      </p>
      <Flow />
      <Basis level="verified">{VERIFIED_NOTE}</Basis>

      <h2 id="funds" className={h2}>Get money into the clan first</h2>
      <p>
        You need your own bank account before anything else (see{' '}
        <Link href="/en/rob-run/guides/bank-account" className="text-lamp underline">
          how to open a bank account
        </Link>
        ); without one, washed money has nowhere to go. Once it&apos;s open, launder cash at the desk in your house and send
        it to your account. Then open the clan screen and put money into Clan Balance at the bottom of the first page.
        That balance is what you claim businesses with.
      </p>
      <p className="mt-3">Laundering takes a while, so if you&apos;re planning to claim later, get the desk running early.</p>
      <Basis level="verified">{VERIFIED_NOTE}</Basis>

      <h2 id="apply" className={h2}>Claiming from the sign out front</h2>
      <ol className="space-y-10">
        <li className="border-l-2 border-lamp pl-4">
          <h3 className="font-bold text-fog">
            <span className="mr-2 font-mono text-lamp">1</span>Zoom in on the map to find the business icons
          </h3>
          <p className="mt-1">
            Businesses don&apos;t show on the zoomed-out Looty Bay map. Zoom in and their icons appear: a gem, a bottle, a
            pistol and so on. Below is the area around Sunny Beach. Any building with an icon is a business you can fight
            over.
          </p>
          <figure className="mt-3 max-w-[420px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rob-run/guides/clan-war/map-zoom.webp"
              alt="Looty Bay map zoomed in around Sunny Beach showing business icons: gem, bottle, backpack, pistol, pills"
              width={772}
              height={837}
              loading="lazy"
              className="w-full rounded border border-line"
            />
          </figure>
        </li>
        <li className="border-l-2 border-lamp pl-4">
          <h3 className="font-bold text-fog">
            <span className="mr-2 font-mono text-lamp">2</span>Interact with the SMALL BUSINESS PROPERTY sign
          </h3>
          <p className="mt-1">
            Out front there&apos;s a SMALL BUSINESS PROPERTY sign with a briefcase icon floating over it. Walk up and
            interact to open that business&apos;s screen.
          </p>
          <figure className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rob-run/guides/clan-war/sign.webp"
              alt="SMALL BUSINESS PROPERTY sign in front of a store with a briefcase icon above it"
              width={1280}
              height={720}
              loading="lazy"
              className="w-full rounded border border-line"
            />
          </figure>
        </li>
        <li className="border-l-2 border-lamp pl-4">
          <h3 className="font-bold text-fog">
            <span className="mr-2 font-mono text-lamp">3</span>Check the requirements on CONTROL OVER BUSINESSES
          </h3>
          <figure className="mt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rob-run/guides/clan-war/business.webp"
              alt="CONTROL OVER BUSINESSES screen: BUSINESS CONVENIENCE STORE, 3V3, Profit per hour +$83.333, three claim requirements, the CLAIM button and the sit-down timer"
              width={1280}
              height={366}
              loading="lazy"
              className="w-full rounded border border-line"
            />
            <figcaption className="mt-1.5 text-xs text-fog-mute">From the sign at a convenience store.</figcaption>
          </figure>
        </li>
      </ol>
      <p className="mt-4 text-xs text-fog-mute">
        All my screenshots ({SHOT_DATE}, version {SHOT_VERSION}). Names, chat and the Windows overlay are blurred.
      </p>
      <p className="mt-4">The right side of the screen lists what you need. For that convenience store:</p>
      <dl className="mt-3 grid max-w-[600px] grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-fog-mute">Fight size</dt>
        <dd className="text-fog">3V3</dd>
        <dt className="text-fog-mute">Current owner</dt>
        <dd className="text-fog">Top right. Here it was No Controlling Clan</dd>
        <dt className="text-fog-mute">Income</dt>
        <dd className="text-fog">Profit per hour +$83,333</dd>
        <dt className="text-fog-mute">To claim</dt>
        <dd className="text-fog">Be in a clan, be Officer rank or higher, and have at least $50,000 in Clan Balance</dd>
      </dl>
      <p className="mt-4">
        Meet those and hit CLAIM. If another clan already owns the place, you&apos;ll be fighting them. &quot;Sit-down for
        property in&quot; next to CLAIM is the countdown to the next sit-down.
      </p>
      <p className="mt-3">
        The in-game text explains the sit-down as the bosses picking which two clans fight, with the bigger offer getting
        picked. If another clan claimed the same business, whoever put in more gets to attack. Going in with the bare
        minimum can get you outbid.
      </p>
      <Basis level="verified">
        {VERIFIED_NOTE} The numbers on screen are for that convenience store on {SHOT_DATE} and differ between businesses.
      </Basis>

      <h2 id="fight" className={h2}>Small businesses are 3v3</h2>
      <p>
        Businesses come in small, medium and large, and small ones like the convenience store are 3v3. The fight opens once
        the sit-down timer hits zero, so time your claim so the timer runs out when your squad is actually online.
      </p>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-[minmax(0,342px)_minmax(0,1fr)]">
        <figure className="max-w-[342px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/rob-run/guides/clan-war/countdown.webp"
            alt="Just before the attack starts: a green boundary up the road, a big 2 in the middle of the screen and a red marker"
            width={342}
            height={232}
            loading="lazy"
            className="w-full rounded border border-line"
          />
          <figcaption className="mt-1.5 text-xs text-fog-mute">Screenshot from a friend (used with permission).</figcaption>
        </figure>
        <p>
          When it&apos;s time, a green boundary goes up around the business and a countdown appears in the middle of the
          screen. This one was taken while driving over, at &quot;2&quot;. The red marker points at the business.
        </p>
      </div>
      <p className="mt-3">I haven&apos;t checked how many players medium and large fights are (unknown).</p>
      <Basis level="verified">{VERIFIED_NOTE} Medium and large team sizes unknown.</Basis>

      <h2 id="income" className={h2}>What a business pays</h2>
      <p>
        A business you hold pays into Clan Balance every 3 hours. The figure on the business screen is per hour (Profit per
        hour).
      </p>
      <Basis level="verified">The 3-hour payout: {VERIFIED_NOTE}</Basis>
      <p className="mt-4">
        For a sense of scale, in the video three businesses were paying 160k, 160k and 80k at the time (
        <At t={62} label="1:02" />
        ). It also says controlling a big area of the map adds a bonus on top depending on its level. These numbers will
        vary by business, server and time, and I haven&apos;t checked them myself.
      </p>
      <Basis level="community">Source: the Japanese video (Dec 11, 2026) at 1:02 and 1:11. Checked {CHECKED}.</Basis>
      <p className="mt-4">
        Kefir&apos;s own posts say a clan that controls a district gets a cut of the tax paid by landowners there, and
        whoever holds the central district taxes the whole map. The video&apos;s &quot;area bonus&quot; is probably that.
      </p>
      <Basis level="official">
        Official posts &quot;Global Map&quot; (Sep 24, 2026) and &quot;Power Pyramid&quot; (Oct 28, 2026). Checked {CHECKED}.
      </Basis>

      <h2 id="solo" className={h2}>You can claim solo</h2>
      <p>
        You can make a one-person clan, and a one-person clan can claim businesses. As long as nobody comes to take it, the
        money keeps coming in.
      </p>
      <Basis level="verified">{VERIFIED_NOTE}</Basis>
      <p className="mt-4">
        Holding it alone against a full three-stack is another story. The video&apos;s advice is basically: only try this
        on a server with no active clans around.
      </p>
      <Basis level="community">Source: the Japanese video, 1:28 to 1:56. Checked {CHECKED}.</Basis>

      <h2 id="clan-rules" className={h2}>Clan basics</h2>
      <p>
        Clans cap at 100 members. A clan only exists on its server, and you can switch clans mid-wipe. Kefir has said
        cross-server clans might change later.
      </p>
      <Basis level="official">Official post &quot;Frequently Asked Questions&quot; (Oct 2, 2026). Checked {CHECKED}.</Basis>

      <h2 id="video" className={h2}>Watching a real 3v3</h2>
      <p>
        From <At t={257} label="4:17" /> the video has a full 3v3 with a clan called Apocalypse attacking a business. The
        defenders split between inside and the roof; the attackers pick off the two outside first, then push in. It also
        points out that the enemy count shows up top left a little after the fight starts (
        <At t={285} label="4:45" />
        ). The commentary is in Japanese, but the fight itself is easy to follow.
      </p>
      <Basis level="community">Source: the Japanese video, 4:17 to 8:56. Checked {CHECKED}.</Basis>

      <p className="mt-12 text-xs text-fog-mute">
        Minimum bids, timers per business and medium/large team sizes will go in here as I check them.
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
