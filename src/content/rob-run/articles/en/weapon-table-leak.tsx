import Link from 'next/link';
import { XPost } from '@/components/rob-run/XPost';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';
import { SHIPMENT_BY_ID } from '../../shipments';
import { WEAPON_BY_ID } from '../../weapons';

/*
 * 英語のニュース記事「Weapons Table のリーク」（2026-12-24）。日本語の記事（../weapon-table-leak.tsx）と同じ事実を、英語のプレイヤー向けに書いたもの（訳ではない）。
 * 出典・確認日・札・画像の扱いは日本語の記事と同じ。
 */

const CHECKED = '2026-12-24';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });

const X_POST = 'https://x.com/robrunleaks/status/2134027970276712655';
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  faq: o('Official Steam post: "ROB RUN: Answering Your Most Frequently Asked Questions" (Nov 13, 2026)', `${NEWS}1849192144187218`),
  delay: o('Official Steam post: "Anti-Cheat Measures and Servers" (Nov 23, 2026)', `${NEWS}1849827110441426`),
  update: o('Official Steam post: "Update" (Dec 4, 2026)', `${NEWS}1851095567578528`),
  robfun: c('robfun.ru: "Weapon workbench"', 'https://robfun.ru/en/leaks/weapon-table/'),
  dbSoon: c('robrundb: "Coming soon" (Weapons Table section)', 'https://robrundb.com/coming-soon'),
  xPost: c('@robrunleaks on X (Dec 19, 2026)', X_POST),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'weapon-table-leak',
  section: 'news',
  news: 'leak',
  title: 'ROB RUN leak: a Weapons Table for repairing and upgrading guns (not in the game yet)',
  summary: 'Leaked images show a bench by your house that fixes durability and takes a Mk2 to Mk3. Kefir has only confirmed repairs',
  description:
    "You can't repair guns in ROB RUN right now, and every death costs durability. Images said to be from the Dec 18 update files show a Weapons Table with Repair and Upgrades tabs. Here's what's in them, what Kefir has actually said, and what nobody knows yet.",
  publishedAt: CHECKED,
  updatedAt: '2026-12-25',
  status: 'published',
  image: '/rob-run/news/weapon-table-leak/cover.webp?v=2',
  ogImage: '/og/rob-run/weapon-table-leak.jpg?v=2',
  sources: [SRC.faq, SRC.delay, SRC.update, SRC.robfun, SRC.dbSoon, SRC.xPost],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

const kl2 = WEAPON_BY_ID.get('kl545_m2')!;
const kl3 = WEAPON_BY_ID.get('kl545_m3')!;
const kl3Shop = SHIPMENT_BY_ID.get('kl545_m3')!;

function Tag({ kind }: { kind: 'checked' | 'official' | 'community' }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (kind === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>Verified</span>;
  if (kind === 'official') return <span className={`${cls} border border-lamp text-lamp`}>Official</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>Community, unverified</span>;
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

const SEEN: { where: string; words: string; what: string }[] = [
  {
    where: 'The bench',
    words: 'WEAPONS TABLE / Open / Modify',
    what: 'A desk with a toolbox and a lamp against the outside wall of what looks like a trailer, with a pistol-and-wrench marker floating over it',
  },
  {
    where: 'Repair tab',
    words: 'REPAIR',
    what: 'A rifle in the slot, then an icon of gun parts with "24/24" under it. Your bag is open on the right',
  },
  {
    where: 'Upgrades tab',
    words: 'UPGRADES',
    what: '"KL545 MK2 ≫ KL545 MK3", with the same parts icon and the same "24/24"',
  },
];

function SeenList() {
  return (
    <dl className="mt-4 divide-y divide-line-soft border-y border-dashed border-line-strong">
      {SEEN.map((r) => (
        <div key={r.where} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
          <dt className="text-sm text-fog">
            {r.where}
            <span className="mt-0.5 block font-mono text-xs leading-snug text-lamp">{r.words}</span>
          </dt>
          <dd className="text-sm leading-relaxed text-fog-dim">{r.what}</dd>
        </div>
      ))}
    </dl>
  );
}

function NowAndThen() {
  const rows: { q: string; now: string; then: string }[] = [
    { q: 'Lost durability', now: "Gone for good. At 0 you're buying a new one", then: 'Fix it in the Repair tab' },
    {
      q: 'Getting a KL-545 Mk3',
      now: `Research it for ${money(kl3Shop.research)}, then buy one for ${money(kl3Shop.price)}`,
      then: 'Turn the Mk2 you already own into a Mk3',
    },
    { q: 'What it costs', now: 'Cash', then: 'Something that looks like gun parts (24/24)' },
  ];
  return (
    <div className="mt-4">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">How guns work now, and how they would work if the leaked images are accurate</caption>
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="w-[22%] py-2 pr-3 font-normal" />
            <th className="w-[39%] py-2 pr-3 font-normal">Now</th>
            <th className="border-l border-dashed border-line-strong py-2 pl-3 font-normal text-lamp">
              If the images are right (unverified)
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.q} className="border-b border-line-soft align-top">
              <th scope="row" className="py-3 pr-3 font-normal text-fog">{r.q}</th>
              <td className="py-3 pr-3 leading-relaxed text-fog-dim">{r.now}</td>
              <td className="border-l border-dashed border-line-strong py-3 pl-3 leading-relaxed text-fog-dim">{r.then}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Body() {
  return (
    <>
      <p className="rounded border border-lamp px-4 py-3 text-sm leading-relaxed text-fog">
        As of December 24, 2026, the Weapons Table is not in the game. Kefir has said weapon repair is planned, and
        the in-game roadmap has a &quot;Weapon Table&quot; card, but nothing official covers these images or upgrading a Mk2 to a Mk3. The images come from fan sites that
        say they pulled them from the game files. It may never ship, and it could look different if it does.
      </p>

      <h2 id="now" className={h2}>Right now, lost durability is gone for good</h2>
      <p>
        <Tag kind="checked" />{' '}
        <span>Guns start at 3 durability and lose 1 every time you die. At 0 the gun is broken and won&apos;t fire.</span>
      </p>
      <p className="mt-4">
        <Tag kind="official" />{' '}
        <span>
          Kefir says the same in its <S s={SRC.faq}>November 13 FAQ</S>: no repairs at the moment, and losing durability on
          death is there on purpose, as an item sink for the economy.
        </span>
      </p>

      <h2 id="images" className={h2}>What the leaked images show</h2>
      <p>
        After the December 18 Christmas update, <S s={SRC.dbSoon}>robrundb</S> and <S s={SRC.robfun}>robfun.ru</S> put up
        the same three images. Both say they&apos;re from the in-game tutorial. Two of the three are in this post:
      </p>
      <XPost
        url={X_POST}
        author="@robrunleaks"
        date="Dec 19, 2026"
        note="The Upgrades tab and the bench outside the house. I don't know if this account found them first."
        lang="en"
      />
      <p>
        X shows a &quot;made with AI&quot; label on that post (as of December 24), and I don&apos;t know why. The other two
        sites have the same images, but I don&apos;t datamine the game myself, so I can&apos;t tell you whether these are
        untouched game files.
      </p>
      <p className="mt-4 flex flex-wrap items-center gap-2">
        Here&apos;s everything readable in the three images.
        <Tag kind="community" />
      </p>
      <SeenList />
      <p className="mt-4">
        According to robrundb, the images are all there is: no text and no code for the bench yet. That&apos;s a lot less
        to go on than the{' '}
        <Link href="/en/rob-run/news/mansion-crypto-farm-leak" className={link}>
          Mansion and Crypto Farm
        </Link>
        , which already have prices and stats in the files.
      </p>

      <h2 id="kefir" className={h2}>What Kefir has actually said</h2>
      <p>
        <Tag kind="official" />{' '}
        <span>
          That same FAQ says a weapon repair mechanic is planned for a future update. No date, no word on whether
          you&apos;d do it at a bench or a shop, and nothing about upgrades.
        </span>
      </p>
      <p className="mt-4">
        <Tag kind="official" />{' '}
        <span>
          Since then, Kefir <S s={SRC.delay}>put some upcoming mechanics on hold</S> to focus on anti-cheat (November 23)
          and said its <S s={SRC.update}>planned update will take longer</S> (December 4). It didn&apos;t name what&apos;s
          delayed, so repairs may or may not be on that list.
        </span>
      </p>
      <p className="mt-4">
        <Tag kind="checked" />{' '}
        <span>
          The in-game &quot;In Future Updates&quot; screen has nine cards, and the first one is &quot;Weapon Table&quot;
          (checked December 25, version 0.7.4.4089). The art shows a guy putting a rifle together at a bench. No date, and
          no word on repairs or upgrades.
        </span>
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/rob-run/news/upcoming-jobs/future-1.webp"
          alt="Cards on ROB RUN's In Future Updates screen. Weapon Table is on the far left"
          width={1280}
          height={511}
          loading="lazy"
          className="h-auto w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">Weapon Table is the first card.</figcaption>
      </figure>

      <h2 id="change" className={h2}>What would change</h2>
      <NowAndThen />
      <p className="mt-4">
        Going from a KL-545 Mk2 to a Mk3 takes the mag from {kl2.stats.magazine} to {kl3.stats.magazine} rounds. If the
        bench lets you skip the research, that would be huge right after a wipe. It might still want the research first,
        though. The images don&apos;t say.
      </p>
      <p className="mt-4">
        Repairs would make it easier to actually bring your expensive guns out, since every death currently eats into how
        long you get to keep them. That&apos;s my guess from the images. If the parts turn out to be rare, it&apos;s a
        different story.
      </p>

      <h2 id="unknown" className={h2}>What nobody knows yet</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>When it&apos;s coming</li>
        <li>What the bench costs, and whether it needs research or a certain house</li>
        <li>What the parts are and where you get them, or whether &quot;24/24&quot; means have/need</li>
        <li>How much durability one repair gives back, and whether a gun at 0 can be saved</li>
        <li>Whether it works on every gun or just the KL-545 in the example</li>
        <li>Whether armor can be repaired too (Kefir only mentions weapons)</li>
      </ul>

      <h2 id="when-added" className={h2}>If it ships</h2>
      <p>
        I&apos;ll check the cost, the parts and the durability you get back in-game and rewrite this. Until then, stats and
        prices for every Mk are in the{' '}
        <Link href="/en/rob-run/items/weapons" className={link}>
          weapons table
        </Link>
        , and research costs are in the{' '}
        <Link href="/en/rob-run/tools/shipments" className={link}>
          Shipments planner
        </Link>
        . The{' '}
        <Link href="/en/rob-run/news/vip-pass-leak" className={link}>
          paid VIP pass
        </Link>{' '}
        is another one that came out of the files.
      </p>
      <p className="mt-8 text-xs text-fog-mute">
        Cover image: leaked image said to be from the game files, via{' '}
        <S s={SRC.xPost}>@robrunleaks on X</S>. Game screen © Kefir
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
