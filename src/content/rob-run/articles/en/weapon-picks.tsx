import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../../articles';
import { ITEM_IMAGE_CREDIT_EN } from '../../collections';
import {
  dps,
  emptySeconds,
  HEAD_MULTIPLIER,
  headDps,
  shopOf,
  statOf,
  sustainedDps,
  type Weapon,
  WEAPON_BY_ID,
  weaponClass,
  weaponImage,
  WEAPONS,
  OPERATOR_CHECK,
} from '../../weapons';
import { withNick } from '../../weapon-nicknames';

/*
 * 英語の記事「武器の選び方」（2026-12-19）。日本語の記事（../weapon-picks.tsx）と同じ事実・同じ感想を、英語のプレイヤー向けに書き直したもの（訳ではない）。
 * 数字はすべて weapons.ts から出す（日本語の記事と同じ関数）。図は日本語の記事と同じ作りで、文字だけ英語にした。
 * 武器の通称（AK・Vector・ASVAL）は英語圏でも通じるので、withNick の英語の形で添える。
 */

const meta: RobRunArticle = {
  slug: 'weapon-picks',
  section: 'guides',
  title: 'ROB RUN weapon guide: what to buy after a wipe, and Vector vs ASVAL',
  summary: 'The post-wipe AK rush, what to research in what order, and which gun fits how you play',
  description:
    "Which ROB RUN weapons to buy and research: grabbing the KL-545 (AK) in Looty Bay right after a wipe, the Mk3 at tier 2, AP Scalar (Vector) vs SR Reaper (ASVAL), sidearms, and why I skip shotguns and the DRM-14. Backed by DPS and DPS-with-reload numbers.",
  publishedAt: '2026-12-15',
  updatedAt: '2026-12-19',
  status: 'published',
  sources: [],
  image: '/rob-run/guides/weapon-picks/black-market.webp',
  ogImage: '/og/rob-run/weapon-picks-cover.jpg',
};

const h2 = 'mt-14 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';
const figCap = 'mt-2 text-xs leading-relaxed text-fog-mute';

const w = (id: string) => WEAPON_BY_ID.get(id)!;
const nm = (id: string) => withNick(w(id).en, id, 'en');
const v = (id: string, key: Parameters<typeof statOf>[1]) => statOf(w(id), key)!.value;
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const price = (id: string) => {
  const s = shopOf(w(id));
  return s ? money(s.price) : 'not sold';
};
const research = (id: string) => {
  const s = shopOf(w(id));
  return s ? (s.research ? money(s.research) : 'free') : '—';
};

/** Looty Bay の武器ショップでの KL-545 の値段。運営者がゲーム内で見た値（2026-12-14）。日本語の記事の ROOTY_BAY_AK と同じ */
const LOOTY_BAY_AK = 16000;

const BASE = WEAPONS.filter((x) => x.mk === 1 || x.id === 'lmg_m2');

function Gun({ id, size = 'md' }: { id: string; size?: 'sm' | 'md' }) {
  const x = w(id);
  return (
    <span
      data-rarity={x.rarity}
      className={`loot-mat inline-flex shrink-0 items-center justify-center rounded ${size === 'sm' ? 'h-8 w-16' : 'h-10 w-20'}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={weaponImage(id)} alt="" loading="lazy" className="max-h-[80%] max-w-[88%]" />
    </span>
  );
}

function QuickTable() {
  const rows: { scene: string; href: string; ids: string[]; look: string }[] = [
    { scene: 'Right after a wipe', href: '#start', ids: ['kl545_m1'], look: `${money(LOOTY_BAY_AK)} in Looty Bay` },
    { scene: 'Early to mid', href: '#ak', ids: ['kl545_m3'], look: 'Go Mk3 once you move into a tier 2 house' },
    { scene: 'Taking fights, even solo', href: '#fight', ids: ['apscalar_m1'], look: 'Fire rate and DPS to win the trade' },
    { scene: 'Trios, holding angles', href: '#fight', ids: ['srreaper_m1'], look: 'Longer range' },
    { scene: 'Sidearm', href: '#sidearm', ids: ['lbr44_m1', 'vulture50_m1'], look: 'Gets good from purple up' },
    { scene: 'Point blank', href: '#close', ids: ['tag12k_m1'], look: "Mostly not worth researching" },
    { scene: 'Long range', href: '#far', ids: ['drm14_m1'], look: 'For harassment' },
  ];
  return (
    <table className="mt-4 w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-line text-xs text-fog-mute">
          <th className="py-2 pr-3 font-normal">Situation</th>
          <th className="py-2 pr-3 font-normal">Pick</th>
          <th className="hidden py-2 font-normal sm:table-cell">Why</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.scene} className="border-b border-line-soft align-top">
            <th scope="row" className="py-3 pr-3 font-normal">
              <a href={r.href} className="text-fog hover:text-lamp">
                {r.scene}
              </a>
              <span className="mt-1 block text-xs text-fog-mute sm:hidden">{r.look}</span>
            </th>
            <td className="py-3 pr-3">
              <ul className="flex flex-wrap gap-x-3 gap-y-2">
                {r.ids.map((id) => (
                  <li key={id} className="flex items-center gap-2">
                    <Gun id={id} size="sm" />
                    <span className="text-xs whitespace-nowrap text-fog">{nm(id)}</span>
                  </li>
                ))}
              </ul>
            </td>
            <td className="hidden py-3 text-xs text-fog-dim sm:table-cell">{r.look}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BarRow({ x, children, value }: { x: Weapon; children: React.ReactNode; value: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[64px_84px_minmax(0,1fr)] items-center gap-x-2 py-1 sm:grid-cols-[64px_128px_minmax(0,1fr)]">
      <Gun id={x.id} size="sm" />
      <span className="min-w-0 text-xs leading-tight">
        <span className="block text-fog">{nm(x.id)}</span>
        <span className="block truncate text-[11px] text-fog-mute">{weaponClass(x.cls).en}</span>
      </span>
      <span className="flex min-w-0 items-center gap-2">
        {children}
        <span className="shrink-0 font-mono text-xs text-fog tabular-nums">{value}</span>
      </span>
    </li>
  );
}

function RangeChart() {
  const list = [...BASE].sort((a, b) => v(b.id, 'range') - v(a.id, 'range'));
  const max = Math.max(...list.map((x) => v(x.id, 'range')));
  return (
    <figure className="mt-5">
      <ul>
        {list.map((x) => (
          <BarRow key={x.id} x={x} value={v(x.id, 'range')}>
            <span className="h-2.5 bg-lamp" style={{ width: `${(v(x.id, 'range') / max) * 100}%` }} />
          </BarRow>
        ))}
      </ul>
      <figcaption className={figCap}>
        Fig. 1: Full-damage range. Past this, damage drops off. The source gives no unit, so use it to compare guns, not as
        meters. Mk1 of each gun (Mk2 for the LM 249).
      </figcaption>
    </figure>
  );
}

function DpsChart() {
  const list = [...BASE].sort((a, b) => dps(b) - dps(a));
  const max = Math.max(...list.map(headDps));
  return (
    <figure className="mt-5">
      <ul>
        {list.map((x) => (
          <BarRow
            key={x.id}
            x={x}
            value={
              <>
                {dps(x)}
                <span className="hidden text-fog-mute sm:inline"> / {headDps(x)}</span>
              </>
            }
          >
            <span className="flex h-2.5 min-w-0 flex-1">
              <span className="h-full bg-lamp" style={{ width: `${(dps(x) / max) * 100}%` }} />
              <span className="h-full bg-lamp/35" style={{ width: `${((headDps(x) - dps(x)) / max) * 100}%` }} />
            </span>
          </BarRow>
        ))}
      </ul>
      <figcaption className={figCap}>
        Fig. 2: DPS. Solid bar is body shots, the faded part extends to all headshots (×{HEAD_MULTIPLIER}). On desktop the
        numbers read body / head. Shotguns assume all {v('tag12k_m1', 'pellets')} pellets hit.
      </figcaption>
    </figure>
  );
}

function MagChart({ pairs }: { pairs: [string, string][] }) {
  const max = Math.max(...pairs.map(([, m3]) => v(m3, 'magazine')));
  return (
    <figure className="mt-5">
      <ul className="space-y-2">
        {pairs.map(([m1, m3]) => (
          <li key={m1} className="grid grid-cols-[64px_84px_minmax(0,1fr)] items-center gap-x-2 sm:grid-cols-[64px_128px_minmax(0,1fr)]">
            <Gun id={m3} size="sm" />
            <span className="text-xs leading-tight text-fog">{nm(m1)}</span>
            <span className="space-y-1">
              {[m1, m3].map((id) => (
                <span key={id} className="flex items-center gap-2">
                  <span className="w-8 shrink-0 text-[11px] text-fog-mute">{w(id).mk === 1 ? 'Mk1' : 'Mk3'}</span>
                  <span
                    className={`h-2 ${w(id).mk === 1 ? 'bg-fog-mute' : 'bg-lamp'}`}
                    style={{ width: `${(v(id, 'magazine') / max) * 75}%` }}
                  />
                  <span className="font-mono text-xs text-fog tabular-nums">{v(id, 'magazine')}</span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className={figCap}>Fig. 5: Mk1 vs Mk3 magazine size. Same DPS, bigger mag.</figcaption>
    </figure>
  );
}

type Col = 'dps' | 'sustained' | 'damage' | 'rpm' | 'magazine' | 'empty' | 'reload' | 'aim' | 'draw' | 'range' | 'size' | 'price';

function Compare({ ids, cols }: { ids: string[]; cols: Col[] }) {
  const head: Record<Col, string> = {
    dps: 'DPS',
    sustained: 'w/ reload',
    damage: 'Damage',
    rpm: 'RPM',
    magazine: 'Mag',
    empty: 'Mag dump',
    reload: 'Reload',
    aim: 'ADS',
    draw: 'Draw',
    range: 'Range',
    size: 'Size',
    price: 'Price',
  };
  const cell = (id: string, c: Col) => {
    switch (c) {
      case 'dps':
        return String(dps(w(id)));
      case 'sustained': {
        const s = sustainedDps(w(id));
        return s === undefined ? '—' : String(s);
      }
      case 'empty':
        return `${emptySeconds(w(id))}s`;
      case 'reload':
      case 'aim':
      case 'draw':
        return `${v(id, c)}s`;
      case 'size':
        return w(id).extra.size.replace('x', '×');
      case 'price':
        return price(id);
      case 'damage':
        return w(id).cls === 'shotgun' ? `${v(id, 'damage')}×${v(id, 'pellets')}` : String(v(id, 'damage'));
      default:
        return v(id, c).toLocaleString('en-US');
    }
  };
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[440px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 font-normal">Weapon</th>
            {cols.map((c) => (
              <th key={c} className="py-2 pl-3 text-right font-normal whitespace-nowrap">
                {head[c]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ids.map((id) => (
            <tr key={id} className="border-b border-line-soft">
              <td className="py-2">
                <span className="flex items-center gap-2">
                  <Gun id={id} size="sm" />
                  <span className="whitespace-nowrap text-fog">{nm(id)}</span>
                </span>
              </td>
              {cols.map((c) => (
                <td key={c} className="py-2 pl-3 text-right font-mono whitespace-nowrap text-fog tabular-nums">
                  {cell(id, c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PelletFigure() {
  const id = 'tag12k_m1';
  const n = v(id, 'pellets');
  const d = v(id, 'damage');
  const cases = [
    { hit: n, label: 'Point blank, everything lands' },
    { hit: Math.ceil(n / 2), label: 'A bit further, about half' },
    { hit: 2, label: 'Far off, or clipping an edge' },
  ];
  return (
    <figure className="mt-5">
      <ul className="space-y-3">
        {cases.map((c) => (
          <li
            key={c.hit}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[180px_minmax(0,1fr)_auto]"
          >
            <span className="col-span-2 text-xs text-fog-dim sm:col-span-1">{c.label}</span>
            <span className="flex flex-wrap gap-1" aria-label={`${c.hit} of ${n} pellets hit`}>
              {Array.from({ length: n }, (_, i) => (
                <span key={i} className={`h-3 w-3 rounded-full ${i < c.hit ? 'bg-lamp' : 'border border-line-strong'}`} />
              ))}
            </span>
            <span className="font-mono text-sm text-fog tabular-nums">
              {c.hit * d}
              <span className="ml-1 text-xs text-fog-mute">(head {c.hit * d * HEAD_MULTIPLIER})</span>
            </span>
          </li>
        ))}
      </ul>
      <figcaption className={figCap}>
        Fig. 3: One TAG-12K shot ({n} pellets, {d} each) and how damage changes with how many land. The pellet counts are
        just examples for the math; I haven&apos;t tested how many hit at what distance.
      </figcaption>
    </figure>
  );
}

function ReadyChart() {
  const ids = ['dp9_m1', 'vulture50_m1', 'apscalar_m1', 'mc10_m1', 'tag12k_m1', 'tag12k_m2', 'kl545_m1', 'drm14_m1'];
  const total = (id: string) => Math.round((v(id, 'draw') + v(id, 'aim')) * 100) / 100;
  const list = [...ids].sort((a, b) => total(a) - total(b));
  const max = Math.max(...list.map(total));
  return (
    <figure className="mt-5">
      <ul>
        {list.map((id) => (
          <BarRow key={id} x={w(id)} value={`${total(id)}s`}>
            <span className="flex h-2.5 min-w-0 flex-1">
              <span className="h-full bg-fog-mute" style={{ width: `${(v(id, 'draw') / max) * 85}%` }} />
              <span className="h-full bg-lamp" style={{ width: `${(v(id, 'aim') / max) * 85}%` }} />
            </span>
          </BarRow>
        ))}
      </ul>
      <figcaption className={figCap}>
        Fig. 4: Seconds from switching weapons to being aimed down sights. Gray is draw time, bright is ADS time.
      </figcaption>
    </figure>
  );
}

function Body() {
  const P = v('tag12k_m1', 'pellets');
  const pelletDmg = v('tag12k_m1', 'damage');
  const kl3 = shopOf(w('kl545_m3'))!;
  return (
    <>
      <p>
        This is how I&apos;d go about weapons in ROB RUN: what to research first, and which gun suits which playstyle. The
        numbers are the same as my{' '}
        <Link href="/en/rob-run/items/weapons" className={link}>
          weapon stats table
        </Link>
        . Damage, fire rate, mag size, reload and price I&apos;ve checked on the in-game screen (verified{' '}
        {OPERATOR_CHECK.date}). Things the game doesn&apos;t show you, like ADS time and range, come from other sites and
        are unverified. The rest is from actually playing. The names in brackets are what players usually call each gun.
      </p>

      <QuickTable />

      <h2 id="overview" className={h2}>The big picture in two charts</h2>
      <p>
        First, the Mk1 of every gun sorted by full-damage range. The rifles up top keep their damage at distance; the
        shotguns at the bottom only do full damage in your face.
      </p>
      <RangeChart />
      <p className="mt-6">
        Next, sorted by DPS. A shotgun is on top, but that&apos;s with all {P} pellets landing, and it&apos;s the same gun
        that was dead last on range.
      </p>
      <DpsChart />

      <h2 id="start" className={`${h2} scroll-mt-28`}>
        Right after a wipe: buy the {nm('kl545_m1')} in Looty Bay
      </h2>
      <p>
        The strongest opening after a wipe is to scrape together a bit of cash with your fists and buy the {nm('kl545_m1')}{' '}
        at the Looty Bay gun shop for {money(LOOTY_BAY_AK)}. You skip research entirely and have an assault rifle within
        five minutes of the wipe. With an AK that early, you&apos;re not losing many fights to cops or other criminals.
      </p>
      <p className="mt-4">
        Once researched, it&apos;s {price('kl545_m1')} from your own shop ({research('kl545_m1')} to research), so Looty Bay
        charges a premium. Having it before research is worth more than the difference.
      </p>

      <h2 id="ak" className={`${h2} scroll-mt-28`}>
        Early to mid game: take the {nm('kl545_m1')} to Mk3
      </h2>
      <p>
        The {nm('kl545_m1')} carries you from early into mid game. It really comes alive once you move into a tier {kl3.tier}{' '}
        house and can research the Mk3 for {money(kl3.research)}. The mag goes from {v('kl545_m1', 'magazine')} to{' '}
        {v('kl545_m3', 'magazine')}, its DPS is close to the purple (Epic) guns, and its mag is clearly bigger. Factor in
        reloads and it beats both purple Mk1s.
      </p>
      <Compare ids={['kl545_m3', 'rc556_m1', 'starh_m1']} cols={['dps', 'sustained', 'magazine', 'empty', 'range', 'price']} />
      <p className="mt-4">
        That&apos;s a {price('kl545_m3')} gun performing like this, so I&apos;d get the Mk3 research done as soon as you&apos;re
        in a tier {kl3.tier} house.
      </p>

      <h2 id="fight" className={`${h2} scroll-mt-28`}>
        {nm('apscalar_m1')} or {nm('srreaper_m1')}?
      </h2>
      <p>
        These two are the big decision at tier 3, and it comes down to how you play. If you go looking for fights, even
        solo, take the {nm('apscalar_m1')}. If you usually play as a trio, or you like to grab a good position before the
        fight starts, the {nm('srreaper_m1')} fits better.
      </p>
      <Compare ids={['apscalar_m1', 'srreaper_m1']} cols={['dps', 'sustained', 'magazine', 'empty', 'aim', 'range', 'price']} />
      <p className="mt-4">
        On paper the {nm('apscalar_m1')} fires at {v('apscalar_m1', 'rpm').toLocaleString('en-US')} RPM for{' '}
        {dps(w('apscalar_m1'))} DPS, with a quick {v('apscalar_m1', 'aim')}s ADS. It&apos;s built for pushing corners and
        rooms and winning the first trade. The catch: it empties its {v('apscalar_m1', 'magazine')}-round mag in{' '}
        {emptySeconds(w('apscalar_m1'))}s, and its full-damage range is a short {v('apscalar_m1', 'range')}.
      </p>
      <p className="mt-4">
        The {nm('srreaper_m1')} has a full-damage range of {v('srreaper_m1', 'range')}, about double the{' '}
        {nm('apscalar_m1')}, which suits holding a spot and hitting people at a distance. DPS with reloads is{' '}
        {sustainedDps(w('apscalar_m1'))} vs {sustainedDps(w('srreaper_m1'))}, basically even, so the difference is range
        versus winning the first few seconds.
      </p>
      <p className="mt-4">
        Of the guns you can&apos;t buy, the PDW90 has a {v('pdw90_m1', 'magazine')}-round mag and the LM 249 Mk2 has{' '}
        {v('lmg_m2', 'magazine')}. The LM 249 Mk2&apos;s reload is a long {v('lmg_m2', 'reload')}s, but it takes{' '}
        {emptySeconds(w('lmg_m2'))}s to empty a box, so its DPS with reloads stays high at {sustainedDps(w('lmg_m2'))}.
      </p>
      <Compare ids={['pdw90_m1', 'lmg_m2']} cols={['dps', 'sustained', 'magazine', 'empty', 'reload', 'range']} />

      <h2 id="sidearm" className={`${h2} scroll-mt-28`}>
        Sidearms get good at purple
      </h2>
      <p>
        Pistols jump in power from purple (Epic) rarity up. If you run the {nm('apscalar_m1')}, research one early: your
        sidearm can then cover mid and long range for you. The LBR-44 has a full-damage range of {v('lbr44_m1', 'range')}{' '}
        and the Vulture 50 {v('vulture50_m1', 'range')}, both further than the {nm('apscalar_m1')} (
        {v('apscalar_m1', 'range')}).
      </p>
      <Compare ids={['dp9_m1', 'lbr44_m1', 'vulture50_m1']} cols={['damage', 'dps', 'magazine', 'draw', 'range', 'price']} />
      <p className="mt-4">
        They also save you when you run dry mid-fight. Every mag-fed gun takes 2+ seconds to reload ({v('kl545_m1', 'reload')}s
        on the {nm('kl545_m1')}), but swapping to a pistol takes {v('dp9_m1', 'draw')}s. And it only takes up{' '}
        {w('dp9_m1').extra.size.replace('x', '×')} in your bag.
      </p>

      <h2 id="ready" className={`${h2} scroll-mt-28`}>
        Shooting first: draw time and ADS time
      </h2>
      <p>
        Whoever starts landing shots first usually wins. Between switching weapons and being able to shoot, you&apos;ve got
        draw time plus ADS time, and it varies a lot by weapon type. The DP-9 pistol is {v('dp9_m1', 'draw')} +{' '}
        {v('dp9_m1', 'aim')}s; the {nm('kl545_m1')} is {v('kl545_m1', 'draw')} + {v('kl545_m1', 'aim')}s. That&apos;s only
        about 0.2 seconds, but when you bump into someone at a corner, that&apos;s who shoots first.
      </p>
      <ReadyChart />

      <h2 id="close" className={`${h2} scroll-mt-28`}>
        You can mostly skip shotguns
      </h2>
      <p>
        Honestly, I don&apos;t think shotguns are worth researching. They only work up close, and you end up doing chip
        damage way too often.
      </p>
      <p className="mt-4">
        Each shot fires {P} pellets at {pelletDmg} damage each. Land them all and that&apos;s {pelletDmg * P} in one shot, but
        the spread opens up fast, so if they&apos;re a bit further away or you just clip their edge, only a few connect. Two
        pellets is {pelletDmg * 2}, barely more than a single {nm('apscalar_m1')} bullet ({v('apscalar_m1', 'damage')}).
      </p>
      <PelletFigure />
      <p className="mt-4">
        Full-damage range is only {v('harris500_m1', 'range')} to {v('tag12k_m3', 'range')}, so that big DPS number only shows
        up when someone walks right into you, like in a doorway or round a stairwell.
      </p>
      <Compare ids={['tag12k_m1', 'ordr12_m1', 'harris500_m1']} cols={['dps', 'damage', 'rpm', 'magazine', 'reload', 'range', 'price']} />
      <p className="mt-4">
        For the ORDR-12 and Harris 500, the source only says {v('harris500_m1', 'reload')}s for reload, without saying whether
        that&apos;s per shell or the full tube. The TAG-12K Mk1 also takes {v('tag12k_m1', 'draw')}s to draw, slower than most
        (the Mk2 is {v('tag12k_m2', 'draw')}s).
      </p>

      <h2 id="far" className={`${h2} scroll-mt-28`}>
        The DRM-14 is for harassment
      </h2>
      <p>
        The DRM-14 hits for {v('drm14_m1', 'damage')} ({v('drm14_m1', 'damage') * HEAD_MULTIPLIER} to the head) and has a
        full-damage range of {v('drm14_m1', 'range')}, {v('drm14_m3', 'range')} at Mk3, the longest of any gun. But outside
        of annoying people from far away, there&apos;s not much it&apos;s good for. It&apos;s semi-auto with low DPS, and you
        lose the fight once someone closes in.
      </p>
      <Compare ids={['drm14_m1', 'drm14_m3']} cols={['damage', 'dps', 'magazine', 'aim', 'range', 'price']} />
      <p className="mt-4">
        Besides the shop, you can get the DRM-14 at the police station. Past the room you open with the gold key is a locked
        room you open with an ID card, and it&apos;s in there along with red-tier weapons.
      </p>

      <h2 id="mk3" className={h2}>Take the guns you keep to Mk3</h2>
      <p>
        For anything you&apos;re going to use for a while, research it all the way to Mk3. Going by the table, Mk2 and Mk3
        don&apos;t change damage per shot or fire rate, so DPS stays the same. Mk2 speeds up ADS (assault rifles go from{' '}
        {v('kl545_m1', 'aim')} to {v('kl545_m2', 'aim')}s), and Mk3 adds mag size and full-damage range. With the bigger mag
        you almost never lose a fight to running dry.
      </p>
      <MagChart
        pairs={[
          ['kl545_m1', 'kl545_m3'],
          ['srreaper_m1', 'srreaper_m3'],
          ['apscalar_m1', 'apscalar_m3'],
          ['drm14_m1', 'drm14_m3'],
        ]}
      />
      <p className="mt-4">
        Longer between reloads also means better DPS with reloads ({nm('srreaper_m1')}: {sustainedDps(w('srreaper_m1'))} to{' '}
        {sustainedDps(w('srreaper_m3'))}). Research order and costs are in the{' '}
        <Link href="/en/rob-run/tools/shipments" className={link}>
          Shipments planner
        </Link>
        . You can&apos;t repair a gun or bump its Mk yourself right now, but there&apos;s a{' '}
        <Link href="/en/rob-run/news/weapon-table-leak" className={link}>
          leaked Weapons Table
        </Link>{' '}
        that would do both.
      </p>

      <p className="mt-12 text-xs text-fog-mute">
        Every number and chart here comes from the full {WEAPONS.length}-gun table (the Looty Bay price is one I saw
        in-game). When values in the table get checked or change, the numbers here change with it. {ITEM_IMAGE_CREDIT_EN}
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
