'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { useLang } from '@/lib/use-lang';

/**
 * サイト内検索（2026-12-03・R1）。
 *
 * ページ名の一覧（layout がサーバー側で作って渡す）を、入力した文字で絞り込むだけ。
 * 外部の検索サービスは使わない（費用と通信を増やさないため）。記事が増えて一覧が重くなったら作り方を見直す。
 * Enter で先頭の候補へ移る。
 */

export type SearchEntry = { href: string; title: string; sub?: string };

export function SiteSearch({ entries, className = '' }: { entries: SearchEntry[]; className?: string }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const listId = useId();
  const en = useLang() === 'en';

  const query = q.trim().toLowerCase();
  const hits =
    query === ''
      ? []
      : entries.filter((e) => `${e.title} ${e.sub ?? ''}`.toLowerCase().includes(query)).slice(0, 8);

  function go(href: string) {
    setQ('');
    setOpen(false);
    router.push(href);
  }

  return (
    <div
      className={`relative ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <label className="sr-only" htmlFor={`${listId}-input`}>
        {en ? 'Search this site' : 'サイト内を検索'}
      </label>
      <input
        id={`${listId}-input`}
        type="search"
        value={q}
        placeholder={en ? 'Search items and tools' : 'アイテム名・ツール名で検索'}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && query !== ''}
        aria-controls={listId}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && hits[0]) {
            e.preventDefault();
            go(hits[0].href);
          }
          if (e.key === 'Escape') setOpen(false);
        }}
        className="h-9 w-full rounded border border-line-strong bg-night-soft px-3 text-sm text-fog placeholder:text-fog-mute
                   focus:border-lamp focus:outline-none"
      />
      {open && query !== '' && (
        <ul
          id={listId}
          className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded border border-line-strong bg-night-deep text-sm"
        >
          {hits.length === 0 ? (
            <li className="px-3 py-2.5 text-fog-dim">{en ? 'No matches' : '見つかりませんでした'}</li>
          ) : (
            hits.map((h) => (
              <li key={h.href}>
                <Link
                  href={h.href}
                  onClick={() => go(h.href)}
                  className="block border-b border-line-soft px-3 py-2 last:border-0 hover:bg-night-soft focus:bg-night-soft focus:outline-none"
                >
                  <span className="block text-fog">{h.title}</span>
                  {h.sub && <span className="block text-xs text-fog-mute">{h.sub}</span>}
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
