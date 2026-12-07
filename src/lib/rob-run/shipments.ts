import { type BranchId, SHIPMENT_BY_ID, type Shipment, SHIPMENTS } from '@/content/rob-run/shipments';

/**
 * Shipments の計算（2026-12-04）。ブラウザの中だけで動く純粋な関数。
 * 前提はどれも 0〜1件なので、ある物までの道すじは「根っこ → … → その物」の1本になる。
 */

/** 根っこからその物までの道すじ（その物を含む） */
export function chainTo(id: string): Shipment[] {
  const out: Shipment[] = [];
  let cur = SHIPMENT_BY_ID.get(id);
  while (cur) {
    out.unshift(cur);
    cur = cur.pre ? SHIPMENT_BY_ID.get(cur.pre) : undefined;
  }
  return out;
}

/** 欲しい物すべての道すじに入る物の id */
export function pathIds(goals: string[]): Set<string> {
  return new Set(goals.flatMap((g) => chainTo(g).map((s) => s.id)));
}

/**
 * 研究の順番。前提を先に置き、それ以外は「店のティアが低い順 → 研究費が安い順」。
 * 研究済みの物は外す。
 */
export function researchOrder(goals: string[], done: Set<string>): Shipment[] {
  const need = pathIds(goals);
  const items = [...need].map((id) => SHIPMENT_BY_ID.get(id)!).filter((s) => !done.has(s.id));
  items.sort((a, b) => a.tier - b.tier || a.research - b.research || a.id.localeCompare(b.id));
  const out: Shipment[] = [];
  const placed = new Set<string>();
  const place = (s: Shipment) => {
    if (placed.has(s.id)) return;
    if (s.pre && !done.has(s.pre) && need.has(s.pre)) place(SHIPMENT_BY_ID.get(s.pre)!);
    placed.add(s.id);
    out.push(s);
  };
  items.forEach(place);
  return out;
}

export type Totals = {
  research: number;
  researchCount: number;
  purchase: number;
  /** 欲しい物の中でいちばん高い店のティア（0 は不明しかない） */
  tier: number;
  /** これから研究する物の中で、いちばん長い必要な刑期（年） */
  jail: number;
  jailItem?: Shipment;
};

export function totals(goals: string[], done: Set<string>): Totals {
  const order = researchOrder(goals, done);
  let jail = 0;
  let jailItem: Shipment | undefined;
  for (const s of order) {
    if ((s.jail ?? 0) > jail) {
      jail = s.jail!;
      jailItem = s;
    }
  }
  return {
    research: order.reduce((n, s) => n + s.research, 0),
    researchCount: order.length,
    purchase: goals.reduce((n, g) => n + (SHIPMENT_BY_ID.get(g)?.price ?? 0), 0),
    tier: goals.reduce((n, g) => Math.max(n, SHIPMENT_BY_ID.get(g)?.tier ?? 0), 0),
    jail,
    jailItem,
  };
}

/** 研究の順番に沿った累計。所持金で何歩目まで進めるか（0 = 1歩も進めない） */
export function stepsWithin(order: Shipment[], cash: number): { cumulative: number[]; reach: number } {
  const cumulative: number[] = [];
  let sum = 0;
  let reach = 0;
  for (const s of order) {
    sum += s.research;
    cumulative.push(sum);
    if (sum <= cash) reach = cumulative.length;
  }
  return { cumulative, reach };
}

export type TreeNode = { item: Shipment; children: TreeNode[] };

/** 分野ごとの木。根っこと子は「店のティア → 研究費」の順 */
export function branchTree(branch: BranchId): TreeNode[] {
  const items = SHIPMENTS.filter((s) => s.branch === branch);
  const byPre = new Map<string, Shipment[]>();
  for (const s of items) {
    const k = s.pre ?? '';
    byPre.set(k, [...(byPre.get(k) ?? []), s]);
  }
  const sort = (list: Shipment[]) =>
    [...list].sort((a, b) => a.tier - b.tier || a.research - b.research || a.id.localeCompare(b.id));
  const build = (s: Shipment): TreeNode => ({ item: s, children: sort(byPre.get(s.id) ?? []).map(build) });
  return sort(byPre.get('') ?? []).map(build);
}

export const TIER_LABEL = ['不明', 'I', 'II', 'III'] as const;

export const money = (n: number) => `$${n.toLocaleString('en-US')}`;
