'use client';

import { Fragment, useEffect, useState } from 'react';
import { JAIL_STEPS, type JailUnlock, serversFor } from '@/content/rob-run/jail-time';
import { RARITY_TEXT, rarityName } from '@/content/rob-run/rarity';
import { shipmentImage } from '@/content/rob-run/shipments';
import { money, TIER_LABEL } from '@/lib/rob-run/shipments';
import { useLang } from '@/lib/use-lang';

/**
 * 刑期で開放されるものの一覧（2026-12-24）。年数の少ない順に縦1本で並べる。
 * 自分の刑期を入れると、開放済みと残りの境目に「いまここ」の線が入り、残りの年数が出る。
 * 入れた数字はブラウザ（localStorage）にだけ保存する。何も入れなくても一覧は全部読める。
 */

const KEY = 'gameanchor:robrun:jail-time';
const MAX = 99999;

const T = {
  ja: {
    label: '自分の合計の刑期',
    unit: '年',
    years: (n: number) => `${n.toLocaleString('en-US')}年`,
    help: '例 120。ブラウザにだけ保存され、送信はしません。',
    bad: '0以上の整数で入れてください',
    clear: '消す',
    empty: '入れると、開放済みの物と、次の開放までの年数が分かります。',
    next: (names: string, y: number) => `次は ${y.toLocaleString('en-US')}年の${names}`,
    left: (n: number) => `あと${n.toLocaleString('en-US')}年`,
    servers: (n: number) => `最少${n}サーバー`,
    all: 'この一覧の物は全部開放済みです。',
    here: (n: number) => `いまここ ${n.toLocaleString('en-US')}年`,
    done: '開放済み',
    research: (cost: string, tier: string) => `Shipments で研究できる・研究費 ${cost}・店 ${tier}`,
    unverified: '未確認',
    list: '刑期で開放されるもの（少ない順）',
    sep: '、',
  },
  en: {
    label: 'Your total jail time',
    unit: 'years',
    years: (n: number) => `${n.toLocaleString('en-US')} yrs`,
    help: 'e.g. 120. Saved in this browser only, never sent anywhere.',
    bad: 'Use a whole number, 0 or more',
    clear: 'Clear',
    empty: "Enter it to see what you've unlocked and how far off the next one is.",
    next: (names: string, y: number) => `Next up: ${names} at ${y.toLocaleString('en-US')} years`,
    left: (n: number) => `${n.toLocaleString('en-US')} to go`,
    servers: (n: number) => `at least ${n} server${n === 1 ? '' : 's'}`,
    all: "You've unlocked everything on this list.",
    here: (n: number) => `You are here: ${n.toLocaleString('en-US')} yrs`,
    done: 'Unlocked',
    research: (cost: string, tier: string) => `Shipments research · ${cost} · Shop ${tier}`,
    unverified: 'Unverified',
    list: 'Jail time unlocks, lowest first',
    sep: ', ',
  },
};

/** 空欄は null、正しくない値は undefined */
function parse(v: string): number | null | undefined {
  const t = v.normalize('NFKC').replace(/,/g, '').trim();
  if (t === '') return null;
  return /^\d+$/.test(t) && Number(t) <= MAX ? Number(t) : undefined;
}

export function JailTimeList() {
  const lang = useLang();
  const tr = T[lang];
  const [text, setText] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      // 保存先はブラウザにしか無いので、開いた後に読む
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && typeof parse(saved) === 'number') setText(saved);
    } catch {
      // 読めない環境では空欄のまま
    }
  }, []);

  function change(v: string) {
    setText(v);
    const n = parse(v);
    if (n === undefined) return;
    try {
      if (n === null) window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, String(n));
    } catch {
      // 保存できない環境。その場の表示は続ける
    }
  }

  const parsed = parse(text);
  const mine = typeof parsed === 'number' ? parsed : undefined;
  const nextIndex = mine === undefined ? -1 : JAIL_STEPS.findIndex((s) => s.years > mine);
  const next = nextIndex >= 0 ? JAIL_STEPS[nextIndex] : undefined;
  const nameOf = (u: JailUnlock) => (lang === 'en' ? u.en : u.ja);

  const here = mine !== undefined && (
    <li className="flex items-center gap-3 py-3 text-sm font-bold text-lamp">
      <span className="shrink-0 rounded bg-lamp px-2 py-0.5 text-night">{tr.here(mine)}</span>
      <span aria-hidden className="h-0.5 flex-1 bg-lamp" />
    </li>
  );

  return (
    <div className="max-w-[820px]">
      <div className="border-y border-line py-5">
        <label htmlFor="jail-years" className="text-sm font-bold">
          {tr.label}
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-center gap-2">
            <input
              id="jail-years"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={text}
              onChange={(e) => change(e.target.value)}
              aria-invalid={parsed === undefined}
              aria-describedby="jail-help jail-result"
              className="h-12 w-28 rounded border border-line-strong bg-night-soft px-3 text-right font-cond text-2xl font-bold tabular-nums text-fog"
            />
            <span className="text-sm text-fog-dim">{tr.unit}</span>
            {text !== '' && (
              <button
                type="button"
                onClick={() => change('')}
                className="ml-1 rounded border border-line-strong px-3 py-1.5 text-xs text-fog hover:border-lamp"
              >
                {tr.clear}
              </button>
            )}
          </div>
          <p id="jail-result" aria-live="polite" className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-fog">
            {parsed === undefined ? (
              <span className="text-rarity-exotic">{tr.bad}</span>
            ) : mine === undefined ? (
              <span className="text-fog-dim">{tr.empty}</span>
            ) : next ? (
              <>
                {tr.next(next.items.map(nameOf).join(tr.sep), next.years)}
                <span className="block font-bold text-lamp">
                  {tr.left(next.years - mine)}
                  <span className="ml-3 font-normal text-fog-dim">{tr.servers(serversFor(next.years - mine))}</span>
                </span>
              </>
            ) : (
              tr.all
            )}
          </p>
        </div>
        <p id="jail-help" className="mt-2 text-xs text-fog-mute">
          {tr.help}
        </p>
      </div>

      <ol aria-label={tr.list} className="mt-2">
        {JAIL_STEPS.map((step, i) => {
          const done = mine !== undefined && step.years <= mine;
          return (
            <Fragment key={step.years}>
              {i === nextIndex && here}
              <li className="flex gap-3 border-b border-line-soft py-3 sm:gap-6">
                <div className="w-[5.25rem] shrink-0 pt-1 text-right sm:w-28">
                  <span className={`block font-cond text-2xl leading-tight font-bold tabular-nums sm:text-3xl ${done ? 'text-fog-mute' : 'text-fog'}`}>
                    {step.years.toLocaleString('en-US')}
                    <span className="ml-0.5 text-sm font-normal text-fog-dim">{lang === 'en' ? ' yrs' : '年'}</span>
                  </span>
                  {mine !== undefined && (
                    <span className={`block text-xs leading-relaxed ${done ? 'text-fog-mute' : 'text-lamp'}`}>
                      {done ? tr.done : tr.left(step.years - mine)}
                    </span>
                  )}
                </div>
                <ul className="min-w-0 flex-1 space-y-3">
                  {step.items.map((u) => (
                    <Row key={u.id} u={u} done={done} />
                  ))}
                </ul>
              </li>
            </Fragment>
          );
        })}
        {mine !== undefined && !next && here}
      </ol>
    </div>
  );
}

function Row({ u, done }: { u: JailUnlock; done: boolean }) {
  const lang = useLang();
  const tr = T[lang];
  const s = u.shipment;
  const image = s ? shipmentImage(s.id) : u.image;
  const name = lang === 'en' ? u.en : u.ja;
  return (
    <li className="flex items-center gap-3 sm:gap-4">
      {/* 画像が無い Veterans も名前の頭がそろうよう、場所は空けておく */}
      <span className={`flex h-14 w-20 shrink-0 items-center justify-center rounded ${image ? 'loot-mat' : ''}`} data-rarity={image ? u.rarity : undefined}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            loading="lazy"
            className={`max-h-11 max-w-[4.25rem] object-contain ${done ? 'opacity-60' : ''}`}
          />
        )}
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm leading-snug font-bold text-fog sm:text-base">
          {name}
          {/* 名前が英語のまま始まる品（CB45・Veterans サーバーなど）は、英語名を重ねて出さない */}
          {lang === 'ja' && !u.ja.startsWith(u.en.split(' ')[0]) && (
            <span className="text-xs font-normal text-fog-mute">{u.en}</span>
          )}
        </p>
        <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs leading-relaxed text-fog-dim">
          {u.rarity && <span className={RARITY_TEXT[u.rarity]}>{rarityName(u.rarity, lang)}</span>}
          <span>{s ? tr.research(money(s.research), TIER_LABEL[s.tier]) : u.what?.[lang]}</span>
          {!u.verified && <span className="rounded border border-line-strong px-1.5 text-fog">{tr.unverified}</span>}
        </p>
      </div>
    </li>
  );
}
