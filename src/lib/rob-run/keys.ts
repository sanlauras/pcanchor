import { type Building, BUILDING_BY_ID, BUILDINGS, DISTRICTS, KEY_BY_ID, type RobKey } from '@/content/rob-run/keys';
import { SHIPMENT_BY_ID } from '@/content/rob-run/shipments';

/**
 * 鍵と金庫の地図の計算（2026-12-07）。画面から切り離した純粋な関数。
 *
 * Mini Drill は「鍵で開けた先」にある大きな金庫の分だけ数える。金庫の鍵（緑）は小さな金庫を開けるだけなので 0。
 * （最初は鍵を押すと建物の金庫をすべて数えていて、金庫の鍵でもドリルが出ていた。2026-12-07 ユーザー指摘で直した）
 * 建物を直接押したときだけ、その建物の大きな金庫をすべて数える。
 * 数に幅がある鍵は、少ない場合と多い場合の幅で出す（今は無い。2026-12-07 にガソリンスタンドの左右を運営者がゲーム内で確かめた）。
 */

export const MINI_DRILL = SHIPMENT_BY_ID.get('mini_drill_1')!;

const ORDER = new Map(BUILDINGS.map((b, i) => [b.id, i]));
const DISTRICT_ORDER = new Map(DISTRICTS.map((d, i) => [d.id, i]));

export type Stop = {
  building: Building;
  keys: RobKey[];
  /** 建物そのものを押した（建物の金庫をすべて数える） */
  whole: boolean;
  drills: [number, number];
  /** 数に推定が入っている */
  inferred: boolean;
};

function keyDrills(b: Building, keys: RobKey[]): [number, number] {
  const lo = keys.reduce((n, k) => n + k.drills[0], 0);
  const hi = Math.min(b.drills, keys.reduce((n, k) => n + k.drills[1], 0));
  return [Math.min(lo, hi), hi];
}

/** 行く建物（地区の順・データの順）と、そこで使う鍵・要る Mini Drill */
export function stopsFor(heldKeys: string[], pickedBuildings: string[]): Stop[] {
  const map = new Map<string, RobKey[]>();
  for (const id of heldKeys) {
    const k = KEY_BY_ID.get(id);
    if (!k) continue;
    map.set(k.building, [...(map.get(k.building) ?? []), k]);
  }
  const picked = new Set(pickedBuildings.filter((id) => BUILDING_BY_ID.has(id)));
  for (const id of picked) if (!map.has(id)) map.set(id, []);
  return [...map.entries()]
    .map(([id, keys]): Stop => {
      const building = BUILDING_BY_ID.get(id)!;
      const whole = picked.has(id);
      return {
        building,
        keys,
        whole,
        drills: whole ? [building.drills, building.drills] : keyDrills(building, keys),
        inferred: !whole && keys.some((k) => k.drillBasis === 'inferred' && k.drills[1] > 0),
      };
    })
    .sort(
      (a, b) =>
        DISTRICT_ORDER.get(a.building.district)! - DISTRICT_ORDER.get(b.building.district)! ||
        ORDER.get(a.building.id)! - ORDER.get(b.building.id)!,
    );
}

export function drillTotal(stops: Stop[]): { lo: number; hi: number; costLo: number; costHi: number; inferred: boolean } {
  const lo = stops.reduce((n, s) => n + s.drills[0], 0);
  const hi = stops.reduce((n, s) => n + s.drills[1], 0);
  return { lo, hi, costLo: lo * MINI_DRILL.price, costHi: hi * MINI_DRILL.price, inferred: stops.some((s) => s.inferred) };
}

/** 「2」または「1〜2」 */
export const range = ([lo, hi]: [number, number], lang: 'ja' | 'en' = 'ja') =>
  lo === hi ? `${lo}` : `${lo}${lang === 'en' ? '–' : '〜'}${hi}`;

export const money = (n: number) => `$${n.toLocaleString('en-US')}`;
