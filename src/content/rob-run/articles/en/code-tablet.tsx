import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import { SHIPMENT_BY_ID } from '../../shipments';
import { VALUABLES } from '../../valuables';

/*
 * 英語版のガイド「Code Tablet を鍵なしで貯める場所」（2026-12-21 に下書き）。
 * 日本語の記事（../code-tablet.tsx）と同じ事実を英語のプレイヤー向けに書き直したもの（訳ではない）。画像も同じ
 * 英語の検索候補（2026-12-21）: rob run code tablet price / trade / sell price / use、glass cutter how to get / barter、egg price、gallery egg
 */

const CHECKED = '2026-12-21';
const SHOT_DATE = '2026-12-21';
const VERSION = '0.7.4.4084';
const IMG = '/rob-run/guides/code-tablet';

const meta: RobRunArticle = {
  slug: 'code-tablet',
  section: 'guides',
  title: 'ROB RUN Code Tablet: how to fill it with no keys, what it’s for, and the Glass Cutter trade',
  summary: 'A safe behind a painting you can break bare-handed. Server-hop it to a Glass Cutter and the gallery egg',
  description:
    'How to fill a Code Tablet in ROB RUN without keys or drills, and what to use it for. The house at the top middle of Loraine Hills hides a safe behind a painting that breaks bare-handed. Steps, price, and how to get a Glass Cutter for the Art Gallery egg (BIG EGG #53) by trading 3 full tablets.',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/code-tablet-cover.jpg',
  sources: [],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

function Verified() {
  return (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-lamp bg-lamp px-1.5 py-px text-[11px] leading-snug text-night-deep">
      Verified
    </span>
  );
}

function Shot({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="mt-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={1280}
        height={720}
        loading="lazy"
        className="h-auto w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>
    </figure>
  );
}

function Hero() {
  return (
    <figure className="mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/hero.webp`}
        alt="ROB RUN wall safe behind a painting in a Loraine Hills house, with the SAFE and Break prompt"
        width={1280}
        height={640}
        className="block w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">The safe behind the painting in the Loraine Hills house. No key, no drill: just Break on E.</figcaption>
    </figure>
  );
}

const TABLET = SHIPMENT_BY_ID.get('tablet_1_cumulative')!;
const EGG = VALUABLES.find((v) => v.id === 'big-egg-53')!;
const PAINTING = VALUABLES.find((v) => v.id === 'painting')!;
const FULL = 4;
const FOR_CUTTER = 3;

const UNKNOWNS = [
  'Why this safe needs no key or drill. It might get changed in an update',
  'How long before the same safe can be broken again on the same server',
  'What a full tablet sells for',
];

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <Hero />
      <p>
        Until now, filling a Code Tablet meant finding a green-key safe, or getting into a purple or gold key room and drilling
        the safe inside with a Mini Drill. Either way you were at the mercy of key drops.
      </p>
      <p className="mt-3">
        I found a safe in a Loraine Hills house that needs neither. Pull the painting off the wall, the safe is behind it, and
        Break on E opens it. Every break fills your tablet by one (verified, {SHOT_DATE}, version {VERSION}).
      </p>

      <h2 id="tablet" className={h2}>What the Code Tablet is and how to use it</h2>
      <p>
        The in-game text says it fills up as you crack safes in Looty Bay, and once it&apos;s full you can barter it or sell it for
        a good price. Mine was at 3/4 in the clip, so it&apos;s full after {FULL} safes (verified).
      </p>
      <p className="mt-3">
        So there are two uses: barter full tablets at Lenny&apos;s Motel (the Glass Cutter below), or sell them. At 3/4 the price
        read PRICE ~ {money(2000)} (verified).
      </p>
      <p className="mt-3">
        It only fills if you&apos;re carrying one. Research it under Shipments on Lenny&apos;s laptop ({money(TABLET.research)})
        and the Black Market sells it for {money(TABLET.price)} (verified). Where it sits in the tree:
        <Link href="/en/rob-run/tools/shipments" className="mx-1 text-lamp underline">
          Shipments research tree
        </Link>
      </p>

      <h2 id="where" className={h2}>Where the no-key safe is, and how to farm it</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5 marker:text-fog-mute">
        <li>
          Be a criminal first. The safe won&apos;t break otherwise <Verified />
        </li>
        <li>Head to Loraine Hills (the north district) and find the house at the top middle, the one with a helicopter and a pool in the yard. Map screenshot below</li>
        <li>Go into the room. If the resident is home, they just put their hands up</li>
        <li>
          Walk up to the painting on the wall (PAINTING) and hit E (Steal). Pull it down and the safe is right behind it. The
          painting goes in your bag <Verified />
        </li>
        <li>
          E on the safe (Break). No key, no drill. By now &quot;ALARM GOES OFF IN&quot; is counting down at the top of the screen. After that
          it plays out like any other robbery: cops are coming <Verified />
        </li>
        <li>&quot;Item filled&quot; means your tablet ticked up</li>
        <li>
          Get out, switch servers, and the same safe is there to break again. As many times as you like <Verified />. How to
          switch:
          <Link href="/en/rob-run/guides/change-server" className="mx-1 text-lamp underline">
            changing servers
          </Link>
        </li>
      </ol>
      <Shot
        src="painting"
        alt="Big painting on the wall with the PAINTING and Steal prompt, ALARM GOES OFF IN countdown above"
        caption="Pulling the painting down (STEALING...). The safe is behind it. The alarm countdown is already running."
      />
      <p className="mt-3 text-sm">
        The painting only fences for {money(PAINTING.price)} at notoriety 1, so it&apos;s not loot. You take it down to get at the
        safe.
      </p>

      <h2 id="cutter" className={h2}>How to get a Glass Cutter: trade 3 full tablets</h2>
      <p>
        Bring {FOR_CUTTER} full tablets to the barter at Lenny&apos;s Motel and you can trade them for a Glass Cutter (verified).
        That&apos;s what opens the egg case (BIG EGG #53) in the Palmside Art Gallery, and the egg fences for {money(EGG.price)} at
        notoriety 1.
      </p>
      <p className="mt-3">
        {FULL} safes per tablet times {FOR_CUTTER} tablets is {FULL * FOR_CUTTER} breaks. One break per server hop, so it comes
        down to travel time, but it beats hunting for keys by a mile.
      </p>
      <p className="mt-3 text-sm">
        Getting into the gallery vault is on the
        <Link href="/en/rob-run/tools/keys" className="mx-1 text-lamp underline">
          keys and safes map
        </Link>
        , and the egg&apos;s price sits with the rest in the
        <Link href="/en/rob-run/items/valuables" className="mx-1 text-lamp underline">
          valuables price list
        </Link>
        .
      </p>

      <h2 id="unknown" className={h2}>Still unknown</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
        {UNKNOWNS.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>

      <h2 id="shots" className={h2}>From the clip</h2>
      <p className="text-sm">Frames from my own run ({SHOT_DATE}, version {VERSION}). Names and chat are blurred.</p>
      <Shot
        src="map"
        alt="Looty Bay map with a green pin on the top middle house in Loraine Hills"
        caption="The map. The green pin is the house at the top middle of Loraine Hills."
      />
      <Shot
        src="tablet"
        alt="CODE TABLET tooltip: Filled by cracking safes in Looty Bay, Progress 3/4, PRICE ~ $2.000"
        caption="The Code Tablet tooltip. 3/4 at that point, PRICE ~ $2,000."
      />
      <Shot src="safe" alt="Safe behind the painting with the SAFE and Break prompt" caption="The safe behind the painting. Break it on E." />
      <Shot
        src="filled"
        alt="Resident with hands up, Item filled on the right"
        caption="Right after: Item filled on the right, tablet up by one. The resident has their hands up."
      />
      <Shot src="garden" alt="Helicopter and pool in the yard through the window" caption="On the way out. The helicopter and pool are how you spot the house." />

      <p className="mt-6 text-sm">
        Found another safe that breaks without a key? Let me know through the
        <a href="/contact" hrefLang="ja" className="mx-1 text-lamp underline">
          contact page
        </a>
        .
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
