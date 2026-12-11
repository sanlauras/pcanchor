'use client';

import { usePathname } from 'next/navigation';
import { isEnPath, type Lang } from './i18n';

/** いま開いているページの言語（ブラウザ側の部品用。サーバー側の部品は lang を引数で受け取る） */
export function useLang(): Lang {
  const path = usePathname() ?? '/';
  return isEnPath(path) ? 'en' : 'ja';
}
