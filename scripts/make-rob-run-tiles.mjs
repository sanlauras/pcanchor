/**
 * ROB RUN のタイル（表紙）の図を作る（2026-12-03）。画像を足したり並びを変えたら手で実行する: node scripts/make-rob-run-tiles.mjs
 * 許可を得たアイテムの切り抜き（public/rob-run/items。半透明の部分は無地にしてある）を、レア度の色の無地のマスに並べる。
 * 色は globals.css の --rarity-* と同じ値を、地の色に 30% 混ぜて使う。方眼や線は入れない（2026-12-03 ユーザー指摘）。
 * 出力: public/rob-run/tiles/collection.png（コレクションテーブル チェックリスト。ユーザーがくれた2枚の画像から作る）・items.png（アイテムの売値一覧）・decoder.png（デコーダー計算）・shipments.png（Shipments の費用）・keys.png（鍵と金庫の地図）
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 960;
const H = 540;
const NIGHT_DEEP = [16, 14, 13]; // --night-deep #100e0d（2026-12-10 に配色を変えた）
const LAMP = '#d9b98c';
const RARITY = {
  exotic: [224, 86, 78],
  legendary: [227, 192, 74],
  epic: [164, 119, 224],
  uncommon: [91, 184, 113],
  common: [154, 163, 174],
};
const mix = (rgb, p = 0.3) => `rgb(${rgb.map((v, i) => Math.round(v * p + NIGHT_DEEP[i] * (1 - p))).join(',')})`;

/** cells: [{ id, rarity, owned? }]。cols 列で中央に並べる */
async function tile(file, cells, { cols, cell = 120, gap = 14, oy = 0 }) {
  const rows = Math.ceil(cells.length / cols);
  const gw = cols * cell + (cols - 1) * gap;
  const gh = rows * cell + (rows - 1) * gap;
  const ox = (W - gw) / 2;
  const top = (H - gh) / 2 + oy;
  const pos = (i) => [ox + (i % cols) * (cell + gap), top + Math.floor(i / cols) * (cell + gap)];

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgb(${NIGHT_DEEP})"/>`;
  cells.forEach((c, i) => {
    const [x, y] = pos(i);
    svg += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="8" fill="${mix(RARITY[c.rarity])}"${
      c.owned ? ` stroke="${LAMP}" stroke-width="4"` : ''
    }/>`;
  });
  svg += '</svg>';

  const layers = await Promise.all(
    cells.map(async (c, i) => {
      let img = sharp(`public/rob-run/items/${c.id}.webp`).resize({ width: cell - 30, height: cell - 36, fit: 'inside', kernel: 'lanczos3' });
      if (c.owned === false) img = img.modulate({ brightness: 0.5, saturation: 0.5 });
      const buf = await img.png().toBuffer();
      const { width, height } = await sharp(buf).metadata();
      const [x, y] = pos(i);
      return { input: buf, left: Math.round(x + (cell - width) / 2), top: Math.round(y + (cell - height) / 2) };
    }),
  );
  mkdirSync('public/rob-run/tiles', { recursive: true });
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile(`public/rob-run/tiles/${file}`);
  console.log(`public/rob-run/tiles/${file}`);
}

// アイテムの売値一覧: 左から高いレア度の順に、各レア度2つずつ
await tile(
  'items.png',
  [
    { id: 'yacht-key', rarity: 'exotic' },
    { id: 'gold-bar', rarity: 'legendary' },
    { id: 'g-cube-console', rarity: 'epic' },
    { id: 'crypto-wallet', rarity: 'uncommon' },
    { id: 'costume-jewelry', rarity: 'common' },
    { id: 'diamond-in-case', rarity: 'exotic' },
    { id: 'polex-watch', rarity: 'legendary' },
    { id: 'golden-cat-statue', rarity: 'epic' },
    { id: 'binoculars', rarity: 'uncommon' },
    { id: 'painting', rarity: 'common' },
  ],
  { cols: 5, oy: -20 },
);

// タイルは置き場所で形が変わり、どれも下に名前の帯が重なる（2026-12-03 ユーザー指摘で作り直し）。
// 960×540 のうち、いつも見えるのはおおよそ次の帯:
//   トップの大きいタイル y 36〜414 ／ ツール一覧 y 77〜353 ／ トップの小さいタイル y 157〜292
// 中身はこの帯に収まるように置く。

// デコーダー計算: ユーザーがくれた図（同じデコーダーのマスが 3×4 に並んだもの・assets/rob-run/decoder-cover.png）から
// マスを1つ切り出して敷き詰め直す。1行の高さを 135 にして、トップの小さいタイルの帯（y 157〜292）にちょうど1行が入るようにする
{
  const ch = 135;
  const cell = await sharp('assets/rob-run/decoder-cover.png')
    .extract({ left: 151, top: 75, width: 151, height: 76 })
    .resize({ height: ch, kernel: 'lanczos3' })
    .png()
    .toBuffer();
  const { width: cw } = await sharp(cell).metadata();
  const top0 = 157 - ch * 2; // 帯の行（3行目）が y 157 から始まるよう、2行上から敷く
  const cols = Math.ceil(W / cw) + 1;
  const left0 = Math.round((W - cols * cw) / 2);
  const layers = [];
  for (let r = 0; top0 + r * ch < H; r++) {
    for (let c = 0; c < cols; c++) layers.push({ x: left0 + c * cw, y: top0 + r * ch });
  }
  // composite は画面の外に出る位置を置けないので、余白つきの大きい画像に敷いてから切り出す
  const pad = Math.max(cw, ch) * 2;
  const big = await sharp({ create: { width: W + pad * 2, height: H + pad * 2, channels: 4, background: `rgb(${NIGHT_DEEP})` } })
    .composite(layers.map((l) => ({ input: cell, left: l.x + pad, top: l.y + pad })))
    .png()
    .toBuffer();
  await sharp(big).extract({ left: pad, top: pad, width: W, height: H }).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/decoder.png');
  console.log('public/rob-run/tiles/decoder.png');
}

// コレクションテーブル チェックリスト: ユーザーがくれた2枚（ゲーム内のコレクション画面のスクショと、箱のアイコン）を組む。
// 画面は上の見出し・段の切り替え・1行目の品だけを残して横長にし、大きく置く。左に箱を少し重ね、地の色で縁取って分ける
{
  const rounded = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" fill="#fff"/></svg>`);
  const cropH = 210;
  const sh = 268;
  const sw = Math.round((483 * sh) / cropH);
  const screen = await sharp('assets/rob-run/collection-cover-screen.png')
    .extract({ left: 0, top: 0, width: 483, height: cropH })
    .resize(sw, sh, { kernel: 'lanczos3' })
    .composite([{ input: rounded(sw, sh, 12), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const bs = 212;
  const ring = 9;
  const box = await sharp('assets/rob-run/collection-cover-box.png')
    .resize(bs, bs, { kernel: 'lanczos3' })
    .composite([{ input: rounded(bs, bs, 22), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const ringImg = Buffer.from(
    `<svg width="${bs + ring * 2}" height="${bs + ring * 2}"><rect width="100%" height="100%" rx="${22 + ring}" fill="rgb(${NIGHT_DEEP})"/></svg>`,
  );
  const overlap = 44;
  const bx = Math.round((W - (bs + sw - overlap)) / 2);
  const sx = bx + bs - overlap;
  const sy = 82;
  const by = sy + Math.round((sh - bs) / 2) + 14;
  await sharp({ create: { width: W, height: H, channels: 4, background: `rgb(${NIGHT_DEEP})` } })
    .composite([
      { input: screen, left: sx, top: sy },
      { input: ringImg, left: bx - ring, top: by - ring },
      { input: box, left: bx, top: by },
    ])
    .png({ compressionLevel: 9 })
    .toFile('public/rob-run/tiles/collection.png');
  console.log('public/rob-run/tiles/collection.png');
}

// Shipments の費用: 車の研究の道すじ（Fukurou Tensa → Royal E → Longhorn Wild → Buletti Soltempra）を、
// レア度の色のマスと矢印で1列に並べる（2026-12-04）。トップの小さいタイルの帯（y 157〜292）に収まる高さにする
{
  const chain = [
    { id: 'fukurou_tensa', rarity: 'uncommon' },
    { id: 'royal_e', rarity: 'epic' },
    { id: 'longhorn_wild', rarity: 'legendary' },
    { id: 'buletti_soltempra', rarity: 'exotic' },
  ];
  const cw = 168;
  const chh = 118;
  const arrow = 46;
  const left0 = Math.round((W - (chain.length * cw + (chain.length - 1) * arrow)) / 2);
  const top = 225 - chh / 2;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgb(${NIGHT_DEEP})"/>`;
  chain.forEach((c, i) => {
    const x = left0 + i * (cw + arrow);
    svg += `<rect x="${x}" y="${top}" width="${cw}" height="${chh}" rx="8" fill="${mix(RARITY[c.rarity])}"/>`;
    if (i < chain.length - 1) {
      const ax = x + cw + 10;
      const ay = top + chh / 2;
      svg += `<path d="M${ax} ${ay} H${ax + arrow - 22} M${ax + arrow - 30} ${ay - 8} L${ax + arrow - 20} ${ay} L${ax + arrow - 30} ${ay + 8}" stroke="${LAMP}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  });
  svg += '</svg>';
  const layers = await Promise.all(
    chain.map(async (c, i) => {
      const buf = await sharp(`assets/rob-run/shipments-original/${c.id}.webp`)
        .resize({ width: cw - 24, height: chh - 24, fit: 'inside', kernel: 'lanczos3' })
        .png()
        .toBuffer();
      const { width, height } = await sharp(buf).metadata();
      const x = left0 + i * (cw + arrow);
      return { input: buf, left: Math.round(x + (cw - width) / 2), top: Math.round(top + (chh - height) / 2) };
    }),
  );
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/shipments.png');
  console.log('public/rob-run/tiles/shipments.png');
}

// 鍵と金庫の地図: 3色の鍵（金庫の鍵・部屋の鍵・カードキー）→ Mini Drill ×2 を1列に並べる（2026-12-07）。
// 鍵の切り抜きは 48px と小さいので 2倍までにとどめる。トップの小さいタイルの帯（y 157〜292）に収める
{
  const keys = [
    { file: 'assets/rob-run/keys-original/safe-key-strip-club.webp', rarity: 'uncommon' },
    { file: 'assets/rob-run/keys-original/room-key-pharmacy-downtown.webp', rarity: 'epic' },
    { file: 'assets/rob-run/keys-original/keycard.webp', rarity: 'legendary' },
  ];
  const cw = 118;
  const chh = 118;
  const gap = 12;
  const arrow = 56;
  const drillW = 250;
  const total = keys.length * cw + (keys.length - 1) * gap + arrow + drillW;
  const left0 = Math.round((W - total) / 2);
  const top = 225 - chh / 2;
  const drillX = left0 + keys.length * cw + (keys.length - 1) * gap + arrow;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgb(${NIGHT_DEEP})"/>`;
  keys.forEach((k, i) => {
    svg += `<rect x="${left0 + i * (cw + gap)}" y="${top}" width="${cw}" height="${chh}" rx="8" fill="${mix(RARITY[k.rarity])}"/>`;
  });
  const ax = left0 + keys.length * cw + (keys.length - 1) * gap + 12;
  const ay = top + chh / 2;
  svg += `<path d="M${ax} ${ay} H${ax + arrow - 22} M${ax + arrow - 30} ${ay - 8} L${ax + arrow - 20} ${ay} L${ax + arrow - 30} ${ay + 8}" stroke="${LAMP}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  svg += `<rect x="${drillX}" y="${top}" width="${drillW}" height="${chh}" rx="8" fill="${mix(RARITY.epic, 0.16)}" stroke="${LAMP}" stroke-width="3"/>`;
  svg += '</svg>';
  const layers = await Promise.all(
    keys.map(async (k, i) => {
      const buf = await sharp(k.file).resize({ height: 96, kernel: 'lanczos3' }).png().toBuffer();
      const { width, height } = await sharp(buf).metadata();
      return { input: buf, left: Math.round(left0 + i * (cw + gap) + (cw - width) / 2), top: Math.round(top + (chh - height) / 2) };
    }),
  );
  const drill = await sharp('assets/rob-run/shipments-original/mini_drill_1.webp').resize({ height: 92, kernel: 'lanczos3' }).png().toBuffer();
  const { width: dw, height: dh } = await sharp(drill).metadata();
  const step = Math.min(dw + 10, (drillW - 20 - dw));
  const dx0 = Math.round(drillX + (drillW - (dw + step)) / 2);
  layers.push(
    { input: drill, left: dx0, top: Math.round(top + (chh - dh) / 2) },
    { input: drill, left: dx0 + step, top: Math.round(top + (chh - dh) / 2) },
  );
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/keys.png');
  console.log('public/rob-run/tiles/keys.png');
}

// ワイプの残り時間（2026-12-09）: 運営者が自分で撮ったゲーム内のスクショ（Lenny's Motel の前を、バッグを背負った仲間と走る場面。assets/rob-run/wipe-cover.webp）。
// 元は 1317×736。ほぼ 16:9 なので、横 1309 に切って 960×540 に縮める。
// ほかのプレイヤーの名前（頭の上の Cryptbloom・NINJAKDollar と、左下のボイスの欄）は強くぼかす。
{
  const src = 'assets/rob-run/wipe-cover.webp';
  const crop = { left: 4, top: 0, width: 1309, height: 736 };
  const blurBoxes = [
    { left: 440, top: 196, width: 210, height: 40 }, // 頭の上の名前
    { left: 20, top: 660, width: 210, height: 46 }, // ボイスの欄
  ];
  const layers = await Promise.all(
    blurBoxes.map(async (b) => ({ input: await sharp(src).extract(b).blur(12).toBuffer(), left: b.left - crop.left, top: b.top - crop.top })),
  );
  const buf = await sharp(src).extract(crop).composite(layers).png().toBuffer();
  await sharp(buf).resize(W, H, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/wipe.png');
  console.log('public/rob-run/tiles/wipe.png');
}

// 大麻の栽培タイマー（2026-12-09）: 栽培台 ＋ 3つの modification（Fan・Water Pump・UV Lamp）を並べ、下に伸びていく線（ゲームの育ち具合の線に合わせた図）。
// 画像は Shipments と同じ、許可を得た robrun-wiki の切り抜き。数字は入れない。中身は y 140〜320（ホームの横長の箱で帯に隠れない範囲）
{
  const items = [
    { id: 'cargo_charge_workbench_garden_bed', rarity: 'uncommon' },
    { id: 'fan_1', rarity: 'uncommon' },
    { id: 'water_pump_2', rarity: 'epic' },
    { id: 'uv_lamp_3', rarity: 'legendary' },
  ];
  const cw = 130;
  const gap = 14;
  const plus = 50;
  const total = items.length * cw + (items.length - 1) * gap + plus;
  const left0 = Math.round((W - total) / 2);
  const top = 140;
  const xOf = (i) => left0 + i * (cw + gap) + (i > 0 ? plus : 0);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="rgb(${NIGHT_DEEP})"/>`;
  items.forEach((it, i) => {
    svg += `<rect x="${xOf(i)}" y="${top}" width="${cw}" height="${cw}" rx="8" fill="${mix(RARITY[it.rarity])}"/>`;
  });
  // 栽培台と modification の間の「＋」
  const px = left0 + cw + gap / 2 + plus / 2;
  const py = top + cw / 2;
  svg += `<path d="M${px - 13} ${py} H${px + 13} M${px} ${py - 13} V${py + 13}" stroke="${LAMP}" stroke-width="5" stroke-linecap="round"/>`;
  // 育ち具合の線（左から6割ほど伸びたところ）
  const bx = xOf(0);
  const bw = xOf(items.length - 1) + cw - bx;
  const by = top + cw + 34;
  svg += `<rect x="${bx}" y="${by}" width="${bw}" height="14" rx="7" fill="rgb(40,46,56)"/>`;
  svg += `<rect x="${bx}" y="${by}" width="${Math.round(bw * 0.62)}" height="14" rx="7" fill="#e8ecf1"/>`;
  svg += '</svg>';
  const layers = await Promise.all(
    items.map(async (it, i) => {
      const buf = await sharp(`public/rob-run/shipments/${it.id}.webp`)
        .resize({ width: cw - 24, height: cw - 24, fit: 'inside', kernel: 'lanczos3' })
        .png()
        .toBuffer();
      const { width, height } = await sharp(buf).metadata();
      return { input: buf, left: Math.round(xOf(i) + (cw - width) / 2), top: Math.round(top + (cw - height) / 2) };
    }),
  );
  await sharp(Buffer.from(svg)).composite(layers).png({ compressionLevel: 9 }).toFile('public/rob-run/tiles/grow.png');
  console.log('public/rob-run/tiles/grow.png');
}
