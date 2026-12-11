/**
 * 同時接続が急に減った理由の、運営者の記録（2026-12-09）。
 *
 * グラフの印（src/lib/rob-run/players.ts の detectDrops）は人数から機械的に見つけるだけで、理由は分からない。
 * 理由が分かったものだけを、ここに1件ずつ足す。推測で書かない（CLAUDE.md ルール2・6）。
 * - from / to: 日本時間の ISO 形式（例 '2026-12-10T03:00+09:00'）。to が分からなければ省く
 * - reason: 自分の言葉で短く（公式の文をそのまま写さない）
 * - status: 確認済み（運営者がゲームで確かめた）／公式（Kefir の Discord・X・Steam の発表）
 * - source: 公式の発表なら、その URL
 * 公開はサイトの次のデプロイから。
 */

export type PlayerEvent = {
  from: string;
  to?: string;
  reason: string;
  /** 英語版に出す理由（2026-12-11）。無ければ英語版は「Cause logged in Japanese」と出す */
  reasonEn?: string;
  status: '確認済み' | '公式';
  source?: { title: string; url: string };
  checkedAt: string;
};

export const PLAYER_EVENTS: PlayerEvent[] = [];
