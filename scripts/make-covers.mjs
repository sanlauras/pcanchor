/**
 * ツールの表紙を運営者のスクショから作る（2026-12-10）。
 *
 *   node scripts/make-covers.mjs
 *
 * 元: assets/rob-run/covers/*.webp（運営者が撮ったゲームの画面）。仲間の名前やチャットが映っているので
 *     .gitignore で GitHub に上げない（リポジトリは公開）。手元にだけある
 * 出力:
 * - public/rob-run/tiles/<name>.png（960×540。トップとツール一覧の表紙）
 * - assets/rob-run/og-bg/<name>.jpg（1600×900。共有画像の背景。ぼかし済みなのでコミットしてよい）
 *
 * ぼかすもの（CLAUDE.md ルール8・プライバシー）: プレイヤーの名前、クラン名、チャット欄。座標は元の画像のまま書く。
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/covers';

const COVERS = [
  {
    // Grow Room（栽培部屋）。左下のチャット欄と仲間の名前は、ぼかすと四角が目立つので左を切り落として外す。
    // 念のため、切り口に掛かる名前の欄もぼかしておく
    name: 'grow',
    src: 'grow-room.webp',
    crop: [380, 0, 2000, 911],
    blur: [[30, 775, 380, 1075]],
  },
  {
    // SHIPMENTS の研究の木。Lenny の写真が真ん中に来るよう 16:9 で切る（右端を落とす）
    name: 'shipments',
    src: 'shipments-tree.webp',
    crop: [0, 0, 1660, 934],
    blur: [],
  },
];

/** 長方形を強くぼかして元の画像に重ねる */
async function blurred(input, [l, t, r, b]) {
  const piece = await sharp(input)
    .extract({ left: l, top: t, width: r - l, height: b - t })
    .blur(28)
    .toBuffer();
  return { input: piece, left: l, top: t };
}

/**
 * トップの表紙の写真（2026-12-10・ユーザーが渡したヘリと車の画面）。出力: public/rob-run/home/*.webp
 * ゲームの表示（左上の地図・FPS・方位、左下のチャットと名前、右下の武器の欄、右端のアイコン）を含まない範囲だけを切る。
 * 元の画像は 1919×1079。座標は [左, 上, 右, 下]
 */
const HOME = [
  // PC: 文字の列の右に置く横長の写真。ヘリの回転翼から車のライトまで
  { out: 'hero.webp', src: 'home-heli.webp', crop: [260, 180, 1800, 920] },
  // スマホ: 題名の上に置く。ヘリの機体と車を中心に
  { out: 'hero-sp.webp', src: 'home-heli.webp', crop: [250, 320, 1290, 960] },
];

mkdirSync('public/rob-run/home', { recursive: true });
for (const h of HOME) {
  const [l, t, r, b] = h.crop;
  await sharp(`${SRC}/${h.src}`)
    .extract({ left: l, top: t, width: r - l, height: b - t })
    .webp({ quality: 82 })
    .toFile(`public/rob-run/home/${h.out}`);
  console.log(`  home/${h.out} (${r - l}×${b - t})`);
}

mkdirSync('public/rob-run/tiles', { recursive: true });
mkdirSync('assets/rob-run/og-bg', { recursive: true });
for (const c of COVERS) {
  const path = `${SRC}/${c.src}`;
  const parts = await Promise.all(c.blur.map((r) => blurred(path, r)));
  const clean = await sharp(path).composite(parts).png().toBuffer();
  const [l, t, r, b] = c.crop;
  const cut = sharp(clean).extract({ left: l, top: t, width: r - l, height: b - t });
  await cut.clone().resize(960, 540).png().toFile(`public/rob-run/tiles/${c.name}.png`);
  await cut.clone().resize(1600, 900).jpeg({ quality: 86 }).toFile(`assets/rob-run/og-bg/${c.name}.jpg`);
  console.log(`  ${c.name}: tiles/${c.name}.png ・ og-bg/${c.name}.jpg`);
}
