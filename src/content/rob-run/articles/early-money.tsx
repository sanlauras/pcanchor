import Link from 'next/link';
import type { RobRunArticle, RobRunArticleModule } from '../articles';
import { ITEM_IMAGE_CREDIT } from '../collections';
import { SHIPMENT_BY_ID } from '../shipments';
import { MAP } from '../keys';
import { MINI_DRILL } from '@/lib/rob-run/keys';

/*
 * ガイド「序盤の金策」（2026-12-25 に下書き。検索で上位を取る計画の段階2の1本目）。
 * - 進め方・おすすめの場所・危ない場面は、運営者（そうし）の答え（2026-12-25）。「5分で10万ドル」は運営者の体感で、測った値ではない
 * - 運営者の言葉との対応: シールド回復 = Steel Plate（アーマープレート）、白アーマー = Light Body Armor、緑バック = Sports Bag、
 *   白ポーチ = Versatile Pouch（コモン）。街の装備店での値段は聞いていないので「不明」と書く（Black Market の値段と混ぜない）
 * - AK の $16,000 は運営者がゲーム内で見た値（2026-12-14。weapon-picks.tsx の ROOTY_BAY_AK と同じ）
 * - MIXED のソロのレベル5・警察の数は公式のお知らせ（solo-mode.tsx と同じ出典）
 * - 地図は運営者の動画のコマに店の名前を足したもの（scripts/make-early-money-shots.mjs）
 * - 検索向け（2026-12-25 に Google の候補と Yahoo! JAPAN の1ページ目を見た）: 「ロブラン お金稼ぎ方」「ロブラン 序盤金策」「rob run お金稼ぎ」
 *   「rob run ワイプダッシュ」「rob run 換金所 / 換金方法 / 換金場所」「rob run お金預ける」が候補に出たので、題・見出し・本文で答える
 * - 換金所の印と数・売値の上がり方は他サイトが手がかり（未確認）。印4つの位置は運営者の地図（MAP）に写っているとおり
 */

const CHECKED = '2026-12-25';
const IMG = '/rob-run/guides/early-money';
/** ルーティーベイの銃砲店での KL-545 の値段（運営者が見た日 2026-12-14） */
const CITY_AK = 16000;
/** 装備を買いに行く目安の額（運営者から） */
const GOAL = 100000;

const meta: RobRunArticle = {
  slug: 'early-money',
  section: 'guides',
  title: 'ROB RUN（ロブラン）序盤の金策と稼ぎ方｜ワイプ直後に10万ドル貯めて AK を買うまで',
  summary: '一人で MIXED に入り、宝石店かホテルへ。10万ドルで AK と防具をそろえる',
  description:
    'ROB RUN（ロブラン）の序盤の金策と稼ぎ方。ワイプ直後（ワイプダッシュ）に一人で MIXED の街へ入り、宝石店やホテルをあさって10万ドルを貯め、AK と防具を買うまでの順番です。換金所4か所の場所、デコーダーを集める鍵部屋の周回、大麻の収入が要る時期も書きました。',
  publishedAt: CHECKED,
  updatedAt: CHECKED,
  status: 'published',
  image: `${IMG}/map.webp`,
  ogImage: '/og/rob-run/early-money-cover.jpg',
  sources: [
    {
      title: '公式のお知らせ「Update」（2026-12-10）',
      url: 'https://store.steampowered.com/news/app/4262460/view/1851729137113431',
      checkedAt: '2026-12-10',
    },
    {
      title: '公式のお知らせ「Hotfix」（2026-12-11）',
      url: 'https://store.steampowered.com/news/app/4262460/view/1851729137119017',
      checkedAt: '2026-12-18',
    },
    {
      title: 'games.gg の ROB RUN ソロのガイド（換金所の印・MIXED のソロの売値）',
      url: 'https://games.gg/rob-run/guides/rob-run-solo-guide/',
      checkedAt: CHECKED,
      kind: 'community',
    },
    {
      title: 'robrunwikijp.com の街の地図（換金所の数）',
      url: 'https://robrunwikijp.com/city/',
      checkedAt: CHECKED,
      kind: 'community',
    },
  ],
};

const h2 = 'mt-12 mb-3 text-lg font-bold text-fog';
const link = 'mx-1 text-lamp underline';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** 確認済み・公式の札（ルール6） */
function Unverified() {
  return (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-line-strong px-1.5 py-px text-[11px] leading-snug text-fog-dim">
      コミュニティ情報・未確認
    </span>
  );
}

function Tag({ t }: { t: '確認済み' | '公式' }) {
  return (
    <span className="inline-block shrink-0 whitespace-nowrap rounded-sm border border-lamp bg-lamp px-1.5 py-px text-[11px] leading-snug text-night-deep">
      {t}
    </span>
  );
}

/** 10万ドルで買う物。値段は街の店のもの（Black Market の値段ではない） */
const BUY = [
  { id: 'kl545_m1', call: 'AK', where: '銃砲店', price: money(CITY_AK), note: '1丁と、弾も一緒に' },
  { id: 'vest1_m1', call: '白アーマー', where: '装備店', price: '不明', note: '' },
  { id: 'backpack_2', call: '緑バッグ', where: '装備店', price: '不明', note: '' },
  { id: 'belt_1', call: '白ポーチ', where: '装備店', price: '不明', note: '' },
  { id: 'armor_plate_1', call: 'シールドの回復', where: '装備店', price: '不明', note: '3つくらい' },
].map((b) => ({ ...b, item: SHIPMENT_BY_ID.get(b.id)! }));

const ROOM = SHIPMENT_BY_ID.get('narco_farm_1')!;
const TABLE = SHIPMENT_BY_ID.get('cargo_charge_workbench_garden_bed')!;
const LAMBO = SHIPMENT_BY_ID.get('buletti_soltempra')!;
const HELIPAD = SHIPMENT_BY_ID.get('helicopter_garage_1')!;

function Body() {
  return (
    <div className="text-[15px] leading-[1.9] text-fog-dim">
      <p>
        ワイプ直後の金策（ワイプダッシュ）は、一人で MIXED の街に入り、いちばん近い建物からあさるのが早いです。おすすめは宝石店とホテル。私の感覚では5分で10万ドルくらい貯まるので、そのお金で AK と防具を買います。
      </p>
      <p className="mt-3">
        5分というのは時計で測った値ではなく、何度もやってきた中での目安です。着いた場所やほかのプレイヤーの数で変わります。
      </p>

      <h2 id="mixed" className={h2}>
        一人で MIXED に入る
      </h2>
      <p>
        一人で MIXED に入ると、悪名（Notoriety）がレベル5から始まります <Tag t="公式" />。悪名が高いほど換金所の買取が上がり、レベル5では品物が50%増しになるとされています <Unverified />。同じ物を盗んでも、一人で MIXED に入ったほうが高く売れるわけです。SOLO の街にはこのボーナスがありません。警察は MIXED が4人、SOLO が3人で、1人しか違わないので、最初の金策ならボーナスのある MIXED を選びます。切り替え方は
        <Link href="/rob-run/news/solo-mode" className={link}>
          SOLO と MIXED の記事
        </Link>
        に画面付きで載せています。
      </p>

      <h2 id="where" className={h2}>
        序盤の稼ぎ方: 最初にあさるのは宝石店とホテル
      </h2>
      <p>
        ワイプの直後は警察もほかの人も装備が弱いので、正直どこに入っても何とかなります。遠くの良い場所を目指すより、近い建物にすぐ入ってください。選べるなら宝石店かホテルです。
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/map.webp`}
          alt="ROB RUN の Looty Bay、サニービーチの地図。宝石店、グランドホテル、リーフホテル、シーズンズホテル、装備店、銃砲店の位置"
          width={1280}
          height={720}
          className="h-auto w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">
          サニービーチの地図（2026-12-23・バージョン 0.7.4.4087）。黄色があさる所、黒が買い物をする所です。店の名前はこのサイトで書き足しました。
        </figcaption>
      </figure>
      <p className="mt-4">
        サニービーチなら、宝石店もホテル3軒も、そのあと買い物をする銃砲店と装備店も、同じ地区に固まっています。宝石店には鍵も金庫も無く、ショーケースと棚の品を取るだけなので、手ぶらの序盤に向いています。ダウンタウンにも宝石店・銃砲店・装備店が1軒ずつあります。
      </p>
      <p className="mt-3">
        何を持って帰るか迷ったら、
        <Link href="/rob-run/items/valuables" className={link}>
          アイテムの売値一覧
        </Link>
        で1マスあたりの値段を見てください。
      </p>

      <h2 id="sell" className={h2}>
        換金所の場所と、お金の預け方
      </h2>
      <p>
        盗んだ品は換金所（故買屋・Fence）で売ってお金にします。地図の緑の「$」の印が換金所で <Unverified />
        、Looty Bay に4か所あります。ロレイン・ヒルズの東の浜、サニービーチの南の浜、ダウンタウンに2か所です。
      </p>
      <figure className="mt-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={MAP.src}
          alt="ROB RUN の Looty Bay の地図。換金所を表す緑の $ の印が、ロレイン・ヒルズの東、サニービーチの南、ダウンタウンの2か所にある"
          width={MAP.width}
          height={MAP.height}
          loading="lazy"
          className="h-auto w-full rounded border border-line"
        />
        <figcaption className="mt-1.5 text-xs text-fog-mute">Looty Bay の全体の地図。緑の「$」が4つあります。</figcaption>
      </figure>
      <p className="mt-4">
        お金を口座に預けるには、先に銀行で口座を開きます。開くのに現金が $5,000 要ります。手順は
        <Link href="/rob-run/guides/bank-account" className={link}>
          銀行口座の作り方
        </Link>
        に画面付きで書きました。家を建てたあとは、
        <Link href="/rob-run/guides/laundering" className={link}>
          家のデスクでお金を洗って
        </Link>
        口座に入れることもできます。
      </p>

      <h2 id="buy" className={h2}>
        {money(GOAL)} 貯まったら買う物
      </h2>
      <p>
        シビリアンの状態で、銃砲店と装備店へ行きます <Tag t="確認済み" />。買うのは次の5つです。
      </p>
      <ul className="mt-4 divide-y divide-line-soft border-y border-line">
        {BUY.map((b) => (
          <li key={b.id} className="flex items-center gap-3 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/rob-run/shipments/${b.id}.webp`} alt="" width={56} height={40} loading="lazy" className="h-10 w-14 shrink-0 object-contain" />
            <div className="min-w-0 flex-1 leading-snug">
              <p className="font-bold text-fog">
                {b.call}
                {b.note && <span className="ml-2 text-xs font-normal text-fog-dim">{b.note}</span>}
              </p>
              <p className="mt-0.5 text-xs text-fog-mute">
                {b.item.en}・{b.where}
              </p>
            </div>
            <p className="shrink-0 font-mono text-sm text-fog">{b.price}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-fog-mute">
        値段は街の店のもの。AK は2026-12-14に見た値で、弾の値段は入っていません。装備店の値段はまだ控えていないので「不明」にしています。{ITEM_IMAGE_CREDIT}
      </p>
      <p className="mt-4">
        AK を最初に買う理由は
        <Link href="/rob-run/guides/weapon-picks" className={link}>
          武器の選び方
        </Link>
        に書きました。研究を待たずに持てるアサルトライフルで、ワイプの直後ならまず撃ち負けません。
      </p>

      <h2 id="danger" className={h2}>
        数時間たったら換金所の待ち伏せに注意
      </h2>
      <p>
        気をつけるのは、ワイプから数時間たったころです。換金所の近くに隠れて、売りに来た人を狙うプレイヤーが出てきます。荷物がいちばん多いときに襲われるので、着いてすぐ中に入らず、まわりを見てからにしてください。
      </p>
      <p className="mt-3">
        もう1つは警察です。1人なら撃ち合えても、何人かでまとまって来られるとやられます。囲まれる前に、持っている分だけで引き上げます。装備を失って立て直したいときは、自分が
        <Link href="/rob-run/guides/police" className={link}>
          警察になる
        </Link>
        のも手です。
      </p>

      <h2 id="decoder" className={h2}>
        デコーダーの入手は、装備をそろえてから鍵部屋で
      </h2>
      <p>
        ほかの人の拠点に入るためのデコーダーは、紫と金の鍵の部屋にある、Mini Drill で開ける金庫から出やすいです。だから AK を買ったあとは、鍵を集めて部屋を回るのがおすすめです。
      </p>
      <p className="mt-3">
        Mini Drill は研究に {money(MINI_DRILL.research)}、1本 {money(MINI_DRILL.price)}{' '}
        かかります。用意できるまでは、出た鍵を売らずに取っておきます。どの鍵でどの部屋が開くか、金庫がいくつあるかは
        <Link href="/rob-run/tools/keys" className={link}>
          鍵と金庫の地図
        </Link>
        、拠点を落とすのに何個要るかは
        <Link href="/rob-run/tools/decoder" className={link}>
          デコーダー計算
        </Link>
        で分かります。
      </p>

      <h2 id="weed" className={h2}>
        ランボやヘリを買うなら大麻が要る
      </h2>
      <p>
        レベル3までは、ここまでの普通の強盗で進められます。その先のランボやヘリになると額が違い、ほとんどの場合、大麻の収入が無いと届きません。ランボ（Buletti Soltempra）は研究に{' '}
        {money(LAMBO.research)}、購入に {money(LAMBO.price)}。ヘリを置くヘリポートだけでも、研究 {money(HELIPAD.research)}、購入{' '}
        {money(HELIPAD.price)} です。
      </p>
      <p className="mt-3">
        大麻は、栽培室（Grow Room・研究 {money(ROOM.research)}・購入 {money(ROOM.price)}）と栽培台（Grow Table・研究{' '}
        {money(TABLE.research)}・購入 {money(TABLE.price)}）をそろえて育てます。育つ時間は
        <Link href="/rob-run/tools/grow" className={link}>
          大麻タイマー
        </Link>
        、研究の順番は
        <Link href="/rob-run/tools/shipments" className={link}>
          Shipments の研究の木
        </Link>
        で確かめられます。
      </p>

      <p className="mt-10 text-xs text-fog-mute">
        場所の選び方・買う物・危ない場面は、運営者が遊んできた経験で書いています（{CHECKED}
        ）。次のワイプの日時は
        <Link href="/rob-run/tools/wipe" className={link}>
          ワイプのページ
        </Link>
        にあります。
      </p>
    </div>
  );
}

export const article: RobRunArticleModule = { meta, Body };
