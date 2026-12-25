import Link from 'next/link';
import { articleHref, ROB_RUN_ARTICLES, ROB_RUN_ARTICLES_EN } from '@/content/rob-run/articles';
import { ROB_RUN_STATUS } from '@/content/rob-run/status';
import type { Lang } from '@/lib/i18n';
import { searchEntries } from '@/lib/search-index';
import { SITE } from '@/lib/site';
import { LangSwitch } from './LangSwitch';
import { Logo, LogoEn } from './Logo';
import { NavToggle } from './SideNav';
import { SiteSearch } from './SiteSearch';

/**
 * ヘッダー（2026-12-26 に1段へ。ロゴ・検索窓・言語の切り替え）。サイトの中身への入口は左メニュー（SideNav）が持つ。
 *
 * スクロールしても上に残す。高さは --header-h（globals.css）と合わせる。
 * 左端の「メニュー」で左メニューを開け閉めする。1024px 未満では検索窓を左メニューの中に入れる。
 * 幅の狭いスマホでは、ボタンが折れたりはみ出したりしないよう、余白・すき間・ロゴを段階で縮める（2026-12-24）。
 * 背景のぼかし（すりガラス）は使わない（CLAUDE.md ルール8）。
 */
export function SiteHeader({ lang = 'ja' }: { lang?: Lang }) {
  const search = searchEntries(lang);
  const en = lang === 'en';
  // 英語版の無い日本語の記事（言語の切り替えで 404 にしないため）
  const enPaths = new Set(ROB_RUN_ARTICLES_EN.map(articleHref));
  const jaOnly = ROB_RUN_ARTICLES.map(articleHref).filter((p) => !enPaths.has(p));
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-night text-fog">
      <div className="flex h-13 items-center gap-2 px-3 min-[375px]:gap-3 min-[375px]:px-4 min-[430px]:gap-5 lg:h-14">
        <NavToggle />
        <Link href={en ? '/en' : '/'} className="flex shrink-0 items-center hover:opacity-85">
          {en ? <LogoEn className="h-4 w-auto min-[360px]:h-5 min-[430px]:h-6 lg:h-[26px]" /> : <Logo className="h-4 w-auto min-[360px]:h-5 min-[430px]:h-6 lg:h-[26px]" />}
          <span className="sr-only">{en ? SITE.nameEn : SITE.name}</span>
        </Link>
        <SiteSearch entries={search} className="hidden w-full max-w-md lg:block" />
        {/* 日本語 ⇔ 英語（2026-12-11）。右端に */}
        <LangSwitch className="ml-auto" jaOnly={jaOnly} />
      </div>
    </header>
  );
}

/**
 * ヘッダーの下の細い帯。値があるものだけ出し、1つも無ければ何も出さない（数字を作らない。ルール2）。
 * スクロールに付いてこない（ヘッダーの外に置く）。
 */
export function StatusStrip({ lang = 'ja' }: { lang?: Lang }) {
  const { gameVersion, dataCheckedAt } = ROB_RUN_STATUS;
  const en = lang === 'en';
  const items = [
    gameVersion && { label: en ? 'Game version' : 'ゲームのバージョン', value: gameVersion },
    dataCheckedAt && { label: en ? 'Data last checked' : 'データ最終確認', value: dataCheckedAt },
  ].filter((x): x is { label: string; value: string } => Boolean(x));
  if (items.length === 0) return null;

  return (
    <div className="border-b border-line bg-night-deep text-xs text-fog-dim">
      <div className="mx-auto flex max-w-[1240px] flex-wrap gap-x-6 gap-y-1 px-5 py-2">
        {items.map((it) => (
          <span key={it.label}>
            {it.label} <span className="font-mono text-fog">{it.value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
