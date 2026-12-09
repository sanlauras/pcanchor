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
 */

interface Env {
  DB: D1Database;
}

const APP_ID = 4262460;
const NEWS_URL = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APP_ID}&count=20&maxlength=1`;
/** お知らせは、急な減りの始まりの3時間前のものまで結び付けるので、期間の頭より少し前から返す */
const NEWS_LEAD_SEC = 3 * 3600;
const STEAM_URL = `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${APP_ID}`;
/** 返す期間の上限（日）。表は 30 日までだが、少し余裕を持たせる */
const MAX_DAYS = 90;
/** ローカルで確かめるときだけ、別のポートのサイトから読めるようにする */
const DEV_ORIGINS = new Set(['http://localhost:3000', 'http://127.0.0.1:3000']);

async function fetchPlayers(): Promise<number | null> {
  const res = await fetch(STEAM_URL, { headers: { 'user-agent': 'gameanchor-players (unofficial fan site)' } });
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
}

/** Kefir の公式のお知らせだけを残す（ニュースサイトや SteamDB の記事は除く） */
async function collectNews(env: Env): Promise<void> {
  const res = await fetch(NEWS_URL, { headers: { 'user-agent': 'gameanchor-players (unofficial fan site)' } });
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
  await env.DB.batch(
    items.map((n) =>
      env.DB.prepare('INSERT OR REPLACE INTO news (gid, ts, title) VALUES (?, ?, ?)').bind(n.gid, n.date, n.title),
    ),
  );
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
    await collect(env, controller.scheduledTime);
    // お知らせは1時間に1回（毎時0分の回）。表が空のとき（デプロイ直後）も読む
    const minute = new Date(controller.scheduledTime).getUTCMinutes();
    const empty = !(await env.DB.prepare('SELECT 1 FROM news LIMIT 1').first());
    if (minute < 10 || empty) await collectNews(env);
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
