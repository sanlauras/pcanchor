import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';
import { DECODERS, STRUCTURES, FUSES } from '../../decoder';
import { TikTokPost } from '@/components/rob-run/TikTokPost';

/*
 * 英語版のガイド「Eviction Right」（2026-12-19 に下書き）。
 * 日本語の記事（../eviction-right.tsx）と同じ事実を英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 出典・札・確認日・画像は日本語の記事と同じ（画像は public/rob-run/guides/eviction-right/。友人の一時保管庫の画像は載せない）。
 */

const CHECKED = '2026-12-19';
/** 運営者のスクショを撮った日 */
const SHOT_DATE = '2026-12-19';
const IMG = '/rob-run/guides/eviction-right';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const HELP = 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  newsFaq: o('Steam news: "Frequently Asked Questions" (2026-10-02)', `${NEWS}1845383656385404`),
  newsPatch1117: o('Steam news: "Patch Notes" (2026-11-17)', `${NEWS}1849458702693254`),
  newsXmas: o('Steam news: "Update" (2026-12-18)', `${NEWS}1852363463737177`),
  helpRaid: o('Kefir help: "How do I raid other players’ bases?"', `${HELP}1364-how-do-i-raid-other-players-bases/`),
  helpMoney: o('Kefir help: "Can my money be stolen?"', `${HELP}1356-can-my-money-be-stolen/`),
  helpWipe: o('Kefir help: "What is the Federal Raid (Wipe)?"', `${HELP}1346-what-is-the-federal-raid-wipe/`),
  infoItem: c('robrun.info: "Eviction Right"', 'https://robrun.info/en/items/evict_plot_1/'),
  wikiItem: c('robrun-wiki.com: "Eviction Right"', 'https://robrun-wiki.com/en/wiki/gadgets/eviction-right/'),
  tiktok: c('TikTok: @kidmontana11 (2026-11-18)', 'https://www.tiktok.com/@kidmontana11/video/7709495013347986695'),
  outputlag: c('outputlag: "ROB RUN Christmas Update" (updated 2026-12-19)', 'https://outputlag.com/guides/rob-run-christmas-update/'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'eviction-right',
  section: 'guides',
  title: 'ROB RUN Eviction Right: how to get it, what it costs, and what happens to the base',
  summary: 'Wipes a player’s plot and house and dumps everything inside on the ground. Costs epic and legendary decoders',
  description:
    'How the Eviction Right works in ROB RUN: the target’s plot and house disappear and everything inside drops where it stood. What the barter at Lenny’s Motel costs now, how it was pulled on Nov 17 and came back on Dec 18, how many points you have to breach first, and what the owner keeps.',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/eviction-right-cover.jpg',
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

const COST_EPIC = 50;
const COST_LEGENDARY = 5;
const de = DECODERS.epic;
const dl = DECODERS.legendary;
const COST_POINTS = COST_EPIC * de.points + COST_LEGENDARY * dl.points;
const COST_SELL = COST_EPIC * de.sell + COST_LEGENDARY * dl.sell;

const ST = (id: string) => STRUCTURES.find((s) => s.id === id)!;
const SMALL_MAX = ST('small-house').base + ST('small-house').slots * FUSES.legendary.points;

function CostHistory() {
  const rows: { when: string; cost: React.ReactNode; b: Basis; src: React.ReactNode }[] = [
    {
      when: 'Launch (Nov 4) to Nov 17',
      cost: `${COST_EPIC} Breach Decoder Epic`,
      b: 'community',
      src: <S s={SRC.outputlag}>outputlag</S>,
    },
    {
      when: 'Nov 17 to Dec 18',
      cost: 'Pulled from barter (loot only)',
      b: 'official',
      src: <S s={SRC.newsPatch1117}>Kefir, Nov 17</S>,
    },
    {
      when: 'Since Dec 18',
      cost: `${COST_EPIC} Breach Decoder Epic + ${COST_LEGENDARY} Breach Decoder Legendary`,
      b: 'checked',
      src: (
        <>
          {SHOT_DATE}, barter screen (&ldquo;more decoders than before&rdquo; is <S s={SRC.newsXmas}>official</S>)
        </>
      ),
    },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">When</th>
            <th className="py-2 pr-3 font-normal">Barter cost</th>
            <th className="py-2 font-normal">Label and source</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.when} className="border-b border-line-soft align-top">
              <td className="py-2 pr-3 whitespace-nowrap text-fog-dim">{r.when}</td>
              <td className="py-2 pr-3 text-fog">{r.cost}</td>
              <td className="py-2 text-xs text-fog-mute">
                <Tag b={r.b} /> <span className="ml-1">{r.src}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BreachExamples() {
  const t = ST('trailer');
  const s = ST('small-house');
  const rows = [
    { name: 'Trailer, no fuses', points: t.base },
    { name: 'Trailer with 3 uncommon fuses', points: t.base + 3 * FUSES.uncommon.points },
    { name: 'Trailer + Small House, no fuses', points: t.base + s.base },
    { name: 'Small House, every slot a legendary fuse', points: SMALL_MAX },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">Target base</th>
            <th className="py-2 pr-3 text-right font-normal">Defense</th>
            <th className="py-2 pr-3 text-right font-normal">Epic only</th>
            <th className="py-2 text-right font-normal">Legendary only</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line-soft">
              <td className="py-2 pr-3 text-fog-dim">{r.name}</td>
              <td className="py-2 pr-3 text-right text-fog tabular-nums">{r.points}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{Math.ceil(r.points / de.points)}</td>
              <td className="py-2 text-right tabular-nums">{Math.ceil(r.points / dl.points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const UNKNOWNS = [
  'How long an eviction takes now (Kefir only says it got longer on Dec 18)',
  'Whether the owner can stop it by repairing a panel mid-eviction',
  'Whether the Eviction Right is used up, or how many times it works',
  'How big the attacker’s share is (the item text just says you keep “a portion”)',
  'What happens to the Temporary Storage when its timer runs out',
];

/** 記事の一番上の画像（2026-12-19。ユーザーの指定で物々交換の画面を大きく使う）。画像は scripts/make-eviction-shots.mjs */
function Hero() {
  return (
    <figure className="mb-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/hero.webp`}
        alt="Eviction Right barter slot: a purple decoder 0/50 and a yellow decoder 0/5, then a red document stamped EVICTED"
        width={1280}
        height={640}
        className="block w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">The barter at Lenny’s Motel: 50 Breach Decoder Epic (purple) and 5 Breach Decoder Legendary (yellow) for the Eviction Right on the right. 0/50 and 0/5 because I had none on me.</figcaption>
    </figure>
  );
}

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <Hero />
      <p>
        The Eviction Right deletes another player&apos;s base. When I watched someone use one, the target&apos;s plot and
        house just vanished, and everything that had been inside the house dropped on the ground right there (Verified; I
        saw it up close, I didn&apos;t use it myself). A normal raid only gets a door open for a while. This takes
        the whole base off the map.
      </p>
      <p className="mt-3">
        Kefir describes it the same way: wiping a base needs an extremely rare item you can only loot, and it lets you take
        everything on the property, furniture, buildings and any cars parked inside. Right now that&apos;s the only way to
        get someone else&apos;s car (<S s={SRC.newsFaq}>Kefir, Oct 2</S>).
      </p>
      <TikTokPost
        url="https://www.tiktok.com/@kidmontana11/video/7709495013347986695"
        author="@kidmontana11"
        date="2026-11-18"
        note="A player using an Eviction Right (community, unverified). It was posted before the Dec 18 update, so the eviction may take longer now than it does here."
        lang="en"
      />
      <p className="mt-3">
        The loot doesn&apos;t scatter, though. It seems to land in a box called Temporary Storage. On a friend&apos;s screen
        (Russian client) the box showed 14:57 left, with options to open it or take it as cargo <Tag b="community" />. Anyone can
        loot that box, not just the player who did the evicting (Verified). If it really lasts about 15 minutes, you&apos;ll
        want to haul it out fast before someone else does. Nobody I know has checked what happens when the timer runs out.
      </p>

      <h2 id="get" className={h2}>Getting one: the barter at Lenny&apos;s Motel</h2>
      <p>
        You get it from the barter behind the suspicious door at Lenny&apos;s Motel. The Nov 17 patch pulled it from barter,
        and the Dec 18 update put it back with a higher decoder cost (<S s={SRC.newsPatch1117}>Kefir, Nov 17</S>;{' '}
        <S s={SRC.newsXmas}>Kefir, Dec 18</S>). The barter screen is the image at the top of this page.
      </p>
      <CostHistory />
      <p className="mt-3">
        For scale: those decoders would fetch {money(COST_SELL)} at the Fence even at Notoriety 1 ({money(de.sell)} per epic,{' '}
        {money(dl.sell)} per legendary). In breach points it&apos;s {COST_POINTS}, which is more than a Small House with every
        slot full of legendary fuses ({SMALL_MAX}). Whether that&apos;s worth it over a bunch of ordinary raids depends on
        what&apos;s sitting in the target&apos;s base.
      </p>
      <p className="mt-3 text-sm">
        Legendary decoders only come from loot; no shop sells decoders (<S s={SRC.newsFaq}>Kefir, Oct 2</S>).
      </p>

      <h2 id="use" className={h2}>Using it: breach every panel, then the Plot Plan</h2>
      <p>
        Per the in-game description, you use the Eviction Right on the target&apos;s Plot Plan, and only after every security
        system on that base has been hacked (Verified, {SHOT_DATE}, item description). It doesn&apos;t bypass fuses: in the
        eviction I watched, it couldn&apos;t be used until every panel was down (Verified). That means every building on the
        plot, not just the house: grow rooms, warehouses and garages each have their own panel, and all of them have to be
        at zero.
      </p>
      <Shot
        src="description"
        w={468}
        h={300}
        alt="EVICTION RIGHT description: evicts the player from the plot and takes their assets, you keep a portion; applied to the Plot Plan after hacking all security systems. PRICE ~ $4.000"
        caption="The item description, with Plot Plan and all security systems in green."
      />
      <p className="mt-3">
        The Plot Plan is the blueprint table standing on the plot. Walk up to it and you get a PLOT PLAN prompt; the owner
        sees a Modification option there. On someone else&apos;s plot you&apos;re looking for the same table.
      </p>
      <Shot src="plot-plan" w={1280} h={720} alt="A table with blueprints spread on it, showing PLOT PLAN and Modification" caption="The Plot Plan on my own plot." />
      <p className="mt-3">
        Decoders knock points off a panel, and at zero that building&apos;s door opens for a while. The owner can repair the
        panel and lock you out again (<S s={SRC.helpRaid}>Kefir help</S>). With the owner online, panels get fixed as fast as
        you open them, so keeping every building open at once probably takes a full squad (my guess).
      </p>
      <p className="mt-3">
        Rough numbers for what you&apos;d have to break first (points divided by decoder value, so an estimate; the real
        number depends on the buildings and fuses on the plot):
      </p>
      <BreachExamples />
      <p className="mt-3 text-sm">
        An epic decoder takes off {de.points}, a legendary {dl.points} (Verified, 2026-12-18). Try other setups in the
        <Link href="/en/rob-run/tools/decoder" className="mx-1 text-lamp underline">
          decoder calculator
        </Link>
        .
      </p>

      <h2 id="time" className={h2}>How long the eviction takes</h2>
      <p>
        Since Dec 18 the eviction takes longer to finish (<S s={SRC.newsXmas}>Kefir, Dec 18</S>). Kefir didn&apos;t give a
        number and I haven&apos;t timed one yet <Tag b="unknown" />. The longer wait gives an online owner more time to come
        back and fight for the base.
      </p>

      <h2 id="defend" className={h2}>What the owner keeps</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-line-strong">
        <li>
          Laundered money in the bank can&apos;t be stolen; cash can be stolen or confiscated (<S s={SRC.helpMoney}>Kefir help</S>
          ). Losing the base doesn&apos;t touch your bank balance, which stays until the wipe. See the
          <Link href="/en/rob-run/guides/bank-account" className="mx-1 text-lamp underline">
            bank account guide
          </Link>
          .
        </li>
        <li>
          It only works once every panel is down, so the defense is the usual one: stack fuses and repair the moment a panel
          gets breached. Fuse setups are in the
          <Link href="/en/rob-run/guides/house#upgrade" className="mx-1 text-lamp underline">
            house guide
          </Link>
          .
        </li>
        <li>
          Put a First Aid Cabinet in your other buildings too, so you can respawn somewhere other than inside the house or at
          Lenny&apos;s Motel and fight back mid-raid. Setup is in the
          <Link href="/en/rob-run/guides/first-aid-cabinet" className="mx-1 text-lamp underline">
            First Aid Cabinet guide
          </Link>
          .
        </li>
        <li>
          Surrendering while your house is under a raid block can drop its contents as loot (<S s={SRC.newsXmas}>Kefir, Dec 18</S>
          ). If your base is being hit, don&apos;t turn yourself in.
        </li>
      </ul>

      <h2 id="item" className={h2}>The item itself</h2>
      <ul className="mt-2 space-y-2">
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="community" />
          <span>
            Exotic rarity, 2×2 in your inventory (<S s={SRC.infoItem}>robrun.info</S>)
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="checked" />
          <span>
            The description lists &ldquo;PRICE ~ {money(4000)}&rdquo; ({SHOT_DATE}), the same as robrun.info&apos;s Fence price at
            Notoriety 1
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Tag b="community" />
          <span>
            An unused Eviction Right is gone after the weekly wipe (<S s={SRC.wikiItem}>robrun-wiki.com</S>). Kefir&apos;s help
            also says plots, houses and cash reset at the wipe (<S s={SRC.helpWipe}>Kefir help</S>), so pick a target before
            then
          </span>
        </li>
      </ul>

      <h2 id="unknown" className={h2}>Still unknown</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
        {UNKNOWNS.map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        If you&apos;ve tested any of these, let me know through the
        <a href="/contact" hrefLang="ja" className="mx-1 text-lamp underline">
          contact page
        </a>
        (English is fine) and I&apos;ll update the labels once I&apos;ve seen it in game. The rest of the base system is in
        the
        <Link href="/en/rob-run/guides/house" className="mx-1 text-lamp underline">
          house guide
        </Link>
        .
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
