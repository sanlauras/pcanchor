/**
 * OGP画像（SNSでリンクが貼られたときに出るカード）を生成する。
 *
 *   npm run og
 *
 * ビルドには組み込んでいない。フォントをネットから取るため、
 * これをビルドに入れるとデプロイが外部の可用性に依存してしまう。
 * 出力した JPEG をコミットして、静的ファイルとして配信する。
 *
 * 2026-12-03（R1）にゲームアンカー向けに作り直した。
 * 以前の画像は画像生成AIで作った背景の写真を敷いていたが、CLAUDE.md ルール8（生成画像を使わない）に合わせて外し、
 * サイトと同じ地の色と、ロゴ（錨の線画＋Dela Gothic One）、文字だけにした。
 * 2026-12-10 にトップもページごとのカードと同じ作り（右にゲームの画面）にした。下の card() を見る。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ImageResponse } from 'next/og.js';
import React from 'react';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/app/opengraph-image.jpg');
const FONT_CACHE = join(ROOT, 'node_modules/.cache/og-fonts');

/** OGPの規格 */
const OUT_W = 1200;
const OUT_H = 630;

/** globals.css のゲームアンカーの色と同じ値 */
const NIGHT = '#151311';
const NIGHT_DEEP = '#100e0d';
const LINE = '#2e2a25';
const FOG = '#efe8de';
const FOG_DIM = '#b8ad9f';
const LAMP = '#d9b98c';

/**
 * フォント。Satori（画像にする部品）は WOFF2 を読めないので、TTF か WOFF を取る。
 * 日本語は Google Fonts の CSS API がサブセット（欧文のみ）を返すため、リポジトリから直接取る。
 */
const FONTS = [
  {
    // ロゴの書体（2026-12-03 ロゴ案A）
    file: 'dela-gothic-one.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/delagothicone/DelaGothicOne-Regular.ttf',
    name: 'Dela',
    weight: 400,
  },
  {
    file: 'biz-udpgothic-bold.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/bizudpgothic/BIZUDPGothic-Bold.ttf',
    name: 'BizUD',
    weight: 700,
  },
];

/** 先頭の4バイトで、フォントのファイルかを確かめる（エラーページの HTML を掴んでいないか） */
const FONT_MAGIC = [0x00010000, 0x774f4646 /* wOFF */];

async function loadFonts() {
  mkdirSync(FONT_CACHE, { recursive: true });
  return Promise.all(
    FONTS.map(async ({ file, url, name, weight }) => {
      const path = join(FONT_CACHE, file);
      if (!existsSync(path)) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`フォントを取得できません: ${url} (${res.status})`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (!FONT_MAGIC.includes(buf.readUInt32BE(0))) {
          throw new Error(`フォントではないものが返りました: ${url}`);
        }
        writeFileSync(path, buf);
        console.log(`  取得: ${file} (${(buf.length / 1024).toFixed(0)} KB)`);
      }
      return { name, data: readFileSync(path), weight, style: 'normal' };
    }),
  );
}

const h = React.createElement;

/*
 * ページごとのカード（2026-12-09・2026-12-10 に作り直し）。X などに ROB RUN のページのリンクを貼ったときに出る絵。
 *
 * 2026-12-10 ユーザー指摘「ダサすぎる・AI で作った感が満載」を受けて、次の形にした:
 * - 右に運営者が撮ったゲームの画面を大きく敷く（Steam のストアの画像のように、何のゲームかが一目で分かる）
 * - その上に、ツールの本物の画面の切り抜きを「実際の画面」として重ねる（何ができるかが一目で分かる）。
 *   切り抜きは scripts/capture-ui.mjs が撮る public/og/rob-run/ui/<id>.png。数字はツールが計算したもので、手で作っていない（ルール2）
 * - 左は夜の色の一枚の地に、Dela Gothic One の題名。境目はぼかさず、街灯の色の線を1本だけ引く（ルール8）
 * - 下に非公式の断りとドメイン（ルール7）
 * 出力: public/og/rob-run/<id>.jpg と、サイトのトップの src/app/opengraph-image.jpg。
 *
 * bg: 背景のゲームの画面（PHOTO）。ui: [切り抜く範囲（ui の png の px。2倍の解像度）, 表示の幅]
 *   node scripts/make-og.mjs grow shipments  … 名前を渡すとそのカードだけ作る（home はトップ）
 */
const PHOTO = {
  grow: 'assets/rob-run/og-bg/grow.jpg',
  shipments: 'assets/rob-run/og-bg/shipments.jpg',
  wipe: 'public/rob-run/tiles/wipe.png',
  prison: 'public/rob-run/guides/change-server/prison.webp',
  // ニュース「ソロ専用の街」（運営者のスクショ・Windows の表示はぼかし済み。2026-12-10）
  solo: 'public/rob-run/news/solo-mode/map-solo.webp',
  // トップの写真（2026-12-10）。トップの共有画像の背景
  heli: 'public/rob-run/home/hero.webp',
  // 記事「武器の選び方」（運営者のスクショ・Black Market の武器の棚。2026-12-14）
  blackmarket: 'public/rob-run/guides/weapon-picks/black-market.webp',
  // 記事「銀行口座の作り方」（運営者のスクショ・名前と Windows の表示はぼかし済み。2026-12-15）
  bank: 'public/rob-run/guides/bank-account/counter.webp',
  // ニュース「クリスマスのアップデート」（運営者のスクショ・飾りの付いた Lenny's Motel。名前・チャット・Windows の表示はぼかし済み。2026-12-19）
  xmas: 'public/rob-run/news/christmas-update/motel.webp',
};

const CARDS = [
  {
    id: 'collection',
    kind: '攻略ツール',
    name: 'コレクション\nテーブル\nチェックリスト',
    note: '集めた品に印を付けると、\n完成したセットと報酬の合計が出ます',
    ui: [[80, 145, 1672, 583], 660],
  },
  {
    id: 'decoder',
    kind: '攻略ツール',
    name: 'デコーダー\n計算',
    note: '警備パネルの点から、\n要るデコーダーの数と時間を出します',
    ui: [[280, 33, 2275, 1600], 640],
  },
  {
    id: 'shipments',
    kind: '攻略ツール',
    name: 'Shipments\nの費用',
    note: '欲しい物を押すと、\n研究の順番と合計の費用が出ます',
    bg: 'shipments',
    ui: [[1830, 40, 2530, 980], 330],
  },
  {
    id: 'keys',
    kind: '攻略ツール',
    name: '鍵と金庫\nの地図',
    note: '鍵を押すと、開く建物が\n地図で光り、持っていく\nMini Drill の数が出ます',
    // 2026-12-16 ユーザー指摘「ツール全体がもっと分かるように」を受けて、地図だけの切り抜きから
    // 「1 鍵を押す → 2 地図で光る → 3 ドリルの本数」の3つの本物の画面を並べる形にした。下の flow を見る
    split: 440,
    flow: {
      keys: [
        [950, 208, 1392, 397], // Room Key · Gun Shop, Sunny Beach
        [950, 408, 1392, 598], // Room Key · VIP, Strip Club
        [494, 1284, 940, 1446], // Keycard (Police Station)
      ],
      map: [1442, 50, 2518, 902],
      drills: [1442, 1014, 2518, 1172],
    },
  },
  {
    id: 'wipe',
    kind: '攻略ツール',
    name: 'ワイプの\n残り時間',
    note: '新サーバーが開く時刻と\nワイプまでの残りを日本時間で',
    bg: 'wipe',
    ui: [[1540, 30, 2260, 612], 470],
  },
  {
    id: 'grow',
    kind: '攻略ツール',
    name: '大麻の\n栽培タイマー',
    note: '台に付けた modification から、\n収穫の時刻を日本時間で出します',
    bg: 'grow',
    ui: [[200, 30, 1640, 660], 600],
  },
  {
    id: 'players',
    kind: '攻略ツール',
    name: '同接の推移',
    note: 'Steam 全体の同時接続数を10分ごとに\n記録して、日本時間のグラフで',
    bg: 'wipe',
  },
  {
    id: 'tools',
    kind: '一覧',
    name: '攻略ツール',
    note: 'ワイプ・同接・鍵・栽培タイマー・\nShipments の費用など',
    tiles: ['grow', 'shipments', 'keys', 'wipe', 'decoder', 'collection'],
  },
  {
    id: 'valuables',
    kind: 'アイテム',
    name: 'アイテムの\n売値一覧',
    note: '故買屋に売れる232件を、\n高い順・レア度・1マスあたりで',
    ui: [[80, 530, 1980, 1160], 660],
  },
  {
    id: 'weapons',
    kind: 'アイテム',
    name: '武器一覧と\n性能比較表',
    note: 'DPS・リロード込み DPS・\n装弾数・値段を Mk ごとに',
    bg: 'blackmarket',
    ui: [[80, 140, 1560, 1110], 640],
  },
  {
    // 刑期で開放されるもの一覧（2026-12-24）。年数は src/content/rob-run/jail-time.ts と同じ
    id: 'jail-time',
    kind: 'アイテム',
    name: '刑期で\n開放される\nもの一覧',
    note: '5年から1,000年まで、\n必要な年数の順に並べました',
    compare: {
      tape: '必要な合計の刑期',
      rows: [
        { name: 'AFAK', sub: '救急キット', value: '5年', icon: 'public/rob-run/shipments/afak_1.webp' },
        { name: '警察無線', sub: 'Police Radio', value: '60年', icon: 'public/rob-run/shipments/police_radio_1.webp' },
        { name: '大きい保管庫', sub: 'Large Security Cabinet', value: '500年', icon: 'public/rob-run/shipments/shelving_6.webp' },
        { name: 'DRM-14 Mk3', sub: 'ライフル', value: '1,000年', icon: 'public/rob-run/shipments/drm14_m3.webp', fit: 'contain' },
      ],
    },
  },
  {
    id: 'change-server',
    kind: '記事',
    name: 'サーバーの\n変え方',
    note: '刑務所から選び直す手順と、\n変えると消えるもの',
    bg: 'prison',
    steps: ['EXIT ZONE から外へ', 'PRISON で自首する', 'トイレかポスターで脱出', 'サーバーを選び直す'],
  },
  {
    id: 'solo-mode',
    kind: 'ニュース',
    name: 'ソロ専用の街\nSOLO が追加',
    note: '12/10 のアップデート。\n警察は3人、ボーナスは無し',
    bg: 'solo',
  },
  {
    id: 'weapon-picks',
    kind: '記事',
    name: '武器の\n選び方',
    note: 'ワイプ直後の AK から、\nVector と ASVAL の選び方まで',
    bg: 'blackmarket',
  },
  {
    id: 'clan-war',
    kind: '記事',
    name: 'クラン戦の\nやり方',
    note: 'お店の縄張りを申請して\n3対3で取る',
    bg: 'heli',
    steps: ['洗ったお金をクランの資金へ', 'お店の看板から申請', '待ち時間のあと3対3', '3時間ごとにクランへ収入'],
  },
  {
    id: 'bank-account',
    kind: '記事',
    name: '銀行口座の\n作り方',
    note: 'ロンダリングとクラン戦の前に。\n窓口で開く手順を実際の画面で',
    bg: 'bank',
    steps: ['$5,000 を現金で持つ', 'シビリアンの状態で行く', 'Downtown の北の銀行へ', '窓口で Open Account'],
  },
  {
    // ニュース「豪邸とクリプトファームは未実装」（2026-12-17）。リーク画像は載せ直さない決まりなので（CLAUDE.md ルール8）、
    // 右は自前の比べる表だけ。値は記事と同じ（どれもコミュニティ情報・未確認）。家のアイコンは robrun-wiki.com の切り抜き（許可済み）
    id: 'mansion-crypto-farm-leak',
    kind: 'ニュース',
    name: '豪邸と\nクリプトファーム\nは未実装',
    note: 'ゲームのファイルから出た数字を、\n出どころと確かさ付きで',
    bg: 'heli',
    compare: {
      tape: '値段（どれも未確認の値）',
      rows: [
        { name: 'トレーラー', sub: '今ある家', value: '$10,000', icon: 'public/rob-run/shipments/home_1.webp' },
        { name: 'スモールハウス', sub: '今ある家', value: '$600,000', icon: 'public/rob-run/shipments/home_2.webp' },
        { name: '豪邸', sub: 'リーク・未実装', value: '$1,500,000', leak: true },
        { name: 'クリプトファーム', sub: 'リーク・未実装', value: '$24,000', leak: true },
      ],
    },
  },
  {
    // ニュース「有料の VIP パスのリーク」（2026-12-18）
    id: 'vip-pass-leak',
    kind: 'ニュース',
    name: '有料の\nVIP パスは\n未実装',
    note: 'ゲームのファイルから出た効果と値段。\nKefir は発表していない',
    bg: 'heli',
    // 右は YouTube の Nowhere さんの動画の画像（robrundb のページを写したもの）。2026-12-18 に運営者が Nowhere さんから許可を得た。
    // CLAUDE.md ルール8（画像は自前だけ）の例外で、範囲はこの記事の共有画像だけ
    ui: [[0, 0, 612, 656], 500],
    uiTape: '画像: Nowhere（許可を得て使用）',
  },
  {
    // ニュース「武器の修理と強化ができる Weapons Table のリーク」（2026-12-24）。リーク画像は使わず、右は自前の表だけ。
    // 銃の絵は robrun-wiki.com の切り抜き（許可済み）
    id: 'weapon-table-leak',
    kind: 'ニュース',
    name: '武器の\n修理と強化は\n未実装',
    note: 'ファイルから出た作業台の画像と、\nKefir が書いている予定',
    bg: 'blackmarket',
    compare: {
      tape: '今と、リークの作業台（未確認）',
      rows: [
        { name: '減った耐久', sub: '今', value: '直せない', icon: 'public/rob-run/shipments/kl545_m2.webp', fit: 'contain' },
        { name: 'KL-545 Mk3', sub: '今', value: '研究して買う', icon: 'public/rob-run/shipments/kl545_m3.webp', fit: 'contain' },
        { name: 'REPAIR', sub: 'リーク・未実装', value: '耐久を直す', leak: true },
        { name: 'UPGRADES', sub: 'リーク・未実装', value: 'Mk2 → Mk3', leak: true },
      ],
    },
  },
  {
    // ニュース「クリスマスのアップデート」（2026-12-18）
    id: 'christmas-update',
    kind: 'ニュース',
    name: 'クリスマスの\nアップデート',
    note: '12/18。自首・支払い・\nEviction Right が変わった',
    bg: 'xmas',
  },
];

/** 左の文字の地と、右の画面の境目（px） */
const DEFAULT_SPLIT = 470;

const anchor = (size) =>
  h(
    'svg',
    { key: 'anchor', width: size, height: size, viewBox: '0 0 32 32', style: { marginRight: Math.round(size * 0.32) } },
    h('g', { fill: 'none', stroke: LAMP, strokeWidth: 2.9, strokeLinecap: 'square' }, [
      h('circle', { key: 'c', cx: 16, cy: 6, r: 2.8 }),
      h('path', { key: 'v', d: 'M16 9v18' }),
      h('path', { key: 'h', d: 'M10 13.5h12' }),
      h('path', { key: 'a', d: 'M5 18c0 6 5 9 11 9s11-3 11-9' }),
    ]),
  );

/** 画像を JPEG の data URI に（Satori は webp を読めないため、いったん sharp を通す） */
async function dataUri(input, { crop, width, height, fit = 'cover' } = {}) {
  let img = sharp(input);
  if (crop) {
    const [l, t, r, b] = crop;
    img = img.extract({ left: l, top: t, width: r - l, height: b - t });
  }
  if (width || height) img = img.resize(width, height, { fit, background: NIGHT });
  const buf = await img.flatten({ background: NIGHT }).jpeg({ quality: 90 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

/** 1枚のカード。home はサイトのトップ用（題名の代わりにロゴを大きく） */
async function card(c, fonts) {
  const box = (key, style, children) => h('div', { key, style: { display: 'flex', ...style } }, children);
  const SPLIT = c.split ?? DEFAULT_SPLIT;
  const R = OUT_W - SPLIT;
  const layers = [];

  // 右: ゲームの画面（無いときは少し深い夜の色）
  if (c.bg) {
    const src = await dataUri(join(ROOT, PHOTO[c.bg]), { width: R * 2, height: OUT_H * 2 });
    layers.push(h('img', { key: 'bg', src, width: R, height: OUT_H, style: { position: 'absolute', left: SPLIT, top: 0 } }));
    // 上に重ねる画面が読めるよう、少しだけ暗くする（平らな色。グラデーションにしない）
    if (c.ui || c.steps) {
      layers.push(
        box('dim', { position: 'absolute', left: SPLIT, top: 0, width: R, height: OUT_H, backgroundColor: 'rgba(10,12,16,0.4)' }),
      );
    }
  } else {
    layers.push(
      box('plain', { position: 'absolute', left: SPLIT, top: 0, width: R, height: OUT_H, backgroundColor: NIGHT_DEEP }),
    );
  }

  // 右の上に重ねるもの: 本物の画面・ツールの表紙の並び・手順
  const panel = (key, w, hgt, child, text) =>
    box(
      key,
      {
        position: 'absolute',
        left: SPLIT + Math.round((R - w) / 2),
        top: Math.round((OUT_H - hgt - 40) / 2),
        flexDirection: 'column',
      },
      [
        box(
          'tape',
          {
            alignSelf: 'flex-start',
            backgroundColor: LAMP,
            color: NIGHT_DEEP,
            fontSize: 18,
            padding: '4px 12px',
            marginBottom: 10,
          },
          text,
        ),
        box(
          'frame',
          {
            width: w,
            height: hgt,
            border: `2px solid ${LINE}`,
            borderRadius: 8,
            overflow: 'hidden',
            boxShadow: '0 22px 60px rgba(0,0,0,0.7)',
            backgroundColor: NIGHT,
          },
          child,
        ),
      ],
    );
  if (c.ui) {
    const [crop, w] = c.ui;
    const hgt = Math.round((w * (crop[3] - crop[1])) / (crop[2] - crop[0]));
    const src = await dataUri(join(ROOT, `public/og/rob-run/ui/${c.id}.png`), { crop, width: w * 2 });
    layers.push(panel('ui', w, hgt, h('img', { key: 'shot', src, width: w - 4, height: hgt - 4 }), c.uiTape ?? '実際の画面'));
  }
  if (c.tiles) {
    const tw = 330;
    const th = 186;
    const imgs = await Promise.all(
      c.tiles.map((t) => dataUri(join(ROOT, `public/rob-run/tiles/${t}.png`), { width: tw * 2, height: th * 2 })),
    );
    layers.push(
      box(
        'mosaic',
        {
          position: 'absolute',
          left: SPLIT + 24,
          top: 24,
          width: R - 48,
          height: OUT_H - 48,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignContent: 'space-between',
        },
        imgs.map((src, i) => h('img', { key: `t${i}`, src, width: tw, height: th, style: { borderRadius: 6 } })),
      ),
    );
  }
  if (c.flow) {
    // 左に押した鍵のカード、右に地図、その下に持っていく Mini Drill。番号の札で順番を示す
    const shot = join(ROOT, `public/og/rob-run/ui/${c.id}.png`);
    const label = (key, n, text, left, top) =>
      box(key, { position: 'absolute', left, top, alignItems: 'center' }, [
        box('n', { backgroundColor: LAMP, color: NIGHT_DEEP, fontSize: 22, fontFamily: 'Dela', padding: '1px 10px', marginRight: 10 }, String(n)),
        box('t', { color: FOG, fontSize: 22 }, text),
      ]);
    const framed = (key, src, left, top, w, hgt, hot) =>
      box(
        key,
        {
          position: 'absolute',
          left,
          top,
          width: w,
          height: hgt,
          borderRadius: 8,
          overflow: 'hidden',
          border: `2px solid ${hot ? LAMP : LINE}`,
          boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
          backgroundColor: NIGHT,
        },
        h('img', { key: 'i', src, width: w - 4, height: hgt - 4 }),
      );
    const kw = 250;
    const kx = SPLIT + 28;
    const mw = 422;
    const mx = OUT_W - 28 - mw;
    const [ml, mt, mr, mb] = c.flow.map;
    const mh = Math.round((mw * (mb - mt)) / (mr - ml));
    const [dl, dt, dr, db] = c.flow.drills;
    const dh = Math.round((mw * (db - dt)) / (dr - dl));
    const top = 36;
    // 2 地図
    layers.push(label('l2', 2, '開く建物が地図で光る', mx, top));
    layers.push(framed('map', await dataUri(shot, { crop: c.flow.map, width: mw * 2 }), mx, top + 40, mw, mh));
    // 3 Mini Drill
    const dy = top + 40 + mh + 18;
    layers.push(label('l3', 3, '要る本数と額が出る', mx, dy));
    layers.push(framed('drill', await dataUri(shot, { crop: c.flow.drills, width: mw * 2 }), mx, dy + 40, mw, dh));
    // 1 鍵（地図の高さの真ん中にそろえる）
    const ks = c.flow.keys.map(([l, t, r, b]) => Math.round((kw * (b - t)) / (r - l)));
    const kgap = 14;
    const kTotal = 40 + ks.reduce((a, b) => a + b, 0) + kgap * (ks.length - 1);
    let ky = Math.max(top, Math.round((top + dy + 40 + dh) / 2 - kTotal / 2));
    layers.push(label('l1', 1, '持っている鍵を押す', kx, ky));
    ky += 40;
    for (let i = 0; i < ks.length; i++) {
      layers.push(framed(`k${i}`, await dataUri(shot, { crop: c.flow.keys[i], width: kw * 2 }), kx, ky, kw, ks[i]));
      ky += ks[i] + kgap;
    }
    // 鍵から地図への矢印
    const ay = top + 40 + Math.round(mh / 2);
    const ax0 = kx + kw + 6;
    const ax1 = mx - 6;
    layers.push(
      h(
        'svg',
        { key: 'arrow', width: ax1 - ax0, height: 24, viewBox: `0 0 ${ax1 - ax0} 24`, style: { position: 'absolute', left: ax0, top: ay - 12 } },
        h('path', {
          d: `M2 12 H${ax1 - ax0 - 4} M${ax1 - ax0 - 12} 4 L${ax1 - ax0 - 3} 12 L${ax1 - ax0 - 12} 20`,
          stroke: LAMP,
          strokeWidth: 4,
          fill: 'none',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      ),
    );
  }
  if (c.compare) {
    // 値段を並べる表。リークの行は点線の枠と街灯の色で分ける
    const RH = 92;
    const rows = await Promise.all(
      c.compare.rows.map(async (r, i) => {
        const icon = r.icon
          ? h('img', { key: 'ic', src: await dataUri(join(ROOT, r.icon), { width: 120, height: 104, fit: r.fit }), width: 60, height: 52, style: { borderRadius: 4 } })
          : box(
              'ic',
              { width: 60, height: 52, border: `2px dashed ${LAMP}`, borderRadius: 4, alignItems: 'center', justifyContent: 'center', color: LAMP, fontSize: 26, fontFamily: 'Dela' },
              '?',
            );
        return box(`r${i}`, { alignItems: 'center', height: RH, padding: '0 22px', borderTop: i ? `1px solid ${LINE}` : 'none' }, [
          icon,
          box('nm', { flexDirection: 'column', marginLeft: 18, flexGrow: 1 }, [
            box('n', { color: r.leak ? LAMP : FOG, fontSize: 28 }, r.name),
            box('s', { color: FOG_DIM, fontSize: 17, marginTop: 2 }, r.sub),
          ]),
          box('v', { color: r.leak ? LAMP : FOG, fontSize: 30, fontFamily: 'Dela' }, r.value),
        ]);
      }),
    );
    layers.push(panel('compare', 600, c.compare.rows.length * RH + 4, box('list', { flexDirection: 'column', width: '100%' }, rows), c.compare.tape));
  }
  if (c.steps) {
    const rows = c.steps.map((t, i) =>
      box(`s${i}`, { alignItems: 'center', height: 66, padding: '0 22px', borderTop: i ? `1px solid ${LINE}` : 'none' }, [
        box('n', { width: 46, color: LAMP, fontSize: 30, fontFamily: 'Dela' }, String(i + 1)),
        box('t', { color: FOG, fontSize: 28 }, t),
      ]),
    );
    layers.push(panel('steps', 460, 4 * 66 + 4, box('list', { flexDirection: 'column', width: '100%' }, rows), '手順'));
  }

  layers.push(box('edge', { position: 'absolute', left: SPLIT - 2, top: 0, width: 4, height: OUT_H, backgroundColor: LAMP }));

  // 左: 文字
  // 題名と説明は \n で決めた所でだけ折る（言葉の途中で折れないように）。題名はいちばん長い行が幅に収まる大きさにする
  const lines = (t) => t.split('\n').map((l, i) => h('div', { key: `l${i}` }, l));
  const em = (l) => [...l].reduce((a, ch) => a + (ch.charCodeAt(0) < 0x2000 ? 0.78 : 1), 0);
  const widest = Math.max(...c.name.split('\n').map(em));
  const titleSize = Math.min(72, Math.floor((SPLIT - 100) / widest));
  layers.push(
    box(
      'left',
      {
        position: 'absolute',
        left: 0,
        top: 0,
        width: SPLIT - 2,
        height: OUT_H,
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: SPLIT < DEFAULT_SPLIT ? '46px 24px 38px 44px' : '46px 40px 38px 52px',
        backgroundColor: NIGHT,
      },
      [
        box('logo', { alignItems: 'center', color: c.home ? FOG : FOG_DIM, fontSize: c.home ? 38 : 24, fontFamily: 'Dela' }, [
          anchor(c.home ? 44 : 28),
          h('div', { key: 'n' }, 'ゲームアンカー'),
        ]),
        box('mid', { flexDirection: 'column' }, [
          box(
            'kind',
            { color: LAMP, fontSize: c.home ? 30 : 24, marginBottom: 14 },
            c.home ? 'ROB RUN の攻略とツール' : `ROB RUN ／ ${c.kind}`,
          ),
          ...(c.home
            ? []
            : [
                box(
                  'title',
                  { color: FOG, fontSize: titleSize, fontFamily: 'Dela', lineHeight: 1.18, flexDirection: 'column' },
                  lines(c.name),
                ),
              ]),
          box(
            'note',
            {
              marginTop: 20,
              color: c.home ? FOG : FOG_DIM,
              fontSize: c.home ? 26 : 22,
              lineHeight: 1.5,
              flexDirection: 'column',
            },
            lines(c.note),
          ),
        ]),
        box('foot', { flexDirection: 'column' }, [
          box('dom', { color: FOG, fontSize: 22 }, 'pcanchor.jp'),
          box('un', { marginTop: 4, color: FOG_DIM, fontSize: SPLIT < DEFAULT_SPLIT ? 16 : 17 }, '非公式ファンサイト・Kefir とは関係ありません'),
        ]),
      ],
    ),
  );

  const el = box(
    'root',
    { position: 'relative', width: OUT_W, height: OUT_H, backgroundColor: NIGHT, fontFamily: 'BizUD' },
    layers,
  );
  const png = Buffer.from(await new ImageResponse(el, { width: OUT_W, height: OUT_H, fonts }).arrayBuffer());
  return sharp(png).jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
}

async function cards() {
  const fonts = await loadFonts();
  const outDir = join(ROOT, 'public/og/rob-run');
  mkdirSync(outDir, { recursive: true });
  const only = process.argv.slice(2);
  for (const c of CARDS) {
    if (only.length && !only.includes(c.id)) continue;
    const jpg = await card(c, fonts);
    writeFileSync(join(outDir, `${c.id}.jpg`), jpg);
    console.log(`  public/og/rob-run/${c.id}.jpg (${(jpg.length / 1024).toFixed(0)} KB)`);
  }
  // サイトのトップ（2026-12-10 から同じ作り。背景はワイプの日に新サーバーへ走る人の群れ）
  if (!only.length || only.includes('home')) {
    const jpg = await card(
      { home: true, name: '', note: 'ワイプ・同接・鍵・栽培タイマー\nShipments の費用\nアイテムの売値', bg: 'heli' },
      fonts,
    );
    writeFileSync(OUT, jpg);
    console.log(`  src/app/opengraph-image.jpg (${(jpg.length / 1024).toFixed(0)} KB)`);
  }
}

await cards();
