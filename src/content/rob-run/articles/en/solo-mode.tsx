import type { RobRunArticle, RobRunArticleModule } from '../../articles';

/*
 * 英語のニュース記事「SOLO モード」（2026-12-11）。日本語の記事（../solo-mode.tsx）と同じ事実を、英語のプレイヤー向けに書き直したもの。
 * 公式のお知らせ「Update」（2026-12-10）の英語の言い方（cops・Notoriety・Most Wanted・flashbangs）に合わせ、文そのものは写さない。
 * 画面の画像と確認日・バージョンは日本語の記事と同じ。
 */

const CHECKED = '2026-12-10';

const UPDATE_1210 = {
  title: 'Official post: "Update" (Dec 10, 2026)',
  url: 'https://store.steampowered.com/news/app/4262460/view/1851729137113431',
  checkedAt: CHECKED,
};

const HOTFIX_1211 = {
  title: 'Official post: "Hotfix" (Dec 11, 2026)',
  url: 'https://store.steampowered.com/news/app/4262460/view/1851729137119017',
  checkedAt: '2026-12-18',
};

const meta: RobRunArticle = {
  slug: 'solo-mode',
  section: 'news',
  news: 'official',
  title: 'ROB RUN adds a solo-only city: what changed in the Dec 10 update',
  summary: 'A city with no parties, three cops and no solo bonus. Kefir calls it a temporary mode',
  description:
    "The December 10, 2026 ROB RUN update added SOLO, a temporary city mode that only solo players can join. How to get in, how it differs from MIXED (cop count, solo bonus), and the other changes in the same patch.",
  publishedAt: CHECKED,
  updatedAt: '2026-12-18',
  status: 'published',
  sources: [UPDATE_1210, HOTFIX_1211],
  gameVersion: '0.7.2.4074',
  image: '/rob-run/news/solo-mode/map-solo.webp',
  ogImage: '/og/rob-run/solo-mode-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const IMG = '/rob-run/news/solo-mode';

const DIFF: { what: string; solo: string; mixed: string }[] = [
  { what: 'Who can join', solo: 'Solo players only, no parties', mixed: 'Anyone, solo or in a party' },
  { what: 'Solo bonus', solo: 'None', mixed: 'Going in solo starts you at Notoriety level 5' },
  { what: 'Cops in the city', solo: '3', mixed: "4 (went up to 5 on Dec 10, back to 4 in the Dec 11 hotfix)" },
];

const OTHERS = [
  'Going into MIXED solo now gives a bigger bonus: you start at Notoriety level 5 straight away.',
  'MIXED cities went up to five cops. The Dec 11 hotfix put it back to four the next day.',
  'Cops take 2 seconds longer to refill their gear.',
  'Cops carry fewer flashbangs.',
  'Most Wanted takes more to trigger. Killing three NPCs still gets you there fast, but you can now kill more peaceful players before it kicks in.',
  'More anti-cheat work under the hood.',
];

function Body() {
  return (
    <>
      <p>
        The December 10 update added SOLO, a city mode only solo players can join. No parties can roll up on you, and
        there are only three cops in town. Kefir describes it as a temporary mode, though, and says they&apos;ll watch how
        it plays out and may change it or switch it off later.
      </p>
      <p className="mt-3">
        If you play solo you can still pick MIXED, the city anyone can join. MIXED got a bigger solo bonus in the same
        patch, so the two now play quite differently.
      </p>

      <h2 id="how" className={h2}>How to get into a SOLO city</h2>
      <p>
        Pick a city on the global map (LOOTY BAY in the screenshot below) and a MIXED / SOLO toggle shows up above the
        city panel. Choose SOLO and hit ENTER (E) to load into a solo-only city.
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/map-solo.webp`}
          alt="Global map with LOOTY BAY selected and SOLO picked on the city panel"
          width={1280}
          height={717}
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          My screenshot (Dec 10, 2026, version 0.7.2.4074). Windows UI blurred.
        </figcaption>
      </figure>

      <div className="mt-6 grid items-start gap-5 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/panel.webp`}
          alt="LOOTY BAY panel showing SOLO VS SOLO, Temporary Mode, lvl 1, three +0% icons and the ENTER button"
          width={412}
          height={596}
          loading="lazy"
          className="w-full max-w-[240px] rounded border border-line"
        />
        <div>
          <p>
            With SOLO selected, the panel reads &quot;SOLO VS SOLO&quot; with &quot;Temporary Mode&quot; in red. The blurb
            boils down to: everyone here is on their own, only solo players are in the city, and there are no parties and
            no starting bonus.
          </p>
          <p className="mt-3">
            The four icons underneath show &quot;lvl 1&quot; and three &quot;+0%&quot;, meaning no bonuses at all. I
            haven&apos;t checked in-game what each of those icons stands for yet.
          </p>
        </div>
      </div>

      <h2 id="solo-vs-mixed" className={h2}>SOLO vs MIXED</h2>
      <table className="w-full max-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal" />
            <th className="py-2 pr-3 font-normal">SOLO</th>
            <th className="py-2 font-normal">MIXED</th>
          </tr>
        </thead>
        <tbody>
          {DIFF.map((r) => (
            <tr key={r.what} className="border-b border-line-soft align-top">
              <td className="py-2 pr-3 whitespace-nowrap text-fog-mute">{r.what}</td>
              <td className="py-2 pr-3 text-fog">{r.solo}</td>
              <td className="py-2 text-fog-dim">{r.mixed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fog-mute">Official: from Kefir&apos;s Dec 10, 2026 post and the Dec 11 hotfix (cop count).</p>
      <p className="mt-4">
        SOLO trades the bonus for fewer cops. MIXED gets you to level 5 from the start, but with more cops around and
        parties to run into. Which one actually pays better for solo players is still an open question. I&apos;ll add what
        I find once I&apos;ve put some time into it.
      </p>

      <h2 id="other-changes" className={h2}>Other changes in the same update</h2>
      <ul className="list-disc space-y-1.5 pl-5 marker:text-line-strong">
        {OTHERS.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
