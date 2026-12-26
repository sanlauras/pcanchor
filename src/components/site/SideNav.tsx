'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { isNavOpen, NAV_DOCKED, setNavOpen, subscribeNav } from '@/lib/nav-state';
import type { SiteGroup, SiteLink } from '@/lib/site-map';
import { useLang } from '@/lib/use-lang';
import { NavIcon } from './NavIcon';
import { SiteSearch, type SearchEntry } from './SiteSearch';

/**
 * 左メニュー（2026-12-26 ユーザー決定）。サイトの中身を、アイコンと短い名前で全部並べる。
 *
 * 開いたままでも本文を使える: 768px 以上では本文の横に並べ、本文を右へずらす（重ねない・幕を掛けない）。
 * スマホでは横に並べる幅が無いので左に重ねるが、幕は掛けず、見えている本文はそのまま押せて動かせる。
 * 「ニュース」「ツール」「アイテム」「ガイド」は一覧のページへのボタン。押せると分かるよう、枠と「一覧 ›」を付ける。
 */

/** スマホの幅では、行き先を選んだら閉じる（本文に重なっているため）。並んでいるときは開いたまま */
function closeIfOverlaid() {
  if (!matchMedia(NAV_DOCKED).matches) setNavOpen(false);
}

export function SideNav({ top, groups, search }: { top: SiteLink[]; groups: SiteGroup[]; search: SearchEntry[] }) {
  const en = useLang() === 'en';
  const pathname = (usePathname() ?? '/').replace(/(.)\/$/, '$1');
  const home = top[0]?.href;
  const ref = useRef<HTMLDivElement>(null);

  // 下のほうのガイドを開いたとき、いまのページの印がメニューの外に隠れないようにする（ページ自体は動かさない）
  useEffect(() => {
    const box = ref.current;
    const item = box?.querySelector<HTMLElement>('[data-active]');
    if (!box || !item) return;
    const n = box.getBoundingClientRect();
    const i = item.getBoundingClientRect();
    if (i.top < n.top || i.bottom > n.bottom) box.scrollTop += i.top - n.top - n.height / 2;
  }, [pathname]);

  const row = (l: SiteLink) => {
    // ニュースの記事を開いているときは、その記事の分類（公式・リーク）に印を付ける。ホームは、ホームそのものだけ
    const active = pathname === l.href || l.match?.includes(pathname) || (l.href !== home && pathname.startsWith(`${l.href}/`));
    return (
      <li key={l.href}>
        <Link
          href={l.href}
          onClick={closeIfOverlaid}
          aria-current={pathname === l.href ? 'page' : undefined}
          data-active={active || undefined}
          className={`flex min-h-10 items-center gap-2.5 rounded px-2.5 text-sm leading-tight md:min-h-8 ${
            active ? 'bg-tile font-bold text-lamp' : 'text-fog hover:bg-night-soft'
          }`}
        >
          <NavIcon id={l.icon} className={`size-[18px] ${active ? '' : 'text-fog-mute'}`} />
          {l.label}
        </Link>
      </li>
    );
  };

  return (
    <aside
      id="side-nav"
      className="nav-open-only fixed top-(--header-h) bottom-0 left-0 z-10 w-54 shrink-0 border-r border-line-strong bg-night-deep md:static md:border-line"
    >
      <div
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !matchMedia(NAV_DOCKED).matches) {
            setNavOpen(false);
            document.getElementById('nav-toggle')?.focus();
          }
        }}
        className="h-full overflow-y-auto overscroll-contain px-2 pt-3 pb-20 [scrollbar-color:var(--line-strong)_transparent] [scrollbar-width:thin] md:sticky md:top-(--header-h) md:h-[calc(100dvh-var(--header-h))]"
      >
        <SiteSearch entries={search} className="mb-3 lg:hidden" />
        <nav aria-label={en ? 'Main' : 'メイン'}>
          <ul>{top.map(row)}</ul>
          {groups.map((g) => {
            const here = pathname === g.href;
            return (
              <div key={g.id} className="mt-4">
                <Link
                  href={g.href}
                  onClick={closeIfOverlaid}
                  aria-current={here ? 'page' : undefined}
                  data-active={here || undefined}
                  className={`group mb-1 flex min-h-11 items-center gap-2.5 rounded border px-2.5 text-[0.9375rem] font-bold md:min-h-9 ${
                    here
                      ? 'border-lamp bg-tile text-lamp'
                      : 'border-line-strong bg-night-soft text-fog hover:border-lamp hover:bg-tile hover:text-lamp'
                  }`}
                >
                  <NavIcon id={g.icon} className="size-[18px] text-lamp" />
                  {g.label}
                  <span className={`ml-auto flex items-center gap-1 text-xs font-normal ${here ? '' : 'text-fog-dim group-hover:text-lamp'}`}>
                    {en ? 'All' : '一覧'}
                    <svg viewBox="0 0 8 12" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-2.5 w-1.5">
                      <path d="M1.5 1.5L6 6l-4.5 4.5" />
                    </svg>
                  </span>
                </Link>
                <ul>{g.links.map(row)}</ul>
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

/** ヘッダーの左端の「メニュー」。左メニューを開け閉めする */
export function NavToggle() {
  const en = useLang() === 'en';
  const open = useSyncExternalStore(subscribeNav, isNavOpen, () => false);
  return (
    <button
      id="nav-toggle"
      type="button"
      aria-expanded={open}
      aria-controls="side-nav"
      onClick={() => setNavOpen(!isNavOpen())}
      className="flex h-9 shrink-0 items-center gap-1.5 rounded border border-line-strong px-2 text-xs whitespace-nowrap text-fog select-none hover:border-lamp hover:text-lamp"
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden className="nav-closed-only size-4">
        <path d="M2 4h12M2 8h12M2 12h12" />
      </svg>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden className="nav-open-only size-4">
        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
      </svg>
      {en ? 'Menu' : 'メニュー'}
    </button>
  );
}
