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
 * TOOLS・TOOL_ORDER は旧コンテンツ（PC・fps のツール）のページが使っているので残している。
 */
import { ROB_RUN_SECTIONS, sectionText } from '@/content/rob-run/sections';
import { localePath, type Lang } from './i18n';

export type SiteTool = {
  href: string;
  /** 大きく出す短い名前 */
  short: string;
  /** 正式名。見出しの下や検索向けの文言に使う */
  long: string;
  /** 見出しの上に出す英字の小見出し */
  eyebrow: string;
  /** 一覧で添える一文 */
  note: string;
  /** ホームの表の「入力」「出力」 */
  input: string;
  output: string;
};

export const TOOLS = {
  fps: {
    href: '/tools/fps',
    short: 'FPS予想',
    long: 'ゲーム別fps予想・ボトルネック診断',
    eyebrow: 'TOOL / FPS PREDICTOR',
    note: 'GPUとCPUを選ぶだけ。どちらが足を引っ張っているかまで分かります',
    input: 'GPU・CPU・ゲーム・画質',
    output: '平均fps・1% Low・律速',
  },
  build: {
    href: '/tools/build',
    short: '必要スペック診断',
    long: '目標fpsから必要なGPU・CPUを調べる',
    eyebrow: 'TOOL / REQUIRED SPEC',
    note: '出したいfpsを入れると、それを満たすGPUとCPUが分かります',
    input: 'ゲーム・画質・目標fps',
    output: '届く最小のGPU・CPU',
  },
  sensitivity: {
    href: '/tools/sensitivity',
    short: '感度換算',
    long: 'FPS感度の換算・振り向き距離の計算',
    eyebrow: 'TOOL / SENSITIVITY',
    note: 'ゲームを移っても同じ振り向き距離になる感度が分かります',
    input: '感度・eDPI・DPI',
    output: 'cm/360・各ゲームの感度',
  },
  games: {
    href: '/games',
    short: '推奨GPU',
    long: 'ゲーム別の推奨GPU',
    eyebrow: 'GAMES',
    note: 'GPU別に何fps出るかを、ゲームごとに一覧で',
    input: 'ゲーム',
    output: 'GPU別の推定fps',
  },
} satisfies Record<string, SiteTool>;

/** ホームやツール一覧で並べる順番 */
export const TOOL_ORDER: SiteTool[] = [TOOLS.fps, TOOLS.build, TOOLS.sensitivity, TOOLS.games];

export type NavLink = {
  href: string;
  label: string;
  /** スマホのメニューで名前の下に小さく添える正式名。ページの見出しと同じ言葉を使う */
  sub?: string;
  /**
   * この項目の前に区切りを入れ、小見出しを付ける（2026-11-09。ツールのまとめで「感度換算」を一段下げるため）。
   * 区切りより下は、まとめの中で優先度が低い項目
   */
  section?: string;
};

/**
 * 旧ブログ（2026-10-13 追加）。2026-12-03 からメニューには出さず、フッターの「PC・fps のツール（旧コンテンツ）」から入る。
 * 名前はブログのページの見出しとパンくずで使っている
 */
export const BLOG_NAV: NavLink = { href: '/blog', label: 'PC選びのガイド', sub: 'ゲーミングPCの選び方と解説' };

/**
 * ヘッダーのメニュー（2026-12-03・R1。ROB RUN の5つの節。ユーザーが承認した並び）。
 * 中身は src/content/rob-run/sections.ts。旧コンテンツ（PC・fps）はメニューに出さない。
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
