'use client';

import { DISTRICTS, type DistrictId, MAP, BUILDINGS } from '@/content/rob-run/keys';
import { range, type Stop } from '@/lib/rob-run/keys';
import { useLang } from '@/lib/use-lang';

/**
 * ゲーム内のマップ（運営者のスクリーンショット）の上に、このサイトで描いた地区の形と印を重ねる（2026-12-07）。
 * 選んだ鍵・建物のある地区をランプ色で光らせる。ほかの地区は暗くしない（道や近くの建物が見えるように・2026-12-08 ユーザー決定）。地区名の近くに「◯か所・ドリル◯」の札を出す。
 * pin のある建物には小さな白い点を打ち、選ぶとランプ色の輪と名前に変える。
 * pin は運営者がゲーム内で確かめた位置を、?pin の道具（PinTool・開発中だけ）で置いたもの。pin の無い建物は地区まで。
 * 座標はすべて MAP（1109×877）の画素。SVG の viewBox で、画面の幅に合わせて縮む。
 */

/** globals.css の --lamp と同じ値（SVG の属性では var() が効かない環境があるため、値で書く） */
const LAMP = '#d9b98c';

export function LootyMap({
  stops,
  peek,
  onDistrict,
}: {
  stops: Stop[];
  /** 鍵にカーソルを乗せている建物（その地区を弱く光らせる） */
  peek: string | null;
  onDistrict: (id: DistrictId) => void;
}) {
  const en = useLang() === 'en';
  const lit = new Map<DistrictId, { count: number; lo: number; hi: number }>();
  for (const s of stops) {
    const d = lit.get(s.building.district) ?? { count: 0, lo: 0, hi: 0 };
    lit.set(s.building.district, {
      count: d.count + 1,
      lo: d.lo + s.drills[0],
      hi: d.hi + s.drills[1],
    });
  }
  const litBuildings = new Set(stops.map((s) => s.building.id));
  const peekDistrict = peek ? BUILDINGS.find((b) => b.id === peek)?.district : undefined;

  return (
    <figure id="map" className="scroll-mt-20">
      <div className="overflow-hidden rounded-md border-2 border-line-strong bg-night-deep">
        <svg
          viewBox={`0 0 ${MAP.width} ${MAP.height}`}
          className="block h-auto w-full"
          role="group"
          aria-label={en ? 'Map of Looty Bay' : 'ルーティベイの地図'}
        >
          <image href={MAP.src} width={MAP.width} height={MAP.height} />

          {DISTRICTS.map((d) => {
            const on = lit.has(d.id);
            const soft = !on && peekDistrict === d.id;
            return (
              <polygon
                key={d.id}
                points={d.shape}
                role="button"
                tabIndex={0}
                aria-label={en ? `${d.en} (jump to the district below)` : `${d.ja}（下の地区ボードへ）`}
                onClick={() => onDistrict(d.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onDistrict(d.id);
                  }
                }}
                className="cursor-pointer outline-none"
                fill={LAMP}
                fillOpacity={on ? 0.2 : soft ? 0.12 : 0}
                stroke={on || soft ? LAMP : 'transparent'}
                strokeWidth={on ? 6 : 4}
                strokeDasharray={soft ? '14 10' : undefined}
                strokeLinejoin="round"
              />
            );
          })}

          {BUILDINGS.filter((b) => b.pin).map((b) => {
            const on = litBuildings.has(b.id);
            const { x, y } = b.pin!;
            return (
              <g key={b.id} pointerEvents="none">
                {/* 選んでいない建物は小さな点。選ぶと輪と名前 */}
                {on ? (
                  <>
                    <circle cx={x} cy={y} r={24} fill={LAMP} fillOpacity={0.25} stroke={LAMP} strokeWidth={6} />
                    <circle cx={x} cy={y} r={7} fill={LAMP} stroke="rgb(20,24,30)" strokeWidth={2} />
                  </>
                ) : (
                  <circle cx={x} cy={y} r={7} fill="white" stroke="rgb(20,24,30)" strokeWidth={3} />
                )}
                {on && (
                  <text
                    x={x}
                    y={y + 46}
                    textAnchor="middle"
                    fontSize={20}
                    fontWeight={700}
                    fill="rgb(20,24,30)"
                    stroke="white"
                    strokeWidth={5}
                    paintOrder="stroke"
                  >
                    {b.en}
                  </text>
                )}
              </g>
            );
          })}

          {DISTRICTS.map((d) => {
            const v = lit.get(d.id);
            if (!v) return null;
            const label = en
              ? `${v.count} ${v.count === 1 ? 'stop' : 'stops'} · ${range([v.lo, v.hi], 'en')} drills`
              : `${v.count}か所・ドリル${range([v.lo, v.hi])}`;
            // 札の幅は文字数から。英語は日本語より1文字が細い
            const w = 24 + label.length * (en ? 11.5 : 19);
            return (
              <g key={d.id} pointerEvents="none" transform={`translate(${d.badge.x - w / 2} ${d.badge.y - 20})`}>
                <rect width={w} height={40} rx={8} fill={LAMP} />
                <text x={w / 2} y={27} textAnchor="middle" fontSize={21} fontWeight={700} fill="rgb(14,17,22)">
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-1.5 text-[11px] leading-relaxed text-fog-mute">
        {en
          ? 'Districts with your keys light up orange and their buildings get a ring. White dots are buildings with key rooms or safes (placed where I found them in-game). Click a district to jump to its list below.'
          : '選んだ鍵の地区がオレンジに光り、建物の場所に輪が出ます。白い点は鍵部屋や金庫のある建物の場所です（運営者がゲーム内で確かめた位置）。地区を押すと、下の一覧へ移ります。'}
      </figcaption>
    </figure>
  );
}
