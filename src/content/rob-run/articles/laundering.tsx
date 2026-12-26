import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { ITEM_IMAGE_CREDIT } from '../collections';
import type { Source } from '../facts';
import { SHIPMENT_BY_ID } from '../shipments';

/*
 * ガイド「資金洗浄のやり方」（2026-12-26 に下書き。検索で上位を取る計画の段階2の3本目）。
 * - 確認済み: 口座が無いと洗えない・自分でボタンを押す・減らずに入る・閉じている間も進む・紙幣計数機の割合（+15%・+20%・+30%）・置ける数・
 *   洗っている途中のお金は盗まれる・オーナーの取り分で自分のお金は減らない・ワイプで全部消える（運営者の答え 2026-12-26）、
 *   デスクの画面（運営者のスクショ 2026-12-15・バージョン 0.7.3.4079）
 * - 未確認: 洗う速さ（30秒で $450）と、デスクの中の額が多いほど速くなる割合。robrunwikijp.com と wikily.gg が同じ値。
 *   時間の表はその値から計算した。wikily.gg の「$1M は16時間4分30秒」「緑で14時間12分30秒」と合うことを確かめた
 * - Lenny が家無しでも洗ってくれることは確認済み（運営者 2026-12-26）。半分に減る・上限の額は、ほかのサイトの値で未確認
 * - 資金洗浄のタイマーは後日ツールとして作る予定（ユーザー）。速さを確かめたら、この記事の表も直す
 * - 検索向け（2026-12-26 の Google の候補）: 資金洗浄 意味／時間／やり方、マネロン、ロンダリング、レニー
 */

const CHECKED = '2026-12-26';
const IMG = '/rob-run/guides/laundering';
const HELP = 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/';

const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });
const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });

const SRC = {
  helpLaunder: o('Kefir ヘルプ「How do I open a bank account and why launder money?」', `${HELP}1355-how-do-i-open-a-bank-account-and-why-launder-money/`),
  helpMoney: o('Kefir ヘルプ「Can my money be stolen?」', `${HELP}1356-can-my-money-be-stolen/`),
  helpOwner: o('Kefir ヘルプ「How do I become a settlement owner and earn income?」', `${HELP}1362-how-do-i-become-a-settlement-owner-and-earn-income/`),
  newsXmas: { ...o('Steam のお知らせ「Update」（2026-12-18）', 'https://store.steampowered.com/news/app/4262460/view/1852363463737177'), checkedAt: '2026-12-18' },
  jp: c('robrunwikijp.com「How to launder money, and the bank account」', 'https://robrunwikijp.com/en/mechanics/laundering/'),
  wikily: c('wikily.gg「Banknote Counter」', 'https://wikily.gg/rob-run/base-items/banknote-counter'),
  wiki: c('robrun-wiki.com「Rob Run money laundering」', 'https://robrun-wiki.com/en/guides/launder-money/'),
  gg: c('games.gg「How to Make Money Fast in Rob Run」', 'https://games.gg/rob-run/guides/how-to-make-money-fast-in-rob-run/'),
  xpj: c('xpjournal.com「ROB RUN Money Laundering」', 'https://xpjournal.com/rob-run-money-laundering/'),
  rrwnet: c('robrunwiki.net「ROB RUN Money Laundering」', 'https://robrunwiki.net/bank-and-laundering/'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'laundering',
  section: 'guides',
  title: 'ROB RUN（ロブラン）資金洗浄のやり方｜意味とかかる時間、紙幣計数機で速くする方法',
  summary: '家の LAUNDERING DESK で洗って口座へ。10万ドルで2時間弱。洗ったお金は盗まれない',
  description:
    'ROB RUN（ロブラン）の資金洗浄（マネーロンダリング）のやり方。家の LAUNDERING DESK で洗って銀行口座に移すまでの手順、洗う意味、金額ごとのかかる時間の目安、紙幣計数機（Banknote Counter）の値段と速くなる割合、家が無いときに Lenny に洗ってもらう方法を書きました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/desk.webp`,
  ogImage: '/og/rob-run/laundering-cover.jpg',
  sources: [SRC.helpLaunder, SRC.helpMoney, SRC.helpOwner, SRC.newsXmas, SRC.jp, SRC.wikily, SRC.wiki, SRC.gg, SRC.xpj, SRC.rrwnet],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'mx-1 text-lamp underline';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

function Tag({ t }: { t: '確認済み' | '公式' | 'コミュニティ情報・未確認' }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  return t === 'コミュニティ情報・未確認' ? (
    <span className={`${cls} border border-dashed border-line-strong text-fog-dim`}>{t}</span>
  ) : (
    <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>{t}</span>
  );
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

/** 洗う速さ（未確認）。30秒で $450 */
const TICK = 450;
const PER_HOUR = TICK * 120;
/** デスクの中の額が多いほど速くなる割合（未確認）。[この額以上, 足す割合(%)] */
const STORED: [number, number][] = [
  [1_000_000, 35],
  [500_000, 25],
  [250_000, 15],
  [0, 0],
];

/** 洗い終わるまでの時間。減っていくと速さの段も下がるので、段ごとに足す */
function hours(amount: number, bonus: number) {
  let left = amount;
  let h = 0;
  for (const [from, add] of STORED) {
    if (left <= from) continue;
    h += (left - from) / (PER_HOUR * (1 + (add + bonus) / 100));
    left = from;
  }
  return h;
}
function clock(h: number) {
  const m = Math.round(h * 60);
  const hh = Math.floor(m / 60);
  return hh === 0 ? `${m}分` : `${hh}時間${m % 60 ? `${m % 60}分` : ''}`;
}

const AMOUNTS = [50_000, 100_000, 250_000, 500_000, 1_000_000];

const COUNTERS = [
  { id: 'money_workbench_speedup_1', call: '緑（アンコモン）', bonus: '+15%', note: '' },
  { id: 'money_workbench_speedup_2', call: '紫（エピック）', bonus: '+20%', note: '緑の研究が先に要る' },
  { id: 'money_workbench_speedup_3', call: '金（レジェンダリー）', bonus: '+30%', note: '紫の研究が先に要る' },
].map((x) => ({ ...x, item: SHIPMENT_BY_ID.get(x.id)! }));

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <p>
        資金洗浄は、家にある LAUNDERING DESK に現金を入れて洗い、終わったら TRANSFER TO MY ACCOUNT を押して自分の口座に移します。要るのは家と銀行口座の2つ。家が無いうちは、モーテルの Lenny に洗ってもらうこともできます。洗ったお金はほかのプレイヤーに盗まれません。ただし遅く、10万ドルで2時間近くかかる計算です。
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/desk.webp`}
          alt="ROB RUN の LAUNDERING DESK の画面。LAUNDERING のタブに $23,548、STOP LAUNDERING と TRANSFER TO MY ACCOUNT のボタン、下に BANK ACCOUNT の欄"
          width={1120}
          height={630}
          className="h-auto w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          洗っている途中のデスク。上の緑が洗う前の額、下の黄色が洗い終わった額です（2026-12-15・バージョン 0.7.3.4079）。
        </figcaption>
      </figure>

      <h2 id="why" className={h2}>資金洗浄の意味: 口座のお金は盗まれない</h2>
      <p>
        強盗で手に入れた現金は、盗まれたり没収されたりします。洗って銀行口座に入れたお金は、次のワイプまで盗まれません（
        <S s={SRC.helpMoney}>公式のヘルプ</S>）。家を攻められても無くならない場所にお金を移すのが、資金洗浄の意味です。
      </p>
      <p className="mt-3">
        口座のお金は、店やコネクションの支払いにも使えます（<S s={SRC.newsXmas}>公式・12月18日</S>）。クランの資金に入れるのも、口座のお金です。使い道は
        <Link href="/rob-run/guides/clan-war" className={link}>
          クラン戦のやり方
        </Link>
        に書きました。ATM で現金に戻すこともできますが、戻した分はまた盗まれるお金になります。
      </p>
      <p className="mt-3">
        <Tag t="確認済み" /> 口座のお金も、ワイプでは全部消えます。次の週には持ち越せないので、ワイプの前に使い切ってください。
      </p>

      <h2 id="how" className={h2}>資金洗浄のやり方</h2>
      <ol className="mt-4 divide-y divide-line-soft border-y border-line">
        {(
          [
            ['家を建てて、銀行口座を開く', '洗浄のデスクは家に最初からあります。口座が無いと、デスクにお金を置けるだけで、洗うことはできません。'],
            ['デスクに現金を入れて、洗い始める', 'LAUNDERING DESK を開くと STORAGE と LAUNDERING の2つのタブがあります。LAUNDERING のほうで洗います。途中で止めるときは STOP LAUNDERING です。'],
            ['TRANSFER TO MY ACCOUNT を押す', '洗い終わっても、勝手に口座へは入りません。このボタンを押して、はじめて自分の口座に移ります。'],
          ] as const
        ).map(([t, d], i) => (
          <li key={t} className="flex gap-4 py-3">
            <span className="w-5 shrink-0 text-right font-mono text-lamp">{i + 1}</span>
            <div>
              <p className="font-bold text-fog">{t}</p>
              <p className="mt-0.5 text-sm">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4">
        <Tag t="確認済み" /> 洗っても額は減りません。入れた分がそのまま口座に入ります。ゲームを閉じている間も進むので、寝る前や出かける前に入れておくのがいちばん楽です。
      </p>
      <p className="mt-3">
        <Tag t="確認済み" /> ただし、洗っている途中のお金はレイドされると盗まれます。安全なのは口座に移した分だけです。大きな額を洗うときは、全部終わるのを待たず、戻ってくるたびに TRANSFER TO MY ACCOUNT を押して、終わった分を口座に移しておきます。
      </p>
      <p className="mt-3">
        入植地の区画を借りていると、洗ったお金の一部を入植地のオーナーが受け取ります（<S s={SRC.helpOwner}>公式のヘルプ</S>）。自分のお金がその分減るわけではないので、気にしなくて大丈夫です。
      </p>
      <p className="mt-3">
        まだの人は、
        <Link href="/rob-run/guides/bank-account" className={link}>
          銀行口座の作り方
        </Link>
        （$5,000 かかります）と
        <Link href="/rob-run/guides/house" className={link}>
          家の買い方
        </Link>
        を先に見てください。
      </p>

      <h2 id="time" className={h2}>資金洗浄にかかる時間</h2>
      <p>
        <Tag t="コミュニティ情報・未確認" /> 洗う速さは、30秒ごとに {money(TICK)}、1時間に {money(PER_HOUR)} とされています（
        <S s={SRC.jp}>robrunwikijp.com</S>・<S s={SRC.wikily}>wikily.gg</S>）。この値から計算した目安です。
      </p>
      <table className="mt-4 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">入れる額</th>
            <th className="py-2 pr-3 font-normal">何も置かない</th>
            <th className="py-2 font-normal">緑の計数機を1個</th>
          </tr>
        </thead>
        <tbody>
          {AMOUNTS.map((a) => (
            <tr key={a} className="border-b border-line-soft">
              <th className="py-2.5 pr-3 font-mono font-normal text-fog">{money(a)}</th>
              <td className="py-2.5 pr-3">{clock(hours(a, 0))}</td>
              <td className="py-2.5">{clock(hours(a, 15))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fog-mute">
        計算した推定の値です。同じサイトによると、デスクの中の額が $250,000 以上で +15%、$500,000 以上で +25%、$1,000,000 以上で +35% 速くなるので、その分も入れて計算しました。ゲーム内で時間を測ったら直します。
      </p>
      <p className="mt-4">
        <Tag t="コミュニティ情報・未確認" /> 10秒ごとに {money(TICK)} とするサイトもあり（<S s={SRC.xpj}>xpjournal.com</S>・<S s={SRC.rrwnet}>robrunwiki.net</S>）、その場合は表のおよそ3分の1の時間で終わります。どちらが正しいかは、まだゲーム内で確かめていません。
      </p>
      <p className="mt-4">
        私の感覚でも、洗うのはとても遅いです。何百万ドルもまとめて洗おうとすると、次のワイプまでの日数をかなり使います。残り時間は
        <Link href="/rob-run/tools/wipe" className={link}>
          ワイプの残り時間
        </Link>
        で見られます。
      </p>

      <h2 id="faster" className={h2}>速くする方法: 紙幣計数機（Banknote Counter）を置く</h2>
      <p>
        洗うのを速くする道具が、紙幣計数機（マネーカウンター）です。Lenny のパソコンの Shipments で研究してから、Black Market で買います。
      </p>
      <ul className="mt-4 divide-y divide-line-soft border-y border-line">
        {COUNTERS.map((x) => (
          <li key={x.id} className="flex items-center gap-3 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/rob-run/shipments/${x.id}.webp`} alt="" width={56} height={40} loading="lazy" className="h-10 w-14 shrink-0 object-contain" />
            <div className="min-w-0 flex-1 leading-snug">
              <p className="font-bold text-fog">{x.call}</p>
              <p className="mt-0.5 text-xs text-fog-mute">
                研究 {money(x.item.research)}・購入 {money(x.item.price)}
                {x.note && `・${x.note}`}
              </p>
            </div>
            <p className="shrink-0 text-right font-mono text-sm text-fog">{x.bonus}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fog-mute">
        速くなる割合は、3つとも運営者がゲーム内で確かめました（確認済み・{CHECKED}）。{ITEM_IMAGE_CREDIT}
      </p>
      <p className="mt-4">
        置ける数はトレーラーで1個、スモールハウスで3個です。最初は緑を1個置くところまでで十分だと思います。研究と購入で合わせて {money(COUNTERS[0].item.research + COUNTERS[0].item.price)} なので、家を建てたばかりなら、先に武器や守りにお金を回してもかまいません。
      </p>

      <h2 id="skip" className={h2}>洗わなくてもいいとき</h2>
      <p>
        レイドされる心配がないときは、現金のまま家に置いて使っても困りません。すぐに使い切るお金を、わざわざ何時間もかけて洗う必要はないです。家を空ける時間が長いとき、近くに攻めてきそうなプレイヤーがいるときは、早めに洗い始めてください。守りの固め方は
        <Link href="/rob-run/guides/house" className={link}>
          家の記事
        </Link>
        にあります。
      </p>

      <h2 id="lenny" className={h2}>家が無いときは、Lenny に洗ってもらう</h2>
      <p>
        <Tag t="確認済み" /> 家が無くても、モーテルの Lenny にお金を洗ってもらえます。ただ、自分のデスクと違って額が減るとされています。
      </p>
      <p className="mt-3">
        <Tag t="コミュニティ情報・未確認" /> 口座に入るのは半分で、$2 が $1 になります（<S s={SRC.wiki}>robrun-wiki.com</S>・<S s={SRC.jp}>robrunwikijp.com</S>）。洗える額の上限は、$100,000 とするサイトと $150,000 とする<S s={SRC.gg}>サイト</S>に分かれています。
      </p>
      <p className="mt-3">
        本当に半分になるなら、急がないお金は家を建ててから自分のデスクで洗うほうが得です。
      </p>
      <p className="mt-3">
        家ができるまでは、Lenny のモーテルの Cash Stash に現金を入れておけば、倒されても逮捕されても残ります。詳しくは
        <Link href="/rob-run/guides/beginner" className={link}>
          初心者の始め方
        </Link>
        に書きました。
      </p>

    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
