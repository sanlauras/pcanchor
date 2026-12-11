/**
 * 日本語版と英語版（2026-12-11 ユーザー決定。詳細は CONTEXT.md「英語版」）。
 *
 * 英語のページは日本語のアドレスの頭に /en を付けたところにある（/rob-run/tools/grow → /en/rob-run/tools/grow）。
 * 英語版は検索に載せない（noindex・サイトマップに入れない）。
 *
 * 言語の決め方:
 * - サーバー側の部品（ページの本文など）は、引数の lang で受け取る
 * - ブラウザ側の部品（タイマー・チェックリストなど）は useLang() で、いま開いているアドレスから読む
 * 文言は部品ごとに { ja: …, en: … } の表を同じファイルに置く。数値・出典・確認日は言語で分けない（値がずれないように）。
 *
 * useLang はブラウザ側の部品用なので src/lib/use-lang.ts に分けてある（ここはサーバー側からも呼べる）。
 */

export type Lang = 'ja' | 'en';

/** 英語のページか（/en または /en/ で始まる） */
export function isEnPath(path: string): boolean {
  return path === '/en' || path.startsWith('/en/');
}

/** 日本語のアドレスを、その言語のアドレスにする（/ → /en、/rob-run/tools → /en/rob-run/tools） */
export function localePath(lang: Lang, path: string): string {
  if (lang === 'ja') return path;
  return path === '/' ? '/en' : `/en${path}`;
}

/** どちらの言語のアドレスでも、日本語のアドレスに戻す */
export function basePath(path: string): string {
  if (!isEnPath(path)) return path;
  const rest = path.slice(3);
  return rest === '' ? '/' : rest;
}

/** 英語の日付（2026-12-10 → Dec 10, 2026）。時間帯に左右されないよう、日付の文字列から作る */
export function enDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}

/** 言語に合わせた日付（日本語は YYYY-MM-DD のまま） */
export function showDate(lang: Lang, ymd: string): string {
  return lang === 'en' ? enDate(ymd) : ymd;
}

/**
 * 確かめた度合いの札（CLAUDE.md ルール6）の英語。日本語版の札の文字（データに入っている値）をそのまま渡す。
 * 知らない文字が来たら、そのまま返す（札を落とさない）
 */
const STATUS_EN: Record<string, string> = {
  確認済み: 'Verified in-game',
  公式: 'Official',
  'コミュニティ情報・未確認': 'Community info (unverified)',
  コミュニティ情報: 'Community info',
  未確認: 'Unverified',
  不明: 'Unknown',
};

export function statusLabel(status: string, lang: Lang): string {
  return lang === 'en' ? (STATUS_EN[status] ?? status) : status;
}
