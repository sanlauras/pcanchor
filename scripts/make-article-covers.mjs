/**
 * 記事の共有画像（SNS でリンクを貼ったときに出る画像）を、記事の表紙と同じ写真で作る（2026-12-15）。
 *
 *   node scripts/make-article-covers.mjs
 *
 * 出力: public/og/rob-run/<slug>-cover.jpg（1200×630）。記事の meta.ogImage にこのパスを入れる。
 * 表紙（meta.image）が 16:9 前後のものは、表紙の webp を上下だけ少し切って 1200×630 にする。
 * クラン戦の表紙は横に長い帯なので、元のスクショから帯のまわりも入れて切り抜く。名前と Windows の表示はぼかす（CLAUDE.md ルール8）。
 * 文字を重ねた共有画像（scripts/make-og.mjs の CARDS）は、記事では使わなくなった。
 */
import sharp from 'sharp';

const W = 1200;
const H = 630;
const OUT = 'public/og/rob-run';

/** 表紙の webp をそのまま 1200×630 に切る記事 */
const COVERS = {
  'bank-account': 'public/rob-run/guides/bank-account/counter.webp',
  'change-server': 'public/rob-run/guides/change-server/prison.webp',
  'solo-mode': 'public/rob-run/news/solo-mode/map-solo.webp',
  'weapon-picks': 'public/rob-run/guides/weapon-picks/black-market.webp',
};

for (const [slug, src] of Object.entries(COVERS)) {
  await sharp(src)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 86 })
    .toFile(`${OUT}/${slug}-cover.jpg`);
  console.log(`${OUT}/${slug}-cover.jpg`);
}

// クラン戦: 表紙（CONTROL OVER BUSINESSES の帯）を、元のスクショ（1919×1079・gitignore）から 1.91:1 で切り抜く
const CLAN_SRC = 'assets/rob-run/guides/clan-war/business.webp';
const BLUR = [
  [4, 92, 180, 162], // ミニマップのほかの人の名前
  [30, 840, 300, 902], // チャット
  [36, 966, 330, 1002], // 自分の名前
  [1490, 930, 1870, 992], // Windows の表示
];
const layers = [];
for (const [x0, y0, x1, y1] of BLUR) {
  const patch = await sharp(CLAN_SRC)
    .extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })
    .blur(16)
    .toBuffer();
  layers.push({ input: patch, left: x0, top: y0 });
}
const flat = await sharp(CLAN_SRC).composite(layers).png().toBuffer();
// 帯（y 292〜835）を真ん中に置く。幅 1919 で 1.91:1 にすると高さは約 1005
const cropH = Math.round((1919 * H) / W);
const top = Math.round((292 + 835) / 2 - cropH / 2);
await sharp(flat)
  .extract({ left: 0, top, width: 1919, height: cropH })
  .resize(W, H)
  .jpeg({ quality: 86 })
  .toFile(`${OUT}/clan-war-cover.jpg`);
console.log(`${OUT}/clan-war-cover.jpg`);
