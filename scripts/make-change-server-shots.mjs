/**
 * 記事「サーバーの変え方」の画像を作る（2026-12-09）。
 *
 *   node scripts/make-change-server-shots.mjs
 *
 * 元: assets/rob-run/change-server/fNNN.jpg（運営者が撮った動画 2026-12-09 から切り出した 1920×1080。NNN は動画の秒）。
 *     名前が写ったままなので .gitignore で GitHub に上げない（リポジトリは公開）。手元にだけある
 * 出力: public/rob-run/guides/change-server/<name>.webp（1280×720）
 *
 * ぼかすもの（CLAUDE.md ルール8・プライバシー）: プレイヤーの名前（自分もほかの人も）、チャット欄、
 * 自分の土地の名前、Windows のライセンス認証の表示。座標は 1920×1080 のまま書く。
 */
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'assets/rob-run/change-server';
const OUT = 'public/rob-run/guides/change-server';

/** どの画像にもある場所: Windows の表示、左下のチャット欄と自分の名前 */
const WATERMARK = [1490, 930, 1860, 990];
const HUD = [30, 755, 345, 1025];

const SHOTS = [
  { name: 'exit-zone', src: 'f018', blur: [WATERMARK, [30, 80, 230, 145], [1600, 905, 1885, 980]] },
  { name: 'prison', src: 'f028', blur: [WATERMARK, [30, 930, 150, 1005]] },
  { name: 'surrender', src: 'f032', blur: [WATERMARK, [30, 930, 150, 1005]] },
  // 裁判の画面は ACCEPT のボタンが Windows の表示に重なるので、表示の上の段だけぼかす
  {
    name: 'court',
    src: 'f042',
    blur: [
      [1495, 935, 1850, 966],
      [1262, 196, 1345, 224],
    ],
  },
  { name: 'toilet', src: 'f053', blur: [WATERMARK, HUD] },
  { name: 'poster', src: 'f078', blur: [WATERMARK, HUD] },
  { name: 'server-type', src: 'f054', blur: [WATERMARK] },
  { name: 'server-list', src: 'f058', blur: [WATERMARK] },
];

mkdirSync(OUT, { recursive: true });
for (const s of SHOTS) {
  const input = `${SRC}/${s.src}.jpg`;
  const patches = await Promise.all(
    s.blur.map(async ([x0, y0, x1, y1]) => ({
      input: await sharp(input)
        .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
        .blur(14)
        .toBuffer(),
      left: x0,
      top: y0,
    })),
  );
  const flat = await sharp(input).composite(patches).toBuffer();
  await sharp(flat).resize(1280, 720).webp({ quality: 82 }).toFile(`${OUT}/${s.name}.webp`);
  console.log(`${OUT}/${s.name}.webp`);
}
