import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import type { Source } from '../facts';
import { SHIPMENT_BY_ID, shipmentImage } from '../shipments';
import { ITEM_IMAGE_CREDIT, itemImage } from '../collections';
import { XPost } from '@/components/rob-run/XPost';

/*
 * ガイド「ジャマー（Jammer）の入手方法と使い方」（2026-12-18 に下書き）。
 * ユーザーの説明: ジャマーを使うとグランドホテルでランボルギーニ（ゲーム内の名前は Buletti Soltempra）を盗める。
 *   成功すると Buletti のスキンとカギが手に入る。
 * - 公式で言えるのは「グランドホテルの Buletti を盗むには jammer が要る」（11/13 の FAQ）と「Buletti は積み荷を運べない」（11/4）だけ
 * - 入手場所・手順・報酬の細かいところはファンのサイトが手がかり（コミュニティ情報・未確認。CLAUDE.md ルール6）。
 *   サイトどうしで入手方法が食い違うので、そのまま書く
 * - 2026-12-18: 運営者がロビーの展示と操作盤をゲーム内で撮った（ジャマーは持っていない。Breach Console (0)）。
 *   見て分かること（赤い台・操作盤の表示・犯罪者だけ）を確認済みにした。盗む先の手順は未確認のまま。
 *   画像は scripts/make-jammer-shots.mjs で名前と Windows の表示をぼかした。ジャマーのアイコンは robrun-wiki.com（許可を得て使用）
 * - 手がかりの一覧: side-session-notes の jammer-guide-sources-2026-12-18.md
 * - 2026-12-18 SEO の見直し（ユーザーの依頼）: 日本語でジャマーを詳しく書いたページがまだ無いので、検索される言い方
 *   （ロブラン ジャマー／入手場所／どこ／ランボ・ランボルギーニ／盗み方／グランドホテル／スキン）を題名・説明・見出しに入れた。
 *   よくある質問の節と FAQPage の構造化データ（ページに出している問いと答えだけ）、共有画像（make-article-covers.mjs）を足した。
 *   銀行の金庫室から出た報告と、ゲーム内の説明文（timesaver.gg が書き写したもの）を入手場所の手がかりに足した（どれも未確認）
 * - 2026-12-18 公開。同日、実際にジャマーを見つけたプレイヤー（X の @ColttGG・12-15 の動画）の投稿を、X の公式の埋め込み（XPost）で足した。
 *   ユーザー決定で、埋め込みの例外（CLAUDE.md ルール8）をゲームの実際の様子を見せるプレイヤーの投稿にも広げた。動画は保存して載せ直さない
 */
const X_COLT = 'https://x.com/ColttGG/status/2132735404822433861';

const CHECKED = '2026-12-18';
/** 運営者がゲーム内で撮った日とバージョン */
const VERIFIED = '2026-12-18';
const VERSION = '0.7.3.4079';
/** 売値・カギ・塗装と実績の名前を、運営者がゲームの画面で確かめた日（2026-12-18 ユーザー決定。バージョンは記録なし） */
const SCREEN_CHECKED = '2026-12-18';
const IMG = '/rob-run/guides/jammer';

const o = (title: string, url: string): Source => ({
  title,
  url,
  checkedAt: CHECKED,
});
const c = (title: string, url: string): Source => ({
  title,
  url,
  checkedAt: CHECKED,
  kind: 'community',
});
const NEWS = 'https://store.steampowered.com/news/app/4262460/view/';

const SRC = {
  newsFaq2: o('Steam のお知らせ「FAQ」（2026-11-13）', `${NEWS}1849192144187218`),
  newsFirst: o('Steam のお知らせ「First Changes & Server Schedule」（2026-11-04）', `${NEWS}1848557880479055`),
  helpWipe: o(
    'Kefir ヘルプ「What is the Federal Raid (Wipe)?」',
    'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/1346-what-is-the-federal-raid-wipe/',
  ),
  gamesgg: c(
    'games.gg「How to steal the Buletti at the Grand Hotel」（2026-12-12 更新）',
    'https://games.gg/rob-run/guides/how-to-steal-buletti-grand-hotel-rob-run/',
  ),
  tpose: c('T-Pose Gaming「ROB RUN Jammer」（2026-12-06 更新）', 'https://tposegaming.com/rob-run-jammer/'),
  deputy: c('Gaming Deputy「Rob Run: obtenir un jammer」（2026-11-20）', 'https://www.gamingdeputy.com/france/rob-run-obtenir-jammer/'),
  wiki: c('robrun-wiki.com「Jammer」（robrun.info のデータから）', 'https://robrun-wiki.com/en/wiki/gadgets/jammer/'),
  timesaver: c('timesaver.gg「ROB RUN Lambo Heist」（2026-12-08 更新）', 'https://timesaver.gg/blog/rob-run-lambo-heist'),
  colt: c('X の @ColttGG の投稿（2026-12-15・ジャマーを見つけた動画）', X_COLT),
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'jammer',
  section: 'guides',
  title: 'ROB RUN（ロブラン）のジャマーの入手場所と使い方｜ランボ（Buletti）の盗み方',
  summary: 'ジャマーは店で買えないエキゾチック。グランドホテルのロビーの操作盤に付けると、展示のランボ（Buletti）を盗める',
  description:
    'ROB RUN（ロブラン）の超レアアイテム「ジャマー（Jammer）」はどこで手に入るのか。銀行の金庫室で見つかった報告、出やすくなる条件、グランドホテルに展示されたランボ（Buletti Soltempra）を盗む手順、盗むと手に入るカギとスキンを、公式の情報と未確認の情報に分けて書いています。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  gameVersion: VERSION,
  image: `${IMG}/hero.webp`,
  ogImage: '/og/rob-run/jammer-cover.jpg',
  sources: Object.values(SRC),
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

type Basis = 'checked' | 'official' | 'community' | 'unknown';

/** 値の札（ルール6）。ゲーム内で確かめたら 'checked' にする */
function Tag({ b }: { b: Basis }) {
  const cls = 'inline-block shrink-0 whitespace-nowrap rounded-sm px-1.5 py-px text-[11px] leading-snug';
  if (b === 'checked') return <span className={`${cls} border border-lamp bg-lamp text-night-deep`}>確認済み</span>;
  if (b === 'official') return <span className={`${cls} border border-lamp text-lamp`}>公式</span>;
  if (b === 'unknown') return <span className={`${cls} border border-line text-fog-mute`}>不明</span>;
  return <span className={`${cls} border border-dashed border-line-strong text-fog-mute`}>コミュニティ情報・未確認</span>;
}

/** 出典へのリンク（短い名前） */
function S({ s, children }: { s: Source; children: React.ReactNode }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-fog-dim underline hover:text-fog">
      {children}
    </a>
  );
}

/** 運営者のスクショ */
function Shot({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="mt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${src}.webp`} alt={alt} width={1280} height={720} loading="lazy" className="w-full rounded border border-line" />
      {caption && <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>}
    </figure>
  );
}

const BULETTI = SHIPMENT_BY_ID.get('buletti_soltempra')!;
const LONGHORN_WILD = SHIPMENT_BY_ID.get('longhorn_wild')!;

/** ジャマーと Buletti の値の表。1行ずつ札と出典を付ける */
function FactTable() {
  const rows: {
    name: string;
    v: React.ReactNode;
    b: Basis;
    src?: React.ReactNode;
  }[] = [
    {
      name: 'Buletti を盗むのに要る',
      v: 'グランドホテルの Buletti を盗むにはジャマーが要る',
      b: 'official',
      src: <S s={SRC.newsFaq2}>公式・11月13日</S>,
    },
    {
      name: 'ジャマーのレア度',
      v: 'エキゾチック（Exotic）',
      b: 'community',
      src: <S s={SRC.gamesgg}>games.gg</S>,
    },
    {
      name: 'ジャマーの大きさ',
      v: '1×1 マス',
      b: 'community',
      src: <S s={SRC.gamesgg}>games.gg</S>,
    },
    {
      name: 'ジャマーの手に入れ方',
      v: '拾うだけ。店・Shipments の研究・Lenny の物々交換には無い',
      b: 'community',
      src: (
        <>
          <S s={SRC.gamesgg}>games.gg</S>・<S s={SRC.tpose}>T-Pose Gaming</S>
        </>
      ),
    },
    {
      name: '見つかった場所の報告',
      v: 'Looty Bay の銀行の金庫室の金庫（Mini Drill で開ける金庫）',
      b: 'community',
      src: (
        <>
          <S s={SRC.timesaver}>timesaver.gg</S>・<S s={SRC.gamesgg}>games.gg</S>
        </>
      ),
    },
    { name: '出る確率', v: '不明', b: 'unknown' },
    {
      name: '出やすくなる条件',
      v: '悪名（Notoriety）が高いほど出やすく、最大のときがいちばん出やすい',
      b: 'community',
      src: <S s={SRC.wiki}>robrun-wiki.com</S>,
    },
    {
      name: 'ジャマーの売値',
      v: `${money(64000)}（悪名レベル5で ${money(96000)} とされる。こちらは未確認）`,
      b: 'checked',
      src: (
        <>
          <span className="text-fog-mute">運営者が画面で確認・{SCREEN_CHECKED}・バージョン記録なし</span>・手がかり <S s={SRC.gamesgg}>games.gg</S>・<S s={SRC.tpose}>T-Pose Gaming</S>
        </>
      ),
    },
    { name: '使うとなくなるか', v: '不明', b: 'unknown' },
    {
      name: 'Buletti のカギの売値',
      v: money(4000000),
      b: 'checked',
      src: (
        <>
          <span className="text-fog-mute">運営者が画面で確認・{SCREEN_CHECKED}・バージョン記録なし</span>・手がかり <S s={SRC.gamesgg}>games.gg</S>
        </>
      ),
    },
    {
      name: 'Buletti を店で買うと',
      v: `研究 ${money(BULETTI.research)}・購入 ${money(BULETTI.price)}（先に ${LONGHORN_WILD.en} の研究が要る）`,
      b: 'checked',
      src: (
        <Link href="/rob-run/tools/shipments" className="text-fog-dim underline hover:text-fog">
          Shipments の費用
        </Link>
      ),
    },
    {
      name: 'Buletti の積み荷',
      v: '積み荷（Shipments の荷）は運べない',
      b: 'official',
      src: <S s={SRC.newsFirst}>公式・11月4日</S>,
    },
  ];
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">項目</th>
            <th className="px-2 py-2 font-normal">値</th>
            <th className="py-2 pl-2 font-normal">確かさ・出典</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line-soft align-top">
              <th className="py-2 pr-3 text-left font-normal text-fog">{r.name}</th>
              <td className="px-2 py-2 text-fog">{r.v}</td>
              <td className="py-2 pl-2">
                <span className="flex flex-col items-start gap-1">
                  <Tag b={r.b} />
                  {r.src && <span className="text-xs">{r.src}</span>}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 盗む手順。1段ずつ札を付ける */
function Steps() {
  const steps: { t: React.ReactNode; b: Basis }[] = [
    {
      t: (
        <>
          逃げる車を用意し、バッグに 2×2 の空きを作っておく。盗んだ Buletti はその場で乗れる車ではなく、カギとしてバッグに入るため（
          <S s={SRC.gamesgg}>games.gg</S>）。
        </>
      ),
      b: 'community',
    },
    {
      t: (
        <>
          サニービーチのグランドホテルに入り、ロビーの赤い丸い台に展示された Buletti を見つける。ホテルの場所は
          <Link href="/rob-run/tools/keys" className="mx-1 text-lamp underline">
            鍵と金庫の地図
          </Link>
          に印があります。
        </>
      ),
      b: 'checked',
    },
    {
      t: (
        <>
          台の横に操作盤（SECURITY SYSTEM・STATUS: PROTECTED）が立っている。近づくと「BULETTI SOLTEMPRA / Breach Console」と、赤い字で「Available to a
          Criminal」が出る。犯罪者（マスクを着けた状態）でないと使えない。マスクは画面下の BECOME A CRIMINAL のキー（初期は F）で着ける。
        </>
      ),
      b: 'checked',
    },
    {
      t: (
        <>
          Breach Console を選び、ジャマーを操作盤に付ける。Breach Console の横のかっこの数字は、持っているジャマーの数（運営者は持っていないので 0
          と出た）。付けるのに約3秒、そのあと破るのに最大で約1分かかる（
          <S s={SRC.gamesgg}>games.gg</S>）。
        </>
      ),
      b: 'community',
    },
    {
      t: (
        <>
          始めた時点で「Attention! Exhibition car is being stolen from the
          hotel!」と市内全体に知らされる。待っているあいだに警官がジャマーを外すと、盗みは失敗する（
          <S s={SRC.gamesgg}>games.gg</S>）。
        </>
      ),
      b: 'community',
    },
    {
      t: (
        <>
          破り終わったら車の前で「Steal」を長押し。カギがバッグに入り、「Attention! Exhibition car stolen!」と知らされる。あとは警察から逃げ切る（
          <S s={SRC.gamesgg}>games.gg</S>・<S s={SRC.tpose}>T-Pose Gaming</S>
          ）。
        </>
      ),
      b: 'community',
    },
  ];
  return (
    <>
      <ol className="mt-3 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-2">
            <span className="font-mono text-lamp">{i + 1}.</span>
            <span>
              {s.t}
              <span className="ml-2 align-middle">
                <Tag b={s.b} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-fog-mute">
        確認済みは、運営者がロビーで展示と操作盤を見て確かめた部分です（
        {VERIFIED}・バージョン {VERSION}
        ）。ジャマーを持っていないので、付けたあとは確かめていません。
      </p>
    </>
  );
}

/**
 * よくある質問（2026-12-18・SEO の見直し）。答えは本文に書いたことの要約だけ（新しい事実を足さない）。
 * 同じ問いと答えを FAQPage の構造化データにも入れる（ページに出している文と同じもの）
 */
const FAQ: { q: string; a: string }[] = [
  {
    q: 'ジャマーはどこで手に入りますか？',
    a: '店では買えず、拾うしかないとされています。見つかった報告が多いのは Looty Bay の銀行の金庫室の金庫（Mini Drill で開ける金庫）です。悪名（Notoriety）が高いほど出やすいとされていますが、確率は分かっていません（どれもコミュニティ情報・未確認）。',
  },
  {
    q: 'ジャマーは何に使いますか？',
    a: 'グランドホテルのロビーに展示された Buletti Soltempra（ランボ）を盗むのに使います。Kefir が 2026年11月13日の FAQ で、ジャマーはこの車を盗むのに要ると書いています（公式）。',
  },
  {
    q: 'ランボ（Buletti）を盗むと何がもらえますか？',
    a: 'Buletti Soltempra のカギ（2×2）がバッグに入り、実績「Gone in 60 Seconds」でスキン「Conductor Tuning」が手に入ります（カギの大きさと、実績・スキンの名前は運営者がゲームの画面で確認済み）。',
  },
  {
    q: 'ジャマーは売ってもいいですか？',
    a: 'フェンスでの売値は $64,000 ですが、盗める Buletti は店で買うと研究と購入で $12,000,000 かかります。使うつもりがあるなら売らないほうがいいです（値はどれも運営者がゲームの画面で確認済み）。',
  },
  {
    q: 'デコーダーやカードキーでジャマーの代わりになりますか？',
    a: 'ならないとされています。グランドホテルのカードキーで開くのは隠し倉庫で、展示の車とは別です（コミュニティ情報・未確認。隠し倉庫に大きな金庫が2つあるのは運営者が確かめています）。',
  },
];

function Faq() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <>
      <h2 id="faq" className={h2}>
        よくある質問
      </h2>
      <dl className="space-y-4">
        {FAQ.map((f) => (
          <div key={f.q}>
            <dt className="font-bold text-fog">{f.q}</dt>
            <dd className="mt-1">{f.a}</dd>
          </div>
        ))}
      </dl>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

/**
 * 記事の一番上の画像（2026-12-18）。運営者のスクショ（ロビーの Buletti）を横長に切り抜き、左下にジャマーのアイコンと
 * 「これを使うと、この車を盗める」の札を重ねる（スマホの幅では車が隠れるので、札は画像の下に出す）。札は夜の色の平らな箱（すりガラスやグラデーションにしない。ルール8）
 */
function Hero() {
  return (
    <figure className="mb-8">
      <div className="relative overflow-hidden rounded border border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/hero.webp`}
          alt="グランドホテルのロビーの赤い丸い台に飾られた、茶色の Buletti Soltempra"
          width={1280}
          height={578}
          className="block w-full"
        />
        <div className="flex items-center gap-3 border-t border-line bg-night-deep py-2 pr-4 pl-2 sm:absolute sm:bottom-4 sm:left-4 sm:rounded-sm sm:border sm:bg-night-deep/90">
          <div className="loot-mat rounded-sm border border-line p-1" data-rarity="exotic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={itemImage('jammer')} alt="ジャマーのアイコン" width={40} height={44} className="block h-9 w-auto sm:h-11" />
          </div>
          <p className="text-xs leading-snug sm:text-sm">
            <span className="block font-bold text-rarity-exotic">ジャマー（Jammer）</span>
            <span className="block text-fog">で、この Buletti を盗める</span>
          </p>
        </div>
      </div>
      <figcaption className="mt-1.5 text-xs text-fog-mute">
        グランドホテルのロビーに飾られた Buletti Soltempra（運営者のスクショ・{VERIFIED}）。{ITEM_IMAGE_CREDIT}
      </figcaption>
    </figure>
  );
}

function Body() {
  return (
    <>
      <Hero />
      <div className="rounded border border-line bg-night-deep p-4 text-sm leading-relaxed">
        <p className="font-bold text-fog">先に答え</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-line-strong">
          <li>ジャマー（Jammer）は、グランドホテルに展示された Buletti Soltempra を盗むための道具です。これは Kefir が公式に書いています。</li>
          <li>
            店では買えず、拾うしかない、とされています。見つかった報告が多いのは Looty Bay の銀行の金庫室の金庫です。確率は分かっていません。
            <a href="#video" className="ml-1 text-lamp underline">
              実際に見つけた人の動画を見る
            </a>
          </li>
          <li>
            ロビーの操作盤に付けて約1分守り切ると、ランボ（Buletti）のカギとスキンが手に入る、とされています。市内全体に知らされるので、警官が集まってきます。
          </li>
        </ul>
        <p className="mt-3 text-xs text-fog-mute">
          運営者はまだジャマーを手に入れていません。ロビーの展示と操作盤はゲーム内で見て確かめ、その部分を「確認済み」にしています（
          {VERIFIED}・バージョン {VERSION}
          ）。公式のお知らせに書かれていることには「公式」、ファンのサイトを手がかりにしたことには「コミュニティ情報・未確認」の札を付けています。
        </p>
      </div>

      <h2 id="about" className={h2}>
        ジャマーとは（何に使うアイテムか）
      </h2>
      <div className="mb-4 flex items-center gap-4">
        <div className="loot-mat rounded-sm border border-line p-2" data-rarity="exotic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={itemImage('jammer')} alt="ジャマー（Jammer）のアイコン。黒い小型の機械に赤と水色の画面" width={57} height={62} />
        </div>
        <p className="text-xs text-fog-mute">
          ジャマー（Jammer）。エキゾチック・1×1。
          <br />
          {ITEM_IMAGE_CREDIT}
        </p>
      </div>
      <p>
        ジャマーは、グランドホテルのロビーに飾られている車 Buletti Soltempra
        を盗むときに使うアイテムです。見た目から、日本のプレイヤーには「ランボルギーニ」「ランボ」と呼ばれることが多い車です（英語でも Lambo
        と呼ばれています）。Kefir は 11月13日の FAQ で、珍しい拾い物を知らずに売ってしまう人がいる例として「ジャマーはグランドホテルの Buletti
        を盗むのに要る」と書いています（
        <S s={SRC.newsFaq2}>公式・11月13日</S>
        ）。同じ答えの中で、品物の使い道をもっと分かりやすくし、間違って売れないようにする方法を考える、とも書いていました。
      </p>
      <p className="mt-3">
        つまり、ジャマーを拾ったらフェンスに売らないことです。売値は {money(64000)} ですが（運営者がゲームの画面で確認済み・{SCREEN_CHECKED}）、盗める Buletti
        のカギはその何十倍もの値で売れるとされています。
      </p>
      <FactTable />

      <h2 id="where" className={h2}>
        ジャマーの入手場所（どこで手に入る？）
      </h2>
      <p>
        ジャマーを売っている店は見つかっていません。Black Market の品物にも、Lenny のパソコンの Shipments（研究）の木にも無く、このサイトの
        <Link href="/rob-run/tools/shipments" className="mx-1 text-lamp underline">
          Shipments の費用
        </Link>
        にも載っていません。拾うしかない、というのがファンのサイトの共通の見方です。
      </p>
      <p className="mt-3">
        ただ、どこで拾えるかはサイトによって言うことが違います。games.gg
        は、金庫・戸棚・積み荷のどれからも出ることがあり、決まった場所は無いとし、Looty Bay の銀行の金庫室の金庫（Mini Drill
        で開ける金庫）から出た例を挙げています（
        <S s={SRC.gamesgg}>games.gg</S>）。T-Pose Gaming は、出た場所はまだ確かめられていないと書いています（
        <S s={SRC.tpose}>T-Pose Gaming</S>）。Gaming Deputy は、Kefir はジャマーの場所を公表していないと書いています（
        <S s={SRC.deputy}>Gaming Deputy</S>）。robrun-wiki.com は、robrun.info
        が読んだゲームのデータをもとに、拾い物からとても低い確率で出て、悪名（Notoriety）が最大のときがいちばん出やすい、としています（
        <S s={SRC.wiki}>robrun-wiki.com</S>）。
      </p>
      <p className="mt-3">
        いちばん具体的なのは、12月6日にプレイヤーが投稿した動画の報告です。銀行の金庫室を破って中の金庫を Mini Drill
        で開けたところ、その1つにジャマーが入っていた、というものです。そのときのアイテムの説明には「Allows stealing the exhibit at the Grand
        Hotel.」（グランドホテルの展示品を盗める）と書かれていたそうです（
        <S s={SRC.timesaver}>timesaver.gg</S>
        ・コミュニティ情報・未確認）。ほかの報告も銀行の金庫室のものが多いとされているので、狙うなら銀行の金庫室がいちばん当たりやすそうです。ただし、ほかの金庫から出ないとは言えません。
      </p>
      <p className="mt-3">
        確率の数字を出しているサイトはありませんでした。このサイトでは「拾い物から低い確率で出て、悪名が高いほど出やすい、銀行の金庫室で見つかった報告が多い。確率は不明」とします。金庫を開けるときの
        Mini Drill の本数は
        <Link href="/rob-run/tools/keys" className="mx-1 text-lamp underline">
          鍵と金庫の地図
        </Link>
        で建物ごとに数えています。
      </p>
      <p className="mt-3">
        グランドホテルのカードキーで入れる隠し倉庫は、ジャマーとは別の場所です。中には大きな金庫が2つあり、運営者がゲーム内で確かめています（確認済み・2026-12-16）。カードキーやデコーダー、USB
        ハッキングツールは、ジャマーの代わりにはならないとされています（
        <S s={SRC.gamesgg}>games.gg</S>・<S s={SRC.tpose}>T-Pose Gaming</S>）。
      </p>

      <h2 id="video" className={h2}>
        実際にジャマーを出した人の動画
      </h2>
      <p>
        Colt（@ColttGG）さんは
        12月15日に、銀行で相手を返り討ちにしたあとジャマーをもう1つ見つけた、悪名はレベル1だった、と投稿しています（コミュニティ情報・未確認）。悪名が低くても出ることはある、という例です。
      </p>
      <XPost
        url={X_COLT}
        author="@ColttGG"
        date="2026-12-15"
        note="ジャマーを見つけたときの動画。X の公式の埋め込みで、再生は X から読み込みます。"
      />

      <h2 id="steal" className={h2}>
        グランドホテルでランボ（Buletti）を盗む手順
      </h2>
      <Steps />
      <Shot
        src="console"
        alt="Buletti の台の横の操作盤。BULETTI SOLTEMPRA、Breach Console (0)、Available to a Criminal と出ている"
        caption="操作盤に近づいたところ。ジャマーを持っていないので Breach Console は (0)。マスクを着けていないと Available to a Criminal と赤く出ます。"
      />
      <p className="mt-4">
        市内全体に知らされるので、警官のプレイヤーが来ることを前提に動くほうがいいです。games.gg
        は、バッグを満たして逃げ道を決めてから始めるよう勧めています（
        <S s={SRC.gamesgg}>games.gg</S>
        ）。手配度（ウォンテッドのレベル）がいくつ上がるかは不明です。
      </p>

      <h2 id="reward" className={h2}>
        盗むと手に入るもの（Buletti のカギとスキン）
      </h2>
      <p>
        盗みに成功すると、Buletti Soltempra のカギ（2×2）がバッグに入ります。このカギが Buletti そのもので、売ると {money(4000000)} です（運営者がゲームの画面で確認済み・{SCREEN_CHECKED}。手がかり
        <S s={SRC.gamesgg}>games.gg</S>）。
      </p>
      <p className="mt-3">
        もう1つは Buletti のスキン（塗装）です。盗み終えると実績「Gone in 60 Seconds」が解け、レジェンダリーの塗装「Conductor
        Tuning」が手に入ります（実績と塗装の名前は運営者がゲームの画面で確認済み・{SCREEN_CHECKED}）。警官に止められた場合は手に入らない、とされています（
        <S s={SRC.gamesgg}>games.gg</S>・コミュニティ情報・未確認）。
      </p>
      <div className="mt-4 flex items-center gap-3 rounded border border-line p-3 text-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shipmentImage(BULETTI.id)} alt="" width={80} height={70} className="rounded-sm" />
        <p>
          店で買うなら、Shipments で {LONGHORN_WILD.en} の次に研究 {money(BULETTI.research)}、購入 {money(BULETTI.price)}{' '}
          です（運営者がゲームの画面で確認済み）。盗めばこの {money(BULETTI.research + BULETTI.price)} が浮く計算です。
        </p>
      </div>
      <p className="mt-4">
        robrun-wiki.com は、robrun.info をもとに、車はワイプまで自分のもので、塗装はずっと残る、としています（
        <S s={SRC.wiki}>robrun-wiki.com</S>
        ・コミュニティ情報・未確認）。公式のヘルプでは、服などの見た目はワイプで残るとされていますが（
        <S s={SRC.helpWipe}>公式のヘルプ</S>）、Buletti の塗装がそれに入るかは書かれていません。11月4日のアップデートで Buletti
        は積み荷を運べなくなったので、密輸の荷運びには使えません（
        <S s={SRC.newsFirst}>公式・11月4日</S>）。
      </p>

      <Faq />

      <h2 id="unknown" className={h2}>
        分かっていないこと
      </h2>
      <p>
        ジャマーがどの入れ物から、どれくらいの確率で出るか。使うとなくなるか。盗んだあとの手配度。塗装が本当にワイプのあとも残るか。この4つは、どのサイトにも確かな答えがありませんでした。ゲーム内で確かめたら、この記事に書き足します。
      </p>
    </>
  );
}

export const article: RobRunArticleModule = { meta, Body };
