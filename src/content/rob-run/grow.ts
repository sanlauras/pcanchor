import { operatorCheck } from './facts';
import { SHIPMENT_BY_ID, type Shipment } from './shipments';

/**
 * 大麻の栽培（Grow Room の栽培台 = Grow Table）の育つ時間（2026-12-09）。
 *
 * 値の状態（CLAUDE.md ルール6）:
 * - 基本の時間と modification の % は「コミュニティ情報・未確認」。下の4つの出典が同じ値で一致している。
 *   robrunstatus.com は Steam ビルド 26615022 のゲームデータから読んだ（100段階 × 36秒）と書き、
 *   robruncompanion.com は何も付けない台を遊んで60分と測ったと書いている。3つ全部の30分を遊んで測った、と確かに言える出典は無い
 * - 2026-12-18 ユーザー決定: modification ごとの短縮の % は「確認済み」（運営者が画面で見て確かめた。確認日は公開の 2026-12-09・
 *   バージョンは記録なし。GROW_SOURCE.confirmed）。何も付けない台の育つ時間（60分）は画面に数字が出ないので未確認のまま
 * - 「ゲームから抜けている間も育つ」は運営者がゲーム内で確かめた（確認済み・2026-12-09）
 * - ゲーム内では育ち具合が線（白い部分が伸び、いっぱいで収穫）で出るだけで、数字は出ない（運営者・2026-12-09）
 *
 * modification の名前・画像・値段は Shipments のデータ（fan_1・water_pump_2・uv_lamp_3）から引く。ここでは % だけを持つ。
 */

/** 何も付けない台で1株が育つ秒数（コミュニティ情報・未確認） */
export const BASE_GROW_SECONDS = 3600;

export type GrowModId = 'fan_1' | 'water_pump_2' | 'uv_lamp_3';

/** 育つ速さの上がり方（割合）。足し算で、時間 = 基本 × (1 − 合計) */
const SPEED: Record<GrowModId, number> = {
  fan_1: 0.12,
  water_pump_2: 0.14,
  uv_lamp_3: 0.24,
};

export type GrowMod = { id: GrowModId; speed: number; shipment: Shipment };

export const GROW_MODS: GrowMod[] = (Object.keys(SPEED) as GrowModId[]).map((id) => {
  const shipment = SHIPMENT_BY_ID.get(id);
  if (!shipment) throw new Error(`Shipments に ${id} がありません`);
  return { id, speed: SPEED[id], shipment };
});

export const GROW_SOURCE = {
  status: 'コミュニティ情報・未確認' as const,
  checkedAt: '2026-12-09',
  /** modification ごとの % を運営者が画面で確かめた（2026-12-18 決定）。基本の時間は未確認のまま */
  confirmed: operatorCheck('2026-12-09'),
  sources: [
    {
      title: 'robrunstatus.com の Grow Room 計算（ゲームデータから読んだ値）',
      titleEn: 'robrunstatus.com Grow Room calculator (values read from game data)',
      url: 'https://robrunstatus.com/grow-room-calculator',
    },
    {
      title: 'robruncompanion.com の大麻の育つ時間（何も付けない台を60分と測定）',
      titleEn: 'robruncompanion.com weed grow time (timed a table with no mods at 60 minutes)',
      url: 'https://robruncompanion.com/guides/weed-grow-time/',
    },
    {
      title: 'unofficialrobrun.com の大麻の栽培',
      titleEn: 'unofficialrobrun.com weed upgrades',
      url: 'https://unofficialrobrun.com/upgrades/weed',
    },
    {
      title: 'getproplayer.com の大麻の栽培の手引き',
      titleEn: 'getproplayer.com weed farm guide',
      url: 'https://getproplayer.com/guides/rob-run-weed-farm-guide',
    },
  ],
};

/** 運営者がゲーム内で確かめたこと */
export const GROW_CONFIRMED = {
  status: '確認済み' as const,
  checkedAt: '2026-12-09',
  offlineGrowth: 'ゲームから抜けている間も育ち続ける',
  offlineGrowthEn: 'Plants keep growing while you are logged out',
};
