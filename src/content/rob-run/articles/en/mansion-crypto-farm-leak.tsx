import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';
import { XPost } from '@/components/rob-run/XPost';
import { STRUCTURES } from '../../decoder';
import { SHIPMENT_BY_ID, shipmentImage } from '../../shipments';
import { ITEM_IMAGE_CREDIT_EN } from '../../collections';

/*
 * 英語のニュース記事「豪邸とクリプトファームのリーク」（2026-12-19）。日本語の記事（../mansion-crypto-farm-leak.tsx）と同じ事実を、
 * 英語のプレイヤー向けに書き直したもの（訳ではない）。値・出典・札・確認日・X の埋め込みは日本語の記事と同じ。
 * トレーラーとスモールハウスの値は 2026-12-18 に確認済みにしたので、英語版ではそう書く（日本語の記事の比べる表の注は 12-17 の時点の書き方のまま）。
 */

const CHECKED = '2026-12-17';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });

const SRC = {
  segMansion: c('SegFault "RobRun Helper" Leaks: Mansion', 'https://robrun.segfault.gg/leaks/mansion'),
  segCrypto: c('SegFault "RobRun Helper" Leaks: Crypto Farm', 'https://robrun.segfault.gg/leaks/crypto'),
  dbSoon: c('robrundb: "Coming soon"', 'https://robrundb.com/coming-soon'),
  dbMansion: c('robrundb: "Mansion" (value change log)', 'https://robrundb.com/items/mansion'),
  dbCryptoGuide: c('robrundb: "Crypto Farm is coming" (Dec 3, 2026)', 'https://robrundb.com/guide/crypto-farm-is-coming'),
  city: c('robrun.city: "Datamining"', 'https://robrun.city/datamining'),
  timesaver: c('Timesaver: "ROB RUN Leaks" (Dec 9, 2026)', 'https://timesaver.gg/blog/rob-run-leaks'),
  wikiMansion: c('robrun-wiki.com: "Mansion"', 'https://robrun-wiki.com/en/wiki/construction/mansion/'),
  wikilyMansion: c('wikily.gg: "Mansion"', 'https://wikily.gg/rob-run/base-items/mansion'),
  wikilyCrypto: c('wikily.gg: "Crypto Farm"', 'https://wikily.gg/rob-run/crypto-farm'),
} satisfies Record<string, Source>;

const STEAM_NEWS: Source = {
  title: 'Official Steam news for ROB RUN (up to the Dec 11, 2026 hotfix; nothing on a mansion or crypto)',
  url: 'https://store.steampowered.com/news/app/4262460',
  checkedAt: CHECKED,
};

const X_MANSION = 'https://x.com/robrunleaks/status/2129053316071952793';
const X_CRYPTO = 'https://x.com/robrunleaks/status/2129055841101996452';

const meta: RobRunArticle = {
  slug: 'mansion-crypto-farm-leak',
  section: 'news',
  news: 'leak',
  title: 'ROB RUN leaks: the Mansion and the Crypto Farm (not in the game yet)',
  summary: "Neither is in the game and Kefir hasn't announced either. Here's what's in the files, and who found it",
  description:
    "The ROB RUN Mansion and Crypto Farm aren't in the game as of December 17, 2026 and Kefir hasn't said anything. What dataminers pulled from the files (prices, slots, defense), where each number comes from, where the sites disagree, and how the Mansion stacks up against the houses you can buy today.",
  publishedAt: CHECKED,
  updatedAt: '2026-12-19',
  status: 'published',
  image: '/rob-run/news/mansion-crypto-farm-leak/cover.webp',
  ogImage: '/og/rob-run/mansion-crypto-farm-leak.jpg',
  sources: [
    STEAM_NEWS,
    SRC.segMansion,
    SRC.segCrypto,
    SRC.dbSoon,
    SRC.dbMansion,
    SRC.dbCryptoGuide,
    SRC.city,
    SRC.timesaver,
    SRC.wikiMansion,
    SRC.wikilyMansion,
    SRC.wikilyCrypto,
  ],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const h3 = 'mt-8 mb-2 text-base font-bold text-fog';
const link = 'text-lamp underline';

function Tag({ kind = 'community' }: { kind?: 'community' | 'unknown' }) {
  return kind === 'unknown' ? (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-line px-1.5 py-px text-[11px] leading-snug text-fog-mute">
      Unknown
    </span>
  ) : (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-dashed border-line-strong px-1.5 py-px text-[11px] leading-snug text-fog-mute">
      Community, unverified
    </span>
  );
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

/** 項目の名前の下に添える1行の説明 */
const HINT: Record<string, string> = {
  Price: 'Black Market price, in-game money',
  'Building price': 'Black Market price, in-game money',
  'Cargo workbenches': "How many of these workbenches you can place (called cargo workbench in the files). I don't know what they do",
  'Storage slots': 'How many storage containers you can place',
  'Built-in containers': 'Containers that come with the rooms (bedroom, kitchen, toilet)',
  'Shelf slots': 'How many shelves you can place',
  'First aid kit slots': 'How many first aid kits you can place',
  'Base defense': 'Defense with no fuses. Decoders take it to 0 to get in',
  'Building base defense': 'Defense with no fuses. Decoders take it to 0 to get in',
  'Fuse slots': 'Each fuse adds defense (Uncommon +1, Epic +3, Legendary +5)',
  'Building fuse slots': 'Each fuse adds defense (Uncommon +1, Epic +3, Legendary +5)',
  'Building special slots': "Slots for special modules. I don't know what goes in them",
  Doors: "Number of doors inside. No site says what they do in-game",
  Blinds: "Number of window blinds. No site says what they do in-game",
  'Max defense': 'Every fuse slot filled with a Legendary fuse',
  'Dirty money cap': 'How much unwashed cash the house can hold',
  'Laundering speed-up slots': 'Slots for parts that make laundering faster',
  'Slots per workbench': 'Parts you can put in one crypto workbench',
  'Graphics card values': 'Two values from the files. resource looks like durability or capacity, power like mining strength, but neither is confirmed',
  'Overclock part': 'Speeds up mining',
  'Cooling part': 'Makes graphics cards wear out slower',
  'Wallet stack size': 'How many wallets stack in one bag slot',
  'Workbench, card and part prices': 'Prices for the crypto workbench, graphics cards, overclock and cooling parts',
  'Wallet sell price': 'What a finished wallet sells for at the fence',
  'Mining speed': 'How long one wallet takes',
  Power: 'How much electricity the farm needs',
  Research: "Cost to unlock it in Shipments on Lenny's laptop",
};

function Item({ what, wideHint = false }: { what: string; wideHint?: boolean }) {
  const hint = HINT[what];
  return (
    <span>
      <span className="block">{what}</span>
      {hint && <span className={`mt-0.5 text-[11px] leading-snug text-fog-mute ${wideHint ? 'hidden sm:block' : 'block'}`}>{hint}</span>}
    </span>
  );
}

type Row = { what: string; value: string; unknown?: boolean; from: React.ReactNode };

function ValueTable({ rows, caption }: { rows: Row[]; caption: string }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal" />
            <th className="py-2 pr-3 font-normal">Value</th>
            <th className="py-2 font-normal">Where it comes from, and disagreements</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.what} className="border-b border-line-soft align-top">
              <td className="w-[38%] py-2 pr-3 text-fog-dim">
                <Item what={r.what} />
              </td>
              <td className="py-2 pr-3">
                <span className="block font-mono whitespace-nowrap text-fog">{r.value}</span>
                <span className="mt-1 block">
                  <Tag kind={r.unknown ? 'unknown' : 'community'} />
                </span>
              </td>
              <td className="py-2 text-xs leading-relaxed text-fog-dim">{r.from}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const MANSION_ROWS: Row[] = [
  {
    what: 'Price',
    value: '$1,500,000',
    from: (
      <>
        <S s={SRC.segMansion}>SegFault</S>, <S s={SRC.dbSoon}>robrundb</S> and <S s={SRC.city}>robrun.city</S> agree. Per
        robrundb&apos;s <S s={SRC.dbMansion}>change log</S> it went up from $1,000,000 on Oct 15, 2026, during the playtest
      </>
    ),
  },
  {
    what: 'Cargo workbenches',
    value: '3',
    from: (
      <>
        SegFault, robrundb, robrun.city. <S s={SRC.wikiMansion}>robrun-wiki.com</S> says there&apos;s no solid source
      </>
    ),
  },
  { what: 'Storage slots', value: '7', from: <>SegFault, robrundb</> },
  { what: 'Built-in containers', value: '7', from: <>Bedroom, kitchen and toilet containers. SegFault, robrundb, robrun.city</> },
  { what: 'Shelf slots', value: '5', from: <>SegFault, robrundb, robrun.city</> },
  { what: 'First aid kit slots', value: '3', from: <>SegFault, robrundb, robrun.city</> },
  {
    what: 'Base defense',
    value: '30',
    from: (
      <>
        On robrundb and robrun.city, not in SegFault&apos;s extract. <S s={SRC.timesaver}>Timesaver</S> also flags it as
        robrundb-only
      </>
    ),
  },
  { what: 'Fuse slots', value: '42', from: <>Like base defense, only robrundb and robrun.city. robrun-wiki.com also lists 42</> },
  { what: 'Doors', value: '14', from: <>SegFault</> },
  { what: 'Blinds', value: '9', from: <>SegFault, which also mentions a pool</> },
  {
    what: 'Dirty money cap',
    value: 'Unknown',
    unknown: true,
    from: (
      <>
        Only <S s={SRC.wikilyMansion}>wikily.gg</S> says $100,000,000, with no source. No other site lists it
      </>
    ),
  },
  { what: 'Laundering speed-up slots', value: 'Unknown', unknown: true, from: <>Only wikily.gg says 6 (no source given)</> },
];

const CRYPTO_ROWS: Row[] = [
  {
    what: 'Building price',
    value: '$24,000',
    from: (
      <>
        <S s={SRC.segCrypto}>SegFault</S>, robrundb, robrun.city, <S s={SRC.wikilyCrypto}>wikily.gg</S>
      </>
    ),
  },
  { what: 'Building fuse slots', value: '9', from: <>SegFault, robrundb</> },
  { what: 'Building special slots', value: '3', from: <>SegFault, robrundb</> },
  { what: 'Building base defense', value: '5', from: <>SegFault, robrundb, wikily.gg</> },
  {
    what: 'Slots per workbench',
    value: '6 cards, 1 overclock, 1 cooling',
    from: (
      <>
        <S s={SRC.dbCryptoGuide}>robrundb&apos;s post</S> (Dec 3), SegFault, robrun.city
      </>
    ),
  },
  {
    what: 'Graphics card values',
    value: 'resource 100, power 10',
    from: <>SegFault, robrundb. robrundb&apos;s post reads resource as durability. Broken cards are 0 on both</>,
  },
  { what: 'Overclock part', value: '0.1', from: <>A speed multiplier. Timesaver reads it as 10% faster</> },
  { what: 'Cooling part', value: '×0.9', from: <>A card wear multiplier (SegFault)</> },
  { what: 'Wallet stack size', value: '10', from: <>What the workbench produces. SegFault, robrundb</> },
  {
    what: 'Workbench, card and part prices',
    value: 'Unknown',
    unknown: true,
    from: (
      <>
        robrundb and robrun.city list $10,000 ($1,000 for a broken card), but robrun.city and Timesaver think those are
        placeholders. SegFault says unknown
      </>
    ),
  },
  {
    what: 'Wallet sell price',
    value: 'Unknown',
    unknown: true,
    from: (
      <>
        wikily.gg and robrun-wiki.com (the lead for this site&apos;s sell price list) say $4,000. Neither says where that
        number comes from
      </>
    ),
  },
  {
    what: 'Mining speed',
    value: 'Unknown',
    unknown: true,
    from: <>Nobody has it. robrun.city thinks it&apos;s set server-side, not in the files</>,
  },
  { what: 'Power', value: 'Unknown', unknown: true, from: <>Nobody has it</> },
  { what: 'Research', value: 'Unknown', unknown: true, from: <>Nobody has it</> },
];

type Step = { date: string; who: string; what: string; none?: boolean };

const STEPS: Step[] = [
  { date: 'Oct 2', who: 'robrundb log', what: 'Mansion shows up in playtest data' },
  { date: 'Dec 3', who: 'robrundb', what: 'Crypto Farm post' },
  { date: 'Dec 4', who: 'SegFault', what: 'Values for both go up' },
  { date: 'Dec 5', who: '@robrunleaks', what: 'Images posted on X' },
  { date: 'Dec 9', who: 'Timesaver', what: 'Roundup of the sources' },
  { date: 'Dec 11', who: 'robrun.city', what: 'Re-read on a newer build' },
  { date: 'Dec 17', who: 'Kefir', what: 'Still no announcement', none: true },
];

function Timeline() {
  return (
    <figure className="mt-4">
      <ol className="relative grid gap-y-3 border-l border-line-strong pl-5 sm:grid-cols-7 sm:gap-x-2 sm:border-t sm:border-l-0 sm:pt-4 sm:pl-0">
        {STEPS.map((st) => (
          <li key={st.date} className="relative text-xs leading-snug">
            <span
              aria-hidden
              className={`absolute top-1 -left-[1.6rem] block h-2.5 w-2.5 rounded-full sm:-top-[1.33rem] sm:left-0 ${
                st.none ? 'border border-fog-mute bg-night' : 'bg-lamp'
              }`}
            />
            <span className="block font-mono text-fog">{st.date}</span>
            <span className={`block ${st.none ? 'text-fog' : 'text-lamp'}`}>{st.who}</span>
            <span className="block text-fog-mute">{st.what}</span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-xs text-fog-mute">
        Dates as each site gives them (not all converted to one time zone). I couldn&apos;t work out who read the files first.
      </figcaption>
    </figure>
  );
}

const ROOM_GROUPS: { group: string; items: { n: string; what: string; say: string }[] }[] = [
  {
    group: 'Storage',
    items: [
      { n: '7', what: 'Storage', say: 'up to 7 storage containers' },
      { n: '5', what: 'Shelves', say: 'up to 5 shelves' },
      { n: '7', what: 'Built-in containers', say: 'come with the bedroom, kitchen and toilet' },
    ],
  },
  {
    group: 'Crafting and healing',
    items: [
      { n: '3', what: 'Cargo workbenches', say: "up to 3. I don't know yet what they do" },
      { n: '3', what: 'First aid kits', say: 'up to 3' },
    ],
  },
  {
    group: 'The building',
    items: [
      { n: '14', what: 'Doors', say: 'inside the house' },
      { n: '9', what: 'Blinds', say: 'on the windows' },
      { n: '1', what: 'Pool', say: 'out back' },
    ],
  },
];

function MansionRooms() {
  return (
    <figure className="mt-5 rounded border border-line bg-night-soft px-4 py-2">
      {ROOM_GROUPS.map((g) => (
        <section key={g.group} className="border-b border-line-soft py-3 last:border-b-0 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4">
          <p className="mb-2 text-xs text-lamp sm:mb-0 sm:pt-1">{g.group}</p>
          <ul className="space-y-2">
            {g.items.map((it) => (
              <li key={it.what} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-3">
                <span className="text-right font-mono text-xl leading-none text-fog">{it.n}</span>
                <span className="text-sm">
                  <span className="text-fog">{it.what}</span>
                  <span className="ml-2 text-xs text-fog-mute">{it.say}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <figcaption className="py-2 text-xs text-fog-mute">All numbers from the game files; none checked in-game (community, unverified).</figcaption>
    </figure>
  );
}

type Site = 'seg' | 'db' | 'city';
const SITES: { id: Site; name: string }[] = [
  { id: 'seg', name: 'SegFault' },
  { id: 'db', name: 'robrundb' },
  { id: 'city', name: 'robrun.city' },
];

type Backing = { what: string; value: string; by: Site[] };

const LEVELS: { n: 3 | 2 | 1 | 0; label: string; why: string; tone: string }[] = [
  { n: 3, label: 'High', why: 'All three sites agree', tone: 'bg-lamp text-night border-lamp' },
  { n: 2, label: 'Medium', why: 'Two sites agree', tone: 'border-lamp text-lamp' },
  { n: 1, label: 'Low', why: 'Only one site has it', tone: 'border-dashed border-line-strong text-fog-dim' },
  { n: 0, label: 'No idea', why: 'No solid number anywhere', tone: 'border-line text-fog-mute' },
];

function BackingChart({ rows, unknown }: { rows: Backing[]; unknown: string[] }) {
  const siteName = (id: Site) => SITES.find((st) => st.id === id)!.name;
  return (
    <figure className="mt-3 rounded border border-line bg-night-soft px-4 py-4">
      <p className="text-xs leading-relaxed text-fog-mute">
        Three sites have read the game files: SegFault, robrundb and robrun.city. I grouped each number by how many of them
        give the same value. The more that agree, the less likely it&apos;s a misread (none of it is checked in-game).
      </p>
      <div className="mt-3">
        {LEVELS.map((lv) => {
          const items = rows.filter((r) => r.by.length === lv.n);
          if (lv.n === 0 ? unknown.length === 0 : items.length === 0) return null;
          return (
            <section key={lv.n} className="border-t border-line-soft py-3 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-4">
              <div className="mb-2 sm:mb-0">
                <p className="text-xs text-fog-mute">Confidence</p>
                <span className={`mt-0.5 inline-block rounded-sm border px-2 py-0.5 text-sm font-bold ${lv.tone}`}>{lv.label}</span>
                <p className="mt-1 text-[11px] leading-snug text-fog-mute">{lv.why}</p>
              </div>
              <ul className="space-y-1.5">
                {lv.n === 0
                  ? unknown.map((u) => (
                      <li key={u} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-fog-dim">{u}</span>
                        <span className="text-xs text-fog-mute">Unknown</span>
                      </li>
                    ))
                  : items.map((r) => (
                      <li key={r.what} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-fog-dim">
                          {r.what}
                          {lv.n < 3 && <span className="ml-2 text-[11px] text-fog-mute">{r.by.map(siteName).join(', ')}</span>}
                        </span>
                        <span className="font-mono text-xs whitespace-nowrap text-fog">{r.value}</span>
                      </li>
                    ))}
              </ul>
            </section>
          );
        })}
      </div>
    </figure>
  );
}

const MANSION_BACKING: Backing[] = [
  { what: 'Price', value: '$1,500,000', by: ['seg', 'db', 'city'] },
  { what: 'Cargo workbenches', value: '3', by: ['seg', 'db', 'city'] },
  { what: 'Shelf slots', value: '5', by: ['seg', 'db', 'city'] },
  { what: 'First aid kit slots', value: '3', by: ['seg', 'db', 'city'] },
  { what: 'Storage slots', value: '7', by: ['seg', 'db'] },
  { what: 'Base defense', value: '30', by: ['db', 'city'] },
  { what: 'Fuse slots', value: '42', by: ['db', 'city'] },
  { what: 'Doors', value: '14', by: ['seg'] },
  { what: 'Blinds', value: '9', by: ['seg'] },
];

const CRYPTO_BACKING: Backing[] = [
  { what: 'Building price', value: '$24,000', by: ['seg', 'db', 'city'] },
  { what: 'Parts per workbench', value: '6 cards, 1 overclock, 1 cooling', by: ['seg', 'db', 'city'] },
  { what: 'Building fuse slots', value: '9', by: ['seg', 'db'] },
  { what: 'Building special slots', value: '3', by: ['seg', 'db'] },
  { what: 'Building base defense', value: '5', by: ['seg', 'db'] },
  { what: 'Per graphics card', value: 'resource 100, power 10', by: ['seg', 'db'] },
  { what: 'Wallet stack size', value: '10', by: ['seg', 'db'] },
];

function MoreTable({ children }: { children: React.ReactNode }) {
  return (
    <details className="mt-4 rounded border border-line px-4 py-2 text-sm">
      <summary className="cursor-pointer py-1 text-fog-dim hover:text-fog">Show every value with its source</summary>
      {children}
    </details>
  );
}

const trailer = STRUCTURES.find((s) => s.id === 'trailer')!;
const smallHouse = STRUCTURES.find((s) => s.id === 'small-house')!;

const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;
const fullDefense = (base: number, slots: number) => base + slots * 5;

type Cell = string | null;
type CompareRow = { what: string; cells: [Cell, Cell, Cell]; estimate?: boolean };

const COMPARE: CompareRow[] = [
  { what: 'Price', cells: [fmt(SHIPMENT_BY_ID.get('home_1')!.price), fmt(SHIPMENT_BY_ID.get('home_2')!.price), '$1,500,000'] },
  { what: 'Base defense', cells: [String(trailer.base), String(smallHouse.base), '30'] },
  { what: 'Fuse slots', cells: [String(trailer.slots), String(smallHouse.slots), '42'] },
  {
    what: 'Max defense',
    estimate: true,
    cells: [String(fullDefense(trailer.base, trailer.slots)), String(fullDefense(smallHouse.base, smallHouse.slots)), String(fullDefense(30, 42))],
  },
  { what: 'Dirty money cap', cells: ['$5,000,000', '$50,000,000', null] },
  { what: 'Laundering speed-up slots', cells: ['1', '3', null] },
  { what: 'Cargo workbenches', cells: [null, null, '3'] },
];

const HOUSES: { name: string; icon?: string }[] = [
  { name: 'Trailer', icon: shipmentImage('home_1') },
  { name: 'Small House', icon: shipmentImage('home_2') },
  { name: 'Mansion' },
];

function HouseCompare() {
  return (
    <figure className="mt-5">
      <div className="overflow-x-auto rounded border border-line bg-night-soft">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <caption className="sr-only">Trailer vs Small House vs Mansion</caption>
          <thead>
            <tr className="border-b border-line">
              <th className="px-3 py-3 align-bottom text-xs font-normal text-fog-mute" />
              {HOUSES.map((h, i) => (
                <th key={h.name} className={`w-[22%] px-1 py-3 text-center align-bottom font-normal sm:w-[19%] sm:px-2 ${i === 2 ? 'bg-lamp/5' : ''}`}>
                  {h.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={h.icon} alt={`${h.name} icon`} width={64} height={56} loading="lazy" className="mx-auto h-14 w-auto rounded bg-tile p-1" />
                  ) : (
                    <span className="mx-auto flex h-14 w-16 items-center justify-center rounded border border-dashed border-lamp px-1 text-[10px] leading-tight text-lamp">
                      No image
                      <br />
                      yet
                    </span>
                  )}
                  <span className={`mt-1.5 block text-sm ${i === 2 ? 'text-lamp' : 'text-fog'}`}>{h.name}</span>
                  <span className="block text-[10px] text-fog-mute">{i === 2 ? 'leaked, not in game' : 'in the game'}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((r) => (
              <tr key={r.what} className="border-b border-line-soft last:border-b-0">
                <td className="px-2 py-2.5 align-top text-fog-dim sm:px-3">
                  <Item what={r.what} wideHint />
                  {r.estimate && (
                    <span className="mt-0.5 block text-[11px] text-lamp/80">
                      Estimate<span className="hidden sm:inline"> (base defense + fuse slots × 5)</span>
                    </span>
                  )}
                </td>
                {r.cells.map((cell, i) => (
                  <td
                    key={i}
                    className={`px-1 py-2.5 text-center align-top font-mono whitespace-nowrap sm:px-2 ${i === 2 ? 'bg-lamp/5' : ''} ${
                      cell === null ? 'text-xs text-fog-mute' : i === 2 ? 'text-lamp' : 'text-fog'
                    }`}
                  >
                    {cell ?? 'Unknown'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-2 space-y-1 text-xs leading-relaxed text-fog-mute">
        <span className="block">
          The Mansion column is from the game files (community, unverified; sources in the chart and table below). The Trailer
          and Small House columns are the same numbers as my decoder calculator and Shipments tree, which I&apos;ve checked
          in-game (verified 2026-12-18).
        </span>
        <span className="block">
          &quot;Unknown&quot; means I couldn&apos;t find a solid number. Max defense is base defense + fuse slots × 5. On
          phones the row descriptions are hidden.
        </span>
      </figcaption>
    </figure>
  );
}

type CryptoStep = { title: string; say: string; facts: { label: string; value: string; note?: string }[] };

const CRYPTO_STEPS: CryptoStep[] = [
  {
    title: 'Build the Crypto Farm',
    say: 'A shed separate from your house. Defense-wise it’s about a Trailer',
    facts: [
      { label: 'Price', value: '$24,000' },
      { label: 'Base defense', value: '5' },
      { label: 'Fuse slots', value: '9' },
      { label: 'Special slots', value: '3', note: "Don't know what goes in them" },
    ],
  },
  {
    title: 'Put a crypto workbench inside',
    say: "This is what actually mines. How many fit in one building isn't known",
    facts: [{ label: 'Workbench price', value: 'Unknown', note: 'Some sites list $10,000, but it looks like a placeholder' }],
  },
  {
    title: 'Fill the workbench',
    say: 'What one workbench takes',
    facts: [
      {
        label: 'Graphics cards',
        value: '6',
        note: 'The core of it. Each card is "resource 100, power 10", which looks like capacity and mining power, but nobody knows for sure',
      },
      { label: 'Overclock part', value: '1', note: 'Faster mining (file value 0.1; some read it as 10% faster)' },
      { label: 'Cooling part', value: '1', note: 'Cards wear out slower (file value ×0.9)' },
    ],
  },
  {
    title: 'Out come crypto wallets',
    say: 'What the workbench produces',
    facts: [
      { label: 'Stack size', value: '10', note: 'Per bag slot' },
      { label: 'Speed', value: 'Unknown' },
      { label: 'Sell price', value: 'Unknown' },
    ],
  },
];

function CryptoFlow() {
  return (
    <figure className="mt-5 rounded border border-line bg-night-soft px-4 py-4">
      <p className="mb-4 text-xs text-fog-mute">How you get from a shed to a wallet, going by the files</p>
      <ol>
        {CRYPTO_STEPS.map((st, i) => (
          <li key={st.title} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0">
            {i < CRYPTO_STEPS.length - 1 && <span aria-hidden className="absolute top-8 bottom-1 left-[0.95rem] w-px bg-line-strong" />}
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-lamp font-mono text-xs text-lamp">{i + 1}</span>
            <div className="pt-0.5">
              <p className="text-sm font-bold text-fog">{st.title}</p>
              <p className="mt-0.5 text-xs text-fog-mute">{st.say}</p>
              <dl className="mt-2 space-y-1.5">
                {st.facts.map((f) => (
                  <div key={f.label} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] gap-x-3 text-sm">
                    <dt className="text-fog-dim">{f.label}</dt>
                    <dd>
                      <span className={`font-mono ${f.value === 'Unknown' ? 'text-xs text-fog-mute' : 'text-fog'}`}>{f.value}</span>
                      {f.note && <span className="mt-0.5 block text-[11px] leading-snug text-fog-mute">{f.note}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-xs text-fog-mute">All numbers from the game files; none checked in-game (community, unverified).</figcaption>
    </figure>
  );
}

function Body() {
  return (
    <>
      <p className="rounded border border-lamp px-4 py-3 text-sm leading-relaxed text-fog">
        As of December 17, 2026, neither the Mansion nor the Crypto Farm is in the game, and Kefir hasn&apos;t announced
        them. Every number here is something fan sites pulled out of the game files. Whether they ship, when, and with what
        stats is unknown, and things may change before then. I haven&apos;t datamined anything myself, and none of it is
        checked in-game.
      </p>

      <h2 id="mansion" className={h2}>The Mansion</h2>
      <XPost
        url={X_MANSION}
        author="@robrunleaks"
        date="2026-12-05"
        note="Post with Mansion images pulled from the files. Not clear whether this account did the datamining itself."
        lang="en"
      />

      <h3 className={h3}>Compared to the Trailer and Small House</h3>
      <p>
        It costs 2.5× a Small House and has about 1.5× the fuse slots, which works out to 1.6× the max defense. There&apos;s
        no solid number for how much dirty money it holds. Buying, upgrading and defending the houses you can get today is
        all in the{' '}
        <Link href="/en/rob-run/guides/house" className={link}>
          house guide
        </Link>
        .
      </p>
      <HouseCompare />

      <h3 className={h3}>What&apos;s inside</h3>
      <p>
        It&apos;s the third tier after the Trailer and Small House. The item description calls it something like a big,
        heavily guarded mansion. Not to be confused with the Aristocrat&apos;s Mansion you rob.
      </p>
      <MansionRooms />

      <h3 className={h3}>How solid are these numbers?</h3>
      <BackingChart rows={MANSION_BACKING} unknown={['Dirty money cap', 'Laundering speed-up slots']} />
      <MoreTable>
        <ValueTable caption="Mansion values and sources" rows={MANSION_ROWS} />
      </MoreTable>

      <h2 id="crypto-farm" className={h2}>The Crypto Farm</h2>
      <XPost
        url={X_CRYPTO}
        author="@robrunleaks"
        date="2026-12-05"
        note="Post with Crypto Farm and parts images from the files. No numbers in it."
        lang="en"
      />
      <p>
        A mining shed separate from your house. From the files: you put graphics cards in a crypto workbench inside and it
        turns out crypto wallets. According to robrun.city the building is two shipping containers with coolers and solar
        panels on the roof, and there&apos;s no model for the workbench yet.
      </p>
      <CryptoFlow />

      <h3 className={h3}>How solid are these numbers?</h3>
      <BackingChart
        rows={CRYPTO_BACKING}
        unknown={['Workbench, card and part prices', 'Mining speed', 'Wallet sell price', 'Power', 'Research']}
      />
      <MoreTable>
        <ValueTable caption="Crypto Farm values and sources" rows={CRYPTO_ROWS} />
      </MoreTable>

      <h3 className={h3}>What nobody knows</h3>
      <p>
        The big one, how much it makes per hour, nobody can answer. Mining speed isn&apos;t in the files, the workbench and
        part prices look like placeholders, and the research cost hasn&apos;t turned up. It&apos;s also unclear whether
        wallets are just something to sell or have another use. If you see a page already saying it&apos;s profitable or
        pays for itself, keep in mind the numbers you&apos;d need to work that out don&apos;t exist yet.
      </p>

      <h2 id="source" className={h2}>Where this came from</h2>
      <p>
        Since early December, &quot;mansions are coming&quot; and &quot;crypto mining is coming&quot; have been going round X
        and fan sites. Trace it back and it all lands on the same handful of file pulls.
      </p>
      <Timeline />

      <h2 id="when-added" className={h2}>If they ship</h2>
      <p>
        I&apos;ll check the price, slots, dirty money cap and mining speed in-game and rewrite this, with a check date and
        game version on each number, and I&apos;ll note anything that differs from the leak. The paid VIP pass, which also
        turned up in the files, has its own{' '}
        <Link href="/en/rob-run/news/vip-pass-leak" className={link}>
          VIP pass leak
        </Link>{' '}
        post.
      </p>
      <p className="mt-8 text-xs text-fog-mute">{ITEM_IMAGE_CREDIT_EN}</p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
