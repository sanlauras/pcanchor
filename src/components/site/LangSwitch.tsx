'use client';

import { usePathname } from 'next/navigation';
import { basePath, isEnPath, localePath } from '@/lib/i18n';

/**
 * 日本語 ⇔ 英語の切り替え（2026-12-11 ユーザー決定。ヘッダーの右上に小さく）。
 *
 * 初めて来た人にも言語の切り替えだと分かるよう、国旗を付けて2つ並べる（2026-12-11 ユーザー指定）。
 * いまの言語は明るく（押せない）、もう一方を押すと、いま見ているページのもう一方の言語のページへ移る。
 * 国旗は絵文字を使わずに SVG で描く（Windows では国旗の絵文字が「JP」「US」の文字で出てしまうため）。
 * 英語の旗はアメリカ（ROB RUN のサーバーが EU と東アメリカで、英語の旗として最も見慣れたもの）。
 * いまの言語は下にランプ色の線を引いて示す。幅の狭いスマホ（420px 未満）では言語名を隠して旗だけにする
 * （ヘッダーの幅が足りないため。読み上げ用の名前は残す）。
 *
 * 英語版があるのは ROB RUN のページ・トップ・About だけ（プライバシーポリシーなどは日本語だけ）なので、
 * それ以外のページで押したときは英語のトップへ移る。
 * 日本語と英語はページの外枠（ルートレイアウト）が別なので、移るとページ全体を読み直す。そのため Link ではなく <a> にしている。
 */

function hasEnglish(path: string): boolean {
  return path === '/' || path === '/about' || path === '/rob-run' || path.startsWith('/rob-run/');
}

/** 日本の国旗（縦横 2:3・日の丸の直径は縦の 3/5） */
function FlagJa() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden className="h-3.5 w-[21px] shrink-0 rounded-[2px]">
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </svg>
  );
}

/** アメリカの国旗。この大きさでは星が見えないので、左上の青に白い点を並べて星の代わりにする */
function FlagEn() {
  const stripe = 20 / 13;
  return (
    <svg viewBox="0 0 30 20" aria-hidden className="h-3.5 w-[21px] shrink-0 rounded-[2px]">
      <rect width="30" height="20" fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={i * 2 * stripe} width="30" height={stripe} fill="#b22234" />
      ))}
      <rect width="13" height={stripe * 7} fill="#3c3b6e" />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2, 3].map((c) => (
          <circle key={`${r}-${c}`} cx={2 + c * 3 + (r % 2) * 1.5} cy={2.2 + r * 3.1} r="0.75" fill="#fff" />
        )),
      )}
    </svg>
  );
}

const LANGS = [
  { id: 'ja', label: '日本語', Flag: FlagJa },
  { id: 'en', label: 'English', Flag: FlagEn },
] as const;

/**
 * jaOnly: 英語版の無い日本語の記事のパス（2026-12-18。押すと 404 になっていたため）。
 * その記事で押したときは、英語の同じ節の一覧（例: /en/rob-run/guides）へ移る。
 */
export function LangSwitch({ className = '', jaOnly = [] }: { className?: string; jaOnly?: string[] }) {
  const path = (usePathname() ?? '/').replace(/(.)\/$/, '$1');
  const en = isEnPath(path);
  const current = en ? 'en' : 'ja';
  const target = en
    ? basePath(path)
    : jaOnly.includes(path)
      ? localePath('en', path.replace(/\/[^/]+$/, ''))
      : hasEnglish(path)
        ? localePath('en', path)
        : '/en';

  return (
    <nav
      aria-label={en ? 'Language' : '言語'}
      className={`flex shrink-0 items-stretch overflow-hidden divide-x divide-line rounded border border-line text-xs ${className}`}
    >
      {LANGS.map(({ id, label, Flag }) => {
        const inner = (
          <>
            <Flag />
            <span className="hidden min-[420px]:inline">{label}</span>
          </>
        );
        const base = 'flex items-center gap-1.5 px-2 py-1.5 min-[420px]:px-2.5';
        return id === current ? (
          <span key={id} lang={id} aria-current="true" aria-label={label} className={`${base} bg-night-soft text-fog shadow-[inset_0_-2px_0_var(--lamp)]`}>
            {inner}
          </span>
        ) : (
          <a
            key={id}
            href={target}
            hrefLang={id}
            lang={id}
            aria-label={label}
            className={`${base} text-fog-dim opacity-60 hover:bg-night-soft hover:text-fog hover:opacity-100`}
          >
            {inner}
          </a>
        );
      })}
    </nav>
  );
}
