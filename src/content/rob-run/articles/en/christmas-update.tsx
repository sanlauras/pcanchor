import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';

/*
 * 英語のニュース記事「クリスマスのアップデート」（2026-12-18 公開）。日本語の記事（../christmas-update.tsx）と同じ事実を、
 * 英語のプレイヤー向けに書き直したもの（訳ではない）。公式のお知らせ「Update」（2026-12-18）の英語の言い方
 * （raid block・surrender・Eviction Right・decoders・Valuable Cargo）に合わせ、文そのものは写さない。
 * 画像・確認日・バージョンは日本語の記事と同じ。時刻は見る人の時間帯が分からないので、日付だけ書く。
 * 2026-12-19: 家と銀行口座の記事に英語版ができたので、日本語の記事と同じ所にリンクを足した。
 */

const CHECKED = '2026-12-18';
const VERSION = '0.7.4.4083';
const IMG = '/rob-run/news/christmas-update';

const SRC = {
  update: {
    title: 'Official post: "Update" (Dec 18, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1852363463737177',
    checkedAt: CHECKED,
  },
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'christmas-update',
  section: 'news',
  news: 'official',
  title: 'ROB RUN Christmas update: surrender rules, split payments and Eviction Right (Dec 18)',
  summary: 'Decorations and gift boxes, plus raid-block surrender changes, cash/bank payments and 2-seat cop cars',
  description:
    "What changed in ROB RUN's December 18, 2026 Christmas update. Beyond the decorations, gift boxes and skins: surrendering during a raid block, paying with cash or bank, Eviction Right back in barter, cop car seats and damage zones, with in-game screenshots.",
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  sources: [SRC.update],
  gameVersion: VERSION,
  image: `${IMG}/tree.webp`,
  /** 共有画像は日本語の記事と同じ（右は運営者のスクショ） */
  ogImage: '/og/rob-run/christmas-update.jpg?v=3',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';

function Tag({ kind }: { kind: 'official' | 'checked' | 'unknown' }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (kind === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>Verified</span>;
  if (kind === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>Unknown</span>;
  return <span className={`${cls} border border-lamp text-lamp`}>Official</span>;
}

function Change({
  children,
  unknown,
  checked,
}: {
  children: React.ReactNode;
  unknown?: React.ReactNode;
  checked?: React.ReactNode;
}) {
  return (
    <li className="border-b border-line-soft py-3">
      <div className="flex items-start gap-2">
        <Tag kind="official" />
        <div className="min-w-0">{children}</div>
      </div>
      {checked && (
        <div className="mt-2 flex items-start gap-2 text-sm text-fog-dim">
          <Tag kind="checked" />
          <div className="min-w-0">{checked}</div>
        </div>
      )}
      {unknown && (
        <div className="mt-2 flex items-start gap-2 text-sm text-fog-dim">
          <Tag kind="unknown" />
          <div className="min-w-0">{unknown}</div>
        </div>
      )}
    </li>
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
        className="w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">
        {caption} My screenshot (Dec 18, 2026, version {VERSION}). Player name and Windows UI blurred.
      </figcaption>
    </figure>
  );
}

function Body() {
  return (
    <>
      <p>
        ROB RUN got a small Christmas update on December 18. The decorations and gift boxes are the obvious part, but a
        few changes actually affect how you play: what happens to your base if you surrender mid-raid-block, how you pay
        at traders, and how you get your hands on an Eviction Right.
      </p>
      <p className="mt-3">
        Everything tagged Official comes from Kefir&apos;s{' '}
        <a href={SRC.update.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
          patch notes
        </a>{' '}
        (checked Dec 18, 2026). Where the notes don&apos;t give a number, I&apos;ve marked it Unknown. Things I saw myself
        in-game are tagged Verified.
      </p>

      <h2 id="surrender" className={h2}>Surrendering during a raid block can cost you your base loot</h2>
      <ul>
        <Change>
          <p>
            If your base is under an active raid block and you try to surrender to the feds, you now get a separate
            warning. Surrender before the raid block runs out and your base contents can drop as loot, and that value
            doesn&apos;t count toward your jail time.
          </p>
          <p className="mt-2 text-sm text-fog-dim">
            Surrendering is also how you switch servers (
            <Link href="/en/rob-run/guides/change-server" className={link}>
              how to change servers
            </Link>
            ), so check you&apos;re not under a raid block before you do it. My read is that this is aimed at people
            surrendering right after their base gets cracked to dodge the raid.
          </p>
        </Change>
        <Change>
          <p>You can no longer destroy valuable items in your inventory while a raid block is active.</p>
        </Change>
      </ul>
      <p className="mt-3 text-sm text-fog-dim">
        Lockout and panel repair times after a breach are in the{' '}
        <Link href="/en/rob-run/guides/house#raid" className={link}>
          raid section of the house guide
        </Link>
        . The notes don&apos;t say how long a raid block lasts or where you can see the time left.
      </p>

      <h2 id="payment" className={h2}>Pick cash or bank when you buy</h2>
      <ul>
        <Change>
          <p>
            At traders and when unlocking connections, you can now choose whether to pay with cash or from your bank
            account first. You can also split the cost between the two.
          </p>
          <p className="mt-2 text-sm text-fog-dim">
            Bank money can&apos;t be stolen, cash can. Spending cash first means less of it sitting around to lose. No
            account yet? See{' '}
            <Link href="/en/rob-run/guides/bank-account" className={link}>
              how to open a bank account
            </Link>
            .
          </p>
        </Change>
      </ul>
      <p className="mt-4 flex items-start gap-2">
        <Tag kind="checked" />
        <span>
          In the BLACK MARKET, your bank balance (card icon) and cash now sit side by side in the top right, and you
          switch with B (SWITCH PAYMENT METHOD) in the bottom right. Prices show the card icon too, and some items carry a
          small &quot;$+&quot; card tag. I&apos;d guess that marks items you can pay for with both, but I haven&apos;t
          tested it yet. The screen is noticeably easier to read than before.
        </span>
      </p>
      <Shot
        src="black-market"
        alt="BLACK MARKET GEAR tab with bank and cash balances in the top right and B SWITCH PAYMENT METHOD in the bottom right"
        caption="The Black Market screen."
      />

      <h2 id="eviction" className={h2}>Eviction Right is back in barter</h2>
      <ul>
        <Change
          unknown={
            <>
              The notes don&apos;t say how many decoders the trade now costs, how long an eviction takes, or how much
              either went up.
            </>
          }
        >
          <p>
            The Eviction Right, the item that lets you take over someone&apos;s whole base, can be bartered for again.
            The trade now needs more decoders, though, and the eviction itself takes longer to complete.
          </p>
          <p className="mt-2 text-sm text-fog-dim">
            Decoders are also what you raid with, so you&apos;ll have to decide where yours go. To see how many it takes
            to break a base&apos;s defense, use the
            <Link href="/en/rob-run/tools/decoder" className={`mx-1 ${link}`}>
              decoder calculator
            </Link>
            .
          </p>
        </Change>
      </ul>

      <h2 id="world" className={h2}>Cop cars, barbed wire and carry speed</h2>
      <ul>
        <Change>
          <p>The standard cop car now seats two players instead of four, so a full party of three won&apos;t fit.</p>
        </Change>
        <Change
          checked={
            <>
              The fence around my own base looked different after the update (screenshot below). I also put the new
              barbed wire module on it and tried climbing over; see &quot;I tried the electrified barbed wire&quot;
              below.
            </>
          }
        >
          <p>
            Damage zones are in, like barbed wire on fences. The fence at the abandoned checkpoint already has it. To put
            it on your own base, you need the matching fence module.
          </p>
        </Change>
        <Change unknown={<>No numbers on how much faster or slower.</>}>
          <p>Movement speed was tweaked when you&apos;re carrying certain consumables: meds, armor plates and grenades.</p>
        </Change>
      </ul>
      <Shot
        src="fence"
        alt="The fence around a player base: stone pillars, wooden panels and an ornamental iron railing on top"
        caption="My base fence after the update."
      />
      <p className="mt-4 flex items-start gap-2">
        <Tag kind="checked" />
        <span>
          You used to be able to get over the level 3 Concrete Fence ($500,000) by parking a van next to it, climbing on
          the roof and jumping. After the update, that doesn&apos;t work anymore. It&apos;s not in the patch notes, and I
          don&apos;t know whether the fence got taller or something else changed.
        </span>
      </p>
      <figure className="mt-3 max-w-[605px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/concrete-fence.webp`}
          alt="CONCRETE FENCE in the Black Market, priced at 500.000"
          width={605}
          height={171}
          loading="lazy"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          The Concrete Fence in the Black Market. My screenshot (Dec 18, 2026, version {VERSION}). Fence defense and
          research costs are in the table in the{' '}
          <Link href="/en/rob-run/guides/house#upgrade" className={link}>
            house guide
          </Link>
          .
        </figcaption>
      </figure>

      <h3 id="barbed-wire" className="mt-10 mb-3 font-bold text-fog">I tried the electrified barbed wire</h3>
      <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,260px)]">
        <div>
          <p className="flex items-start gap-2">
            <Tag kind="checked" />
            <span>
              The base version is an item called Electrified Barbed Wire. It goes in the fence&apos;s Security System
              slot and, per the tooltip, deals increased damage to and slows down anyone climbing over the fence or
              gate. The tooltip lists it at PRICE ~ $32.000.
            </span>
          </p>
          <p className="mt-3">
            Open the fence&apos;s SECURITY SYSTEM panel and there&apos;s an extra slot under the three alarm slots in
            Special Modules. Drop the wire in there and it shows up strung along the top of your fence.
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/wire-slot.webp`}
          alt="SECURITY SYSTEM panel with Electrified Barbed Wire in the slot below the three alarm slots under Special Modules"
          width={926}
          height={852}
          loading="lazy"
          className="w-full rounded border border-line"
        />
      </div>
      <figure className="mt-4 max-w-[528px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/wire-item.webp`}
          alt="ELECTRIFIED BARBED WIRE tooltip: fits in the fence's Security System slot, damages and slows climbers. PRICE ~ $32.000"
          width={528}
          height={217}
          loading="lazy"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          The item tooltip. My screenshot (Dec 18, 2026, version {VERSION}).
        </figcaption>
      </figure>
      <p className="mt-4 flex items-start gap-2">
        <Tag kind="checked" />
        <span>
          Once it was in, I tried climbing over my own fence from the roof of a van. Touching the wire throws sparks and
          chips away your health, and after a few tries I got knocked out. It hurts the owner too, so plan on using the
          gate to get in and out of your own base.
        </span>
      </p>
      <figure className="mt-3">
        <video
          src={`${IMG}/barbed-wire.mp4`}
          poster={`${IMG}/barbed-wire.webp`}
          width={1280}
          height={720}
          controls
          muted
          playsInline
          preload="none"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          Trying to climb a fence with the wire on (15 seconds, no sound). My recording (Dec 18, 2026, version{' '}
          {VERSION}). Player name and chat blurred.
        </figcaption>
      </figure>
      <p className="mt-3 flex items-start gap-2 text-sm text-fog-dim">
        <Tag kind="unknown" />
        <span>How much damage each touch does and how much it slows you down.</span>
      </p>

      <h2 id="christmas" className={h2}>Decorations, gift boxes and new loot</h2>
      <ul>
        <Change
          checked={
            <>
              In Looty Bay, the plaza has a Christmas tree made of surfboards with gift boxes on the grass around it, and
              the palm trees along the street are wrapped in string lights.
            </>
          }
        >
          <p>The cities are decorated for Christmas, and there&apos;s a new cargo type that looks like a gift box.</p>
        </Change>
        <Change>
          <p>A holiday skin pack was added.</p>
        </Change>
        <Change unknown={<>No drop rates or loot tables given.</>}>
          <p>Gift boxes you can open now drop as loot. They can hold anything from common items to really valuable ones.</p>
        </Change>
        <Change>
          <p>Several new higher-rarity loot items were added, some of which you can open from your inventory.</p>
        </Change>
        <Change>
          <p>During the Valuable Cargo city event, there&apos;s now a chance to get extremely valuable cargo instead of the usual.</p>
        </Change>
        <Change>
          <p>Decorative vehicles now spawn at random around the city. Kefir says this one is a trial.</p>
        </Change>
      </ul>
      <Shot
        src="tree"
        alt="Looty Bay plaza with a Christmas tree made of surfboards and gift boxes on the grass"
        caption="The surfboard Christmas tree in Looty Bay."
      />
      <Shot
        src="lights"
        alt="A Looty Bay street with palm trees wrapped in colorful string lights"
        caption="String lights on the palms."
      />

      <h2 id="others" className={h2}>Everything else</h2>
      <ul>
        <Change>
          <p>Some UI windows got easier to use, plus technical improvements and a batch of minor fixes.</p>
        </Change>
      </ul>
      <p className="mt-4">
        Kefir opens the post by saying stability and improvements are their top priority, and closes by calling ROB RUN
        the studio&apos;s flagship game with long-term support planned.
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
