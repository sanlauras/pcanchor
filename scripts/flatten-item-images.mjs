/**
 * アイテム画像の半透明の部分に、無地の暗い色を敷く（2026-12-03。2026-12-04 に Shipments、2026-12-07 に鍵の画像も扱うよう広げた）。
 * 新しい画像を足したら手で実行する: node scripts/flatten-item-images.mjs
 *
 * 理由: 切り抜き画像はガラスや輪郭が半透明なので、レア度の色の地に置くと絵そのものに色が混ざって見える（ユーザー指摘）。
 * 半透明の画素を夜の色（--night-soft #1b2129）の上に重ねた色にして不透明にし、ほとんど透明な影（不透明度 40/255 未満）は消す。
 * 元の画像は assets/rob-run/ の下に残す（robrun-wiki.com から許可を得て取り込んだもの）。出力は webp（アイテムはロスレス）。
 * Shipments の画像は大きいもの（最大 418px 幅）があるので、高さ 96px までに縮め、画質 88 の非可逆で保存する（ロスレスだと 1.9MB になったため）。
 */
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const JOBS = [
  { src: 'assets/rob-run/items-original', out: 'public/rob-run/items' },
  { src: 'assets/rob-run/shipments-original', out: 'public/rob-run/shipments', maxHeight: 96, quality: 88 },
  { src: 'assets/rob-run/keys-original', out: 'public/rob-run/keys' },
];
const BG = [27, 33, 41];
const MIN_ALPHA = 40;

for (const job of JOBS) {
  const files = readdirSync(job.src).filter((f) => f.endsWith('.webp'));
  for (const f of files) {
    let img = sharp(`${job.src}/${f}`);
    if (job.maxHeight) img = img.resize({ height: job.maxHeight, withoutEnlargement: true, kernel: 'lanczos3' });
    const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const out = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255;
      for (let c = 0; c < 3; c++) out[i + c] = Math.round(data[i + c] * a + BG[c] * (1 - a));
      out[i + 3] = data[i + 3] >= MIN_ALPHA ? 255 : 0;
    }
    await sharp(out, { raw: info }).webp(job.quality ? { quality: job.quality, alphaQuality: 100 } : { lossless: true }).toFile(`${job.out}/${f}`);
  }
  console.log(`${job.out}: ${files.length} 枚を処理しました`);
}
