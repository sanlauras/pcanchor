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
