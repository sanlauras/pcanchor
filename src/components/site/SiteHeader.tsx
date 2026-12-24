import Link from 'next/link';
import { articleHref, ROB_RUN_ARTICLES, ROB_RUN_ARTICLES_EN } from '@/content/rob-run/articles';
import { ROB_RUN_STATUS } from '@/content/rob-run/status';
import { localePath, type Lang } from '@/lib/i18n';
import { mainNav } from '@/lib/nav';
import { ROB_RUN_SECTIONS } from '@/content/rob-run/sections';
import { sectionHasContent } from '@/components/rob-run/SectionPage';
import { searchEntries } from '@/lib/search-index';
import { SITE } from '@/lib/site';
import { LangSwitch } from './LangSwitch';
import { Logo, LogoEn } from './Logo';
import { DesktopNav, MobileNav } from './SiteNav';
import { SiteSearch } from './SiteSearch';

/**
 * ヘッダー（2026-12-03・R1。承認された配置: 1段目にロゴと検索窓、2段目にメニュー、その下に細い状況の帯）。
 *
 * スクロールしても上に残す。高さは --header-h（globals.css）と合わせる。旧ページの sticky な部品もこの値を使う。
 * スマホの幅ではロゴと「メニュー」だけの1段にし、検索窓はメニューの中に入れる。
 * 幅の狭いスマホでは、メニューのボタンが折れたりはみ出したりしないよう、余白・すき間・ロゴを段階で縮める（2026-12-24）。
 * 背景のぼかし（すりガラス）は使わない（CLAUDE.md ルール8）。
 */
export function SiteHeader({ lang = 'ja' }: { lang?: Lang }) {
  const search = searchEntries(lang);
  // 中身の無い節（いまは「設定・デバイス」）はメニューに出さない（2026-12-18。空のページへ案内しないため。AdSense の見直し）
  const emptyHrefs = new Set(
    ROB_RUN_SECTIONS.filter((s) => !sectionHasContent(s.id)).map((s) => localePath(lang, s.href)),
  );
  const nav = mainNav(lang).filter((n) => !emptyHrefs.has(n.href));
  const en = lang === 'en';
  // 英語版の無い日本語の記事（言語の切り替えで 404 にしないため）
  const enPaths = new Set(ROB_RUN_ARTICLES_EN.map(articleHref));
  const jaOnly = ROB_RUN_ARTICLES.map(articleHref).filter((p) => !enPaths.has(p));
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-night text-fog">
      <div className="relative mx-auto flex h-13 max-w-[1240px] items-center gap-2 px-3 min-[360px]:px-4 min-[375px]:px-5 min-[430px]:gap-5 lg:h-14">
        <Link href={en ? '/en' : '/'} className="flex shrink-0 items-center hover:opacity-85">
          {en ? <LogoEn className="h-4 w-auto min-[360px]:h-5 min-[430px]:h-6 lg:h-[26px]" /> : <Logo className="h-4 w-auto min-[360px]:h-5 min-[430px]:h-6 lg:h-[26px]" />}
          <span className="sr-only">{en ? SITE.nameEn : SITE.name}</span>
        </Link>
        <SiteSearch entries={search} className="hidden w-full max-w-md lg:block" />
        {/* 日本語 ⇔ 英語（2026-12-11）。スマホではメニューの左に */}
        <LangSwitch className="ml-auto lg:ml-auto" jaOnly={jaOnly} />
        <MobileNav items={nav} search={search} />
      </div>
      <DesktopNav items={nav} />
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
