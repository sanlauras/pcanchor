import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';

/*
 * 記事「銀行口座の作り方」（2026-12-15）。
 * 条件（$5,000・現金で持っていく・シビリアンの状態）と手順は、運営者がゲーム内で確かめた（確認済み・2026-12-15・バージョン 0.7.3.4079）。
 * 画像は運営者のスクショ（scripts/make-bank-account-shots.mjs で名前・チャット・Windows の表示をぼかした）。
 * クリミナルからシビリアンへの戻り方は確かめていないので書かない（CLAUDE.md ルール6）。
 */

const CHECKED = '2026-12-15';
const VERSION = '0.7.3.4079';

const meta: RobRunArticle = {
  slug: 'bank-account',
  section: 'guides',
  title: 'ROB RUN（ロブラン）の銀行口座の作り方｜$5,000 の現金とシビリアンの状態で開設',
  summary: 'Downtown の北の銀行で、窓口の係員に $5,000 を現金で払う。クリミナルの状態では開けない',
  description:
    'ROB RUN（ロブラン）で銀行口座を開設する手順を、実際の画面で説明します。Looty Bay の Downtown の北にある FIRST NATIONAL BANK の窓口で、$5,000 を現金で払って開きます。シビリアン（一般市民）の状態で行く必要があります。口座が無いと、ロンダリングで洗ったお金の入れ先やクランの資金が使えません。',
  publishedAt: CHECKED,
  updatedAt: '2026-12-26',
  status: 'published',
  sources: [],
  gameVersion: VERSION,
  image: '/rob-run/guides/bank-account/counter.webp',
  ogImage: '/og/rob-run/bank-account-cover.jpg',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const IMG = '/rob-run/guides/bank-account';

function Shot({ src, alt, h = 720 }: { src: string; alt: string; h?: number }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={1280}
        height={h}
        loading="lazy"
        className="w-full rounded border border-line"
      />
    </figure>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="border-l-2 border-lamp pl-4">
      <h3 className="font-bold text-fog">
        <span className="mr-2 font-mono text-lamp">{n}</span>
        {title}
      </h3>
      <div className="mt-1">{children}</div>
    </li>
  );
}

function Body() {
  return (
    <>
      <p>
        銀行口座は、Looty Bay の Downtown の北にある FIRST NATIONAL BANK の窓口で、$5,000 を現金で払うと開けます。クリミナルの状態では開けないので、シビリアンのまま行ってください。
      </p>
      <p className="mt-3">
        ROB RUN では、盗んだお金を家のロンダリングのデスクで洗っても、銀行口座が無いと入れ先がありません。クランを作るのにも口座が要り、クランの資金（Clan
        Balance）に入れるお金も銀行から出すので、
        <Link href="/rob-run/guides/clan-war" className="mx-1 text-lamp underline">
          クラン戦
        </Link>
        に出るにも口座が要ります。口座はゲームの中でお金を払って開くもので、最初は持っていません。
      </p>
      <figure className="mt-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/rob-run/guides/bank-account/counter.webp"
          alt="銀行の窓口で係員 BANK EMPLOYEE に Open Account $5.000 が出ている画面"
          width={1280}
          height={720}
          fetchPriority="high"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">銀行の窓口。ここで $5,000 を払って口座を開きます（{CHECKED}）。</figcaption>
      </figure>
      <p className="mt-3">
        下の画面は、{CHECKED} に自分で口座を開いたときのものです（ゲームのバージョン {VERSION}
        ）。自分とほかのプレイヤーの名前、チャット、Windows の表示はぼかしています。
      </p>

      <h2 id="before" className={h2}>開く前にそろえる2つ</h2>
      <dl className="grid max-w-[560px] grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
        <dt className="font-mono text-lamp">$5,000</dt>
        <dd className="text-fog-dim">
          現金で持っていきます。銀行の窓口で払うので、家に置いたままでは開けません。
        </dd>
        <dt className="font-bold text-fog">シビリアン</dt>
        <dd className="text-fog-dim">
          一般市民（Civilian）の状態で行きます。クリミナル（Criminal）になっていると開けません。画面の下に「F BECOME A
          CRIMINAL」が出ていれば、今はシビリアンです。
        </dd>
      </dl>
      <p className="mt-4 text-xs text-fog-mute">
        運営者がゲーム内で確かめたものです（確認済み・{CHECKED}・バージョン {VERSION}
        ）。クリミナルになったあとでシビリアンに戻る方法は、まだ確かめていません。
      </p>

      <h2 id="steps" className={h2}>口座を開く手順</h2>
      <ol className="space-y-10">
        <Step n={1} title="地図で銀行を探す">
          <p>
            Looty Bay の地図で、Downtown の北の端にある、柱の建物に $ が付いた印が銀行です（下の画面で丸を付けた所）。Palmside
            の南にも似た柱の建物の印がありますが、$ が付いていないので別の建物です。
          </p>
          <Shot src="map" alt="Looty Bay の地図。Downtown の北にある銀行の印を丸で囲んだ画面" h={683} />
        </Step>
        <Step n={2} title="FIRST NATIONAL BANK の正面から入る">
          <p>
            入り口の上に FIRST NATIONAL BANK と書かれています。自分はこの正面の扉から入りました。扉を抜けると、奥に窓口が見えます。
          </p>
          <Shot src="entrance" alt="FIRST NATIONAL BANK の正面の入り口。開いた扉の奥に窓口が見える" />
        </Step>
        <Step n={3} title="窓口の係員に Open Account を選ぶ">
          <p>
            中に入ると、PAYMENTS & ENSURANCE
            と書かれた丸い窓口があります。ガラスの向こうの係員（BANK EMPLOYEE）に近づくと、「Open Account
            $5.000」が出ます。E キーで選びます。
          </p>
          <Shot src="counter" alt="窓口の係員 BANK EMPLOYEE の前で Open Account $5.000 と Speak が出ている画面" />
        </Step>
        <Step n={4} title="確認の画面で OPEN $5.000 を押す">
          <p>
            OPENING A BANK ACCOUNT の画面が出ます。下に並ぶボタンのうち、右の OPEN $5.000 を押すと、持っている現金から $5,000
            が払われて口座ができます。やめるときは CANCEL です。
          </p>
          <Shot src="confirm" alt="OPENING A BANK ACCOUNT の画面。UNLOCKS ACCESS TO の一覧と IN DEVELOPMENT、CANCEL と OPEN $5.000 のボタン" h={386} />
          <p className="mt-3">画面の UNLOCKS ACCESS TO には、口座を開くと使えるようになるものが3つ並んでいます。</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
            <li>お金のロンダリング（cash laundering）</li>
            <li>口座にお金を預けておくことと、現金で引き出すこと</li>
            <li>クランを作ることと、不動産（土地・建物）への投資</li>
          </ul>
          <p className="mt-3">
            その下の IN DEVELOPMENT（開発中）は、預けたお金を運用して増やす仕組みの予告で、危ない選び方ほど見返りが大きい、と書かれています。今はまだ使えません。
          </p>
        </Step>
      </ol>
      <p className="mt-6 text-xs text-fog-mute">
        手順は運営者がゲーム内で確かめたものです（確認済み・{CHECKED}・バージョン {VERSION}）。
      </p>

      <h2 id="after" className={h2}>口座ができたら</h2>
      <p>
        家のロンダリングのデスク（LAUNDERING DESK）を開き、LAUNDERING のタブを見ると、下に BANK ACCOUNT
        の欄が出ています。洗い終わったお金は TRANSFER TO MY ACCOUNT を押すと、自分の口座に移ります。かかる時間と速くする方法は
        <Link href="/rob-run/guides/laundering" className="mx-1 text-lamp underline">
          資金洗浄のやり方
        </Link>
        に書きました。
      </p>
      <Shot src="desk" alt="LAUNDERING DESK の画面。TRANSFER TO MY ACCOUNT のボタンと BANK ACCOUNT の欄" />
      <p className="mt-4">
        口座に入ったお金は、クランの画面の Clan Balance に入れればクランの資金になります。お店の縄張りを取りに行く流れは、
        <Link href="/rob-run/guides/clan-war" className="mx-1 text-lamp underline">
          クラン戦のやり方
        </Link>
        の記事に書いています。
      </p>
      <p className="mt-6 text-xs text-fog-mute">運営者がゲーム内で確かめたものです（確認済み・{CHECKED}）。</p>

      <p className="mt-12 text-xs text-fog-mute">
        口座のお金は、ワイプで全部消えます（確認済み・2026-12-26）。次の週には持ち越せません。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
