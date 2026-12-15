/**
 * サイトの項目の一覧。ヘッダー・スマホのメニュー・ホーム・ツール一覧・各ツールの見出しがここを読む。
 *
 * ページ名をあちこちに直書きすると、名前を変えたり項目を増やしたときに直し忘れて
 * 表記が食い違う（supportedGameNames() と同じ理由）。項目を増やすときはここに足すだけにする。
 * 記事やまとめを増やすときも、ここに種類を足してホームのセクションに並べる想定。
 *
 * short は見出しやメニューで大きく出す短い名前。long は正式名で、見出しの下に小さく添える
 * （「見出しが長くて見にくい」への対応。2026-09-22 のデザインの作り直しで導入）。
 *
 * 2026-12-03（R1）: ヘッダーのメニューは ホーム＋ROB RUN の5つの節（MAIN_NAV）になった。
 * 2026-12-16: 旧コンテンツ（PC・fps のツール）を消したので、その項目（TOOLS・TOOL_ORDER）も消した。
 */
import { ROB_RUN_SECTIONS, sectionText } from '@/content/rob-run/sections';
import { localePath, type Lang } from './i18n';

export type NavLink = {
  href: string;
  label: string;
  /** スマホのメニューで名前の下に小さく添える正式名。ページの見出しと同じ言葉を使う */
  sub?: string;
};

/**
 * ヘッダーのメニュー（2026-12-03・R1。ROB RUN の5つの節。ユーザーが承認した並び）。
 * 中身は src/content/rob-run/sections.ts。
 * ホームへはロゴから戻る。
 */
/** 先頭はホーム（2026-12-03 ユーザーの要望で追加）。そのあとに ROB RUN の5つの節 */
export const MAIN_NAV: NavLink[] = mainNav('ja');

/** 言語ごとのメニュー（英語版は 2026-12-11）。リンク先はその言語のページ */
export function mainNav(lang: Lang): NavLink[] {
  return [
    lang === 'en' ? { href: '/en', label: 'Home', sub: 'ROB RUN tools and notes' } : { href: '/', label: 'ホーム', sub: 'ROB RUN の攻略とツール' },
    ...ROB_RUN_SECTIONS.map((s) => {
      const t = sectionText(s, lang);
      return { href: localePath(lang, s.href), label: t.label, sub: t.sub };
    }),
  ];
}

/**
 * いま開いているページが、そのメニュー項目の中か（ヘッダーの下線とスマホのメニューの印に使う）。
 * ホーム（/）は、ホームそのものを開いているときだけ当たりにする（全ページが / で始まるため）。
 */
export function isCurrentSection(pathname: string, href: string): boolean {
  // 英語版のホーム（/en）も、ホームそのものだけを当たりにする
  return href === '/' || href === '/en' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}
