/**
 * ROB RUN の Steam 全体の同時接続数（2026-12-09・R4。CONTEXT.md「同時接続の推移」）。
 *
 * - 定期実行（10分ごと）: Steam Web API の GetNumberOfCurrentPlayers を呼び、時刻と人数を D1 に1行足す。
 *   キーは要らない。上限は1日10万回で、こちらは1日144回。取れなかった回は保存しない（数字を作らない）
 * - 定期実行（1時間に1回）: Steam の GetNewsForApp を読み、Kefir の公式のお知らせ（Community Announcements）の
 *   時刻と題名を D1 に残す。急に人数が減った所の近くのお知らせを、グラフの印に添えるため。本文は保存しない
 * - GET /api/players?days=7: 直近の記録と、その期間のお知らせを返す。返すのは時刻（UTC の UNIX 秒）と人数、お知らせの題名だけ。
 *   個人のデータは扱わない
 *
 * 地域別・サーバー別の人数は公開されていないので扱わない（CLAUDE.md ルール7）。
 *
 * 通知（2026-12-09）: 運営者だけの Discord チャンネルに、次の3つを知らせる。秘密 DISCORD_WEBHOOK_URL が無ければ何も送らない。
 * - Steam の新しい公式のお知らせ（10分ごとに読む）
 * - ゲームのビルドの更新（api.steamcmd.net。第三者の無料サービスなので通知だけに使い、サイトには出さない）
 * - 同接の急な減り（直前60分の最大の70%を下回ったとき。2時間に1回まで）
 * ウェブフックの URL は鍵と同じなので、運営者が npx wrangler secret put DISCORD_WEBHOOK_URL で登録する。
 */

interface Env {
  DB: D1Database;
  /** 運営者の Discord のウェブフック（秘密）。無ければ通知しない */
  DISCORD_WEBHOOK_URL?: string;
}

const APP_ID = 4262460;
const NEWS_URL = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APP_ID}&count=20&maxlength=1`;
/** お知らせは、急な減りの始まりの3時間前のものまで結び付けるので、期間の頭より少し前から返す */
const NEWS_LEAD_SEC = 3 * 3600;
const STEAM_URL = `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${APP_ID}`;
/** 返す期間の上限（日）。表は 30 日までだが、少し余裕を持たせる */
const MAX_DAYS = 90;
/** ゲームのビルド番号（第三者の api.steamcmd.net。Steam のアプリ情報をそのまま返す） */
const BUILD_URL = `https://api.steamcmd.net/v1/info/${APP_ID}`;
/** 急な減り: 直前60分の最大のこの割合を下回ったら知らせる（サイトの detectDrops の始まりと同じ） */
const DROP_RATIO = 0.7;
/** 同じ減りで何度も鳴らないよう、一度知らせたらこの秒数は知らせない */
const DROP_COOLDOWN_SEC = 2 * 3600;
const UA = { 'user-agent': 'gameanchor-players (unofficial fan site)' };
/** ローカルで確かめるときだけ、別のポートのサイトから読めるようにする */
const DEV_ORIGINS = new Set(['http://localhost:3000', 'http://127.0.0.1:3000']);

async function fetchPlayers(): Promise<number | null> {
  const res = await fetch(STEAM_URL, { headers: UA });
  if (!res.ok) return null;
  const body = (await res.json()) as { response?: { player_count?: unknown; result?: unknown } };
  const n = body.response?.player_count;
  if (body.response?.result !== 1 || typeof n !== 'number' || !Number.isInteger(n) || n < 0) return null;
  return n;
}

async function collect(env: Env, at: number): Promise<void> {
  const players = await fetchPlayers();
  if (players === null) {
    console.warn('Steam から人数を取れなかったので、この回は保存しない');
    return;
  }
  // 10分の区切りに丸める（定期実行の起動が数秒ずれても、1回分は1行にする）
  const ts = Math.floor(at / 1000 / 600) * 600;
  await env.DB.prepare('INSERT OR REPLACE INTO samples (ts, players) VALUES (?, ?)').bind(ts, players).run();
  await checkDrop(env, ts, players);
}

/** Kefir の公式のお知らせだけを残す（ニュースサイトや SteamDB の記事は除く） */
async function collectNews(env: Env): Promise<void> {
  const res = await fetch(NEWS_URL, { headers: UA });
  if (!res.ok) return;
  const body = (await res.json()) as {
    appnews?: { newsitems?: { gid?: unknown; title?: unknown; date?: unknown; feedname?: unknown }[] };
  };
  const items = (body.appnews?.newsitems ?? []).filter(
    (n) =>
      n.feedname === 'steam_community_announcements' &&
      typeof n.gid === 'string' &&
      typeof n.title === 'string' &&
      typeof n.date === 'number',
  );
  if (!items.length) return;
  // 表に無い gid が新しいお知らせ。表が空のとき（初回）は記録だけして知らせない
  const known = await env.DB.prepare('SELECT gid FROM news').all<{ gid: string }>();
  const seen = new Set(known.results.map((r) => r.gid));
  const fresh = seen.size === 0 ? [] : items.filter((n) => !seen.has(n.gid as string));
  await env.DB.batch(
    items.map((n) =>
      env.DB.prepare('INSERT OR REPLACE INTO news (gid, ts, title) VALUES (?, ?, ?)').bind(n.gid, n.date, n.title),
    ),
  );
  for (const n of fresh.sort((a, b) => (a.date as number) - (b.date as number))) {
    await notify(
      env,
      `📢 Steam に新しい公式のお知らせ\n**${n.title as string}**\n${jst(n.date as number)}（日本時間）\nhttps://store.steampowered.com/news/app/${APP_ID}/view/${n.gid as string}`,
    );
  }
}

async function getState(env: Env, key: string): Promise<string | null> {
  const row = await env.DB.prepare('SELECT value FROM state WHERE key = ?').bind(key).first<{ value: string }>();
  return row?.value ?? null;
}

async function setState(env: Env, key: string, value: string): Promise<void> {
  await env.DB.prepare('INSERT OR REPLACE INTO state (key, value) VALUES (?, ?)').bind(key, value).run();
}

/** UNIX 秒を日本時間の「12/9 17:05」に */
function jst(sec: number): string {
  return new Date(sec * 1000).toLocaleString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** 運営者の Discord に送る。誰も呼び出さない（@ を効かせない）。失敗しても記録の処理は止めない */
async function notify(env: Env, content: string): Promise<void> {
  if (!env.DISCORD_WEBHOOK_URL) return;
  try {
    const res = await fetch(env.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
    });
    if (!res.ok) console.warn(`Discord に送れなかった: ${res.status}`);
  } catch (e) {
    console.warn('Discord に送れなかった', e);
  }
}

/** ビルド番号が前回と変わったら知らせる。初回は覚えるだけ。読めなかった回は何もしない */
async function checkBuild(env: Env): Promise<void> {
  let buildid: string | undefined;
  let updated: number | undefined;
  try {
    const res = await fetch(BUILD_URL, { headers: UA });
    if (!res.ok) return;
    const body = (await res.json()) as {
      status?: string;
      data?: Record<string, { depots?: { branches?: { public?: { buildid?: unknown; timebuildupdated?: unknown } } } }>;
    };
    const pub = body.data?.[String(APP_ID)]?.depots?.branches?.public;
    if (body.status !== 'success' || typeof pub?.buildid !== 'string' || !/^\d+$/.test(pub.buildid)) return;
    buildid = pub.buildid;
    updated = Number(pub.timebuildupdated) || undefined;
  } catch {
    return;
  }
  const prev = await getState(env, 'buildid');
  if (prev === buildid) return;
  await setState(env, 'buildid', buildid);
  if (prev === null) return;
  await notify(
    env,
    `🛠️ ROB RUN のビルドが更新されました（${prev} → ${buildid}）\n${updated ? `${jst(updated)}（日本時間）に更新` : ''}\nお知らせが出ていなければ、小さな修正かもしれません: https://store.steampowered.com/news/app/${APP_ID}`,
  );
}

/** 今の人数が、直前60分の最大の70%を下回ったら知らせる（2時間に1回まで） */
async function checkDrop(env: Env, ts: number, players: number): Promise<void> {
  const row = await env.DB.prepare('SELECT MAX(players) AS max FROM samples WHERE ts >= ? AND ts < ?')
    .bind(ts - 3600, ts)
    .first<{ max: number | null }>();
  const max = row?.max;
  if (!max || players >= max * DROP_RATIO) return;
  const last = Number(await getState(env, 'drop_alert_ts')) || 0;
  if (ts - last < DROP_COOLDOWN_SEC) return;
  await setState(env, 'drop_alert_ts', String(ts));
  const pct = Math.round((1 - players / max) * 100);
  await notify(
    env,
    `📉 同接が急に減っています: ${max.toLocaleString('en-US')} → ${players.toLocaleString('en-US')} 人（直前1時間の最大から −${pct}%）\n${jst(ts)}（日本時間）。サーバー障害かもしれません\nhttps://pcanchor.jp/rob-run/tools/players`,
  );
}

/** 秘密を登録したあと最初の1回だけ、届くことを確かめる知らせを送る */
async function hello(env: Env): Promise<void> {
  if (!env.DISCORD_WEBHOOK_URL || (await getState(env, 'hello_sent'))) return;
  await notify(
    env,
    '✅ ゲームアンカーの通知の設定ができました。ROB RUN の新しいお知らせ・ビルドの更新・同接の急な減りをここに知らせます。',
  );
  await setState(env, 'hello_sent', '1');
}

function json(data: unknown, status = 200): Response {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    // 10分ごとにしか増えないので、5分はキャッシュしてよい
    'cache-control': status === 200 ? 'public, max-age=300' : 'no-store',
  });
  return new Response(JSON.stringify(data), { status, headers });
}

/** ローカルのサイト（別のポート）から読むときだけ、読んでよいと返す。キャッシュから出す答えにも毎回付ける */
function withCors(res: Response, req: Request): Response {
  const origin = req.headers.get('origin');
  if (!origin || !DEV_ORIGINS.has(origin)) return res;
  const out = new Response(res.body, res);
  out.headers.set('access-control-allow-origin', origin);
  out.headers.set('vary', 'origin');
  return out;
}

export default {
  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    await hello(env);
    await collect(env, controller.scheduledTime);
    // お知らせとビルド番号も10分ごと（通知を早く届けるため。2026-12-09 に1時間ごとから変更）
    await collectNews(env);
    await checkBuild(env);
  },

  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (req.method !== 'GET' || url.pathname !== '/api/players') return json({ error: 'not found' }, 404);

    const days = Math.min(MAX_DAYS, Math.max(1, Math.floor(Number(url.searchParams.get('days')) || 7)));
    // キャッシュの鍵は日数だけにする（余計な文字を付けた問い合わせで D1 を叩かれないように）
    const key = new Request(`${url.origin}/api/players?days=${days}`);
    const cache = caches.default;
    const hit = await cache.match(key);
    if (hit) return withCors(hit, req);

    const since = Math.floor(Date.now() / 1000) - days * 86400;
    const { results } = await env.DB.prepare('SELECT ts, players FROM samples WHERE ts >= ? ORDER BY ts').bind(since).all<{
      ts: number;
      players: number;
    }>();
    const news = await env.DB.prepare('SELECT gid, ts, title FROM news WHERE ts >= ? ORDER BY ts')
      .bind(since - NEWS_LEAD_SEC)
      .all<{ gid: string; ts: number; title: string }>();
    const first = await env.DB.prepare('SELECT MIN(ts) AS ts FROM samples').first<{ ts: number | null }>();

    const res = json({
      appId: APP_ID,
      intervalSec: 600,
      // いちばん古い記録の時刻。ページの「記録は◯月◯日から」に使う
      firstTs: first?.ts ?? null,
      // [時刻（UTC の UNIX 秒）, 人数] の並び。列ごとの名前を省いて小さくする
      samples: results.map((r) => [r.ts, r.players]),
      // Kefir の公式のお知らせ（Steam）。リンクは Steam のストアのお知らせのページ
      news: news.results.map((n) => ({
        ts: n.ts,
        title: n.title,
        url: `https://store.steampowered.com/news/app/${APP_ID}/view/${n.gid}`,
      })),
    });
    ctx.waitUntil(cache.put(key, res.clone()));
    return withCors(res, req);
  },
} satisfies ExportedHandler<Env>;
