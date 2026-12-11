/**
 * 今のシーズン（バトルパス）の終わり（2026-12-10・ユーザー「シーズン終了までのタイマーも設置したい」）。
 * 公式（Steam のお知らせ）には終了日時が無い。他サイト（timesaver.gg・ゲームデータの読み出し）は 2027-01-04 18:00 UTC。
 * 運営者がゲーム内のバトルパスの画面で、日本時間 2026-12-10 15:00 ちょうどに残り「25D 11H」を確認（運営者・2026-12-10）。
 * → 終了は日本時間 2027-01-05 02:00（17:00 UTC）。他サイトの 18:00 UTC とは1時間ずれるので、運営者の確認を採る。詳細は CONTEXT.md。
 * 次のシーズンの日時が分かったら、ここを書き換える。シーズン名・番号は公式に無いので出さない。
 */
export const SEASON = {
  label: '今のシーズン（バトルパス）',
  /** 2027-01-05 02:00 日本時間 */
  endsAt: Date.UTC(2027, 0, 4, 17, 0),
  status: '確認済み',
  checkedAt: '2026-12-10',
  how: '運営者がゲーム内のバトルパスの画面で、日本時間 12/10 15:00 ちょうどに残り「25D 11H」と確かめた。ゲームの表示は時間の単位までなので、分と秒はそこからの計算。他サイトには1時間遅い 1/5 3:00 とするものもある',
  source: { name: 'timesaver.gg', url: 'https://timesaver.gg/blog/rob-run-battle-pass' },
  /** 英語版（2026-12-11）。中身は上の label・status・how と同じ事実 */
  en: {
    label: 'Current season (Battle Pass)',
    status: 'Verified in-game',
    how: 'I checked the Battle Pass screen in-game at exactly 06:00 UTC on Dec 10 and it showed "25D 11H" left. The game only shows hours, so minutes and seconds are calculated from that. Some sites list it one hour later, at 18:00 UTC on Jan 4',
  },
} as const;
