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
 * 作り直すのは、サイト名・キャッチコピー・配色を変えたときだけ。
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
const NIGHT = '#12161c';
const NIGHT_DEEP = '#0e1116';
const LINE = '#2a323d';
const FOG = '#d9dee5';
const FOG_DIM = '#9aa4b1';
const LAMP = '#f0a33a';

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

async function main() {
  const fonts = await loadFonts();
  const box = (key, style, children) => h('div', { key, style: { display: 'flex', ...style } }, children);

  const el = box(
    'root',
    { width: OUT_W, height: OUT_H, flexDirection: 'column', backgroundColor: NIGHT, fontFamily: 'BizUD' },
    [
      box('main', { flex: 1, flexDirection: 'column', justifyContent: 'center', paddingLeft: 88, paddingRight: 88 }, [
        // ロゴ。錨の線画はサイトのロゴ（src/components/site/Logo.tsx）と同じ形
        box('logo', { alignItems: 'center', color: FOG, fontSize: 84, fontFamily: 'Dela' }, [
          h(
            'svg',
            { key: 'anchor', width: 96, height: 96, viewBox: '0 0 32 32', style: { marginRight: 28 } },
            h('g', { fill: 'none', stroke: LAMP, strokeWidth: 2.9, strokeLinecap: 'square' }, [
              h('circle', { key: 'c', cx: 16, cy: 6, r: 2.8 }),
              h('path', { key: 'v', d: 'M16 9v18' }),
              h('path', { key: 'h', d: 'M10 13.5h12' }),
              h('path', { key: 'a', d: 'M5 18c0 6 5 9 11 9s11-3 11-9' }),
            ]),
          ),
          h('div', { key: 'name' }, 'ゲームアンカー'),
        ]),
        box('tag', { marginTop: 30, color: FOG, fontSize: 40 }, 'ROB RUN の攻略とツール'),
        box('sub', { marginTop: 14, color: FOG_DIM, fontSize: 26 }, 'アップデート・アイテム・設定とデバイス・コレクション表'),
      ]),
      box(
        'foot',
        { height: 64, alignItems: 'center', paddingLeft: 88, backgroundColor: NIGHT_DEEP, borderTop: `1px solid ${LINE}`, color: FOG_DIM, fontSize: 22 },
        '非公式ファンサイト・Kefir とは関係ありません',
      ),
    ],
  );

  const png = Buffer.from(await new ImageResponse(el, { width: OUT_W, height: OUT_H, fonts }).arrayBuffer());
  // 文字の輪郭が滲まないよう色間引きは無効にする
  const jpg = await sharp(png).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toBuffer();
  writeFileSync(OUT, jpg);

  console.log(`OGP画像を生成: ${OUT}`);
  console.log(`  ${OUT_W}x${OUT_H} / ${(jpg.length / 1024).toFixed(0)} KB`);
}

await main();

/*
 * ページごとのカード（2026-12-09）。X などに ROB RUN のツールのリンクを貼ったとき、そのページの絵が出るようにする。
 * 左にページの名前と一言、右にそのツールの表紙（public/rob-run/tiles。自前の図と運営者のスクショ）、下の帯に非公式の断り（ルール7）。
 * 表紙の無いページ（同接・ツール一覧）は文字だけ。同接は作った線を描かない（本物の記録に見えるため）。
 * 出力: public/og/rob-run/<id>.jpg。pageMetadata の image で各ページが指す。
 */
const CARDS = [
  { id: 'collection', name: 'コレクションテーブル チェックリスト', note: '集めた物にチェックして報酬を計算', tile: 'collection' },
  { id: 'decoder', name: 'デコーダー計算', note: '拠点に要るデコーダーの数と時間', tile: 'decoder' },
  { id: 'shipments', name: 'Shipments の費用', note: '欲しい物までの研究費と購入費の合計', tile: 'shipments' },
  { id: 'keys', name: '鍵と金庫の地図', note: '鍵で開く建物と、要る Mini Drill の数', tile: 'keys' },
  { id: 'wipe', name: 'ワイプの残り時間', note: '新サーバーとワイプを日本時間で', tile: 'wipe' },
  { id: 'grow', name: '大麻の栽培タイマー', note: '育つ時間と収穫の時刻を日本時間で', tile: 'grow' },
  { id: 'players', name: '同接の推移', note: 'Steam 全体の同時接続数を10分ごとに記録。日本時間のグラフ' },
  {
    id: 'tools',
    name: '攻略ツール',
    note: 'ワイプ・同接・鍵・栽培タイマーなど',
    tiles: ['collection', 'keys', 'grow', 'wipe', 'decoder', 'shipments'],
  },
  { id: 'valuables', name: 'アイテムの売値一覧', note: '高い順・レア度・1マスあたりの値段', tile: 'items' },
  // 記事（2026-12-09）。手順を自前の図で右に並べる（画面の画像は記事の中で使う）
  {
    id: 'change-server',
    name: 'サーバーの変え方',
    note: '刑務所から選び直す手順と、消えるもの',
    steps: ['EXIT ZONE から外へ', 'PRISON で自首する', 'トイレかポスターで脱出', 'サーバーを選び直す'],
  },
];

async function cards() {
  const fonts = await loadFonts();
  const box = (key, style, children) => h('div', { key, style: { display: 'flex', ...style } }, children);
  const outDir = join(ROOT, 'public/og/rob-run');
  mkdirSync(outDir, { recursive: true });
  for (const c of CARDS) {
    const uri = (name) => `data:image/png;base64,${readFileSync(join(ROOT, `public/rob-run/tiles/${name}.png`)).toString('base64')}`;
    const tile = c.tile ? uri(c.tile) : null;
    // ツール一覧は、各ツールの表紙を 3×2 に並べる（文字だけだと何のサイトか伝わらないため。2026-12-09 ユーザー指摘）
    const mosaic = c.tiles
      ? box(
          'mosaic',
          { width: 560, flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
          c.tiles.map((t) =>
            h('img', {
              key: t,
              src: uri(t),
              width: 180,
              height: 112,
              style: { borderRadius: 8, border: `2px solid ${LINE}`, objectFit: 'cover' },
            }),
          ),
        )
      : null;
    // 手順の図（記事用）。番号つきの箱を縦に並べる
    const steps = c.steps
      ? box(
          'steps',
          { width: 470, flexDirection: 'column', rowGap: 14 },
          c.steps.map((t, i) =>
            box(`s${i}`, { alignItems: 'center', border: `2px solid ${i === 1 ? LAMP : LINE}`, borderRadius: 10, padding: '16px 20px', backgroundColor: NIGHT_DEEP }, [
              box('n', { width: 44, color: LAMP, fontSize: 32, fontFamily: 'Dela' }, String(i + 1)),
              box('t', { color: FOG, fontSize: 30 }, t),
            ]),
          ),
        )
      : null;
    const el = box('root', { width: OUT_W, height: OUT_H, flexDirection: 'column', backgroundColor: NIGHT, fontFamily: 'BizUD' }, [
      box('main', { flex: 1, alignItems: 'center', paddingLeft: 64, paddingRight: 48 }, [
        box('text', { flex: 1, flexDirection: 'column', paddingRight: tile || mosaic || steps ? 40 : 0 }, [
          box('logo', { alignItems: 'center', color: FOG_DIM, fontSize: 28, fontFamily: 'Dela' }, [
            h(
              'svg',
              { key: 'anchor', width: 34, height: 34, viewBox: '0 0 32 32', style: { marginRight: 12 } },
              h('g', { fill: 'none', stroke: LAMP, strokeWidth: 2.9, strokeLinecap: 'square' }, [
                h('circle', { key: 'c', cx: 16, cy: 6, r: 2.8 }),
                h('path', { key: 'v', d: 'M16 9v18' }),
                h('path', { key: 'h', d: 'M10 13.5h12' }),
                h('path', { key: 'a', d: 'M5 18c0 6 5 9 11 9s11-3 11-9' }),
              ]),
            ),
            h('div', { key: 'name' }, 'ゲームアンカー'),
          ]),
          box('game', { marginTop: 36, color: LAMP, fontSize: 30 }, 'ROB RUN'),
          box('title', { marginTop: 8, color: FOG, fontSize: c.name.length > 8 ? 50 : 62, lineHeight: 1.2 }, c.name),
          box('note', { marginTop: 22, color: FOG_DIM, fontSize: 28, lineHeight: 1.45 }, c.note),
        ]),
        ...(tile
          ? [
              h('img', {
                key: 'tile',
                src: tile,
                width: 560,
                height: 315,
                style: { borderRadius: 10, border: `2px solid ${LINE}`, objectFit: 'cover' },
              }),
            ]
          : []),
        ...(mosaic ? [mosaic] : []),
        ...(steps ? [steps] : []),
      ]),
      box(
        'foot',
        { height: 64, alignItems: 'center', paddingLeft: 64, backgroundColor: NIGHT_DEEP, borderTop: `1px solid ${LINE}`, color: FOG_DIM, fontSize: 22 },
        '非公式ファンサイト・Kefir とは関係ありません',
      ),
    ]);
    const png = Buffer.from(await new ImageResponse(el, { width: OUT_W, height: OUT_H, fonts }).arrayBuffer());
    const jpg = await sharp(png).jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
    writeFileSync(join(outDir, `${c.id}.jpg`), jpg);
    console.log(`  public/og/rob-run/${c.id}.jpg (${(jpg.length / 1024).toFixed(0)} KB)`);
  }
}

await cards();
