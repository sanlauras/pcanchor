import type { Metadata } from 'next';
import Link from 'next/link';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { WeaponsTable } from '@/components/rob-run/WeaponsTable';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import {
  dps,
  emptySeconds,
  HEAD_MULTIPLIER,
  PELLETS_SOURCE,
  PRICE_SOURCE,
  SHOTGUN_PELLETS,
  sustainedDps,
  WEAPON_BY_ID,
  WEAPON_FAMILIES,
  WEAPONS,
  WEAPONS_SOURCE,
  OPERATOR_CHECK,
} from '@/content/rob-run/weapons';
import { lastUpdated } from '@/lib/changelog';
import { datasetJsonLd, pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

const PATH = '/rob-run/items/weapons';
const DESCRIPTION = `ROB RUN（ロブラン）の武器${WEAPONS.length}丁（Mk2・Mk3 を含む）を、DPS・リロード込み DPS・1発のダメージ・連射・装弾数・ワンマガのダメージ・リロード・のぞく速度・取り出す時間・全ダメージ距離・大きさ・値段で並べ替えて比べられる表です。値ごとに出典と確認日を載せています。`;

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN 武器一覧と性能比較表｜DPS・ダメージ・連射・装弾数・リロード・値段',
  description: DESCRIPTION,
  path: PATH,
  image: { url: '/og/rob-run/weapons.jpg', alt: 'ROB RUN 武器一覧と性能比較表' },
});

/** 構造化データ（Dataset。2026-12-14）。variableMeasured は表に実際にある列だけ */
const DATASET = datasetJsonLd({
  name: 'ROB RUN 武器の性能比較表',
  description: DESCRIPTION,
  path: PATH,
  dateModified: lastUpdated(PATH),
  variables: [
    'DPS',
    'リロード込み DPS',
    '1発のダメージ',
    '連射',
    '装弾数',
    'ワンマガのダメージ',
    'リロード',
    'のぞく速度',
    '取り出す時間',
    '全ダメージ距離',
    '大きさ',
    '値段',
  ],
});

/*
 * 武器の性能比較表（2026-12-14）。データは src/content/rob-run/weapons.ts（コミュニティ情報・未確認）。
 * 説明文はこのサイトで書いたもの（CLAUDE.md ルール6）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';
const link = 'text-fog-dim underline hover:text-fog';
const kl1 = WEAPON_BY_ID.get('kl545_m1')!;
const kl3 = WEAPON_BY_ID.get('kl545_m3')!;
const ap = WEAPON_BY_ID.get('apscalar_m1')!;
const rc = WEAPON_BY_ID.get('rc556_m1')!;
const pistolSize = WEAPON_BY_ID.get('dp9_m1')!.extra.size.replace('x', '×');
const rifleSize = WEAPON_BY_ID.get('rc556_m1')!.extra.size.replace('x', '×');

export default function WeaponsPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/items', label: 'アイテム' },
          { href: '/rob-run/items/weapons', label: '武器の性能比較表' },
        ]}
        extra={[DATASET]}
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の武器一覧と性能比較表</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          ROB RUN の武器{WEAPON_FAMILIES.length}種類を1行ずつ並べました（Mk2・Mk3 を入れると{WEAPONS.length}
          丁）。表の左上の Mk1・Mk2・Mk3 で、どの Mk の数字を並べるかを切り替えられます。最初は DPS（1秒あたりのダメージ）の高い順で、見出しを押すと並べ替えられます。名前の下の色はレア度です。
        </p>
        <p className="mt-2 max-w-[66ch] text-xs leading-relaxed text-fog-mute">
          ダメージ・連射・装弾数・リロード・大きさ・値段は、運営者がゲーム内の画面で見て確かめた値です（確認済み・確認日 {OPERATOR_CHECK.date}
          ・ゲームのバージョンは記録なし）。構える・取り出す秒数、速いリロード、距離のように画面に出ない値は、ほかのサイトを手がかりにした未確認の値です。右端の「一部確認済み」を押すと、値ごとの状態と出典が開きます。
        </p>
      </header>

      <WeaponsTable />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>数字の見方</h2>
          <p>
            DPS はこのサイトで計算した値で、1発のダメージ × 連射（1分あたりの発数）÷ 60
            です。撃ち続けて全部当たったときの理屈の上の値なので、リロードの時間、外れた弾、距離でダメージが落ちる分は入っていません。撃ち合いの長さはマガジンの大きさでも変わるので、リロードまで入れた「リロード込み DPS」も並べています（下で説明します）。
          </p>
          <p className="mt-3">
            ショットガンのダメージは1粒の値です。1発で飛ぶ粒は{SHOTGUN_PELLETS}
            粒とされていて（こちらも未確認）、DPS は全部の粒が当たった場合で出しています。少し離れると粒が散って当たる数が減るので、近い距離での値と考えてください。
          </p>
          <p className="mt-3">
            頭に当たったときは、どの武器もダメージが{HEAD_MULTIPLIER}倍とされています（未確認）。DPS の下の「頭」は、頭に当て続けたときの DPS で、DPS の{HEAD_MULTIPLIER}倍です。「距離」は全ダメージが届く距離で、それより遠いとダメージが落ちます。出典に単位が書かれていないので、数字は比べるためだけに使ってください。
          </p>
          <p className="mt-3">
            右端の「一部確認済み」から開く欄の「速いリロード」は、出典で速いリロードとされている秒数です。どういうときに速くなるのかは出典に書かれていません。Harris 500 と ORDR-12
            のリロードは 0.35 秒とされていますが、これが1発込める時間なのか全部込める時間なのかは出典に書かれていません。
          </p>
          <p className="mt-3">
            「リロード込み DPS」は、ワンマガのダメージを「撃ち切るまでの秒 ＋ リロードの秒」で割った値で、長い撃ち合いではこちらに近くなります。たとえば AP Scalar（Vector）は DPS {dps(ap)} ですが、{emptySeconds(ap)} 秒で撃ち切るので、リロード込みでは {sustainedDps(ap)} になります（RC 5.56 は DPS {dps(rc)}、リロード込み {sustainedDps(rc)}）。リロードはふつうの秒で計算していて、「速い」ほうは使っていません。Harris 500 と ORDR-12 は上に書いた理由で出していません。「ワンマガのダメージ」はマガジン1本を全部当てたときのダメージで、リロードせずに相手を倒し切れるかの目安になります。
          </p>
          <p className="mt-3">
            「のぞく速度」は、手に持った武器で照準をのぞき込むまでの秒です。「取り出す」は、ほかの武器からその武器に持ち替えるまでの秒です。どちらも出会いがしらの撃ち合いで差が出ます。「大きさ」はバッグの中で取るマス（横×縦）で、ピストルの {pistolSize} とライフルの {rifleSize} では、持ち帰る品を入れられる場所がそれだけ変わります。
          </p>
        </section>

        <section>
          <h2 className={h2}>Mk2・Mk3 で変わるところ</h2>
          <p>
            出典の値では、Mk3 で装弾数と全ダメージ距離が伸びます（たとえば KL-545（AK）は {kl1.stats.magazine}発→{kl3.stats.magazine}
            発）。Mk2
            はこの表の数字では Mk1 とほぼ同じで、違いは距離によるダメージの落ち方のほうにあるようです。落ち方の段階は出典の書き方の意味を読み取れなかったので、この表には入れていません。
          </p>
          <p className="mt-3">
            Mk2・Mk3 は Lenny のパソコン（Shipments）で、1つ前の型を研究してから研究できます。値段の下の「研究」がその研究費、「ティア」が売っている店のティアです。研究の順番と合計の費用は{' '}
            <Link href="/rob-run/tools/shipments" className={link}>
              Shipments 計画ツール
            </Link>
            で確かめられます。LM 249 と PDW90 は店で買えず、拾うか警察署の武器庫で手に入れるものとされています。
          </p>
        </section>

        <section>
          <h2 className={h2}>武器は修理できる？</h2>
          <p>
            今は修理できません（公式・2026年11月13日の FAQ）。耐久は最初が3で、死ぬと1減り、0
            になると壊れて撃てなくなります（確認済み）。修理は今後のアップデートで足す予定とされていますが、日付は出ていません。ファイルから見つかった作業台の画像は
            <Link href="/rob-run/news/weapon-table-leak" className={`mx-1 ${link}`}>
              Weapons Table のリークの記事
            </Link>
            にまとめています。
          </p>
        </section>

        <RelatedLinks from="/rob-run/items/weapons" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            <li>
              ダメージ・連射・装弾数・距離・リロード・のぞく速度・取り出す時間・大きさ・射撃の形・弾・レア度の手がかり:{' '}
              <a href={WEAPONS_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {WEAPONS_SOURCE.title}
              </a>
              （確認日 {WEAPONS_SOURCE.checkedAt}。武器ごとのページは表の「一部確認済み」から開けます）
            </li>
            <li>
              ショットガンの粒の数:{' '}
              <a href={PELLETS_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {PELLETS_SOURCE.title}
              </a>
              （確認日 {PELLETS_SOURCE.checkedAt}）
            </li>
            <li>
              値段・研究費・店のティアの手がかり:{' '}
              <a href={PRICE_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {PRICE_SOURCE.title}
              </a>
              （確認日 {PRICE_SOURCE.checkedAt}）
            </li>
            <li>
              ダメージ・連射・装弾数・リロード・大きさ・値段は、運営者がゲーム内の画面で見て確かめました（確認済み・確認日 {OPERATOR_CHECK.date}
              ・ゲームのバージョンは記録なし）。そのほかの値はゲーム内では未確認です。種類と弾の日本語の名前、説明はこのサイトで書いたものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
