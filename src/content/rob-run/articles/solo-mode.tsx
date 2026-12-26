import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';

/*
 * ニュース記事「ソロ専用モード（SOLO）」（2026-12-10）。
 * 中身は公式のお知らせ「Update」（2026-12-10 07:49 UTC）の事実を、日本語で並べ直したもの（公式の文は写さない）。
 * 入り方と画面は、運営者のスクショ（2026-12-10・バージョン 0.7.2.4074。scripts/make-solo-mode-shots.mjs で Windows の表示をぼかした）。
 * パネルの4つの印（lvl 1・+0%×3）がそれぞれ何かは、ゲーム内で確かめていないので書かない（CLAUDE.md ルール6）。
 * 遊んだ手ごたえは、運営者が遊んだら節を足して更新する（2026-12-10 ユーザー決定）。
 * 2026-12-18: 公式の「Hotfix」（2026-12-11）で MIXED の警察が4人に戻ったので、表と一覧を直した。
 */

const CHECKED = '2026-12-10';

const UPDATE_1210 = {
  title: '公式のお知らせ「Update」（2026-12-10）',
  url: 'https://store.steampowered.com/news/app/4262460/view/1851729137113431',
  checkedAt: CHECKED,
};

const HOTFIX_1211 = {
  title: '公式のお知らせ「Hotfix」（2026-12-11）',
  url: 'https://store.steampowered.com/news/app/4262460/view/1851729137119017',
  checkedAt: '2026-12-18',
};

const meta: RobRunArticle = {
  slug: 'solo-mode',
  section: 'news',
  news: 'official',
  title: 'ROB RUN にソロ専用の街（SOLO）が追加｜12/10 のアップデートで変わったこと',
  summary: 'パーティーは入れないソロだけの街。警察は3人で、ソロのボーナスは無し。試験的なモード',
  description:
    'ROB RUN（ロブラン）の2026年12月10日のアップデートで、ソロだけが入れる街のモード（SOLO）が試験的に追加されました。入り方を実際の画面で説明し、MIXED との違い（警察の数・ソロのボーナス）と、同時に入ったほかの変更をまとめます。',
  publishedAt: CHECKED,
  updatedAt: '2026-12-18',
  status: 'published',
  sources: [UPDATE_1210, HOTFIX_1211],
  gameVersion: '0.7.2.4074',
  image: '/rob-run/news/solo-mode/map-solo.webp',
  ogImage: '/og/rob-run/solo-mode-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const IMG = '/rob-run/news/solo-mode';

/** SOLO と MIXED の違い。数字は公式のお知らせのとおり */
const DIFF: { what: string; solo: string; mixed: string }[] = [
  { what: '入れる人', solo: 'ソロだけ（パーティーは入れない）', mixed: 'だれでも（ソロもパーティーも）' },
  { what: 'ソロのボーナス', solo: '無し', mixed: 'ソロで入ると Notoriety（悪名）レベル5から始まる' },
  { what: '街の警察', solo: '3人', mixed: '4人（12月10日に5人になり、12月11日の修正で4人に戻った）' },
];

/** 同じアップデートで変わったこと（SOLO 以外） */
const OTHERS = [
  'MIXED にソロで入ったときのボーナスが上がり、最初から Notoriety レベル5で始まるようになりました。',
  'MIXED の街の警察が5人に増えました。ただし翌日（12月11日）の修正で、4人に戻っています。',
  '警察が装備を補充するまでの時間が2秒長くなりました。',
  '警察が持っている閃光弾（フラッシュバン）が減りました。',
  'Most Wanted（最重要指名手配）になる基準が上がりました。NPC を3人倒すとすぐなるのは今まで通りですが、ほかのプレイヤーは、今までより多く倒してもすぐにはなりません。',
  'アンチチートに技術的な改善が入りました。',
];

function Body() {
  return (
    <>
      <p>
        2026年12月10日（日本時間の夕方）のアップデートで、ソロのプレイヤーだけが入れる街のモード「SOLO」が追加されました。パーティーを組んだ相手に囲まれる心配がなく、街の警察も3人に減っています。ただし公式は「一時的な（試験的な）モード」と書いていて、遊ばれ方を見て中身を変えたり、止めたりすることがあるそうです。
      </p>
      <p className="mt-3">
        ソロのプレイヤーは、今まで通り MIXED（だれでも入れる街）を選ぶこともできます。MIXED
        のほうはソロのボーナスが上がったので、どちらに入るかで遊び方が変わります。
      </p>

      <h2 id="how" className={h2}>SOLO の街への入り方</h2>
      <p>
        全体の地図で街（下の画面では LOOTY BAY）を選ぶと、街のパネルの上に MIXED と SOLO の切り替えが出ます。SOLO
        を選んで ENTER（E キー）を押すと、ソロだけの街に入ります。
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/map-solo.webp`}
          alt="全体の地図で LOOTY BAY を選び、パネルで SOLO を選んだ画面"
          width={1280}
          height={717}
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          運営者が撮った画面（{CHECKED}・バージョン 0.7.2.4074）。Windows の表示はぼかしています。
        </figcaption>
      </figure>

      <div className="mt-6 grid items-start gap-5 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/panel.webp`}
          alt="LOOTY BAY のパネル。SOLO VS SOLO と Temporary Mode の説明、lvl 1 と +0% が3つ、ENTER のボタン"
          width={412}
          height={596}
          loading="lazy"
          className="w-full max-w-[240px] rounded border border-line"
        />
        <div>
          <p>
            SOLO を選ぶと、パネルに「SOLO VS SOLO」と赤い字の「Temporary Mode」が出ます。説明は「ここではみんなひとり。街にいるのはソロだけで、パーティーも開始時のボーナスも無い」という意味です。
          </p>
          <p className="mt-3">
            その下の4つの印は「lvl 1」と「+0%」が3つで、ボーナスが何も付かない状態を表しています。印それぞれが何の数字なのかは、まだゲーム内で確かめていません。
          </p>
        </div>
      </div>

      <h2 id="solo-vs-mixed" className={h2}>SOLO と MIXED の違い</h2>
      <table className="w-full max-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal" />
            <th className="py-2 pr-3 font-normal">SOLO</th>
            <th className="py-2 font-normal">MIXED</th>
          </tr>
        </thead>
        <tbody>
          {DIFF.map((r) => (
            <tr key={r.what} className="border-b border-line-soft align-top">
              <td className="py-2 pr-3 whitespace-nowrap text-fog-mute">{r.what}</td>
              <td className="py-2 pr-3 text-fog">{r.solo}</td>
              <td className="py-2 text-fog-dim">{r.mixed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fog-mute">公式のお知らせ（2026-12-10）と、警察の数を直した「Hotfix」（2026-12-11）の内容です。</p>
      <p className="mt-4">
        自分が警察になる手順と、満員でなれないときの話は
        <Link href="/rob-run/guides/police" className="mx-1 text-lamp underline">
          警察のなり方
        </Link>
        に書きました。
      </p>
      <p className="mt-4">
        SOLO は警察が少ない代わりにボーナスが無く、MIXED はレベル5から始められる代わりに警察が多く、パーティーとも鉢合わせします。ソロで遊ぶ人にとっては、どちらが稼ぎやすいかはまだ分かりません。遊んでみて分かったことは、この記事に足していきます。
      </p>
      <p className="mt-4">
        仲間がいないので、倒れたら起こしてもらえません。自分で起き上がる動きがゲームのファイルから見つかっていて、
        <Link href="/rob-run/news/upcoming-features" className="mx-1 text-lamp underline">
          自己蘇生などのリーク情報
        </Link>
        にまとめました（未実装）。
      </p>

      <h2 id="other-changes" className={h2}>同じアップデートで変わったこと</h2>
      <ul className="list-disc space-y-1.5 pl-5 marker:text-line-strong">
        {OTHERS.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
