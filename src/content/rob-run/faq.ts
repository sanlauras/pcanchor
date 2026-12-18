import { INSTALL_SECONDS } from './decoder';
import { WIPE_CYCLE_DAYS } from './facts';
import { BASE_GROW_SECONDS, GROW_MODS } from './grow';
import { absoluteUrl } from '@/lib/site';
import type { Lang } from '@/lib/i18n';

/*
 * ツールのページの「よくある質問」（2026-12-14・AdSense の準備 R6）。
 * 答えは、そのページの本文・ツールの動き・src/content/rob-run の値から書いたものだけ（数字を作らない。CLAUDE.md ルール2）。
 * 値は定数から出すので、データが変われば答えも変わる。未確認の値は答えの中でもそう書く（ルール6）。
 * 日本語のページだけ FAQPage の構造化データを付ける（英語版は noindex なので付けない）。
 */

export type Faq = { q: string; a: string };

const fullGrowMin = Math.round(
  (BASE_GROW_SECONDS * (1 - GROW_MODS.reduce((s, m) => s + m.speed, 0))) / 60,
);
const baseMin = BASE_GROW_SECONDS / 60;

const FAQS: Record<string, Record<Lang, Faq[]>> = {
  '/rob-run/tools/grow': {
    ja: [
      {
        q: 'タブを閉じたり PC を切ったりしても、タイマーは続きますか？',
        a: '続きます。植えた時刻をこのブラウザに保存しておき、ページを開いたときに今の時刻との差から残り時間を出しています。別の端末・別のブラウザ・シークレットウィンドウには引き継がれません。',
      },
      {
        q: '収穫できたら知らせてくれますか？',
        a: '通知を許可すると、このサイトのどれかのページを開いている間は、収穫できた台をブラウザの通知で知らせます。サイトを閉じている間は届きません。ほかのページでも右下に残り時間の札が出ます。',
      },
      {
        q: 'modification を3つ全部付けると何分になりますか？',
        a: `${baseMin}分 ×（1 − 合計の割合）で、3つ全部なら${fullGrowMin}分です。割合は運営者がゲーム内の画面で確かめた値です。もとの${baseMin}分はゲームに数字が出ないので、ほかのサイトを手がかりにした未確認の値です。`,
      },
    ],
    en: [
      {
        q: 'Does the timer keep going if I close the tab or shut down my PC?',
        a: "Yes. It saves the time you planted in this browser and works out what's left from the current time whenever you open the page. It won't carry over to another device, another browser or a private window.",
      },
      {
        q: 'Will it tell me when a plant is ready?',
        a: "If you allow notifications, you'll get a browser notification when a table is ready, as long as any page of this site is open. Nothing comes through while the site is closed. The countdown also sits in the bottom-right corner on every page.",
      },
      {
        q: 'How long does it take with all three modifications?',
        a: `${baseMin} min × (1 − the combined bonus), so ${fullGrowMin} min with all three. The percentages were checked on the in-game screen; the ${baseMin} min base time isn't shown in-game, so it's community info and unverified.`,
      },
    ],
  },
  '/rob-run/tools/players': {
    ja: [
      {
        q: '地域別やサーバーごとの人数は見られますか？',
        a: 'Kefir も Steam も地域別・サーバー別の人数を公開していないので、このサイトでも出していません。推測やゲームの通信から作ることもしません。',
      },
      {
        q: 'どのくらいの間隔で更新されますか？',
        a: '10分ごとに Steam から人数を取って記録しています。グラフの点も10分おきに増えます。取れなかった回は線を切っています。',
      },
      {
        q: 'グラフの赤い印は何ですか？',
        a: '人数が直前1時間の最大から3割以上減った所です。サーバーの停止やアップデートの配信のときによく付きますが、人数だけでは理由は分からないので、確かめられた理由かお知らせがあるときだけ添えています。',
      },
    ],
    en: [
      {
        q: 'Can I see player counts by region or by server?',
        a: "No. Neither Kefir nor Steam publishes region or per-server numbers, so we don't show them, and we don't guess them or pull them from game traffic.",
      },
      {
        q: 'How often does it update?',
        a: "We pull the count from Steam every 10 minutes, so a new point shows up on the chart every 10 minutes. If a pull fails, the line just has a gap.",
      },
      {
        q: 'What are the red markers on the chart?',
        a: "They mark spots where the count dropped more than 30% below the previous hour's peak. That usually means a server restart or a patch going out, but the number alone doesn't say why, so we only add a reason when we've confirmed one or there's a matching announcement.",
      },
    ],
  },
  '/rob-run/tools/wipe': {
    ja: [
      {
        q: '自分のサーバーの経過時間はどこで分かりますか？',
        a: '刑務所から出るときのサーバー一覧の LIFETIME の列か、ゲームを開いたときに出る表示です。どちらもサーバーが開いてからの時間です。',
      },
      {
        q: 'ワイプは何日ごとですか？',
        a: `公式の FAQ では「現時点では${WIPE_CYCLE_DAYS}日」とされています。開設のちょうど${WIPE_CYCLE_DAYS}日後にワイプされるとは書かれていないので、ずれていたらゲーム内の表示を優先してください。`,
      },
      {
        q: '新しいサーバーは日本時間の何時に開きますか？',
        a: 'ヨーロッパは一年中 2:00、米国東部は冬（11月〜3月ごろ）が 10:00、夏が 9:00 です。公式のお知らせの時刻（EU 5 PM UTC・East US 8 PM ET）を日本時間にしたものです。',
      },
    ],
    en: [
      {
        q: "Where do I find how long my server has been up?",
        a: "Check the LIFETIME column in the server list when you break out of prison, or the message you get when you load into the game. Both show time since the server opened.",
      },
      {
        q: 'How often are servers wiped?',
        a: `The official FAQ says the cycle is ${WIPE_CYCLE_DAYS} days for now. It doesn't promise exactly ${WIPE_CYCLE_DAYS} days after opening, so if the game says otherwise, go with the game.`,
      },
      {
        q: 'When do new servers open?',
        a: "Per the official announcement, at least one new server opens in each region every day: EU at 5 PM UTC and East US at 8 PM ET. The page converts those to your device's time zone.",
      },
    ],
  },
  '/rob-run/tools/decoder': {
    ja: [
      {
        q: 'デコーダー1個の取り付けにどのくらいかかりますか？',
        a: `1個${INSTALL_SECONDS}秒です。レア度によって減らせる点が違うだけで、時間は同じです。値はコミュニティ情報で、まだゲーム内で確かめていません。`,
      },
      {
        q: '持ち主にパネルを直されたらどうなりますか？',
        a: '防御点は元に戻ります。差したヒューズは壊れないので、直されるとやり直しです。守る人が来そうなときは、回数の少ない組み合わせを選ぶほうが安全です。',
      },
      {
        q: '金庫や保管庫もデコーダーで開けられますか？',
        a: '開けられず、マスターキーが要るとされています。これもコミュニティ情報で、運営者はまだ確かめていません。',
      },
    ],
    en: [
      {
        q: 'How long does it take to plug in one decoder?',
        a: `${INSTALL_SECONDS} seconds each. Rarity only changes how many points it knocks off, not the time. That number comes from the community and hasn't been checked in-game yet.`,
      },
      {
        q: 'What happens if the owner repairs the panel?',
        a: "The defense points go back up. Fuses don't break, so a repair puts you back at square one. If you think someone's coming back, go for the combo that needs the fewest decoders.",
      },
      {
        q: 'Can decoders open safes or vaults?',
        a: "No, those reportedly need a master key. That's community info too, and we haven't checked it ourselves.",
      },
    ],
  },
  '/rob-run/tools/shipments': {
    ja: [
      {
        q: '研究費と購入費はどう違いますか？',
        a: '研究費は、その物を Black Market の品ぞろえに出すために一度だけ払うお金です。購入費は1つ買うたびに払います。手前の物は研究するだけで、買わなくても先へ進めます。',
      },
      {
        q: 'ワイプのあとも研究は残りますか？',
        a: '残りません。研究も買った物もワイプでなくなります。ツールで付けた「済」の印は自動では消えないので、ワイプのあとに外してください。',
      },
      {
        q: '刑期が要る研究はどれですか？',
        a: '一部の品は、研究するのに刑務所で過ごした年数が要ります。ツールで物を選ぶと、道すじの中でいちばん長い刑期が合計の欄に出ます。',
      },
    ],
    en: [
      {
        q: "What's the difference between research cost and purchase cost?",
        a: "Research is a one-time payment that adds the item to the Black Market stock. Purchase cost is what you pay every time you buy one. You only need to research the items before it in the tree, not buy them.",
      },
      {
        q: 'Does research carry over after a wipe?',
        a: "No. Research and anything you bought are gone after a wipe. The \"done\" marks you set in the tool don't clear themselves, so untick them after a wipe.",
      },
      {
        q: 'Which research needs jail time?',
        a: 'Some items need a certain number of years served in prison before you can research them. Pick an item in the tool and the longest jail time on the way there shows up in the totals.',
      },
    ],
  },
};

export function faqFor(path: string, lang: Lang): Faq[] {
  return FAQS[path]?.[lang] ?? [];
}

/** 日本語のページの FAQPage（RobRunCrumbs の extra に渡す） */
export function faqJsonLd(path: string): object {
  return {
    '@type': 'FAQPage',
    url: absoluteUrl(path),
    mainEntity: faqFor(path, 'ja').map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
