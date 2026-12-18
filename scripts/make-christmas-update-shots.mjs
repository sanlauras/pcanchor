/**
 * ニュース記事「クリスマスのアップデート」の画像を作る（2026-12-18）。
 *
 *   node scripts/make-christmas-update-shots.mjs
 *
 * 元: assets/rob-run/christmas-update/1〜4.webp（運営者のスクショ・2026-12-18・ゲーム 0.7.4.4083。1919×1079）。
 *     プレイヤー名と Windows のライセンス認証の表示が写っているので .gitignore で GitHub に上げない
 * 出力: public/rob-run/news/christmas-update/ の fence.webp・tree.webp・lights.webp・black-market.webp（幅1280）
 * ぼかすもの: 左下のプレイヤー名、左上のバージョンの右の番号、右下の Windows の表示（CLAUDE.md ルール8）
 * 有刺鉄線の画面の切り抜き（6.png・7.png）は名前が写っていないので、そのまま wire-item.webp・wire-slot.webp にする
 * 9.webp（Lenny's Motel の飾り。共有画像の背景）は、左のチャット・仲間とクランの名前・自分の名前の欄をまとめてぼかし、motel.webp にする
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const IN = 'assets/rob-run/christmas-update';
const OUT = 'public/rob-run/news/christmas-update';

const ID_NUMBER = [70, 4, 130, 20];
const NAME = [40, 972, 300, 998];
const WATERMARK = [1490, 930, 1860, 990];

const SHOTS = [
  { src: '1', out: 'fence', blur: [ID_NUMBER, NAME, WATERMARK] },
  { src: '2', out: 'tree', blur: [ID_NUMBER, NAME, WATERMARK] },
  { src: '3', out: 'lights', blur: [ID_NUMBER, NAME, WATERMARK] },
  { src: '4', out: 'black-market', blur: [ID_NUMBER, WATERMARK] },
  { src: '9', out: 'motel', blur: [ID_NUMBER, [30, 650, 330, 1000], WATERMARK] },
];

mkdirSync(OUT, { recursive: true });

for (const s of SHOTS) {
  const file = `${IN}/${s.src}.webp`;
  const patches = await Promise.all(
    s.blur.map(async ([x0, y0, x1, y1]) => ({
      input: await sharp(file)
        .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
        .blur(12)
        .toBuffer(),
      left: x0,
      top: y0,
    })),
  );
  const flat = await sharp(file).composite(patches).toBuffer();
  await sharp(flat).resize(1280).webp({ quality: 82 }).toFile(`${OUT}/${s.out}.webp`);
  console.log(`${OUT}/${s.out}.webp`);
}

// 有刺鉄線の説明と、セキュリティパネルの枠に差した画面（切り抜き。名前は写っていない）
for (const [src, out] of [['6', 'wire-item'], ['7', 'wire-slot']]) {
  await sharp(`${IN}/${src}.png`).webp({ quality: 88 }).toFile(`${OUT}/${out}.webp`);
  console.log(`${OUT}/${out}.webp`);
}
