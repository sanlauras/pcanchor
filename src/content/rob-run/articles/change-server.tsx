import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { REGION_SCHEDULES, SOURCES } from '../facts';

/*
 * 記事「サーバーの変え方」（2026-12-09）。
 * 手順と、変えたときに消えるもの・残るものは、運営者がゲーム内で確かめた（確認済み・2026-12-09）。
 * 画面の画像は、運営者がサーバーを変えたときの動画（2026-12-09・ゲームのバージョン 0.7.2.4073）から切り出したもの
 * （scripts/make-change-server-shots.mjs。名前・チャット・Windows の表示はぼかす）。
 * 公式のお知らせの内容は出典つき。ほかのサイトの「設定 → Other → Surrender to Feds」の道や郵便の話は、
 * 運営者の手順と違うか確かめていないので書かない（CLAUDE.md ルール6）。
 */

const CHECKED = '2026-12-09';
/** 12-18 のアップデートの変更と、今いるサーバーの見方を足した日 */
const UPDATED = '2026-12-25';

const NEWS = {
  faq1113: {
    title: '公式のお知らせ「ROB RUN: Answering Your Most Frequently Asked Questions」（2026-11-13）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1849192144187218',
    checkedAt: CHECKED,
  },
  patch1120: {
    title: '公式のお知らせ「Patch Notes」（2026-11-20）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1849827110432538',
    checkedAt: CHECKED,
  },
  update1204: {
    title: '公式のお知らせ「Update」（2026-12-04）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1851095567578528',
    checkedAt: CHECKED,
  },
  update1218: {
    title: '公式のお知らせ「Update」（2026-12-18）',
    url: 'https://store.steampowered.com/news/app/4262460/view/1852363463737177',
    checkedAt: '2026-12-18',
  },
};

const meta: RobRunArticle = {
  slug: 'change-server',
  section: 'guides',
  title: 'ROB RUN（ロブラン）のサーバーの変え方｜今のサーバーの確認とフレンドとの合流',
  summary: '自首して刑務所に入り、脱出するときにサーバーを選び直す。車・家・土地・銀行のお金は没収',
  description:
    'ROB RUN（ロブラン）でサーバーを変える（サーバー変更する）手順を、実際の画面で説明します。メニューからは選べず、自首して刑務所（Prison）に入り、脱出するときに選び直します。持ち物・車・家・土地・銀行のお金は没収され、Shipments の解放もやり直しになり、刑期は残ります。今いるサーバーの確認のしかたと、フレンドと同じサーバーに入る方法も載せています。',
  publishedAt: CHECKED,
  updatedAt: UPDATED,
  status: 'published',
  sources: [NEWS.faq1113, NEWS.patch1120, NEWS.update1204, NEWS.update1218, SOURCES.schedule, SOURCES.update1201],
  gameVersion: '0.7.2.4073',
  image: '/rob-run/guides/change-server/prison.webp',
  ogImage: '/og/rob-run/change-server-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const IMG = '/rob-run/guides/change-server';

/** 手順の1段。画像は運営者の動画から切り出したもの */
function Step({
  n,
  title,
  children,
  shots,
}: {
  n: number;
  title: string;
  children?: React.ReactNode;
  shots: { src: string; alt: string }[];
}) {
  return (
    <li className="border-l-2 border-lamp pl-4">
      <h3 className="font-bold text-fog">
        <span className="mr-2 font-mono text-lamp">{n}</span>
        {title}
      </h3>
      {children && <div className="mt-1">{children}</div>}
      <div className={`mt-3 grid gap-2 ${shots.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {shots.map((s) => (
          <figure key={s.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${IMG}/${s.src}.webp`}
              alt={s.alt}
              width={1280}
              height={720}
              loading="lazy"
              className="w-full rounded border border-line"
            />
          </figure>
        ))}
      </div>
    </li>
  );
}

/** 裁判の画面の CONFISCATED（没収）の5行と、運営者が確かめた2つ */
const LOST: { what: string; screen?: string; result: string }[] = [
  { what: '持ち物', screen: 'Possessions', result: '没収' },
  { what: '車', screen: 'Vehicles', result: '没収' },
  { what: '建物（家）', screen: 'Properties', result: '没収' },
  { what: '銀行のお金', screen: 'Bank Account', result: '没収' },
  { what: '土地', screen: 'Land ownership', result: '没収' },
  { what: 'Shipments の解放', result: '最初からやり直し' },
  { what: '刑期（Jail time）', result: '残る' },
];

function Body() {
  return (
    <>
      <p>
        ROB RUN
        には、遊んでいる途中でサーバーを選び直すメニューがありません。サーバーを変えるには、自分から捕まって（自首して）刑務所に入り、そこから脱出するときに行き先のサーバーを選びます。公式のお知らせでも「今は自首して刑務所に戻る必要があって不便」と認めていて、選び方をもっと簡単にする予定だと書かれています（2026年11月13日）。
      </p>
      <p className="mt-3">
        下の画面は、2026年12月9日に自分でサーバーを変えたときの動画から切り出したものです（ゲームのバージョン
        0.7.2.4073）。自分とほかのプレイヤーの名前、チャットはぼかしています。
      </p>

      <h2 id="current" className={h2}>今いるサーバーを確認する</h2>
      <p>
        全体の地図を開くと、左上の STATE の横にサーバーの ID、その下に名前が出ます。下の手順2の画面では、ID が
        US-01900、名前が PINE CERRO です。ID の先頭は地域で、US が米国東部、EU がヨーロッパです。フレンドと同じサーバーかどうかは、この
        ID を見せ合えば分かります。
      </p>

      <h2 id="steps" className={h2}>サーバーを変える手順</h2>
      <ol className="space-y-10">
        <Step
          n={1}
          title="今いる場所の外の EXIT ZONE まで出る"
          shots={[{ src: 'exit-zone', alt: 'マップの枠の外に EXIT ZONE と書かれた画面' }]}
        >
          マップの枠の外側が EXIT ZONE（出口）です。自分は Highlands
          の土地から車で枠の外まで走りました。外に出ると、全体の地図の画面に変わります。
        </Step>
        <Step
          n={2}
          title="全体の地図で PRISON を選び、SURRENDER TO FEDS を押す"
          shots={[{ src: 'prison', alt: '全体の地図で PRISON を選び、赤い SURRENDER TO FEDS のボタンが出ている画面' }]}
        >
          刑務所の説明に、ここに来ると持ち物を全部失う、という意味のことが書かれています。赤いボタンが自首（SURRENDER TO
          FEDS）です。
        </Step>
        <Step
          n={3}
          title="確認の画面で、もう一度押す"
          shots={[{ src: 'surrender', alt: '自首するか確かめる SURRENDER TO FEDS の画面' }]}
        >
          「自首すると、今の州（サーバー）の持ち物はすべて没収され、刑期が付く」と出ます。ここで押すと戻れません。12月18日のアップデートからは、拠点にレイドブロックがかかっている間に自首すると、拠点の中身が戦利品として落ちることがあり、その分は刑期に数えられません（公式）。
        </Step>
        <Step
          n={4}
          title="裁判の結果（COURT RULING）を見て ACCEPT を押す"
          shots={[{ src: 'court', alt: '裁判の結果の画面。没収される物の一覧と刑期 40 YEARS' }]}
        >
          CONFISCATED の欄が、このサーバーで没収される物の一覧です。自分のときは自首（VOLUNTARY SURRENDER）で刑期
          40年が付き、ACCEPT を押すと合計の刑期（TOTAL JAIL TIME）が出て、刑務所の中に移りました。
        </Step>
        <Step
          n={5}
          title="刑務所の中で、走る人の印がある所を調べる"
          shots={[
            { src: 'toilet', alt: '独房のトイレで EXIT の Escape が出ている画面' },
            { src: 'poster', alt: '壁のポスターで EXIT の Escape が出ている画面' },
          ]}
        >
          独房のトイレか、壁に貼られたポスターに近づくと、走る人の印と EXIT（Escape）が出ます。E
          キーで調べると、サーバーを選ぶ画面に進みます。
        </Step>
        <Step
          n={6}
          title="サーバーの種類を選び、一覧から入るサーバーを選んで CONFIRM"
          shots={[
            { src: 'server-type', alt: 'CHOOSE WHO TO ESCAPE WITH の画面。FIRST-TIMERS・VETERANS・REPEAT OFFENDERS' },
            { src: 'server-list', alt: 'サーバーの一覧。ID・NAME・FRIENDS ONLINE・POPULATION・SIZE・LIFETIME の列' },
          ]}
        >
          最初に CHOOSE WHO TO ESCAPE WITH で種類（FIRST-TIMERS か VETERANS）を選びます。次の一覧の LIFETIME
          は、そのサーバーが開いてからの時間です。CONFIRM を押すと読み込みが始まり、新しいサーバーで脱出したところから始まります。
        </Step>
      </ol>
      <p className="mt-6 text-xs text-fog-mute">
        手順は運営者がゲーム内で確かめたものです（確認済み・{CHECKED}・バージョン 0.7.2.4073）。
      </p>

      <h2 id="lose-keep" className={h2}>変えると、消えるもの・残るもの</h2>
      <p>
        元のサーバーで持っていたものは、ほとんど持っていけません。家を建てたり Shipments
        を進めたりしたサーバーから離れるときは、本当に変えていいか一度考えてから動いてください。
      </p>
      <table className="mt-4 w-full max-w-[520px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 font-normal">元のサーバーのもの</th>
            <th className="py-2 font-normal">裁判の画面の表記</th>
            <th className="py-2 font-normal">変えたあと</th>
          </tr>
        </thead>
        <tbody>
          {LOST.map((r) => (
            <tr key={r.what} className="border-b border-line-soft">
              <td className="py-2 text-fog">{r.what}</td>
              <td className="py-2 font-mono text-xs text-fog-mute">{r.screen ?? '—'}</td>
              <td className={`py-2 ${r.result === '残る' ? 'text-lamp' : 'text-fog-dim'}`}>{r.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fog-mute">
        没収の5行は裁判の画面のとおり。Shipments と刑期は運営者がゲーム内で確かめたものです（確認済み・{CHECKED}）。
      </p>
      <p className="mt-4">
        刑期の積み上げには上限があり、公式のお知らせ（2026年12月4日）では「1つのサーバーで、進行のために積み上がる刑期の加算は合計40年まで。1日40年の上限はそのまま」とされています。何年で何が開放されるかは
        <Link href="/rob-run/items/jail-time" className="mx-1 text-lamp underline">
          刑期で開放されるもの一覧
        </Link>
        にまとめています。
      </p>

      <h2 id="friends" className={h2}>友だちと同じサーバーに入る</h2>
      <p>
        サーバーの一覧には FRIENDS ONLINE
        の列があり、オンラインのフレンドが遊んでいるサーバーが分かります（公式のパッチノート・2026年11月20日）。上の Show only
        servers with friends を使うと、フレンドのいるサーバーだけに絞れます。
      </p>
      <p className="mt-3">
        一覧の左上には ID を入れて探す欄もあります。フレンドに全体の地図の左上の ID を教えてもらい、それを入れて探す手もあります。一覧は種類（FIRST-TIMERS・VETERANS）と地域ごとに分かれているので、先にその2つをフレンドとそろえてください。
      </p>
      <p className="mt-3">
        サーバーの地域は{REGION_SCHEDULES.map((r) => r.name).join('と')}
        の2つです（公式・2026年11月4日）。日本から遊ぶときも、このどちらかになります。一覧の上には地域と自分の
        ping（通信の遅れ）が出ます。
      </p>

      <h2 id="wipe" className={h2}>新しいサーバーとワイプ</h2>
      <p>
        VETERANS に入るには、刑期 500年以上かゲーム内の購入 $17.99 以上、さらに TPM 2.0 と Secure Boot が有効な PC
        が条件です（画面のとおり）。新しいサーバーが開く時刻と、今のサーバーのワイプまでの残り時間は、
        <Link href="/rob-run/tools/wipe" className="mx-1 text-lamp underline">
          ワイプの残り時間
        </Link>
        のツールで日本時間で出せます。どうせ変えるなら、LIFETIME の短い、開いたばかりのサーバーを選ぶと、ワイプまで長く遊べます。
      </p>

      <p className="mt-12 text-xs text-fog-mute">
        公式は、サーバーの選び方をもっと簡単にすると言っています。手順が変わったら、この記事も書き直します。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
