import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';

/*
 * ニュース記事「クリスマスのアップデート」（2026-12-18 公開）。
 * 中身は公式のお知らせ「Update」（2026-12-18 13:37 UTC）の事実を、日本語で並べ直したもの（公式の文は写さない）。
 * 本文・題名・日付は Steam のニュースの API（GetNewsForApp）で 2026-12-18 に確かめた。
 * - お知らせに数字が無い所（Eviction Right に要るデコーダーの数・立ち退きの時間・消耗品を持ったときの速さ）は「不明」と書く（CLAUDE.md ルール2）
 * - どれも「公式」の札。運営者がゲーム内で確かめたら、その項目を「確認済み」に変える（ルール6）
 * - スクショは運営者が撮ったもの（2026-12-18・0.7.4.4083）。scripts/make-christmas-update-shots.mjs でプレイヤー名と Windows の表示をぼかした。
 *   お知らせの画像は使わない（ルール8）。画面で見たことは「確認済み」の札
 */

const CHECKED = '2026-12-18';
const VERSION = '0.7.4.4083';
const IMG = '/rob-run/news/christmas-update';

const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  update: {
    title: '公式のお知らせ「Update」（2026-12-18）',
    url: `${NEWS}1852363463737177`,
    checkedAt: CHECKED,
  },
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'christmas-update',
  section: 'news',
  news: 'official',
  title: 'ROB RUN（ロブラン）のクリスマスのアップデート｜自首・支払い・Eviction Right が変わった（12/18）',
  summary: '街の飾りとプレゼントの箱のほか、自首の決まり、現金と口座の払い分け、パトカーの席が2人に',
  description:
    'ROB RUN（ロブラン）の2026年12月18日のアップデートの中身を、日本のプレイヤー向けにまとめました。クリスマスの飾り・プレゼントの箱・スキンのほか、レイドブロック中の自首、現金と銀行口座での払い方、Eviction Right の物々交換、パトカーの席、有刺鉄線などの遊び方が変わる点を、家や銀行口座の記事とつなげて説明します。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  sources: [SRC.update],
  gameVersion: VERSION,
  image: `${IMG}/tree.webp`,
  /** 共有画像（scripts/make-og.mjs の CARDS）。右は運営者のスクショ（飾りの付いた Lenny's Motel） */
  ogImage: '/og/rob-run/christmas-update.jpg?v=3',
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'text-lamp underline';

function Tag({ kind }: { kind: 'official' | 'checked' | 'unknown' }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (kind === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>確認済み</span>;
  if (kind === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>不明</span>;
  return <span className={`${cls} border border-lamp text-lamp`}>公式</span>;
}

/** 1つの変更。札・本文・（あれば）分からないこと */
function Change({
  children,
  unknown,
  checked,
}: {
  children: React.ReactNode;
  unknown?: React.ReactNode;
  /** 運営者がゲーム内で見て確かめたこと */
  checked?: React.ReactNode;
}) {
  return (
    <li className="border-b border-line-soft py-3">
      <div className="flex items-start gap-2">
        <Tag kind="official" />
        <div className="min-w-0">{children}</div>
      </div>
      {checked && (
        <div className="mt-2 flex items-start gap-2 text-sm text-fog-dim">
          <Tag kind="checked" />
          <div className="min-w-0">{checked}</div>
        </div>
      )}
      {unknown && (
        <div className="mt-2 flex items-start gap-2 text-sm text-fog-dim">
          <Tag kind="unknown" />
          <div className="min-w-0">{unknown}</div>
        </div>
      )}
    </li>
  );
}

/** 運営者のスクショ（幅1280×720） */
function Shot({ src, alt, caption }: { src: string; alt: string; caption: React.ReactNode }) {
  return (
    <figure className="mt-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${IMG}/${src}.webp`}
        alt={alt}
        width={1280}
        height={720}
        loading="lazy"
        className="w-full rounded border border-line"
      />
      <figcaption className="mt-1.5 text-xs text-fog-mute">
        {caption}（運営者が撮った画面・{CHECKED}・バージョン {VERSION}。プレイヤー名と Windows の表示はぼかしています）
      </figcaption>
    </figure>
  );
}

function Body() {
  return (
    <>
      <p>
        2026年12月18日（日本時間の22時半すぎ）に、ROB RUN にクリスマスのアップデートが入りました。街の飾りやプレゼントの箱が目立ちますが、自首したときの拠点の扱い、店での払い方、家を丸ごと奪う Eviction Right の手に入れ方など、ふだんの遊び方に関わる変更も入っています。
      </p>
      <p className="mt-3">
        この記事の中身は、すべて Kefir の
        <a href={SRC.update.url} target="_blank" rel="noopener noreferrer" className="mx-1 text-fog-dim underline hover:text-fog">
          公式のお知らせ
        </a>
        によるものです（{CHECKED} に確認）。お知らせに数字が書かれていない所は「不明」としています。ゲーム内で確かめたら、この記事を直していきます。
      </p>

      <h2 id="surrender" className={h2}>レイドブロック中に自首すると、拠点の中身を落とすことがある</h2>
      <ul>
        <Change>
          <p>
            拠点にレイドブロックがかかっている間に連邦捜査官（feds）へ自首しようとすると、別の警告が出るようになりました。レイドブロックが切れる前に自首すると、拠点の中身が戦利品として落ちることがあり、その値打ちは刑期に数えられません。
          </p>
          <p className="mt-2 text-sm text-fog-dim">
            自首は、サーバーを変えるときの手順でもあります（
            <Link href="/rob-run/guides/change-server" className={link}>
              サーバーの変え方
            </Link>
            ）。拠点を突破されたすぐ後に自首して逃げる、という動きをしにくくする変更と読めます。サーバーを変える前に、レイドブロックが残っていないかを見ておくと安心です。
          </p>
        </Change>
        <Change>
          <p>レイドブロックの間は、値打ちのある持ち物を壊せなくなりました。</p>
        </Change>
      </ul>
      <p className="mt-3 text-sm text-fog-dim">
        突破されたあとのロックやパネルの修理の時間は、
        <Link href="/rob-run/guides/house#raid" className={link}>
          家の記事のレイドの節
        </Link>
        にあります。レイドブロックが何分続くか、どの画面で残りが分かるかは、お知らせには書かれていません。
      </p>

      <h2 id="payment" className={h2}>店とコネクションの支払いで、現金か口座かを選べる</h2>
      <ul>
        <Change>
          <p>
            店で買うときと、コネクションを開けるときに、現金と銀行口座のどちらから払うかを先に選べるようになりました。両方から混ぜて払うこともできます。
          </p>
          <p className="mt-2 text-sm text-fog-dim">
            口座のお金は盗まれず、現金は盗まれたり没収されたりするので、どちらを先に使うかで持ち歩く現金の量を調整できます。口座をまだ持っていない人は
            <Link href="/rob-run/guides/bank-account" className={`mx-1 ${link}`}>
              銀行口座の作り方
            </Link>
            を見てください。
          </p>
        </Change>
      </ul>
      <p className="mt-4 flex items-start gap-2">
        <Tag kind="checked" />
        <span>
          ブラックマーケット（BLACK MARKET）の画面では、右上に口座（カードの印）と現金の残高が並び、右下の「B SWITCH PAYMENT METHOD」で払い方を切り替えます。品の値段にもカードの印が付き、一部の品には「$+」とカードの印の札が付いています。この札は混ぜて払える品の印だと思われますが、まだ確かめていません。画面は前より見やすくなったと感じました。
        </span>
      </p>
      <Shot
        src="black-market"
        alt="ブラックマーケットの GEAR の画面。右上に口座と現金の残高、右下に B SWITCH PAYMENT METHOD"
        caption="ブラックマーケットの画面"
      />

      <h2 id="eviction" className={h2}>Eviction Right がまた物々交換で手に入る</h2>
      <ul>
        <Change
          unknown={
            <>交換に要るデコーダーの数と、立ち退きにかかる時間は、お知らせに数字がありません。前と比べてどれだけ増えたかも分かりません。</>
          }
        >
          <p>
            家を丸ごと奪える Eviction Right が、ふたたび物々交換で手に入るようになりました。ただし交換にはデコーダーが前より多く要り、立ち退き（eviction）が終わるまでの時間も長くなりました。
          </p>
          <p className="mt-2 text-sm text-fog-dim">
            デコーダーはレイドにも使うので、Eviction Right に回すかどうかで手持ちの使い道が変わります。家の防御を破るのに何個要るかは
            <Link href="/rob-run/tools/decoder" className={`mx-1 ${link}`}>
              デコーダー計算
            </Link>
            で出せます。
          </p>
        </Change>
      </ul>

      <h2 id="world" className={h2}>パトカー・有刺鉄線・持ち物の重さ</h2>
      <ul>
        <Change>
          <p>ふつうのパトカーに乗れるプレイヤーの数が、4人から2人になりました。パーティー（最大3人）全員では乗れなくなります。</p>
        </Change>
        <Change
          checked={
            <>
              自分の家の塀の見た目が、アップデートの後に変わっていました（下の画面）。この塀に有刺鉄線のモジュールを付けて試したことは、下の「電気の流れる有刺鉄線を付けてみた」に書きました。
            </>
          }
        >
          <p>
            触れるとダメージを受ける場所（フェンスの有刺鉄線など）が足されました。廃検問所のフェンスにはすでに付いています。自分の拠点に付けるには、それ用のフェンスのモジュールが要ります。
          </p>
        </Change>
        <Change unknown={<>どれだけ遅く（速く）なったかの数字はありません。</>}>
          <p>薬・防弾プレート・手りゅう弾など、一部の消耗品を持っているときの移動の速さが調整されました。</p>
        </Change>
      </ul>
      <Shot
        src="fence"
        alt="自分の家の区画の塀。石の柱の間に板の壁があり、上に飾りの付いた鉄の柵が載っている"
        caption="アップデートの後の、自分の家の塀"
      />
      <p className="mt-4 flex items-start gap-2">
        <Tag kind="checked" />
        <span>
          LV3 のコンクリート塀（Concrete Fence・$500,000）は、これまでバンを横に止めて屋根に乗り、そこからジャンプすれば飛び越えられました。アップデートの後に同じことを試すと、飛び越えられなくなっていました。公式のお知らせにはこの変更は書かれていません。塀の高さが変わったのか、ほかの理由なのかは分かりません。
        </span>
      </p>
      <figure className="mt-3 max-w-[605px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/concrete-fence.webp`}
          alt="ブラックマーケットの CONCRETE FENCE。値段 500.000、説明は「コンクリートと石でできた丈夫な塀」"
          width={605}
          height={171}
          loading="lazy"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          ブラックマーケットのコンクリート塀（運営者が撮った画面・{CHECKED}・バージョン {VERSION}）。フェンスの防御の点や研究の費用は
          <Link href="/rob-run/guides/house" className={`mx-1 ${link}`}>
            家の記事
          </Link>
          の表にあります。
        </figcaption>
      </figure>

      <h3 id="barbed-wire" className="mt-10 mb-3 font-bold text-fog">電気の流れる有刺鉄線を付けてみた</h3>
      <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,260px)]">
        <div>
          <p className="flex items-start gap-2">
            <Tag kind="checked" />
            <span>
              拠点に付ける有刺鉄線は「Electrified Barbed Wire」という品です。品の説明は「フェンスのセキュリティシステムの枠に差す。フェンスや門を乗り越えようとする人に大きめのダメージを与え、動きを遅くする」という意味で、値段は「PRICE ~ $32.000」（約 $32,000）と出ます。
            </span>
          </p>
          <p className="mt-3">
            フェンスのセキュリティパネル（SECURITY SYSTEM）を開くと、Special Modules の警報の3つの枠の下に、もう1つ枠があります。ここに差すと、塀の上に有刺鉄線が張られます。
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/wire-slot.webp`}
          alt="SECURITY SYSTEM のパネル。Special Modules の警報の3つの枠の下の枠に、Electrified Barbed Wire が差してある"
          width={926}
          height={852}
          loading="lazy"
          className="w-full rounded border border-line"
        />
      </div>
      <figure className="mt-4 max-w-[528px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/wire-item.webp`}
          alt="ELECTRIFIED BARBED WIRE の説明。フェンスの Security System の枠に差し、乗り越えようとする人にダメージを与えて遅くする。PRICE ~ $32.000"
          width={528}
          height={217}
          loading="lazy"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          品の説明（運営者が撮った画面・{CHECKED}・バージョン {VERSION}）
        </figcaption>
      </figure>
      <p className="mt-4 flex items-start gap-2">
        <Tag kind="checked" />
        <span>
          付けたあと、自分の家の塀をバンの屋根から乗り越えようとしてみました。有刺鉄線に触れると火花が出て体力が減り、何度か試すうちに KNOCKOUT（気絶）になりました。持ち主の自分でもダメージを受けるので、自分の家に出入りするときは門を使うことになります。
        </span>
      </p>
      <figure className="mt-3">
        <video
          src={`${IMG}/barbed-wire.mp4`}
          poster={`${IMG}/barbed-wire.webp`}
          width={1280}
          height={720}
          controls
          muted
          playsInline
          preload="none"
          className="w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          有刺鉄線を付けた塀を乗り越えようとした動画（15秒・音なし。運営者が撮った画面・{CHECKED}・バージョン {VERSION}。プレイヤー名とチャットの欄はぼかしています）
        </figcaption>
      </figure>
      <p className="mt-3 flex items-start gap-2 text-sm text-fog-dim">
        <Tag kind="unknown" />
        <span>1回触れたときのダメージの量と、どれだけ遅くなるかは分かりません。</span>
      </p>

      <h2 id="christmas" className={h2}>クリスマスの飾り・プレゼントの箱・戦利品</h2>
      <ul>
        <Change
          checked={
            <>
              Looty Bay の広場には、サーフボードを組んだクリスマスツリーが立ち、まわりの芝生にプレゼントの箱が置かれていました。通りのヤシの木には色とりどりの電飾が巻かれています。
            </>
          }
        >
          <p>街にクリスマスの飾りが付き、プレゼントの箱のような見た目の新しい積み荷が出るようになりました。</p>
        </Change>
        <Change>
          <p>クリスマスのスキンのパックが足されました。</p>
        </Change>
        <Change unknown={<>どの品がどれくらいの割合で出るかは書かれていません。</>}>
          <p>開けられるプレゼントの箱が、戦利品として出るようになりました。中身はふつうの品のこともあれば、高い品のこともあります。</p>
        </Change>
        <Change>
          <p>レア度の高い戦利品が数種類足されました。インベントリの中で開けられる物も含まれます。</p>
        </Change>
        <Change>
          <p>街のイベント「Valuable Cargo」で、ふつうの積み荷の代わりに、とても高い積み荷が出ることがあります。</p>
        </Change>
        <Change>
          <p>飾りの車が街にランダムに置かれるようになりました。お試しの変更です。</p>
        </Change>
      </ul>

      <Shot
        src="tree"
        alt="Looty Bay の広場。サーフボードを組んだクリスマスツリーと、芝生に置かれたプレゼントの箱"
        caption="Looty Bay の広場のクリスマスツリー"
      />
      <Shot
        src="lights"
        alt="Looty Bay の通り。ヤシの木に色とりどりの電飾が巻かれている"
        caption="電飾が巻かれたヤシの木"
      />

      <h2 id="others" className={h2}>そのほか</h2>
      <ul>
        <Change>
          <p>一部の画面が使いやすくなり、技術的な改善と細かい修正が入りました。</p>
        </Change>
      </ul>
      <p className="mt-4">
        お知らせの冒頭で、Kefir は安定と改善をいちばんに考えていると書き、終わりでは ROB RUN をスタジオの看板のタイトルとして長く支えていくと書いています。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
