import Link from 'next/link';
import { SeasonNow } from '@/components/rob-run/SeasonNow';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';

/*
 * ニュース記事「リーク情報まとめ」（2026-12-26）。きっかけは robrun.pro の自己蘇生のページ。
 * 公式のロードマップは職業の記事にあるので、ここはファイルから見つかった物だけを書く（ユーザー決定でニュースを公式とリークに分けたため）。
 * - 確認済み（運営者 12-26・0.7.4.4091）: 倒れたら仲間に起こしてもらう以外に助かる方法は無い、今の注射器は回復だけ、
 *   家の持ち主がオンラインで同じパーティーにいないと、その人の家に入れない、今のバトルパスの画面（EASTERN TRAIL・無料37・有料19）
 * - 未確認: robrun.pro（ビルド 27506826 のファイルを読んだもの）と robrundb の coming-soon。どちらも 12-26 に読んだ
 * - スマホ版: Steam の公式のお知らせ27本（09-01〜12-18）を全部読み、スマホ・ほかの機種の話が無いことを確かめた
 * - 実装されたら、その節を日付つきで「実装済み」に直し、使い方が分かれば別の記事にする
 */

const CHECKED = '2026-12-26';
const IMG = '/rob-run/news/upcoming-features';

const c = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED, kind: 'community' });
const o = (title: string, url: string): Source => ({ title, url, checkedAt: CHECKED });

const SRC = {
  pro: c('robrun.pro「Upcoming ROB RUN updates」（2026-12-18）', 'https://robrun.pro/en/coming-soon'),
  db: c('ROB RUN Database（robrundb）「Coming soon」', 'https://robrundb.com/coming-soon'),
  faq: o(
    'Steam の公式のお知らせ「ROB RUN: Answering Your Most Frequently Asked Questions」（2026-11-13）',
    'https://store.steampowered.com/news/app/4262460/view/1849192144187218',
  ),
  news: o('Steam の公式のお知らせの一覧（2026-12-18 まで。スマホ版の話は無し）', 'https://store.steampowered.com/news/app/4262460'),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'upcoming-features',
  section: 'news',
  news: 'leak',
  title: 'ROB RUN（ロブラン）のリーク情報まとめ｜アプデで追加されそうな自己蘇生・ドアの暗証番号・スマホ版',
  summary: '仲間がいなくても注射器で起き上がる動きが、ゲームのファイルに入っていた。どれもまだ使えず、時期も出ていない',
  description:
    'ROB RUN（ロブラン）のファイルから、倒れても自分で起き上がる「自己蘇生」の動きや、ドアの暗証番号の画像が見つかっています。どれもまだゲームでは使えず、Kefir も発表していません。スマホ版の手がかりと次のバトルパスの中身も、出どころ付きでまとめました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  gameVersion: '0.7.4.4091',
  image: `${IMG}/cover.webp`,
  ogImage: '/og/rob-run/upcoming-features-cover.jpg',
  sources: [SRC.pro, SRC.db, SRC.faq, SRC.news],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'mx-1 text-lamp underline';

function Tag({ t }: { t: '確認済み' | '公式' | 'コミュニティ情報・未確認' | '不明' }) {
  const cls = 'mr-1 inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (t === '確認済み') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>{t}</span>;
  if (t === '公式') return <span className={`${cls} border border-lamp text-lamp`}>{t}</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>{t}</span>;
}

function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

function Shot({ src, alt, w, h, children }: { src: string; alt: string; w: number; h: number; children: React.ReactNode }) {
  return (
    <figure className="mt-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${src}.webp`} alt={alt} width={w} height={h} loading="lazy" className="h-auto w-full rounded-md border border-line" />
      <figcaption className="mt-2 text-xs leading-relaxed text-fog-mute">{children}</figcaption>
    </figure>
  );
}

/** 今のバトルパスと、次とされるバトルパス。今の数は運営者のスクショから数えた */
const PASS: [string, string, string][] = [
  ['いちばん上の報酬', '紺色の車のスキン', 'Buletti Soltempra のスキン'],
  ['無料の報酬', '37個', '36個'],
  ['有料の報酬', '19個', '20個'],
];

const SMALL: { name: string; what: React.ReactNode }[] = [
  {
    name: 'Lucky Coupon',
    what: 'バッグに入れておくと、倒されても復活できるという説明文だけがある。アイテムの絵も中身もまだ無い。',
  },
  {
    name: 'R22 ヘリの警察カラー',
    what: '2人乗りの小さいヘリ「Rogerson R22」の、警察の塗装。R22 はプレイテスト版にあった機体で、今のゲームで使えるヘリは Romanov R8 だけとされる。',
  },
  {
    name: '車のニトロ',
    what: '車の下に付ける部品の枠がある。ただ、付けても速くなる処理は入っておらず、はめる部品もまだ無い。',
  },
  {
    name: '車の警報',
    what: 'ボンネットの中に付ける部品の枠がある。何をされたら鳴るのかは書かれていない。',
  },
  {
    name: '武器の塗装2つ',
    what: 'MC-10 と PDW-90 用が1つずつ。店のデータに入っているが、名前が無く、まだ並んでいない。',
  },
];

function Body() {
  return (
    <>
      <p>
        12月18日のアップデートのあと、ゲームのファイルから新しい動きや画像がいくつも見つかりました。いちばん気になるのは、倒れても自分で起き上がる「自己蘇生」です。ただし、この記事に書いた物はどれもまだゲームで使えません。Kefir の発表も無く、いつ来るか、本当に来るかは分かりません。
      </p>
      <p className="mt-4">
        中身は、ファイルを調べている <S s={SRC.pro}>robrun.pro</S> と <S s={SRC.db}>ROB RUN Database</S> の2つのサイトが手がかりです。公式が予告している9つの追加は、
        <Link href="/rob-run/news/upcoming-jobs#roadmap-all" className={link}>
          ロードマップの9枚の一覧
        </Link>
        に分けてあります。
      </p>

      <h2 id="self-revive" className={h2}>自己蘇生: 仲間がいなくても起き上がれるようになる？</h2>
      <p>
        <Tag t="確認済み" />
        今は、倒れたら仲間に起こしてもらうしかありません。1人のときは、KNOCKOUT の残り時間を眺めるか、F で SURRENDER（降参）するかです。
      </p>
      <Shot
        src="knockout"
        w={1025}
        h={820}
        alt="ROB RUN で倒れた画面。膝をついた囚人服のキャラクターに警官が2人近づき、下に KNOCKOUT 59 と SURRENDER のボタン"
      >
        倒れたところに警官が2人来た画面。残りは59秒で、押せるのは SURRENDER だけ。（運営者のスクショ・{CHECKED}・0.7.4.4091）
      </Shot>
      <p className="mt-5">
        <Tag t="コミュニティ情報・未確認" />
        見つかったのは、倒れたキャラクターが注射器を使って1人で起き上がる動きです。始まり・途中・終わりの3つが男女それぞれにあり、合わせて6つ。「SelfRevive」という名前の注射器のデータも一緒に入っていました（
        <S s={SRC.pro}>robrun.pro</S>）。ただ、この動きを使う処理はまだゲームに無いそうです（<S s={SRC.db}>ROB RUN Database</S>）。
      </p>
      <p className="mt-4">
        <Tag t="確認済み" />
        注射器（Injector）は今もありますが、使い道は回復だけです。倒れてからでは使えません。
      </p>
      <p className="mt-4">
        <Tag t="不明" />
        今の注射器で起き上がれるようになるのか、専用の物が増えるのかは分かりません。値段、起き上がるまでの時間、使える回数も出ていません。
      </p>
      <p className="mt-4">
        来たら私は使います。特に助かるのは、起こしてくれる仲間がいない
        <Link href="/rob-run/news/solo-mode" className={link}>
          ソロ専用の街（SOLO）
        </Link>
        です。ただ、撃ち合いで倒した相手も起き上がってくることになるので、倒したあとの動き方は変わると思います。
      </p>

      <h2 id="door-code" className={h2}>ドアの暗証番号: 私がいちばん来てほしい物</h2>
      <p>
        <Tag t="コミュニティ情報・未確認" />
        ドアの横のキーパッドに番号を打つ画像が、遊び方の説明用の画像に混ざっていました。番号は6桁で、試せるのは10回まで。合っていればドアが開きます（
        <S s={SRC.pro}>robrun.pro</S>・<S s={SRC.db}>ROB RUN Database</S>）。どのドアに付くのかは分かっていません。
      </p>
      <p className="mt-4">
        <Tag t="確認済み" />
        もし自分の家のドアに付けられるなら、かなり便利になります。今は、同じチームやクランでも、家の持ち主がオンラインで、しかも同じパーティーにいないと、その人の家に入れません。持ち主が寝ている間は、仲間の家に物を取りに行くこともできないわけです。番号を教えるだけで入れるなら、この不便が無くなります。
      </p>
      <p className="mt-4">
        守りの面でも期待しています。今はクランでのレイドが強すぎると感じていて、守る側にできることが増えてほしいです。
        <Tag t="公式" />
        Kefir も、土地の守りは改善の余地があり、歩きや車で入り込みにくくすると書いています（<S s={SRC.faq}>11月13日のお知らせ</S>）。暗証番号がその一部なのかは分かりません。今できる守り方は
        <Link href="/rob-run/guides/house" className={link}>
          家の買い方の記事
        </Link>
        に書きました。
      </p>

      <h2 id="mobile" className={h2}>スマホ版は出る？</h2>
      <p>
        <Tag t="公式" />
        今遊べるのは Windows のパソコン（Steam）だけです。Steam の公式のお知らせを12月18日の分まで全部読みましたが、スマホ版の話は一度も出てきません（<S s={SRC.news}>お知らせの一覧</S>）。
      </p>
      <p className="mt-4">
        <Tag t="コミュニティ情報・未確認" />
        一方でファイルには、指で動かすための画面の部品や42個のアイコン、「モバイル通信でダウンロードしますか」と聞く文が入っているそうです。スマホ用の設定では、狙いの補助と自動の射撃が最初から入ります（
        <S s={SRC.db}>ROB RUN Database</S>）。作っている跡はあっても、出ると決まったわけではありません。
      </p>
      <p className="mt-4">
        「ROB RUN のスマホ版」や APK を配るサイトを見つけても、入れないでください。公式が出していない以上、本物ではありません。
      </p>

      <h2 id="season" className={h2}>次のバトルパス（シーズン3）</h2>
      <p>
        <Tag t="確認済み" />
        今のバトルパスは「EASTERN TRAIL」です。
      </p>
      <Shot
        src="pass"
        w={1620}
        h={590}
        alt="ROB RUN のバトルパス EASTERN TRAIL の画面。FINAL REWARD に紺色の車、有料の報酬 18/19、残り 9D 10H"
      >
        今のバトルパス。右上の 9D 10H が残り時間。（運営者のスクショ・{CHECKED}）
      </Shot>
      <p className="mt-5">
        <Tag t="コミュニティ情報・未確認" />
        その次のバトルパス（出どころのサイトは「シーズン3」と呼んでいます）の中身とされる物も、ファイルから出ています。Premium は 799 B-Coins。DP-9 と MC-10 の塗装、カセットテープのキーホルダー、合わせて 500 B-Coins も入るとされています（
        <S s={SRC.db}>ROB RUN Database</S>）。Kefir は発表していないので、変わるかもしれません。
      </p>
      <table className="mt-4 mb-5 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal" />
            <th className="py-2 pr-3 font-normal">今（確認済み）</th>
            <th className="border-l border-dashed border-line-strong py-2 pl-3 font-normal text-lamp">次（未確認）</th>
          </tr>
        </thead>
        <tbody>
          {PASS.map(([q, now, next]) => (
            <tr key={q} className="border-b border-line-soft align-top">
              <th scope="row" className="py-2.5 pr-3 font-normal text-fog">{q}</th>
              <td className="py-2.5 pr-3">{now}</td>
              <td className="border-l border-dashed border-line-strong py-2.5 pl-3">{next}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <SeasonNow />

      <h2 id="small" className={h2}>ほかに見つかっている物</h2>
      <p>
        <Tag t="コミュニティ情報・未確認" />
        名前や枠だけが先に入っている物です（<S s={SRC.db}>ROB RUN Database</S>）。
      </p>
      <dl className="mt-4 divide-y divide-line-soft border-y border-dashed border-line-strong">
        {SMALL.map((x) => (
          <div key={x.name} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
            <dt className="text-sm text-fog">{x.name}</dt>
            <dd className="text-sm leading-relaxed">{x.what}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6">くわしい中身まで出ているリークは、1つずつ記事にしています。</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>
          <Link href="/rob-run/news/weapon-table-leak" className={link}>
            武器の修理と強化ができる Weapons Table
          </Link>
        </li>
        <li>
          <Link href="/rob-run/news/mansion-crypto-farm-leak" className={link}>
            豪邸とクリプトファーム
          </Link>
        </li>
        <li>
          <Link href="/rob-run/news/vip-pass-leak" className={link}>
            有料の VIP パス
          </Link>
        </li>
      </ul>

      <h2 id="when" className={h2}>いつ追加される？</h2>
      <p>
        <Tag t="不明" />
        どれも時期は出ていません。バトルパスの切り替わりと同じ日に来るとも言えません。ファイルに入っていても、形が変わったり、出ないまま消えたりすることがあります。ゲームで使えるようになった物は、確かめた日を付けてこのページを直します。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
