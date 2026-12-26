/**
 * メニューの線のアイコン（2026-12-26）。24×24・線の太さ 1.75 でそろえて自分で描いたもの。
 * ゲームの画面やほかのサイトのアイコンは写していない。意味は横の文字で伝わるので、読み上げからは外す。
 */
const PATHS = {
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5',
  news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h3.5',
  update: 'M4 10v4h3l7 4V6l-7 4zM17.5 9.5a4 4 0 0 1 0 5',
  leak: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  tools: 'M14.5 6.5a4 4 0 0 1 5-1.5l-2.5 2.5 1.5 1.5L21 6.5a4 4 0 0 1-5.5 5L8 19a2 2 0 0 1-3-3l7.5-7.5a4 4 0 0 1 2-2z',
  items: 'M5 9h14v11H5zM8.5 9V7a3.5 3.5 0 0 1 7 0v2M5 13.5h14',
  guides: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13',
  collection: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM14 16.5l2.3 2.3L20 14.5',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8.5 9.5h7v5h-7z',
  decoder: 'M6 8h12v9H6zM9 11h6v3H9zM9 8V4M15 8V4M12 17v3',
  shipments: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  keys: 'M8 11.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5zM10.8 12.6L19 4.5M15.5 8l3 3M13 10.5l2 2',
  grow: 'M12 20v-8M12 12c0-4 2.5-7 8-7 0 5-3 7.5-8 7zM12 15c0-3-2.5-5-7.5-5 0 4 3 5.5 7.5 5z',
  players: 'M4 4v16h16M7.5 15l3.5-5 3 3 5-7',
  wipe: 'M12 4a8 8 0 1 1-7.4 5M4 4v5h5M12 8v4.5l3 2',
  price: 'M4 4h8l8 8-8 8-8-8zM8 8h.01',
  weapon: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5',
  jail: 'M4 4h16v16H4zM8.5 4v16M12 4v16M15.5 4v16',
  flag: 'M6 21V4M6 5h12l-3 4 3 4H6',
  cash: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 10v4M18 10v4',
  house: 'M4 11l8-6 8 6v9H4zM9 20v-6h6v6',
  bank: 'M4 9l8-5 8 5zM6 9v8M10 9v8M14 9v8M18 9v8M4 20h16',
  launder: 'M5 4h14v16H5zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM8 6.5h2M9 13.5c1.5-1.2 3 1 5.5-.3',
  tablet: 'M4 6h16v12H4zM8 12h.01M12 12h.01M16 12h.01',
  jammer: 'M8 11h8v9H8zM12 11V7M8.5 7.5a4.5 4.5 0 0 1 7 0M6 5a8 8 0 0 1 12 0',
  aid: 'M4 5h16v14H4zM12 8.5v7M8.5 12h7',
  evict: 'M6 3h9l3 3v15H6zM9.5 10.5l5 5M14.5 10.5l-5 5',
  clan: 'M5 4l14 14M19 4L5 18M3.5 15.5l5 5M20.5 15.5l-5 5',
  server: 'M4 8h14M14.5 4.5L18 8l-3.5 3.5M20 16H6M9.5 12.5L6 16l3.5 3.5',
  police: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  doc: 'M6 3h9l3 3v15H6zM9 10h6M9 14h6',
} as const;

export type NavIconId = keyof typeof PATHS;

export function NavIcon({ id, className = 'size-[18px]' }: { id: NavIconId; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[id]} />
    </svg>
  );
}
