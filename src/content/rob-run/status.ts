/**
 * ヘッダーの下の細い帯（StatusStrip）に出す値（2026-12-03・R1）。
 *
 * **値を確かめるまでは undefined のままにする**（CLAUDE.md ルール2・6）。undefined の項目は帯に出ない。
 * 全部 undefined なら帯ごと出ない。
 *
 * - gameVersion: ゲーム内またはSteam のパッチノートで確かめたバージョン
 * - dataCheckedAt: このサイトのゲームデータを最後にゲーム内で確かめた日（YYYY-MM-DD）
 * Steam 全体の同時接続数は R4 で足す（定期的に自分で取得した値だけを出す）。
 */
export const ROB_RUN_STATUS: { gameVersion?: string; dataCheckedAt?: string } = {};
