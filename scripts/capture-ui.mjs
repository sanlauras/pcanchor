/**
 * 共有画像（scripts/make-og.mjs）に載せる「ツールの本物の画面」を撮る（2026-12-10）。
 *
 *   1. npm run dev（http://localhost:3000）を動かしておく
 *   2. node scripts/capture-ui.mjs [id ...]
 *
 * Edge を画面を出さずに起動し（ヘッドレス）、Chrome DevTools Protocol（ブラウザを外から操作する仕組み）で
 * ボタンを押してから、決めた範囲を撮る。出力: public/og/rob-run/ui/<id>.png（2倍の解像度）
 *
 * 画面に出る数字はツールが本物のデータから計算したもの。手で作った数字は入れない（CLAUDE.md ルール2）。
 * 例として押す品・鍵は、ツールの「迷ったら例から」と同じく、よく狙われるものを選んだ。
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BASE = 'http://localhost:3000';
const OUT = 'public/og/rob-run/ui';
const PORT = 9333;

/**
 * clip: [始まりの文字, 終わりの文字] を含む要素どうしを囲む範囲。pad は余白（px）。
 * click: 押すボタン・品の文字（順に押す）。同じ文字を何度も押すときは並べて書く。
 * nth: { 文字: 何番目か } 同じ文字のボタンが複数あるときに、押す順に番号を進める
 */
const SHOTS = [
  {
    id: 'grow',
    path: '/rob-run/tools/grow',
    width: 1280,
    click: ['栽培台を足す', '栽培台を足す', 'Fan', 'UV Lamp', 'Fan', 'Water Pump', 'UV Lamp', '今植えた', '今植えた'],
    clip: ['自分のタイマー', 'コミュニティ情報・未確認・確認日'],
  },
  {
    id: 'shipments',
    path: '/rob-run/tools/shipments',
    width: 1280,
    click: ['最上位の車 Buletti Soltempra'],
    clip: ['1. 分野を選ぶ', '2. 欲しい物を押す'],
    extraHeight: 420,
  },
  {
    id: 'keys',
    path: '/rob-run/tools/keys',
    width: 1280,
    click: ['Keycard (Police Station)', 'Room Key · Gun Shop,', 'Room Key · VIP, Strip Club'],
    clip: ['1. 持っている鍵を押す', '持っていく Mini Drill'],
    // 共有画像に警察署のカードキーの枠まで入れるため、少し長めに撮る（2026-12-16）
    extraHeight: 200,
  },
  {
    id: 'decoder',
    path: '/rob-run/tools/decoder',
    width: 1280,
    // 1. 狙う建物 と 2. 警備パネル を入れる（2026-12-10 ユーザー指定）。建物は栽培室
    click: ['栽培室', '全部レジェンダリー'],
    clip: ['1. 狙う建物', '1. 狙う建物'],
    extraHeight: 820,
  },
  {
    id: 'collection',
    path: '/rob-run/tools/collection',
    width: 1280,
    click: ['Black Pirate のボトル', 'Severka のボトル', 'Happy Forester のボトル', 'スパークプラグ', '車のヘッドライト'],
    clip: ['基本のセット', '基本のセット'],
    extraHeight: 470,
  },
  {
    id: 'wipe',
    path: '/rob-run/tools/wipe',
    width: 1280,
    click: [],
    clip: ['自分のサーバーを設定する', '新サーバーとワイプ'],
    extraHeight: 220,
  },
  {
    id: 'valuables',
    path: '/rob-run/items/valuables',
    width: 1280,
    click: [],
    clip: ['アイテムの売値一覧', '売値'],
    extraHeight: 520,
  },
  {
    // 武器の性能比較表（2026-12-14）。最初の並び（Mk1・DPS の高い順）のまま撮る
    id: 'weapons',
    path: '/rob-run/items/weapons',
    width: 1280,
    click: [],
    clip: ['店で買える物だけ', '店で買える物だけ'],
    extraHeight: 620,
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** CDP の小さな呼び出し口 */
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => {
    ws.onopen = r;
    ws.onerror = j;
  });
  let seq = 0;
  const waiting = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && waiting.has(m.id)) {
      const { res, rej } = waiting.get(m.id);
      waiting.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    }
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const id = ++seq;
      waiting.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
  return { send, close: () => ws.close() };
}

/** ページの中で動かす: 文字を含むいちばん内側の要素を探し、押せる親（button・a・label）を押す */
const PAGE_HELPERS = `
window.__find = (text, n = 0) => {
  const all = [...document.querySelectorAll('main *')].filter(
    (el) => !['SCRIPT', 'STYLE'].includes(el.tagName) && el.textContent && el.textContent.includes(text),
  );
  const inner = all.filter((el) => ![...el.children].some((c) => c.textContent.includes(text)));
  return inner[n] || null;
};
window.__click = (text, n = 0) => {
  // ボタンを先に探す（説明文に同じ言葉が入っていることがあるため）
  const buttons = [...document.querySelectorAll('main button, main a, main label, main [role=button]')].filter((b) =>
    (b.getAttribute('aria-label') || b.textContent).includes(text),
  );
  const el = buttons[n] || window.__find(text, n);
  if (!el) return false;
  (el.closest('button, a, label, [role=button]') || el).click();
  return true;
};
window.__rect = (text) => {
  const el = window.__find(text);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top + scrollY, bottom: r.bottom + scrollY };
};
`;

async function shoot(cdp, s) {
  const { send } = cdp;
  await send('Emulation.setDeviceMetricsOverride', { width: s.width, height: 1000, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url: BASE + s.path });
  await sleep(s.wait ?? 2500);
  await send('Runtime.evaluate', { expression: PAGE_HELPERS });
  // 開発サーバーの印（左下の N）を隠す
  await send('Runtime.evaluate', {
    expression: `document.head.insertAdjacentHTML('beforeend', '<style>nextjs-portal{display:none!important}</style>')`,
  });
  // 同じ文字のボタンは、押した回数に応じて次のもの（2台目の Fan など）を押す
  const count = {};
  for (const t of s.click) {
    // 押すと別の文字に変わるボタン（台を足す・今植えた）はいつも最初のものを押す
    const n = t === '栽培台を足す' || t === '今植えた' ? 0 : (count[t] ?? 0);
    count[t] = n + 1;
    const r = await send('Runtime.evaluate', { expression: `window.__click(${JSON.stringify(t)}, ${n})`, returnByValue: true });
    if (!r.result.value) console.warn(`  ${s.id}: 押せなかった「${t}」`);
    await sleep(250);
  }
  await sleep(800);
  const get = async (t) =>
    (await send('Runtime.evaluate', { expression: `window.__rect(${JSON.stringify(t)})`, returnByValue: true })).result.value;
  const a = await get(s.clip[0]);
  const b = await get(s.clip[1]);
  if (!a || !b) throw new Error(`${s.id}: 範囲の文字が見つからない ${JSON.stringify(s.clip)}`);
  const pad = 24;
  const top = Math.max(0, a.top - pad);
  const bottom = Math.max(a.bottom, b.bottom) + pad + (s.extraHeight ?? 0);
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: top, width: s.width, height: bottom - top, scale: 1 },
  });
  writeFileSync(join(OUT, `${s.id}.png`), Buffer.from(data, 'base64'));
  console.log(`  ${OUT}/${s.id}.png (${Math.round(bottom - top)}px の高さ)`);
}

mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), 'og-edge-'));
const edge = spawn(
  EDGE,
  ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, 'about:blank'],
  {
    stdio: 'ignore',
  },
);
try {
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250);
    target = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      .then((r) => r.json())
      .then((l) => l.find((t) => t.type === 'page'))
      .catch(() => null);
  }
  if (!target) throw new Error('Edge に繋がらない');
  const cdp = await connect(target.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  for (const s of SHOTS) {
    if (only.length && !only.includes(s.id)) continue;
    // 前のツールで保存された状態（台・印）を持ち越さない
    await cdp.send('Page.navigate', { url: BASE + '/' });
    await sleep(800);
    await cdp.send('Runtime.evaluate', { expression: 'localStorage.clear()' });
    await shoot(cdp, s);
  }
  cdp.close();
} finally {
  edge.kill();
}
