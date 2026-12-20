import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';
import { STRUCTURES, FUSES, DECODERS, FUSE_TIERS, INSTALL_SECONDS } from '../../decoder';
import { SHIPMENT_BY_ID, shipmentImage } from '../../shipments';

/*
 * 英語の記事「家（拠点）の買い方」（2026-12-19）。日本語の記事（../house.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 値段・防御の点・枠は日本語の記事と同じデータ（shipments.ts・decoder.ts）から読む。札・確認日・バージョン・画像は日本語の記事と同じ。
 * 12-18 のクリスマスのアップデート（Eviction Right・レイドブロック中の自首・有刺鉄線）の分も、日本語の記事と同じく入れてある。
 */

const CHECKED = '2026-12-17';
const VERIFIED = '2026-12-18';
const VERSION = '0.7.3.4079';
const IMG = '/rob-run/guides/house';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const HELP = 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  helpPlot: o('Kefir help: "How do I rent a plot for my base?"', `${HELP}1361-how-do-i-rent-a-plot-for-my-base/`),
  helpProtect: o('Kefir help: "How do I protect my base from raids?"', `${HELP}1363-how-do-i-protect-my-base-from-raids/`),
  helpRaid: o('Kefir help: "How do I raid other players’ bases?"', `${HELP}1364-how-do-i-raid-other-players-bases/`),
  helpWipe: o('Kefir help: "What is the Federal Raid (Wipe)?"', `${HELP}1346-what-is-the-federal-raid-wipe/`),
  helpMoney: o('Kefir help: "Can my money be stolen?"', `${HELP}1356-can-my-money-be-stolen/`),
  helpLoot: o('Kefir help: "Where should I stash stolen loot?"', `${HELP}1348-where-should-i-stash-stolen-loot/`),
  newsFaq: o('Official post: "FAQ" (Oct 2, 2026)', `${NEWS}1845383656385404`),
  newsBase: o('Official post: "Base Management" (Oct 16, 2026)', `${NEWS}1846651706680688`),
  newsPyramid: o('Official post: "Power Pyramid" (Oct 28, 2026)', `${NEWS}1847920302231404`),
  newsFirst: o('Official post: "First Changes & Server Schedule" (Nov 4, 2026)', `${NEWS}1848557880479055`),
  newsFaq2: o('Official post: "FAQ" (Nov 13, 2026)', `${NEWS}1849192144187218`),
  newsDec1: o('Official post: Dec 1, 2026 update', `${NEWS}1850460853003599`),
  newsXmas: { ...o('Official post: "Update" (Dec 18, 2026)', `${NEWS}1852363463737177`), checkedAt: VERIFIED },
  infoExotic: c('robrun.info: "Electronic Fuse Exotic"', 'https://robrun.info/en/items/defense_module_4/'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'house',
  section: 'guides',
  title: 'ROB RUN base guide: renting a plot, trailer vs Small House, fuses and raids',
  summary: 'You start with a trailer on a rented plot, harden it with fuses, and lose it all at the 7-day wipe',
  description:
    'Everything about your base in ROB RUN: renting a plot, Trailer vs Small House (price, defense, fuse slots), fuses, alarms and fences, how raids and decoders work, sharing with your party, and what the wipe takes. Checked in-game.',
  publishedAt: CHECKED,
  updatedAt: '2026-12-19',
  status: 'published',
  gameVersion: VERSION,
  image: `${IMG}/plot-sign.webp`,
  ogImage: '/og/rob-run/house-cover.jpg',
  sources: Object.values(SRC),
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const h3 = 'mt-8 mb-2 text-base font-bold text-fog';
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

function Shot({ src, alt, w = 1280, h = 720, caption }: { src: string; alt: string; w?: number; h?: number; caption?: string }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${src}.webp`} alt={alt} width={w} height={h} loading="lazy" className="w-full rounded border border-line" />
      {caption && <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>}
    </figure>
  );
}

const TRAILER = SHIPMENT_BY_ID.get('home_1')!;
const SMALL = SHIPMENT_BY_ID.get('home_2')!;
const ST = (id: string) => STRUCTURES.find((s) => s.id === id)!;

function HouseTable() {
  const t = ST('trailer');
  const s = ST('small-house');
  const top = (x: { base: number; slots: number }) => x.base + x.slots * FUSES.legendary.points;
  const rows: { name: string; hint: string; v: [React.ReactNode, React.ReactNode]; b: Basis }[] = [
    { name: 'Price', hint: 'On the Black Market (Trade Laptop)', v: [money(TRAILER.price), money(SMALL.price)], b: 'checked' },
    { name: 'Research', hint: "Cost to unlock it in Shipments on Lenny's laptop", v: ['Free', money(SMALL.research)], b: 'checked' },
    { name: 'Shop tier', hint: 'Tier 2 needs a plot in a level 2 district', v: [`Tier ${TRAILER.tier}`, `Tier ${SMALL.tier}`], b: 'checked' },
    { name: 'Base defense', hint: 'Defense with no fuses. Decoders take it down to 0 to get in', v: [t.base, s.base], b: 'checked' },
    { name: 'Fuse slots', hint: 'More slots, harder to crack', v: [t.slots, s.slots], b: 'checked' },
    {
      name: 'Max defense',
      hint: `Every slot filled with a Legendary fuse (+${FUSES.legendary.points}). Calculated`,
      v: [top(t), top(s)],
      b: 'checked',
    },
    { name: 'Dirty money cap', hint: 'Unwashed cash the laundering desk can hold', v: ['$5,000,000', '$50,000,000'], b: 'checked' },
    { name: 'Money counter slots', hint: 'Money counters speed up laundering', v: [1, 3], b: 'checked' },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal" />
            {[TRAILER, SMALL].map((h) => (
              <th key={h.id} className="px-2 py-2 font-normal">
                <span className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shipmentImage(h.id)} alt="" width={40} height={35} className="rounded-sm" />
                  <span className="text-sm font-bold whitespace-nowrap text-fog">{h.en}</span>
                </span>
              </th>
            ))}
            <th className="py-2 pl-2 font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line-soft align-top">
              <th className="py-2 pr-3 text-left font-normal">
                <span className="block text-fog">{r.name}</span>
                <span className="mt-0.5 block text-xs text-fog-mute">{r.hint}</span>
              </th>
              {r.v.map((v, i) => (
                <td key={i} className="px-2 py-2 font-mono text-fog">
                  {v}
                </td>
              ))}
              <td className="py-2 pl-2">
                <Tag b={r.b} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UpgradeTables() {
  const sh = (id: string) => SHIPMENT_BY_ID.get(id)!;
  const fuseIds = { uncommon: 'defense_module_1', epic: 'defense_module_2', legendary: 'defense_module_3' } as const;
  const alarms = [
    { id: 'location_alarm_1', who: 'Everyone nearby hears it' },
    { id: 'personal_alarm_1', who: 'Notifies the owner only' },
    { id: 'clan_alarm_1', who: 'Notifies the owner and the clan' },
  ];
  const fences = [
    { id: 'wall_2', st: 'mesh-fence' },
    { id: 'wall_3', st: 'metal-fence' },
    { id: 'wall_4', st: 'concrete-fence' },
  ];
  const th = 'py-2 pr-3 text-left text-xs font-normal text-fog-mute';
  const td = 'py-2 pr-3 font-mono text-fog';
  return (
    <>
      <h3 className={h3}>Fuses (add defense)</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>Fuse</th>
              <th className={th}>Defense each</th>
              <th className={th}>Research</th>
              <th className={th}>Price</th>
            </tr>
          </thead>
          <tbody>
            {FUSE_TIERS.map((t) => (
              <tr key={t} className="border-b border-line-soft">
                <td className="py-2 pr-3 text-fog">{FUSES[t].en}</td>
                <td className={td}>+{FUSES[t].points}</td>
                <td className={td}>{money(sh(fuseIds[t]).research)}</td>
                <td className={td}>{money(FUSES[t].price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}, version {VERSION}. For Epic and Legendary, the research costs more than the fuse itself.
        </span>
      </p>
      <p className="mt-3">
        The Dec 1 update added a stronger &quot;red fuse&quot;. You can&apos;t buy it, only find it, and Kefir says it&apos;s
        rare (<S s={SRC.newsDec1}>official</S>). Fan sites list an Electronic Fuse Exotic at +20 (
        <S s={SRC.infoExotic}>robrun.info</S>). I haven&apos;t confirmed whether that&apos;s the red fuse.
      </p>

      <h3 className={h3}>Alarms (no defense, just a warning)</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>Alarm</th>
              <th className={th}>Who gets warned</th>
              <th className={th}>Research</th>
              <th className={th}>Price</th>
            </tr>
          </thead>
          <tbody>
            {alarms.map((a) => (
              <tr key={a.id} className="border-b border-line-soft">
                <td className="py-2 pr-3 text-fog">{sh(a.id).en}</td>
                <td className="py-2 pr-3 text-fog-dim">{a.who}</td>
                <td className={td}>{money(sh(a.id).research)}</td>
                <td className={td}>{money(sh(a.id).price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}, version {VERSION}. They go in the three alarm slots on the security panel. Researching the Uncommon one
          needs a {sh('location_alarm_1').jail}-year sentence.
        </span>
      </p>

      <h3 className={h3}>Fences (around the plot)</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>Fence</th>
              <th className={th}>Base defense</th>
              <th className={th}>Fuse slots</th>
              <th className={th}>Research</th>
              <th className={th}>Price</th>
            </tr>
          </thead>
          <tbody>
            {fences.map((f) => (
              <tr key={f.id} className="border-b border-line-soft">
                <td className="py-2 pr-3 text-fog">{sh(f.id).en}</td>
                <td className={td}>{ST(f.st).base}</td>
                <td className={td}>{ST(f.st).slots}</td>
                <td className={td}>{money(sh(f.id).research)}</td>
                <td className={td}>{money(sh(f.id).price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}, version {VERSION}. Same numbers as the decoder calculator and the Shipments cost tool on this site.
        </span>
      </p>
      <p className="mt-3">
        Kefir&apos;s take is that fences slow people down but don&apos;t stop them (some vehicles fly), and that getting
        over a fence by car still doesn&apos;t get you inside a building (<S s={SRC.newsFaq2}>official, Nov 13</S>).
      </p>
      <p className="mt-3">
        The Dec 18 update added Electrified Barbed Wire for fences. Put it in the slot under the three alarm slots in
        Special Modules on the fence&apos;s security panel and wire goes up along the top. Anyone climbing over takes
        damage and gets slowed, and even the owner can get stunned touching it.
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag b="checked" />
        <span>
          {VERIFIED}, version 0.7.4.4083. You used to be able to clear the LV3 concrete fence by jumping off a van roof;
          after the update I couldn&apos;t. Screenshots of the setup and a clip of me trying to climb it are in the{' '}
          <Link href="/en/rob-run/news/christmas-update#barbed-wire" className={link}>
            Christmas update post
          </Link>
          .
        </span>
      </p>
    </>
  );
}

function Body() {
  const dl = DECODERS.legendary;
  const s = ST('small-house');
  const smallTop = s.base + s.slots * FUSES.legendary.points;
  const decodersNeeded = Math.ceil(smallTop / dl.points);
  return (
    <>
      <div className="rounded border border-line bg-night-deep p-4 text-sm leading-relaxed">
        <p className="font-bold text-fog">Quick answers</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
          <li>You rent a plot in a Settlement to put a house on. Your first house is a Trailer.</li>
          <li>Next up is the Small House. The Mansion isn&apos;t in the game; it&apos;s only been found in the files.</li>
          <li>Fuses make your base harder to break into. Get decoded down to 0 defense and the door opens for a while.</li>
          <li>The 7-day wipe takes your plot, house and cash. Money in the bank can&apos;t be stolen before the wipe.</li>
        </ul>
        <p className="mt-3 text-xs text-fog-mute">
          Prices, defense values and slot counts are checked in-game (verified {VERIFIED}, version {VERSION}); anything
          taken from Kefir&apos;s help center or Steam posts is marked official. Screenshots are mine, with names and the
          Windows overlay blurred.
        </p>
      </div>

      <h2 id="buy" className={h2}>Getting a house: rent a plot, drop a trailer</h2>
      <p>
        Houses go on empty plots in a Settlement that has an owner. Pay the rent at the sign next to the plot and it&apos;s
        yours (<S s={SRC.helpPlot}>Kefir help</S>). Plots in level 2 and 3 districts need a land deed from the Black Market.
      </p>
      <Shot
        src="plot-sign"
        alt="FOR RENT sign on a desert plot showing LAND PLOT and Rent"
        caption="An empty plot's sign. Walk up and you get the LAND PLOT rent prompt."
      />
      <p className="mt-3">
        Since the Nov 4 update, rent for tier 1 Settlements and land is paid with documents instead of cash (
        <S s={SRC.newsFirst}>official</S>). The RENT documents (land deeds) are under CONSTRUCTION on the Black Market.
      </p>
      <p className="mt-3">
        With a plot rented you can place a Trailer. It&apos;s {money(TRAILER.price)} under CONSTRUCTION on the Black Market
        and needs no research.
      </p>
      <p className="mt-3">
        One plot per player. Renting a new one moves you over, contents and all (verified {VERIFIED}). Kefir also says you
        can relocate your base with everything in it at any time (<S s={SRC.newsBase}>official, Oct 16</S>). Before you have
        a plot, you&apos;re crashing at Lenny&apos;s motel (<S s={SRC.newsPyramid}>official, Oct 28</S>).
      </p>

      <h2 id="price" className={h2}>Trailer vs Small House</h2>
      <HouseTable />
      <p className="mt-3 text-xs text-fog-mute">
        All checked in-game ({VERIFIED}, version {VERSION}). Max defense is base defense + fuse slots × {FUSES.legendary.points}.
        The dirty money cap went up in the Nov 4 update (<S s={SRC.newsFirst}>official</S>).
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Shot
          src="price-trailer"
          alt="Black Market CONSTRUCTION tab with the TRAILER card at $10.000"
          w={1180}
          h={850}
          caption={`Trailer: ${money(TRAILER.price)}.`}
        />
        <Shot
          src="price-small-house"
          alt="Black Market CONSTRUCTION, LEVEL 2 ITEMS: SMALL HOUSE card with PRICE $600.000 and UNLOCK: $200.000"
          w={1180}
          h={850}
          caption={`Small House is under LEVEL 2 ITEMS: ${money(SMALL.research)} to research, ${money(SMALL.price)} to buy.`}
        />
      </div>
      <p className="mt-4">
        A Mansion has turned up in the game files as the step after the Small House, reportedly at $1,500,000. It&apos;s not
        in the game and Kefir hasn&apos;t announced it. More in the{' '}
        <Link href="/en/rob-run/news/mansion-crypto-farm-leak" className={link}>
          mansion and crypto farm leak
        </Link>{' '}
        post.
      </p>

      <h2 id="inside" className={h2}>What you do at home</h2>
      <p>
        According to Kefir, every house comes with a laptop, a first aid kit and some shelves; other furniture and
        workbenches you place yourself, from your inventory. You respawn at home when you die (
        <S s={SRC.newsBase}>official, Oct 16</S>). Put a First Aid Cabinet in your other buildings and you can respawn
        there too; see the
        <Link href="/en/rob-run/guides/first-aid-cabinet" className="mx-1 text-lamp underline">
          First Aid Cabinet guide
        </Link>
        .
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-line-strong">
        <li>
          Laundering desk: washes stolen cash and sends it to your bank account. Opening an account is covered in{' '}
          <Link href="/en/rob-run/guides/bank-account" className={link}>
            the bank account guide
          </Link>
          .
        </li>
        <li>
          You can stash loot here, but anything left at home can be taken in a raid (<S s={SRC.helpLoot}>Kefir help</S>).
        </li>
        <li>
          You can add more buildings to the plot: garage, Grow Room, warehouse and so on. The{' '}
          <Link href="/en/rob-run/tools/grow" className={link}>
            grow timer
          </Link>{' '}
          tells you when a Grow Room harvest is ready.
        </li>
      </ul>
      <Shot src="trailer-inside" alt="Inside the Trailer: bed and shelves up front, a desk under the window at the back" caption="Inside the Trailer." />
      <Shot
        src="small-house-inside"
        alt="Inside the Small House: kitchen at the back, stacks of cash on the desk on the right"
        w={1198}
        h={676}
        caption="Inside the Small House. More room than the Trailer, with a kitchen and a back room."
      />

      <h2 id="upgrade" className={h2}>Upgrading your defenses: fuses, alarms, fences</h2>
      <p>
        You defend a base two ways: fuses in the security system, and alarms so your team knows you&apos;re being hit (
        <S s={SRC.helpProtect}>Kefir help</S>). Every building has its own security panel, and its defense is the base value
        plus the total from the fuses you&apos;ve slotted.
      </p>
      <Shot src="panel" alt="Security panel on the Trailer's outer wall with a house-and-shield icon above it" caption="The security panel on the outside of the Trailer." />
      <Shot
        src="security-system"
        alt="SECURITY SYSTEM screen: defense 8, three fuses in the nine Defense Improvement slots, one alarm in the three Special Modules slots"
        h={783}
        caption="The panel opened up. Trailer base defense 5, plus three Uncommon fuses at +1 each, makes 8. Special Modules at the bottom are the alarm slots."
      />
      <UpgradeTables />

      <h2 id="raid" className={h2}>How raids work and how to hold one off</h2>
      <p>
        Raiders put decoders on your security panel to chip away its defense. At 0, that building&apos;s door opens for a
        while and they can walk in. The owner can repair the panel to lock them back out (<S s={SRC.helpRaid}>Kefir help</S>
        ).
      </p>
      <p className="mt-3">
        Say you fill every slot on a Small House with Legendary fuses: that&apos;s {smallTop} defense. Breaking it takes{' '}
        {decodersNeeded} Legendary decoders (−{dl.points} each), and at {INSTALL_SECONDS} seconds per decoder that&apos;s about{' '}
        {Math.round((decodersNeeded * INSTALL_SECONDS) / 60)} minutes for one person (estimate, assuming one person placing
        them back to back). Try other setups in the{' '}
        <Link href="/en/rob-run/tools/decoder" className={link}>
          decoder calculator
        </Link>
        .
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-line-strong">
        <li>
          On offline raids, Kefir&apos;s answer is that a stronger base is the main defense (
          <S s={SRC.newsFaq}>official, Oct 2</S>). I couldn&apos;t find anything about raid-free hours.
        </li>
        <li>
          Decoders aren&apos;t sold in shops (<S s={SRC.newsFaq}>official, Oct 2</S>).
        </li>
        <li>
          Laundered money in your bank account can&apos;t be stolen. Cash can be stolen or confiscated (
          <S s={SRC.helpMoney}>Kefir help</S>). Not sitting on a pile of unwashed cash at home is the simplest defense there is.
        </li>
        <li>
          Kefir originally said wiping someone&apos;s whole base takes a very rare item, and that it takes the furniture,
          buildings and even the cars inside (<S s={SRC.newsFaq}>official, Oct 2</S>). Since the Dec 18 update, that item,
          the Eviction Right, can be bartered for again. It now costs more decoders and the eviction takes longer; Kefir
          didn&apos;t give numbers for either (<S s={SRC.newsXmas}>official, Dec 18</S>). The barter cost and how to use it
          are in the
          <Link href="/en/rob-run/guides/eviction-right" className="mx-1 text-lamp underline">
            Eviction Right guide
          </Link>
          .
        </li>
        <li>
          Surrender while your base is under a raid block and your stuff at home can drop as loot, and its value
          doesn&apos;t count toward your sentence. You also can&apos;t destroy valuables you&apos;re carrying during a raid
          block (<S s={SRC.newsXmas}>official, Dec 18</S>).
        </li>
        <li>After a breach the lock lasts 7 minutes; repairing the panel takes 7 seconds (verified {VERIFIED}).</li>
      </ul>

      <h2 id="share" className={h2}>Sharing with friends</h2>
      <p>
        Anyone in your party (up to 3) can come and go freely (verified {VERIFIED}). There are no per-player permissions. I
        haven&apos;t checked whether clanmates get access. The clan-related bit is the Legendary alarm, which warns the
        owner and the clan.
      </p>

      <h2 id="wipe" className={h2}>What the wipe does to your house</h2>
      <p>
        Every 7 days the wipe (Federal Raid) clears plots, bases, weapons and cash and converts them into sentence and
        authority. Cosmetics, your name, tutorial progress, settings and banked sentence stay (
        <S s={SRC.helpWipe}>Kefir help</S>). The{' '}
        <Link href="/en/rob-run/tools/wipe" className={link}>
          wipe countdown
        </Link>{' '}
        shows how long you&apos;ve got.
      </p>

      <h2 id="opinion" className={h2}>What I actually do</h2>
      <p>
        Until you move up from the Trailer to the Small House, I wouldn&apos;t bother buying fuses unless you&apos;ve got a
        specific reason. Once you&apos;re in a Small House, aim to have it full of purple (Epic) fuses before you hit LV3.
        If you don&apos;t keep much at home, put the fuses on your other buildings instead, or skip them.
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
