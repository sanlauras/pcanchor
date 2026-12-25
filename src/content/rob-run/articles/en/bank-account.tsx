import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';

/*
 * 英語の記事「銀行口座の作り方」（2026-12-19）。日本語の記事（../bank-account.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 条件と手順は運営者がゲーム内で確かめたもの（確認済み・2026-12-15・バージョン 0.7.3.4079）。画像・確認日・バージョンは日本語の記事と同じ。
 * クリミナルからシビリアンへの戻り方と、ワイプで口座がどうなるかは確かめていないので書かない（CLAUDE.md ルール6）。
 */

const CHECKED = '2026-12-15';
const VERSION = '0.7.3.4079';

const meta: RobRunArticle = {
  slug: 'bank-account',
  section: 'guides',
  title: 'How to open a bank account in ROB RUN ($5,000 cash, Civilian only)',
  summary: "The bank is at the north end of Downtown. Bring $5,000 in cash and don't go as a Criminal",
  description:
    "Step-by-step with in-game screenshots: where the FIRST NATIONAL BANK is in Looty Bay, what you need ($5,000 cash, Civilian status), and what the account unlocks — laundering payouts, clan funds and more.",
  publishedAt: CHECKED,
  updatedAt: '2026-12-26',
  status: 'published',
  sources: [],
  gameVersion: VERSION,
  image: '/rob-run/guides/bank-account/counter.webp',
  ogImage: '/og/rob-run/bank-account-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const IMG = '/rob-run/guides/bank-account';
const link = 'text-lamp underline';

function Shot({ src, alt, h = 720 }: { src: string; alt: string; h?: number }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={1280}
        height={h}
        loading="lazy"
        className="w-full rounded border border-line"
      />
    </figure>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="border-l-2 border-lamp pl-4">
      <h3 className="font-bold text-fog">
        <span className="mr-2 font-mono text-lamp">{n}</span>
        {title}
      </h3>
      <div className="mt-1">{children}</div>
    </li>
  );
}

function Body() {
  return (
    <>
      <p>
        You don&apos;t start with a bank account in ROB RUN, and you&apos;ll want one sooner than you think. Washed money
        from the laundering desk has nowhere to go without it, you need one to start a clan, and clan funds (Clan
        Balance) come out of the bank too, so no account means no{' '}
        <Link href="/en/rob-run/guides/clan-war" className={link}>
          clan wars
        </Link>
        . Opening one costs money and takes about a minute once you know where to go.
      </p>
      <figure className="mt-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/rob-run/guides/bank-account/counter.webp"
          alt="Bank counter with the BANK EMPLOYEE and the Open Account $5.000 prompt"
          width={1280}
          height={720}
          fetchPriority="high"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">The bank counter. This is where you pay the $5,000.</figcaption>
      </figure>
      <p className="mt-3">
        All the screenshots are from when I opened my own account on {CHECKED} (game version {VERSION}). Player names,
        chat and the Windows overlay are blurred.
      </p>

      <h2 id="before" className={h2}>What you need first</h2>
      <dl className="grid max-w-[560px] grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
        <dt className="font-mono text-lamp">$5,000</dt>
        <dd className="text-fog-dim">In cash, on you. You pay at the counter, so money sitting in your house doesn&apos;t count.</dd>
        <dt className="font-bold text-fog">Civilian</dt>
        <dd className="text-fog-dim">
          You can&apos;t open an account as a Criminal. If &quot;F BECOME A CRIMINAL&quot; is showing at the bottom of the
          screen, you&apos;re still a Civilian and good to go.
        </dd>
      </dl>
      <p className="mt-4 text-xs text-fog-mute">
        Verified in-game ({CHECKED}, version {VERSION}). I haven&apos;t tested how to go back to Civilian once you&apos;ve
        turned Criminal.
      </p>

      <h2 id="steps" className={h2}>Opening the account</h2>
      <ol className="space-y-10">
        <Step n={1} title="Find the bank on the map">
          <p>
            On the Looty Bay map, it&apos;s the pillared building icon with a $ on it at the north edge of Downtown (circled
            below). There&apos;s a similar-looking pillared icon south of Palmside, but it has no $ and it&apos;s not the
            bank.
          </p>
          <Shot src="map" alt="Looty Bay map with the bank icon north of Downtown circled" h={683} />
        </Step>
        <Step n={2} title="Go in through the FIRST NATIONAL BANK entrance">
          <p>
            The sign over the door says FIRST NATIONAL BANK. I used the front doors; the counter is straight ahead once
            you&apos;re inside.
          </p>
          <Shot src="entrance" alt="Front entrance of FIRST NATIONAL BANK with the counter visible through the open doors" />
        </Step>
        <Step n={3} title="Talk to the teller and pick Open Account">
          <p>
            The round counter is labelled PAYMENTS &amp; ENSURANCE (sic). Walk up to the BANK EMPLOYEE behind the glass
            and you&apos;ll get &quot;Open Account $5.000&quot;. Press E.
          </p>
          <Shot src="counter" alt="BANK EMPLOYEE at the counter with the Open Account $5.000 and Speak prompts" />
        </Step>
        <Step n={4} title="Hit OPEN $5.000 on the confirmation screen">
          <p>
            You get an OPENING A BANK ACCOUNT screen. OPEN $5.000 on the right takes the money out of your cash and opens
            the account. CANCEL backs out.
          </p>
          <Shot
            src="confirm"
            alt="OPENING A BANK ACCOUNT screen with the UNLOCKS ACCESS TO list, an IN DEVELOPMENT note, and CANCEL / OPEN $5.000 buttons"
            h={386}
          />
          <p className="mt-3">The UNLOCKS ACCESS TO list on that screen covers three things:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
            <li>Cash laundering</li>
            <li>Keeping money in the account and withdrawing it as cash</li>
            <li>Starting a clan and investing in real estate</li>
          </ul>
          <p className="mt-3">
            The IN DEVELOPMENT part below it teases a way to invest your balance, with riskier picks paying more. It
            isn&apos;t in the game yet.
          </p>
        </Step>
      </ol>
      <p className="mt-6 text-xs text-fog-mute">Steps verified in-game ({CHECKED}, version {VERSION}).</p>

      <h2 id="after" className={h2}>Once it&apos;s open</h2>
      <p>
        Open the LAUNDERING DESK in your house and go to the LAUNDERING tab. There&apos;s now a BANK ACCOUNT section at the
        bottom, and TRANSFER TO MY ACCOUNT moves your clean money straight into the account.
      </p>
      <Shot src="desk" alt="LAUNDERING DESK screen showing the TRANSFER TO MY ACCOUNT button and the BANK ACCOUNT section" />
      <p className="mt-4">
        From there you can put money into Clan Balance on the clan screen, which is what you spend on taking over
        businesses. That part is covered in{' '}
        <Link href="/en/rob-run/guides/clan-war" className={link}>
          how clan wars work
        </Link>
        .
      </p>
      <p className="mt-6 text-xs text-fog-mute">Verified in-game ({CHECKED}).</p>

      <p className="mt-12 text-xs text-fog-mute">
        A wipe clears the money in your account too (verified December 26, 2026), so spend it before the server resets.
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
