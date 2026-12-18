import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';
import { SHIPMENT_BY_ID, shipmentImage } from '../../shipments';
import { ITEM_IMAGE_CREDIT_EN, itemImage } from '../../collections';
import { XPost } from '@/components/rob-run/XPost';

/*
 * 英語の記事「ジャマーの入手場所と使い方」（2026-12-19）。日本語の記事（../jammer.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 札・出典・確認日・画像は日本語の記事と同じ。英語版は検索に載せないので、FAQPage の構造化データは付けない。
 * 日本語向けの「ランボ」の呼び名の説明は、英語圏の呼び方（Lambo）に合わせて書き直した。
 */
const X_COLT = 'https://x.com/ColttGG/status/2132735404822433861';

const CHECKED = '2026-12-18';
const VERIFIED = '2026-12-18';
const VERSION = '0.7.3.4079';
const SCREEN_CHECKED = '2026-12-18';
const IMG = '/rob-run/guides/jammer';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  newsFaq2: o('Official post: "FAQ" (Nov 13, 2026)', `${NEWS}1849192144187218`),
  newsFirst: o('Official post: "First Changes & Server Schedule" (Nov 4, 2026)', `${NEWS}1848557880479055`),
  helpWipe: o(
    'Kefir help: "What is the Federal Raid (Wipe)?"',
    'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1346-what-is-the-federal-raid-wipe/',
  ),
  gamesgg: c(
    'games.gg: "How to steal the Buletti at the Grand Hotel" (updated Dec 12, 2026)',
    'https://games.gg/rob-run/guides/how-to-steal-buletti-grand-hotel-rob-run/',
  ),
  tpose: c('T-Pose Gaming: "ROB RUN Jammer" (updated Dec 6, 2026)', 'https://tposegaming.com/rob-run-jammer/'),
  deputy: c('Gaming Deputy: "Rob Run: obtenir un jammer" (Nov 20, 2026, French)', 'https://www.gamingdeputy.com/france/rob-run-obtenir-jammer/'),
  wiki: c('robrun-wiki.com: "Jammer" (from robrun.info data)', 'https://robrun-wiki.com/en/wiki/gadgets/jammer/'),
  timesaver: c('timesaver.gg: "ROB RUN Lambo Heist" (updated Dec 8, 2026)', 'https://timesaver.gg/blog/rob-run-lambo-heist'),
  colt: c('@ColttGG on X (Dec 15, 2026, clip of finding a jammer)', X_COLT),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'jammer',
  section: 'guides',
  title: 'ROB RUN Jammer: where to find it and how to steal the Lambo (Buletti) at the Grand Hotel',
  summary: "You can't buy a Jammer. Plug it into the lobby console at the Grand Hotel and the Buletti on display is yours",
  description:
    "Where the Jammer drops in ROB RUN (bank vault reports, what raises the odds), how the Grand Hotel Buletti Soltempra heist works step by step, and the key and skin you get. Official info and unverified community reports are labelled separately.",
  publishedAt: CHECKED,
  updatedAt: '2026-12-19',
  status: 'published',
  gameVersion: VERSION,
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/jammer-cover.jpg',
  sources: Object.values(SRC),
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

type Basis = 'checked' | 'official' | 'community' | 'unknown';

function Tag({ b }: { b: Basis }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (b === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>Verified</span>;
  if (b === 'official') return <span className={`${cls} border border-lamp text-lamp`}>Official</span>;
  if (b === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>Unknown</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>Community, unverified</span>;
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

function Shot({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${src}.webp`} alt={alt} width={1280} height={720} loading="lazy" className="w-full rounded border border-line" />
      {caption && <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>}
    </figure>
  );
}

const BULETTI = SHIPMENT_BY_ID.get('buletti_soltempra')!;
const LONGHORN_WILD = SHIPMENT_BY_ID.get('longhorn_wild')!;
const SCREEN_NOTE = <span className="text-fog-mute">Seen on my screen, {SCREEN_CHECKED}, version not noted</span>;

function FactTable() {
  const rows: { name: string; v: React.ReactNode; b: Basis; src?: React.ReactNode }[] = [
    {
      name: 'Needed for',
      v: 'Stealing the Buletti at the Grand Hotel',
      b: 'official',
      src: <S s={SRC.newsFaq2}>official, Nov 13</S>,
    },
    { name: 'Rarity', v: 'Exotic', b: 'community', src: <S s={SRC.gamesgg}>games.gg</S> },
    { name: 'Size', v: '1×1', b: 'community', src: <S s={SRC.gamesgg}>games.gg</S> },
    {
      name: 'How to get one',
      v: 'Loot only. Not in shops, Shipments research or Lenny’s barter',
      b: 'community',
      src: (
        <>
          <S s={SRC.gamesgg}>games.gg</S>, <S s={SRC.tpose}>T-Pose Gaming</S>
        </>
      ),
    },
    {
      name: 'Reported drop spot',
      v: 'Safes in the Looty Bay bank vault (the Mini Drill ones)',
      b: 'community',
      src: (
        <>
          <S s={SRC.timesaver}>timesaver.gg</S>, <S s={SRC.gamesgg}>games.gg</S>
        </>
      ),
    },
    { name: 'Drop chance', v: 'Unknown', b: 'unknown' },
    {
      name: 'Better odds when',
      v: 'Your Notoriety is high; best at max',
      b: 'community',
      src: <S s={SRC.wiki}>robrun-wiki.com</S>,
    },
    {
      name: 'Sell price',
      v: `${money(64000)} (reportedly ${money(96000)} at Notoriety 5; that part's unverified)`,
      b: 'checked',
      src: (
        <>
          {SCREEN_NOTE}. Lead: <S s={SRC.gamesgg}>games.gg</S>, <S s={SRC.tpose}>T-Pose Gaming</S>
        </>
      ),
    },
    { name: 'Consumed on use?', v: 'Unknown', b: 'unknown' },
    {
      name: 'Buletti key sell price',
      v: money(4000000),
      b: 'checked',
      src: (
        <>
          {SCREEN_NOTE}. Lead: <S s={SRC.gamesgg}>games.gg</S>
        </>
      ),
    },
    {
      name: 'Buletti from the shop',
      v: `${money(BULETTI.research)} research + ${money(BULETTI.price)} to buy (after researching ${LONGHORN_WILD.en})`,
      b: 'checked',
      src: (
        <Link href="/en/rob-run/tools/shipments" className="text-fog-dim underline hover:text-fog">
          Shipments costs
        </Link>
      ),
    },
    {
      name: 'Buletti cargo',
      v: "Can't carry shipment cargo",
      b: 'official',
      src: <S s={SRC.newsFirst}>official, Nov 4</S>,
    },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal" />
            <th className="px-2 py-2 font-normal">Value</th>
            <th className="py-2 pl-2 font-normal">Status and source</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line-soft align-top">
              <th className="py-2 pr-3 text-left font-normal text-fog">{r.name}</th>
              <td className="px-2 py-2 text-fog">{r.v}</td>
              <td className="py-2 pl-2">
                <span className="flex flex-col items-start gap-1">
                  <Tag b={r.b} />
                  {r.src && <span className="text-xs">{r.src}</span>}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Steps() {
  const steps: { t: React.ReactNode; b: Basis }[] = [
    {
      t: (
        <>
          Have a getaway car ready and clear a 2×2 space in your bag. You don&apos;t drive the Buletti away; it goes into
          your bag as a key (<S s={SRC.gamesgg}>games.gg</S>).
        </>
      ),
      b: 'community',
    },
    {
      t: (
        <>
          Go into the Grand Hotel at Sunny Beach. The Buletti is on a round red platform in the lobby. The hotel is marked on
          my{' '}
          <Link href="/en/rob-run/tools/keys" className={link}>
            keys and safes map
          </Link>
          .
        </>
      ),
      b: 'checked',
    },
    {
      t: (
        <>
          Next to the platform is a console (SECURITY SYSTEM, STATUS: PROTECTED). Walk up and you get &quot;BULETTI SOLTEMPRA
          / Breach Console&quot; with &quot;Available to a Criminal&quot; in red, so you need your mask on. Put it on with the
          BECOME A CRIMINAL key at the bottom of the screen (F by default).
        </>
      ),
      b: 'checked',
    },
    {
      t: (
        <>
          Pick Breach Console and attach the Jammer. The number in brackets is how many Jammers you&apos;re carrying (mine
          said 0). Attaching takes about 3 seconds, then the breach runs for up to about a minute (
          <S s={SRC.gamesgg}>games.gg</S>).
        </>
      ),
      b: 'community',
    },
    {
      t: (
        <>
          The moment you start, the whole city gets &quot;Attention! Exhibition car is being stolen from the hotel!&quot;. If
          a cop pulls the Jammer off while you wait, the heist fails (<S s={SRC.gamesgg}>games.gg</S>).
        </>
      ),
      b: 'community',
    },
    {
      t: (
        <>
          When the breach finishes, hold &quot;Steal&quot; at the car. The key drops into your bag and the city gets
          &quot;Attention! Exhibition car stolen!&quot;. Now lose the cops (<S s={SRC.gamesgg}>games.gg</S>,{' '}
          <S s={SRC.tpose}>T-Pose Gaming</S>).
        </>
      ),
      b: 'community',
    },
  ];
  return (
    <>
      <ol className="mt-3 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-2">
            <span className="font-mono text-lamp">{i + 1}.</span>
            <span>
              {s.t}
              <span className="ml-2 align-middle">
                <Tag b={s.b} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-fog-mute">
        The verified steps are what I saw myself at the lobby display and console ({VERIFIED}, version {VERSION}). I
        don&apos;t have a Jammer, so nothing past attaching it is checked.
      </p>
    </>
  );
}

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Where do you get a Jammer?',
    a: "You can't buy one; it's loot only. Most reports have it coming out of the safes in the Looty Bay bank vault (the ones you open with a Mini Drill). Higher Notoriety reportedly helps, but nobody knows the actual odds. (All community info, unverified.)",
  },
  {
    q: 'What is the Jammer for?',
    a: "Stealing the Buletti Soltempra (the Lambo) on display in the Grand Hotel lobby. Kefir said so in the November 13, 2026 FAQ (official).",
  },
  {
    q: 'What do you get for stealing the Buletti?',
    a: 'A Buletti Soltempra key (2×2) in your bag, plus the Conductor Tuning skin from the "Gone in 60 Seconds" achievement. I checked the key size and the achievement and skin names on my own screen.',
  },
  {
    q: 'Should I just sell the Jammer?',
    a: "It sells for $64,000 at the fence. The Buletti it lets you steal costs $12,000,000 to research and buy from the shop. If there's any chance you'll use it, keep it. (Prices checked on my own screen.)",
  },
  {
    q: 'Can a decoder or keycard do the same job?',
    a: "Reportedly not. The Grand Hotel keycard opens a hidden storeroom, which is a different thing from the display car (community info, unverified; I've checked myself that the storeroom has two big safes).",
  },
];

function Faq() {
  return (
    <>
      <h2 id="faq" className={h2}>
        FAQ
      </h2>
      <dl className="space-y-4">
        {FAQ.map((f) => (
          <div key={f.q}>
            <dt className="font-bold text-fog">{f.q}</dt>
            <dd className="mt-1">{f.a}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Hero() {
  return (
    <figure className="mb-8">
      <div className="relative overflow-hidden rounded border border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/hero.webp`}
          alt="Brown Buletti Soltempra on the round red platform in the Grand Hotel lobby"
          width={1280}
          height={578}
          className="block w-full"
        />
        <div className="flex items-center gap-3 border-t border-line bg-night-deep py-2 pr-4 pl-2 sm:absolute sm:bottom-4 sm:left-4 sm:rounded-sm sm:border sm:bg-night-deep/90">
          <div className="loot-mat rounded-sm border border-line p-1" data-rarity="exotic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={itemImage('jammer')} alt="Jammer icon" width={40} height={44} className="block h-9 w-auto sm:h-11" />
          </div>
          <p className="text-xs leading-snug sm:text-sm">
            <span className="block font-bold text-rarity-exotic">Jammer</span>
            <span className="block text-fog">is how you steal this Buletti</span>
          </p>
        </div>
      </div>
      <figcaption className="mt-1.5 text-xs text-fog-mute">
        The Buletti Soltempra on display in the Grand Hotel lobby (my screenshot, {VERIFIED}). {ITEM_IMAGE_CREDIT_EN}
      </figcaption>
    </figure>
  );
}

function Body() {
  return (
    <>
      <Hero />
      <div className="rounded border border-line bg-night-deep p-4 text-sm leading-relaxed">
        <p className="font-bold text-fog">Quick answers</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
          <li>The Jammer is what you need to steal the Buletti Soltempra on display at the Grand Hotel. Kefir has said this officially.</li>
          <li>
            It&apos;s reportedly loot only. Most finds come from the safes in the Looty Bay bank vault. Nobody knows the drop
            rate.{' '}
            <a href="#video" className={link}>
              Watch someone actually find one
            </a>
          </li>
          <li>
            Plug it into the lobby console, hold out for about a minute and you get the Buletti key and a skin, reportedly.
            The whole city gets pinged, so expect cops.
          </li>
        </ul>
        <p className="mt-3 text-xs text-fog-mute">
          I don&apos;t have a Jammer yet. I&apos;ve looked at the lobby display and the console in-game, and those parts are
          marked verified ({VERIFIED}, version {VERSION}). Things from Kefir&apos;s posts are marked official; things I only
          have from fan sites are marked community, unverified.
        </p>
      </div>

      <h2 id="about" className={h2}>
        What the Jammer is for
      </h2>
      <div className="mb-4 flex items-center gap-4">
        <div className="loot-mat rounded-sm border border-line p-2" data-rarity="exotic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={itemImage('jammer')} alt="Jammer icon: a small black device with red and light-blue screens" width={57} height={62} />
        </div>
        <p className="text-xs text-fog-mute">
          Jammer. Exotic, 1×1.
          <br />
          {ITEM_IMAGE_CREDIT_EN}
        </p>
      </div>
      <p>
        You use the Jammer to steal the Buletti Soltempra, the car on display in the Grand Hotel lobby. It&apos;s
        obviously modelled on a Lamborghini, so most people just call it the Lambo. Kefir brought it up in the Nov 13 FAQ as
        an example of rare loot people sell without realizing what it is: you need a Jammer to steal the Buletti at the
        Grand Hotel (<S s={SRC.newsFaq2}>official, Nov 13</S>). In the same answer they said they&apos;d look at making item
        uses clearer and making it harder to sell things by mistake.
      </p>
      <p className="mt-3">
        So: if you find one, don&apos;t sell it to the fence. It&apos;s {money(64000)} (checked on my own screen,{' '}
        {SCREEN_CHECKED}), and the Buletti key it gets you reportedly sells for dozens of times that.
      </p>
      <FactTable />

      <h2 id="where" className={h2}>
        Where to find a Jammer
      </h2>
      <p>
        Nobody has found a shop that sells it. It isn&apos;t on the Black Market, it isn&apos;t in the Shipments research tree
        on Lenny&apos;s laptop, and it isn&apos;t in my{' '}
        <Link href="/en/rob-run/tools/shipments" className={link}>
          Shipments cost tool
        </Link>
        . Fan sites agree it&apos;s loot only.
      </p>
      <p className="mt-3">
        Where exactly it drops is where they disagree. games.gg says it can come out of safes, cabinets or cargo with no fixed
        spot, and gives an example from a safe in the Looty Bay bank vault (the Mini Drill kind) (
        <S s={SRC.gamesgg}>games.gg</S>). T-Pose Gaming says the drop location hasn&apos;t been confirmed (
        <S s={SRC.tpose}>T-Pose Gaming</S>). Gaming Deputy notes that Kefir hasn&apos;t said where it spawns (
        <S s={SRC.deputy}>Gaming Deputy</S>). robrun-wiki.com, going off game data pulled by robrun.info, says it&apos;s a very
        rare loot drop that&apos;s most likely at max Notoriety (<S s={SRC.wiki}>robrun-wiki.com</S>).
      </p>
      <p className="mt-3">
        The most concrete report is a player video from Dec 6: they cracked the bank vault, drilled the safes inside with Mini
        Drills, and one of them had a Jammer. The item description reportedly read &quot;Allows stealing the exhibit at the
        Grand Hotel.&quot; (<S s={SRC.timesaver}>timesaver.gg</S>, community, unverified). Other reports also seem to come
        mostly from the bank vault, so that&apos;s your best bet, though there&apos;s no saying it can&apos;t show up in other
        safes.
      </p>
      <p className="mt-3">
        No site gives an actual drop rate. My working summary: rare loot drop, better at high Notoriety, mostly reported from
        the bank vault, rate unknown. How many Mini Drills each building&apos;s safes take is on the{' '}
        <Link href="/en/rob-run/tools/keys" className={link}>
          keys and safes map
        </Link>
        .
      </p>
      <p className="mt-3">
        The hidden storeroom you open with the Grand Hotel keycard is a separate thing. It has two big safes inside, which
        I&apos;ve checked in-game (verified 2026-12-16). Keycards, decoders and the USB hacking tool reportedly can&apos;t stand
        in for a Jammer (<S s={SRC.gamesgg}>games.gg</S>, <S s={SRC.tpose}>T-Pose Gaming</S>).
      </p>

      <h2 id="video" className={h2}>
        A player who actually found one
      </h2>
      <p>
        On Dec 15, Colt (@ColttGG) posted that he found another Jammer at the bank after wiping the team that jumped him, at
        Notoriety level 1 (community, unverified). So it can drop at low Notoriety too.
      </p>
      <XPost
        url={X_COLT}
        author="@ColttGG"
        date="2026-12-15"
        note="Clip of the Jammer find. Official X embed; the video loads from X."
        lang="en"
      />

      <h2 id="steal" className={h2}>
        Stealing the Lambo (Buletti) at the Grand Hotel
      </h2>
      <Steps />
      <Shot
        src="console"
        alt="Console next to the Buletti platform showing BULETTI SOLTEMPRA, Breach Console (0) and Available to a Criminal"
        caption="Walking up to the console. No Jammer on me, so Breach Console shows (0). Without a mask on, Available to a Criminal shows in red."
      />
      <p className="mt-4">
        Since the whole city gets the alert, plan on player cops showing up. games.gg recommends filling your bag and picking
        an escape route before you start (<S s={SRC.gamesgg}>games.gg</S>). How much your wanted level goes up is unknown.
      </p>

      <h2 id="reward" className={h2}>
        What you get: the Buletti key and skin
      </h2>
      <p>
        Pull it off and a Buletti Soltempra key (2×2) goes into your bag. The key is the car, and it sells for{' '}
        {money(4000000)} (checked on my own screen, {SCREEN_CHECKED}; lead: <S s={SRC.gamesgg}>games.gg</S>).
      </p>
      <p className="mt-3">
        You also get a skin. Finishing the heist unlocks the &quot;Gone in 60 Seconds&quot; achievement and the Legendary
        Conductor Tuning paint job (achievement and skin names checked on my screen, {SCREEN_CHECKED}). Reportedly you
        don&apos;t get it if a cop stops you (<S s={SRC.gamesgg}>games.gg</S>, community, unverified).
      </p>
      <div className="mt-4 flex items-center gap-3 rounded border border-line p-3 text-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shipmentImage(BULETTI.id)} alt="" width={80} height={70} className="rounded-sm" />
        <p>
          Buying one instead means researching it in Shipments after the {LONGHORN_WILD.en} for {money(BULETTI.research)},
          then {money(BULETTI.price)} to buy (checked on my screen). Stealing it saves you{' '}
          {money(BULETTI.research + BULETTI.price)}.
        </p>
      </div>
      <p className="mt-4">
        robrun-wiki.com (via robrun.info) says the car is yours until the wipe and the paint job stays for good (
        <S s={SRC.wiki}>robrun-wiki.com</S>, community, unverified). Kefir&apos;s help center says cosmetics like clothing
        survive the wipe (<S s={SRC.helpWipe}>Kefir help</S>) but doesn&apos;t say whether Buletti paint counts. And since the
        Nov 4 update the Buletti can&apos;t carry shipment cargo, so it&apos;s no good for smuggling runs (
        <S s={SRC.newsFirst}>official, Nov 4</S>).
      </p>

      <Faq />

      <h2 id="unknown" className={h2}>
        Still unknown
      </h2>
      <p>
        Which containers the Jammer drops from and how often. Whether it gets used up. How much heat you pick up after the
        steal. Whether the paint job really survives a wipe. No site had a solid answer to any of these. I&apos;ll add them
        as I check them in-game.
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
