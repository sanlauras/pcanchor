import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';
import { SHIPMENT_BY_ID } from '../../shipments';
import { STRUCTURES } from '../../decoder';

/*
 * 英語版のガイド「First Aid Cabinet」（2026-12-20 に下書き）。
 * 日本語の記事（../first-aid-cabinet.tsx）と同じ事実を英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 出典・札・確認日・画像は日本語の記事と同じ（画像は public/rob-run/guides/first-aid-cabinet/）
 */

const CHECKED = '2026-12-20';
const SHOT_DATE = '2026-12-20';
const VERSION = '0.7.4.4084';
const IMG = '/rob-run/guides/first-aid-cabinet';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });

const SRC = {
  newsBase: o('Steam news: "ROB RUN: Base Management" (2026-10-16)', `${NEWS}1846651706680688`),
  infoItem: c('robrun.info: "First Aid Cabinet"', 'https://robrun.info/items/first_aid_cabinet_1'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'first-aid-cabinet',
  section: 'guides',
  title: 'ROB RUN First Aid Cabinet: why you want one in every building before a raid',
  summary: 'More places to respawn. Put one in each building, with gear next to it',
  description:
    "How to use the First Aid Cabinet in ROB RUN. It heals you and lets you respawn next to it. If your only respawns are inside the house or at Lenny's Motel, a raid is hard to push back, so put one in every building with fighting gear beside it. Research cost, price and what's still unknown.",
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/first-aid-cabinet-cover.jpg',
  sources: Object.values(SRC),
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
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

function Shot({ src, alt, w, h, caption }: { src: string; alt: string; w: number; h: number; caption?: string }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={w}
        height={h}
        loading="lazy"
        className="h-auto rounded border border-line"
        style={{ width: '100%', maxWidth: w }}
      />
      {caption && <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>}
    </figure>
  );
}

function Hero() {
  return (
    <figure className="mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/hero.webp`}
        alt="The FIRST AID CABINET item card: a cardboard first aid box, heal and respawn in green, PRICE $15.000"
        width={1280}
        height={640}
        className="block w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">The First Aid Cabinet on the Black Market. The description says it lets you heal and respawn next to it.</figcaption>
    </figure>
  );
}

const CABINET = SHIPMENT_BY_ID.get('first_aid_cabinet_1')!;
const BUILDINGS = STRUCTURES.filter((s) => s.group === 'building');

const UNKNOWNS = [
  'How much it heals and how long until you can use it again',
  'How many you can put in one building (leaks say the unreleased mansion has 3 first aid kit slots)',
  "Whether you can still respawn at a building while its panel is being breached",
  'Whether raiders can break it or take it',
];

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <Hero />
      <p>
        The worst part of getting raided is figuring out where you come back from. Without any First Aid Cabinets, your only
        respawns are inside the house or at Lenny&apos;s Motel. The house is exactly where the raiders are waiting, and from the
        motel you&apos;re running all the way back. Either way, pushing them out gets a lot harder (verified, from my own raids).
      </p>
      <p className="mt-3">
        Put a First Aid Cabinet in your warehouse, grow room and the rest, and each of those becomes a respawn you can pick.
        That means you can come back in a building they aren&apos;t camping, regroup, and hit them from a side they don&apos;t
        expect. Raids got a lot more winnable for me once I did this (verified).
      </p>

      <h2 id="what" className={h2}>What it does</h2>
      <ul className="mt-2 space-y-2">
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>
            In-game description: a wall-mounted first aid cabinet that lets you heal and respawn next to it ({SHOT_DATE}, version{' '}
            {VERSION})
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>Walk up to it and you get FIRST AID CABINET with a Heal option on E</span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="community" />
          <span>
            Takes up 2×2 in your inventory (<S s={SRC.infoItem}>robrun.info</S>)
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>The building you put it in shows up as a respawn option when you die (tested myself)</span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="official" />
          <span>
            Every house starts with a first aid kit, and your base becomes an extra respawn point (
            <S s={SRC.newsBase}>official, Oct 16</S>). Mine hangs on the bedroom wall, and BEDROOM is one of my respawn options
          </span>
        </li>
      </ul>
      <Shot
        src="house"
        w={1280}
        h={720}
        alt="A white first aid cabinet on a bedroom wall with the FIRST AID CABINET and Heal prompt"
        caption="The one in my bedroom. Walk up and press E to heal."
      />

      <h2 id="get" className={h2}>How to get it</h2>
      <p>
        Research it under Shipments on Lenny&apos;s laptop and it shows up on the Black Market. Research is{' '}
        {money(CABINET.research)} and each one costs {money(CABINET.price)} (verified; the item card says PRICE $15.000 too). No prerequisite, so you can grab it as
        soon as you rent a plot. One per building means buying one per building.
      </p>
      <p className="mt-3 text-sm">
        Where it sits next to the other furniture:
        <Link href="/en/rob-run/tools/shipments" className="mx-1 text-lamp underline">
          Shipments research tree
        </Link>
      </p>

      <h2 id="place" className={h2}>How I set it up: every building, with gear next to it</h2>
      <p>
        Put one First Aid Cabinet in every building you own, and keep fighting gear right beside it (verified, it&apos;s how I
        run my base). Respawning empty-handed doesn&apos;t help much, so stash a gun and armor on a shelf in that building and
        you&apos;re back in the fight the moment you spawn.
      </p>
      <p className="mt-3">These are the buildings you can put on a plot. Every one you&apos;ve built is another respawn option.</p>
      <ul className="mt-2 flex flex-wrap gap-2 text-sm">
        {BUILDINGS.map((b) => (
          <li key={b.id} className="rounded border border-line px-2 py-0.5 text-fog">
            {b.en}
          </li>
        ))}
      </ul>
      <Shot
        src="structure"
        w={1280}
        h={720}
        alt="A First Aid Cabinet on the wall of a dark building, with the Heal prompt"
        caption="One I put up in another building. Heals the same as the one at home."
      />
      <p className="mt-3">
        When you die, the respawn screen lists every spot with a cabinet. Mine showed BEDROOM, GARAGE and RIGHT STRUCTURE, with
        LENNY&apos;S MOTEL at the bottom. There&apos;s a short wait before you can pick; that time it said 13 seconds (verified,{' '}
        {SHOT_DATE}).
      </p>
      <Shot
        src="respawn"
        w={1280}
        h={720}
        alt="FAIL! screen. Under Respawn point: buttons for BEDROOM, GARAGE, RIGHT STRUCTURE and LENNY'S MOTEL. Location selection will be available in 00:13"
        caption="Picking a respawn. The top three are spots with a cabinet."
      />
      <p className="mt-3">
        It&apos;s 2×2, so in a building already packed with workbenches and racks you&apos;ll need to clear a spot first{' '}
        <Tag b="community" />.
      </p>

      <h2 id="sell" className={h2}>Fence price</h2>
      <p>
        robrun.info works it out at {money(6000)} at notoriety 1 up to {money(9000)} at notoriety 5, and says itself that
        it hasn&apos;t checked this in game <Tag b="community" />.
      </p>

      <h2 id="unknown" className={h2}>Still unknown</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
        {UNKNOWNS.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        How raids work is in the
        <Link href="/en/rob-run/guides/house" className="mx-1 text-lamp underline">
          house guide
        </Link>
        , and the item that wipes a whole base is in the
        <Link href="/en/rob-run/guides/eviction-right" className="mx-1 text-lamp underline">
          Eviction Right guide
        </Link>
        . If you&apos;ve tested any of the above, let me know through the
        <a href="/contact" hrefLang="ja" className="mx-1 text-lamp underline">
          contact page
        </a>
        .
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
