import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import type { Source } from '../../facts';

/*
 * 英語のニュース記事「有料の VIP パスのリーク」（2026-12-19）。日本語の記事（../vip-pass-leak.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 出典・確認日・札は日本語の記事と同じ。効果と値段は robrundb の「Coming soon」で 2026-12-18 に確かめた値（コミュニティ情報・未確認）。
 * 共有画像は日本語の記事と同じもの（右は Nowhere さんの動画の画像。2026-12-19 ユーザー決定で英語版にも使う）。
 */

const CHECKED = '2026-12-18';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });

const VIDEO_URL = 'https://youtu.be/cuS_bavjDfc';

const SRC = {
  helpPurchase: o(
    'Kefir help center: "Do purchases affect gameplay?"',
    'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1368-do-purchases-affect-gameplay/',
  ),
  steamNews: o('Official Steam news for ROB RUN (nothing about a VIP pass)', 'https://store.steampowered.com/news/app/4262460'),
  video: c('YouTube: "ROB RUN Has a Paid VIP Pass Hidden in the Game Files.." by Nowhere (Dec 16, 2026)', VIDEO_URL),
  dbSoon: c('robrundb: "Coming soon" (VIP pass section)', 'https://robrundb.com/coming-soon'),
  citySecrets: c('robrun.city: "Secrets" (the VIP Room door)', 'https://robrun.city/secrets'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'vip-pass-leak',
  section: 'news',
  title: 'ROB RUN leak: a paid VIP pass is sitting in the game files (not in the game yet)',
  summary: "Faster laundering for B-Coins, apparently. You can't buy it and Kefir hasn't said a word",
  description:
    "Dataminers found a B-Coins \"VIP pass\" in ROB RUN's files. What it would do (laundering speed, cop rewards), the 1 to 30-day prices, and why it clashes with Kefir saying purchases are cosmetic only. Not in the game as of December 18, 2026.",
  publishedAt: CHECKED,
  updatedAt: '2026-12-19',
  status: 'published',
  image: '/rob-run/news/vip-pass-leak/cover.webp',
  /** 共有画像は日本語の記事と同じ（右は Nowhere さんの動画の画像・許可を得て使用） */
  ogImage: '/og/rob-run/vip-pass-leak.jpg?v=2',
  sources: [SRC.helpPurchase, SRC.steamNews, SRC.video, SRC.dbSoon, SRC.citySecrets],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';

function Tag({ kind }: { kind: 'official' | 'community' | 'unknown' }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (kind === 'official') return <span className={`${cls} border border-lamp text-lamp`}>Official</span>;
  if (kind === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>Unknown</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>Community, unverified</span>;
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

type Perk = { what: string; hint: string; value: string; note: React.ReactNode };

const PERKS: Perk[] = [
  {
    what: 'Laundering speed',
    hint: 'How fast dirty money turns clean',
    value: '+50%',
    note: (
      <>
        robrundb says this also speeds up laundering through Lenny. It doesn&apos;t say whether it applies to the
        laundering desk in your own house
      </>
    ),
  },
  {
    what: 'Cop rewards',
    hint: 'What you get paid for stopping robbers as a cop',
    value: '+15%',
    note: <>Only matters if you play cop</>,
  },
  {
    what: 'Confiscated value counted toward sentence',
    hint: 'How much of the stuff taken off you at arrest gets added to your jail time',
    value: '+25%',
    note: (
      <>
        Hard to say if that&apos;s a perk or a penalty. According to <S s={SRC.citySecrets}>robrun.city</S>, there are
        several doors in jail that won&apos;t open and say you need a longer sentence, so a longer sentence may get you
        into more places. The video ties this perk to wipes (the federal raid), but robrundb says nothing about wipes
      </>
    ),
  },
];

function PerkList() {
  return (
    <dl className="mt-4 divide-y divide-line-soft border-y border-line">
      {PERKS.map((p) => (
        <div key={p.what} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,15rem)_5rem_minmax(0,1fr)]">
          <dt className="text-sm text-fog">
            {p.what}
            <span className="mt-0.5 block text-[11px] leading-snug text-fog-mute">{p.hint}</span>
          </dt>
          <dd className="font-mono text-xl leading-none text-lamp sm:pt-0.5">{p.value}</dd>
          <dd className="text-xs leading-relaxed text-fog-dim">
            <span className="mb-1 block">
              <Tag kind="community" />
            </span>
            {p.note}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** robrundb の Coming soon にある値（2026-12-18 に読んだ）。1日あたりはこのサイトで割り算した値（四捨五入） */
const PLANS: { days: number; coins: number }[] = [
  { days: 1, coins: 100 },
  { days: 3, coins: 270 },
  { days: 7, coins: 600 },
  { days: 14, coins: 1200 },
  { days: 30, coins: 2500 },
];

function PriceTable() {
  const max = Math.max(...PLANS.map((p) => p.coins / p.days));
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[420px] border-collapse text-left text-sm">
        <caption className="sr-only">VIP pass durations and prices (values from the game files, unverified)</caption>
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">Duration</th>
            <th className="py-2 pr-3 font-normal">Price (B-Coins)</th>
            <th className="py-2 font-normal">Per day (my math)</th>
          </tr>
        </thead>
        <tbody>
          {PLANS.map((p) => {
            const perDay = p.coins / p.days;
            return (
              <tr key={p.days} className="border-b border-line-soft">
                <td className="py-2 pr-3 font-mono text-fog">
                  {p.days} {p.days === 1 ? 'day' : 'days'}
                </td>
                <td className="py-2 pr-3 font-mono text-fog">{p.coins.toLocaleString('en-US')}</td>
                <td className="py-2">
                  <span className="flex items-center gap-3">
                    <span className="w-12 font-mono text-fog-dim">{Math.round(perDay)}</span>
                    <span aria-hidden className="block h-1.5 border border-dashed border-lamp/70" style={{ width: `${(perDay / max) * 8}rem` }} />
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fog-mute">
        <Tag kind="community" />
        Prices as read from the game files by <S s={SRC.dbSoon}>robrundb</S>; they match the video. Dashed bars because
        they&apos;re unverified.
      </p>
    </div>
  );
}

function Body() {
  return (
    <>
      <p>
        Word is going around that ROB RUN&apos;s files contain a &quot;VIP pass&quot; you&apos;d buy with B-Coins. As of
        December 18, 2026 there&apos;s no way to buy it in-game, and Kefir hasn&apos;t announced anything. The perks and
        prices below are what fan sites pulled from the files. Whether it ever ships, when, and with what numbers is
        anyone&apos;s guess.
      </p>
      <p className="mt-4">
        I first saw this in Nowhere&apos;s 48-second short (
        <S s={SRC.video}>ROB RUN Has a Paid VIP Pass Hidden in the Game Files..</S>, Dec 16). I double-checked the numbers
        against <S s={SRC.dbSoon}>robrundb</S>, one of the sources linked in the video description.
      </p>

      <h2 id="perks" className={h2}>What the pass does</h2>
      <p>
        Per robrundb, while VIP is active you&apos;d get a countdown badge in the side menu. The purchase screen is in the
        files too, but nothing in the game opens it yet. Three perks:
      </p>
      <PerkList />

      <h2 id="price" className={h2}>Price</h2>
      <p>
        Five options: 1, 3, 7, 14 and 30 days. Longer passes are a bit cheaper per day; the 30-day one works out to just
        over 80% of the daily price. B-Coins are the premium currency, the one you buy with real money for skins, packs
        and the battle pass.
      </p>
      <PriceTable />
      <p className="mt-4">
        Real-money price: <Tag kind="unknown" />.{' '}
        <span className="text-fog-dim">
          The video puts 30 days at &quot;about $25&quot;, but I haven&apos;t checked the B-Coins price list myself, so I&apos;m
          not putting a number on it.
        </span>
      </p>

      <h2 id="kefir" className={h2}>Kefir says purchases are cosmetic</h2>
      <p>
        <Tag kind="official" />{' '}
        <span>
          Kefir&apos;s help center answer to &quot;<S s={SRC.helpPurchase}>Do purchases affect gameplay?</S>&quot; says
          B-Coins only buy cosmetics and don&apos;t affect power or progression. It doesn&apos;t mention VIP or
          subscriptions.
        </span>
      </p>
      <p className="mt-4">
        If the pass ships as it is in the files, faster laundering and better cop pay don&apos;t really square with that
        answer. Kefir could change what VIP does, never release it, or reword the help page. No way to know yet. Whatever
        happens, I&apos;ll update this.
      </p>

      <h2 id="room" className={h2}>There&apos;s a &quot;VIP Room&quot; door in the game</h2>
      <p>
        <Tag kind="community" />{' '}
        <span>
          According to <S s={SRC.citySecrets}>robrun.city</S>, about 230 m past the west exit, outside the playable
          area, there&apos;s a door marked &quot;VIP Room&quot; that says &quot;No VIP pass&quot; when you try it. That
          looks like a different place from the strip club VIP room on my{' '}
          <Link href="/en/rob-run/tools/keys" className={link}>
            keys and safes map
          </Link>{' '}
          (the one you open with a room key). I haven&apos;t been out to that door yet. When I do, I&apos;ll grab a
          screenshot and mark it verified.
        </span>
      </p>

      <h2 id="when-added" className={h2}>If it ships</h2>
      <p>
        I&apos;ll check where to buy it, the price and the perks in-game and rewrite this. Laundering speed also matters
        for the dirty money you keep at home, so I&apos;ll revisit the{' '}
        <Link href="/en/rob-run/guides/house" className={link}>
          house guide
        </Link>{' '}
        too. The mansion and crypto farm, which also turned up in the files, are covered in the{' '}
        <Link href="/en/rob-run/news/mansion-crypto-farm-leak" className={link}>
          mansion and crypto farm leak
        </Link>{' '}
        post.
      </p>
      <p className="mt-8 text-xs text-fog-mute">Image in the share card: Nowhere (YouTube, used with permission)</p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
