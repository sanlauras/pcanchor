import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { ITEM_IMAGE_CREDIT } from '../collections';
import type { Source } from '../facts';
import { SHIPMENT_BY_ID } from '../shipments';

/*
 * ガイド「警察のなり方」（2026-12-26 に下書き。検索で上位を取る計画の段階2の4本目）。
 * - 確認済み（運営者の答えとスクショ 2026-12-26・バージョン 0.7.4.4091）: 市民で受付の Start Duty・なれないのは満員のときだけ・30分くらいで街を出る時間が来る・
 *   End Duty でやめる・Get Salary で押収品と現金・Badge Stash に入れて使い倒されると無くなる・バッジ無しは無改造の緑のサブマシンガン・
 *   元の持ち物は無くならない・倒した犯人を逮捕できる・橋の近くで Block Road・賄賂は $10,000 きざみで最大 $200,000・緑15個で紫に交換
 * - 公式: 警察の人数（MIXED 4人・SOLO 3人）、応援の呼び出し、自首と賄賂の決まり
 * - 未確認: 報酬の額と割合、給料の上限、バッジごとの装備、違反点（robrunwikijp.com。2026-11-27 時点のデータ）
 * - 30分くらいで街を出る時間が来るのは、警察だけではない（運営者 2026-12-26）
 * - 逮捕のスクショは載せない（ユーザー決定 2026-12-26）
 * - 検索向け（2026-12-26 の Google の候補）: 警察 なり方／なれない／できない／人数／何人／装備／バッジ／やり方、逮捕、賄賂
 */

const CHECKED = '2026-12-26';
const VERSION = '0.7.4.4091';
const IMG = '/rob-run/guides/police';
const HELP = 'https://kefirgames.helpshift.com/hc/en/14-rob-run/faq/';

const o = (title: string, url: string, checkedAt = CHECKED): Source => ({ title, url, checkedAt });

const SRC = {
  helpCop: o('Kefir ヘルプ「How do I become a cop?」', `${HELP}1351-how-do-i-become-a-cop/`),
  helpSurrender: o('Kefir ヘルプ「Why surrender to the cops?」', `${HELP}1352-why-surrender-to-the-cops/`),
  helpBribe: o('Kefir ヘルプ「Why pay a bribe?」', `${HELP}1353-why-pay-a-bribe/`),
  solo: o('Steam のお知らせ「Update」（2026-12-10）', 'https://store.steampowered.com/news/app/4262460/view/1851729137113431', '2026-12-10'),
  hotfix: o('Steam のお知らせ「Hotfix」（2026-12-11）', 'https://store.steampowered.com/news/app/4262460/view/1851729137119017', '2026-12-18'),
  jp: { ...o('robrunwikijp.com「Police, arrest and bribes」', 'https://robrunwikijp.com/en/mechanics/police/'), kind: 'community' },
} satisfies Record<string, Source>;

const meta: RobRunArticle = {
  slug: 'police',
  section: 'guides',
  title: 'ROB RUN（ロブラン）警察のなり方｜なれない理由と人数、装備・バッジ・給料の受け取り方',
  summary: '市民のまま警察署の受付で Start Duty。なれないのは満員のとき。給料は Get Salary で受け取る',
  description:
    'ROB RUN（ロブラン）で警察になるには、市民のまま警察署の受付で Start Duty を押します。警察になれない理由と1つの街の人数、警察署の場所、やめ方、給料の受け取り方、装備とバッジの使い方、逮捕と Block Road のやり方を、実際の画面で説明します。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/duty.webp`,
  ogImage: '/og/rob-run/police-cover.jpg',
  sources: [SRC.helpCop, SRC.helpSurrender, SRC.helpBribe, SRC.solo, SRC.hotfix, SRC.jp],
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

function Shot({ file, w, h, alt, caption }: { file: string; w: number; h: number; alt: string; caption: string }) {
  return (
    <figure className="mt-4" style={{ maxWidth: w }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/${file}.webp`} alt={alt} width={w} height={h} className="h-auto w-full rounded border border-line" />
      <figcaption className="mt-1.5 text-xs text-fog-mute">{caption}</figcaption>
    </figure>
  );
}

/** 装備は robrunwikijp.com の表（未確認） */
const BADGES = [
  { id: 'police_badge_1', call: '緑・巡査部長', gear: 'CB45 Mk3 か Harris 500 Mk2、Medium Body Armor' },
  { id: 'police_badge_2', call: '紫・警部補', gear: 'RC 5.56 Mk2、Assault Body Armor' },
  { id: 'police_badge_3', call: '金・警部', gear: 'AP Scalar Mk2、Heavy Body Armor' },
].map((x) => ({ ...x, item: SHIPMENT_BY_ID.get(x.id)! }));

const GREEN_NEEDED = 15;

/** 報酬（未確認）: [したこと, 基本の額, 持ち物に応じて足される割合] */
const PAY = [
  ['犯人を逮捕', 9_000, '25%'],
  ['指名手配の犯人を逮捕', 15_000, '30%'],
  ['犯人を倒す', 2_000, '4%'],
  ['指名手配の犯人を倒す', 5_000, '5%'],
] as const;

function Body() {
  const [green, purple] = BADGES;
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <p>
        警察になるには、市民（シビリアン）の状態で Looty Bay の警察署に入り、受付の Ramesses の前で Start Duty を押します。押してもなれないのは、その街の警察が満員のときです。
      </p>
      <Shot
        file="duty"
        w={1240}
        h={698}
        alt="ROB RUN の警察署の受付。Ramesses のメニューに Start Duty、Select Equipment、Get Salary、Badge Stash、Speak が並ぶ"
        caption={`警察署の受付。Start Duty を選ぶと警察になります（${CHECKED}・バージョン ${VERSION}）。`}
      />

      <h2 id="how" className={h2}>警察のなり方</h2>
      <p>警察署は、Looty Bay の真ん中の島（PALMSIDE）にあります。地図では青い建物の印です。</p>
      <Shot
        file="map"
        w={1280}
        h={720}
        alt="Looty Bay の地図。真ん中の島の PALMSIDE にある青い建物の印が警察署"
        caption="警察署の場所。「警察署」の札はこのサイトで足しました。"
      />
      <p className="mt-4">
        <Tag t="確認済み" /> 正面の階段から入ると、奥の窓口に Ramesses というひげの警官がいます。前に立って Start Duty を選べば、その場で警察になります。クリミナルになっている人は、先に市民に戻ってから行ってください。
      </p>
      <Shot file="entrance" w={1240} h={698} alt="警察署の正面入口。階段の上に開いた扉がある" caption="警察署の正面。階段を上がって中へ入ります。" />

      <h2 id="full" className={h2}>警察になれない理由と、1つの街の人数</h2>
      <p>
        <Tag t="確認済み" /> 市民なのに警察になれないなら、理由は満員です。1つの街で警察になれる人数は、MIXED で4人（<S s={SRC.hotfix}>公式・12月11日</S>）、SOLO で3人（<S s={SRC.solo}>公式・12月10日</S>）までです。
      </p>
      <p className="mt-3">
        受付の前で空くのを待っている人がほかにもいたら、そこで粘るより、待っている人がいない街に入り直すほうが早いです。街の選び方は
        <Link href="/rob-run/guides/change-server" className={link}>
          サーバーの変え方
        </Link>
        に書きました。
      </p>
      <p className="mt-3">
        <Tag t="公式" /> 警察の人手が足りないときは、街に応援の呼び出しが出ることもあります。それに応じると、ふだんより良い装備をもらえて、しばらく給料も上がります（<S s={SRC.helpCop}>公式のヘルプ</S>）。
      </p>

      <h2 id="quit" className={h2}>警察でいられる時間とやめ方</h2>
      <p>
        <Tag t="確認済み" /> 30分くらい続けると、Looty Bay から出ないといけない時間が来るので、そこで終わりです。この時間は警察だけのものではなく、強盗で街に入ったときも同じように来ます。途中でやめたいときは End Duty を押します。
      </p>

      <h2 id="worth" className={h2}>警察は稼げる？</h2>
      <p>
        正直に言うと、強盗のほうが稼げます。それでも警察をやる理由は、失う物が無いことです。警察の間に倒されても、自分が元から持っていた物は無くなりません（確認済み）。手持ちを賭けずに撃ち合いたい日や、強盗で負けが続いて装備が残っていないときに向いています。
      </p>
      <p className="mt-3">
        お金を貯めるのが目的なら、
        <Link href="/rob-run/guides/early-money" className={link}>
          序盤の金策
        </Link>
        を見てください。
      </p>

      <h2 id="pay" className={h2}>報酬と給料の受け取り方</h2>
      <p>
        <Tag t="確認済み" /> 働いた分の給料は、警察署の受付で Get Salary を押すと受け取れます。中身は現金だけでなく、押収品も入っています。
      </p>
      <Shot file="salary" w={680} h={383} alt="Ramesses のメニューで Get Salary を選んでいるところ" caption="給料は同じ受付の Get Salary から。写真は警察になる前なので、灰色になっています。" />
      <p className="mt-4">
        犯人を捕まえたときの額は、相手が持っていた物で変わります。何も持っていない相手だと、基本の額だけです。
      </p>
      <table className="mt-4 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fog-mute">
            <th className="py-2 pr-3 font-normal">したこと</th>
            <th className="py-2 pr-3 font-normal">基本の額</th>
            <th className="py-2 font-normal">相手の装備の額から</th>
          </tr>
        </thead>
        <tbody>
          {PAY.map(([what, base, rate]) => (
            <tr key={what} className="border-b border-line-soft">
              <th className="py-2.5 pr-3 font-normal text-fog">{what}</th>
              <td className="py-2.5 pr-3 font-mono">{money(base)}</td>
              <td className="py-2.5 font-mono">+{rate}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fog-mute">
        <Tag t="コミュニティ情報・未確認" /> <S s={SRC.jp}>robrunwikijp.com</S> の値です（11月27日時点のデータ）。給料は {money(1_000_000)} までしかたまらない、とも書かれています。
      </p>
      <p className="mt-4">
        <Tag t="確認済み" /> 逮捕した相手から賄賂を持ちかけられることもあります。額は {money(10_000)} きざみで、最大 {money(200_000)} です。受け取ると、相手はバッグの中身を失わずに済みます（<S s={SRC.helpBribe}>公式のヘルプ</S>）。
      </p>

      <h2 id="badge" className={h2}>警察の装備とバッジ</h2>
      <p>
        <Tag t="確認済み" /> バッジが無いと、無料の装備で始まります。武器は、何も付いていない緑のサブマシンガンです。もっと良い装備で出るには、バッジを受付の Badge Stash に入れて使います。バッジは倒されると無くなります。
      </p>
      <Shot file="stash" w={680} h={383} alt="Ramesses のメニューで Badge Stash を選んでいるところ" caption="バッジを入れるのは Badge Stash。警察になる前でも開けます。" />
      <ul className="mt-5 divide-y divide-line-soft border-y border-line">
        {BADGES.map((x) => (
          <li key={x.id} className="flex items-center gap-3 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/rob-run/shipments/${x.id}.webp`} alt="" width={56} height={40} loading="lazy" className="h-10 w-14 shrink-0 object-contain" />
            <div className="min-w-0 flex-1 leading-snug">
              <p className="font-bold text-fog">
                {x.call} <span className="text-xs font-normal text-fog-mute">{x.item.en}</span>
              </p>
              <p className="mt-1 text-xs">
                研究 {money(x.item.research)}・購入 {money(x.item.price)}
              </p>
              <p className="mt-1 text-xs text-fog-mute">装備（未確認）: {x.gear}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fog-mute">
        装備の中身は <S s={SRC.jp}>robrunwikijp.com</S> の表によるもので、ゲーム内では確かめていません。研究と値段の一覧は
        <Link href="/rob-run/tools/shipments" className={link}>
          Shipments の費用
        </Link>
        にあります。{ITEM_IMAGE_CREDIT}
      </p>

      <h2 id="trade" className={h2}>緑のバッジ15個を紫に換える</h2>
      <p>
        <Tag t="確認済み" /> 警察の給料には、緑のバッジがよく入っています。これを{GREEN_NEEDED}個ためると、Lenny のモーテルの Suspicious Door で紫のバッジ1個と交換できます。
      </p>
      <Shot
        file="barter"
        w={1090}
        h={613}
        alt="モーテルの Suspicious Door の交換画面。Sergeant's Badge 15個で Lieutenant's Badge 1個"
        caption={`Suspicious Door の交換。緑15個で紫1個です（${CHECKED}・バージョン ${VERSION}）。`}
      />
      <p className="mt-4">
        交換に出すのは、給料でもらった緑だけにしておきます。緑を{GREEN_NEEDED}個買うと {money(green.item.price * GREEN_NEEDED)} かかり、紫を1個買う {money(purple.item.price)} の3倍になるからです。ただし紫を買うには、先に {money(purple.item.research)} の研究が要ります。研究をしていないうちに紫を使えるのが、この交換の良いところです。
      </p>

      <h2 id="arrest" className={h2}>逮捕と Block Road のやり方</h2>
      <p>
        <Tag t="確認済み" /> 倒したクリミナルに近づくと Arrest が出て、逮捕できます。
      </p>
      <p className="mt-3">
        <Tag t="公式" /> 相手が自分から降参することもあります。降参した側はバッグの中身を没収されますが、身に着けた装備は残ります（<S s={SRC.helpSurrender}>公式のヘルプ</S>）。
      </p>
      <p className="mt-3">
        <Tag t="確認済み" /> 橋の近くに行くと Block Road ができるようになります。設定で割り当てたキーを押すと、道をふさげます。犯人は盗んだ物を持って街の外へ出たいので、車で追い回すより、先に橋へ回ってふさぐほうが止めやすいです。逃げる側から見た橋の話は
        <Link href="/rob-run/guides/beginner#escape" className={link}>
          初心者の始め方
        </Link>
        に書きました。
      </p>
      <p className="mt-3">
        私は警察をやっていて、罰を受けたことはありません。ただ、市民や仲間の警察を撃つと違反の点がたまり、20点で警察署に90秒拘束されると書いているサイトもあります（<S s={SRC.jp}>robrunwikijp.com</S>・未確認）。
      </p>

      <h2 id="station" className={h2}>警察署の鍵部屋: 証拠品室と武器庫</h2>
      <p>
        警察署には、強盗をする側が鍵で開ける部屋が2つあります。金のカードキーで入る証拠品室と、ID カードで入る武器庫です。
      </p>
      <p className="mt-3">
        <Tag t="コミュニティ情報・未確認" /> 証拠品室の中には金庫が3つあります。武器庫の ID カードは拾えず、証拠品20個との交換で手に入れるとされています。ほかの建物の鍵とあわせて、
        <Link href="/rob-run/tools/keys" className={link}>
          鍵と金庫の地図
        </Link>
        で場所を見られます。
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
