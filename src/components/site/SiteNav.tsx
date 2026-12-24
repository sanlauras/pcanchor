'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavLink } from '@/lib/nav';
import { isCurrentSection } from '@/lib/nav';
import { useLang } from '@/lib/use-lang';
import { SiteSearch, type SearchEntry } from './SiteSearch';

/**
 * メニュー（2026-12-03・R1）。パソコンの幅では横に並べ、スマホの幅では MENU の中に縦に並べる。
 * いま開いている節には、下（スマホでは左）に街灯のオレンジの線を引く。
 */

export function DesktopNav({ items }: { items: NavLink[] }) {
  const pathname = usePathname();
  const en = useLang() === 'en';
  return (
    <nav aria-label={en ? 'Main' : 'メイン'} className="hidden border-t border-line lg:block">
      <ul className="mx-auto flex h-10 max-w-[1240px] items-stretch gap-1 px-5 text-sm">
        {items.map((item) => {
          const active = isCurrentSection(pathname, item.href);
          return (
            <li key={item.href} className="flex">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex items-center px-3 hover:text-fog
                            after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:content-['']
                            ${active ? 'text-fog after:bg-lamp' : 'text-fog-dim'}`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * スマホのメニュー。開閉は <details> に任せる（JavaScript が無くても開く）。
 * ページを移ってもヘッダーは作り直されないので、リンクを押したときにここで閉じる。後ろの幕を押しても、Esc でも閉じる。
 * 検索窓もこの中に置く（スマホのヘッダーは1段にして、画面を広く使うため）。
 */
export function MobileNav({ items, search }: { items: NavLink[]; search: SearchEntry[] }) {
  const pathname = usePathname();
  const en = useLang() === 'en';
  const close = (el: Element) => el.closest('details')?.removeAttribute('open');

  return (
    <details
      className="group shrink-0 lg:hidden"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && e.currentTarget.open) {
          e.currentTarget.removeAttribute('open');
          e.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        className="cursor-pointer list-none rounded border border-line-strong px-2.5 py-1.5 text-xs whitespace-nowrap text-fog select-none min-[430px]:px-3
                   group-open:border-lamp group-open:text-lamp [&::-webkit-details-marker]:hidden"
      >
        <span className="group-open:hidden">{en ? 'Menu' : 'メニュー'}</span>
        <span className="hidden group-open:inline">{en ? 'Close' : '閉じる'}</span>
      </summary>
      <div
        aria-hidden
        onClick={(e) => close(e.currentTarget)}
        className="absolute inset-x-0 top-full h-dvh bg-night-deep/80"
      />
      <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-b border-line bg-night-deep px-4 pt-4 pb-6">
        <SiteSearch entries={search} />
        <nav aria-label={en ? 'Main' : 'メイン'} className="mt-3">
          <ul>
            {items.map((item) => {
              const active = isCurrentSection(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => close(e.currentTarget)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-12 flex-col justify-center border-b border-line-soft py-2 pl-3
                                ${active ? 'border-l-2 border-l-lamp text-fog' : 'border-l-2 border-l-transparent text-fog'}`}
                  >
                    <span className="text-base">{item.label}</span>
                    {item.sub && <span className="text-xs text-fog-mute">{item.sub}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </details>
  );
}
