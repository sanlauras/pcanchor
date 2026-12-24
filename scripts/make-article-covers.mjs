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

/*
 * ニュース「豪邸とクリプトファームのリーク」の表紙（2026-12-17）。node scripts/make-article-covers.mjs mansion-crypto-farm-leak で、これだけ作る。
 * リーク画像は使えない（CLAUDE.md ルール8）ので、共有画像（scripts/make-og.mjs が作る）の右の値段の表だけを切り抜き、
 * トップの写真（運営者のスクショ）を暗くした 1280×720 の地の真ん中に置く。題名は一覧のカードの横に出るので入れない
 */
/**
 * 共有画像の札の幅（px）。札の文字の長さで変わる。
 * ニュース「有料の VIP パスのリーク」の表紙（public/rob-run/news/vip-pass-leak/cover.webp）も 12-18 にこの作り（札の幅 239）で作ったが、
 * 同じ日に共有画像を Nowhere さんの画像に変えたので、もう作り直せない。表紙はそのまま使う
 */
const LEAK_TAPE_WIDTH = { 'mansion-crypto-farm-leak': 223 };
const leakSlug = process.argv[2];
if (leakSlug in LEAK_TAPE_WIDTH) {
  const CW = 1280;
  const CH = 720;
  // 共有画像の中の札と表の位置（px）。間の背景は切り抜かず、新しい地を見せる
  const SRC = `public/og/rob-run/${leakSlug}.jpg`;
  const TAPE = { left: 535, top: 109, width: LEAK_TAPE_WIDTH[leakSlug], height: 27 };
  const FRAME = { left: 535, top: 145, width: 600, height: 374 };
  const k = 620 / (FRAME.top + FRAME.height - TAPE.top);
  const sz = (r) => ({ width: Math.round(r.width * k), height: Math.round(r.height * k) });
  const tape = await sharp(SRC).extract(TAPE).resize(sz(TAPE)).toBuffer();
  const f = sz(FRAME);
  const round = Buffer.from(`<svg width="${f.width}" height="${f.height}"><rect width="100%" height="100%" rx="${Math.round(8 * k)}" fill="#fff"/></svg>`);
  const frame = await sharp(SRC).extract(FRAME).resize(f).composite([{ input: round, blend: 'dest-in' }]).png().toBuffer();
  const x0 = Math.round((CW - f.width) / 2);
  const y0 = Math.round((CH - 620) / 2);
  const bg = await sharp('public/rob-run/home/hero.webp')
    .resize(CW, CH, { fit: 'cover' })
    .composite([{ input: Buffer.from(`<svg width="${CW}" height="${CH}"><rect width="100%" height="100%" fill="rgb(10,12,16)" fill-opacity="0.45"/></svg>`) }])
    .toBuffer();
  const out = `public/rob-run/news/${leakSlug}`;
  await import('node:fs').then((fs) => fs.mkdirSync(out, { recursive: true }));
  await sharp(bg)
    .composite([
      { input: tape, left: x0, top: y0 },
      { input: frame, left: x0, top: y0 + Math.round((FRAME.top - TAPE.top) * k) },
    ])
    .webp({ quality: 86 })
    .toFile(`${out}/cover.webp`);
  console.log(`${out}/cover.webp`);
  process.exit(0);
}

/*
 * ニュース「Weapons Table のリーク」の表紙（2026-12-24）。node scripts/make-article-covers.mjs weapon-table-leak で、これだけ作る。
 * ユーザー決定で、共有画像と同じリーク画像を使う（この記事だけの例外）。先に scripts/make-og.mjs weapon-table-leak を動かす（札をそこから切り抜く）
 */
if (leakSlug === 'weapon-table-leak') {
  const top = 100;
  const height = 903;
  const pad = 36;
  const tape = await sharp(`public/og/rob-run/${leakSlug}.jpg`).extract({ left: 495, top: 53, width: 244, height: 25 }).resize({ height: 44 }).toBuffer({ resolveWithObject: true });
  const cut = await sharp(`public/og/rob-run/ui/${leakSlug}.png`)
    .extract({ left: 0, top, width: 1534, height })
    .extend({ left: pad, right: pad, extendWith: 'copy' })
    .toBuffer();
  await sharp(cut)
    .resize(1280, 720, { fit: 'cover' })
    .composite([{ input: tape.data, left: 1280 - tape.info.width - 24, top: 720 - 44 - 24 }])
    .webp({ quality: 86 })
    .toFile(`public/rob-run/news/${leakSlug}/cover.webp`);
  console.log(`public/rob-run/news/${leakSlug}/cover.webp`);
  process.exit(0);
}

const W = 1200;
const H = 630;
const OUT = 'public/og/rob-run';

/** 表紙の webp をそのまま 1200×630 に切る記事 */
const COVERS = {
  'bank-account': 'public/rob-run/guides/bank-account/counter.webp',
  // 記事「家の買い方」（運営者のスクショ・区画の看板。名前と Windows の表示はぼかし済み。2026-12-18）
  house: 'public/rob-run/guides/house/plot-sign.webp',
  // 記事「ジャマーの入手方法と使い方」（運営者のスクショ・ロビーの Buletti を横長に切り抜いた表紙。2026-12-18）
  jammer: 'public/rob-run/guides/jammer/hero.webp',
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
