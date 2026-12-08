'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BUILDINGS, DISTRICTS, keyImage, keysOf, MAP } from '@/content/rob-run/keys';

/**
 * 地図に建物の印を置く道具（2026-12-08）。運営者がローカル（npm run dev）でだけ使う。公開のビルドには出ない。
 * 開き方: /rob-run/tools/keys?pin （KeysTool が、開発中で ?pin があるときだけこれを出す）
 *
 * ゲームで建物の場所を確かめながら、建物を選んで地図を押すと、その位置（MAP の画素）を localStorage に残す。
 * 終わったら Claude が localStorage を読み、src/content/rob-run/keys.ts の pin に書き込む（「書き出し」の文でもよい）。
 * 他サイトの地図の座標は使わない（robrun.info の地図はそのサイトの知的財産。2026-12-08 ユーザー決定）。
 */

export const PIN_STORE = 'gameanchor:robrun:keys:pins';
const LAMP = '#f0a33a';

type Pins = Record<string, { x: number; y: number }>;

function readPins(): Pins {
  try {
    const v = JSON.parse(window.localStorage.getItem(PIN_STORE) ?? '{}') as Pins;
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

/** 鍵か金庫のある建物を先に、地区の順で */
const ORDERED = [...BUILDINGS].sort((a, b) => {
  const has = (x: (typeof BUILDINGS)[number]) => (keysOf(x.id).length > 0 || x.drills > 0 ? 0 : 1);
  return (
    has(a) - has(b) || DISTRICTS.findIndex((d) => d.id === a.district) - DISTRICTS.findIndex((d) => d.id === b.district)
  );
});

export function PinTool() {
  const [pins, setPins] = useState<Pins>({});
  const [current, setCurrent] = useState<string>(ORDERED[0].id);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    // 保存先はブラウザにしか無いので、開いた後に読む
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPins(readPins());
  }, []);

  const save = (next: Pins) => {
    setPins(next);
    window.localStorage.setItem(PIN_STORE, JSON.stringify(next));
  };

  // 道具で置いた位置を優先し、無ければデータにある位置
  const shown = useMemo(() => {
    const m: Pins = {};
    for (const b of BUILDINGS) if (b.pin) m[b.id] = b.pin;
    return { ...m, ...pins };
  }, [pins]);

  const cur = BUILDINGS.find((b) => b.id === current)!;
  const placed = ORDERED.filter((b) => shown[b.id]).length;

  const onMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const next = { ...pins, [current]: { x: Math.round(p.x), y: Math.round(p.y) } };
    save(next);
    // 次のまだ置いていない建物へ進む
    const after = ORDERED.slice(ORDERED.findIndex((b) => b.id === current) + 1).find((b) => !next[b.id] && !b.pin);
    if (after) setCurrent(after.id);
  };

  const exportText = JSON.stringify(pins, null, 2);

  return (
    <div className="text-sm">
      <div className="mb-4 rounded-md border-2 border-lamp bg-night-soft px-4 py-3 text-xs leading-relaxed text-fog-dim">
        <p className="font-bold text-fog">印を置く道具（ローカルだけ。公開のサイトには出ません）</p>
        <p className="mt-1">
          右の一覧で建物を選び、ゲームで場所を確かめてから、地図のその建物の上を押してください。置くと次の建物へ進みます。置き直すときは、一覧で選んで押し直します。終わったら
          Claude に「置き終わった」と伝えてください。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <p className="mb-2 text-base font-bold text-fog">
            いま置く建物: <span className="text-lamp">{cur.en}</span>
            <span className="ml-2 text-xs font-normal text-fog-mute">
              {cur.ja}・{DISTRICTS.find((d) => d.id === cur.district)!.ja}
            </span>
          </p>
          <div className="overflow-hidden rounded-md border-2 border-line-strong">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${MAP.width} ${MAP.height}`}
              className="block h-auto w-full cursor-crosshair"
              onClick={onMapClick}
            >
              <image href={MAP.src} width={MAP.width} height={MAP.height} />
              {DISTRICTS.map((d) => (
                <polygon
                  key={d.id}
                  points={d.shape}
                  fill={d.id === cur.district ? LAMP : 'none'}
                  fillOpacity={0.12}
                  stroke={d.id === cur.district ? LAMP : 'rgb(20,24,30)'}
                  strokeOpacity={d.id === cur.district ? 1 : 0.35}
                  strokeWidth={d.id === cur.district ? 4 : 2}
                  pointerEvents="none"
                />
              ))}
              {ORDERED.map((b, i) => {
                const p = shown[b.id];
                if (!p) return null;
                const on = b.id === current;
                return (
                  <g key={b.id} pointerEvents="none">
                    <circle cx={p.x} cy={p.y} r={on ? 14 : 10} fill={on ? LAMP : 'white'} stroke="rgb(20,24,30)" strokeWidth={3} />
                    <text
                      x={p.x + 14}
                      y={p.y - 10}
                      fontSize={on ? 20 : 15}
                      fontWeight={700}
                      fill="rgb(20,24,30)"
                      stroke="white"
                      strokeWidth={4}
                      paintOrder="stroke"
                    >
                      {i + 1}. {b.en}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-fog-dim">
            置いた建物 {placed} / {ORDERED.length}
          </p>
          <ol className="max-h-[60vh] divide-y divide-line overflow-y-auto rounded-md border border-line-strong bg-night-deep">
            {ORDERED.map((b, i) => {
              const keys = keysOf(b.id);
              const done = Boolean(shown[b.id]);
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => setCurrent(b.id)}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left ${b.id === current ? 'bg-night-soft outline-2 outline-lamp' : 'hover:bg-night-soft'}`}
                  >
                    <span className="w-5 shrink-0 text-right font-mono text-[11px] text-fog-mute">{i + 1}</span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-xs font-bold text-fog">{b.en}</span>
                      <span className="block truncate text-[10px] text-fog-mute">
                        {DISTRICTS.find((d) => d.id === b.district)!.ja}・{b.ja}
                      </span>
                    </span>
                    <span className="flex shrink-0 gap-0.5">
                      {keys.slice(0, 3).map((k) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={k.id} src={keyImage(k) ?? undefined} alt="" className="h-4 w-auto" />
                      ))}
                    </span>
                    <span className={`w-8 shrink-0 text-right text-[11px] ${done ? 'text-rarity-uncommon' : 'text-fog-mute'}`}>
                      {done ? '済' : '未'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                const next = { ...pins };
                delete next[current];
                save(next);
              }}
              className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
            >
              この建物の印を消す
            </button>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(exportText)}
              className="rounded border border-line-strong px-2.5 py-1 text-fog-dim hover:border-lamp hover:text-fog"
            >
              書き出しをコピー
            </button>
          </div>
          <textarea readOnly value={exportText} className="h-28 w-full rounded border border-line bg-night-deep p-2 font-mono text-[10px] text-fog-dim" />
          <a href="/rob-run/tools/keys" className="block text-xs text-fog-dim underline hover:text-fog">
            ふつうの画面に戻る
          </a>
        </div>
      </div>
    </div>
  );
}
