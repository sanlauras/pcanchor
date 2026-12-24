import type { Metadata } from 'next';
import Link from 'next/link';
import { JailTimeList } from '@/components/rob-run/JailTimeList';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { ITEM_IMAGE_CREDIT } from '@/content/rob-run/collections';
import { JAIL_CAP_PER_SERVER, JAIL_CAP_SOURCE, JAIL_CHECKED, JAIL_LEADS, JAIL_UNLOCKS } from '@/content/rob-run/jail-time';
import { SHIPMENT_BY_ID } from '@/content/rob-run/shipments';
import { lastUpdated } from '@/lib/changelog';
import { money } from '@/lib/rob-run/shipments';
import { datasetJsonLd, pageMetadata } from '@/lib/seo';

const PATH = '/rob-run/items/jail-time';
const DESCRIPTION = `ROB RUN（ロブラン）の刑期（Jail time）が何年になると何が開放されるかを、5年の AFAK から1,000年の DRM-14 Mk3 まで${JAIL_UNLOCKS.length}件、年数の順に並べました。自分の刑期を入れると、次の開放まであと何年かが分かります。`;

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN 刑期（Jail time）で開放されるもの一覧｜必要な年数の順',
  description: DESCRIPTION,
  path: PATH,
  image: { url: '/og/rob-run/jail-time.jpg', alt: 'ROB RUN 刑期で開放されるもの一覧' },
});

const DATASET = datasetJsonLd({
  name: 'ROB RUN 刑期で開放されるもの一覧',
  description: DESCRIPTION,
  path: PATH,
  dateModified: lastUpdated(PATH),
  variables: ['必要な刑期（年）', 'レア度', '研究費', '店のティア'],
});

/* 刑期で開放されるもの一覧（2026-12-24）。データは src/content/rob-run/jail-time.ts */

const h2 = 'mb-3 text-lg font-bold text-fog';
const link = 'text-fog-dim underline hover:text-fog';
const plate = SHIPMENT_BY_ID.get('armor_plate_2')!;
const drm3 = SHIPMENT_BY_ID.get('drm14_m3')!;

export default function JailTimePage() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/items', label: 'アイテム' },
          { href: PATH, label: '刑期で開放されるもの一覧' },
        ]}
        extra={[DATASET]}
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の刑期（Jail time）で開放されるもの一覧</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          捕まるたびに積み上がる合計の刑期（TOTAL JAIL
          TIME）が決まった年数に届くと、研究できる物や入れるサーバーが増えます。必要な年数の少ない順に並べました。
        </p>
        <p className="mt-2 max-w-[66ch] text-xs leading-relaxed text-fog-mute">
          年数は、運営者がゲーム内で見て確かめた値です（確認済み・確認日 {JAIL_CHECKED}
          ・ゲームのバージョンは記録なし）。「未確認」の札が付いた警報装置だけは、ほかのサイトを手がかりにした値です。
        </p>
      </header>

      <JailTimeList />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>年数が足りても、研究費は別にかかる</h2>
          <p>
            「Shipments で研究できる」と書いた物は、刑期が届いたあとに Lenny
            のパソコンで研究し、店で買って初めて手に入ります。手前の研究が要る物も多く、たとえば DRM-14 Mk3 は刑期{' '}
            {drm3.jail!.toLocaleString('en-US')}年に加えて、Mk1 と Mk2 の研究を済ませたうえで {money(drm3.research)}{' '}
            の研究費がかかります。順番と合計の額は
            <Link href="/rob-run/tools/shipments" className={`mx-1 ${link}`}>
              Shipments の費用
            </Link>
            で出せます。
          </p>
          <p className="mt-3">
            {plate.jail}年の鋼板プレート（Steel Plate）はレジェンダリーのほうです。アンコモンの鋼板プレートに刑期は要りません。
          </p>
        </section>

        <section>
          <h2 className={h2}>1つのサーバーで積めるのは{JAIL_CAP_PER_SERVER}年まで</h2>
          <p>
            公式のお知らせ（2026年12月4日）で、1つのサーバーで積み上がる刑期は合計{JAIL_CAP_PER_SERVER}
            年までとされています。上の欄の「最少◯サーバー」は、毎回{JAIL_CAP_PER_SERVER}
            年まで積んだ場合の数なので、実際にはもっとかかることがあります。
          </p>
          <p className="mt-3">
            刑期はサーバーを変えても残りますが、Shipments の研究は最初からやり直しです。変える手順と没収される物は
            <Link href="/rob-run/guides/change-server" className={`mx-1 ${link}`}>
              サーバーの変え方
            </Link>
            に書いています。
          </p>
        </section>

        <section>
          <h2 className={h2}>Veterans サーバーの条件</h2>
          <p>
            刑期500年以上のほかに、ゲーム内の購入の合計が $17.99 以上でも入れます。どちらの場合も、TPM 2.0 と Secure Boot が有効な
            PC が必要です。
          </p>
        </section>

        <RelatedLinks from={PATH} />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">出典と確認日</h2>
          <ul className="space-y-1">
            <li>
              必要な年数: 運営者がゲーム内で確認（{JAIL_CHECKED}）。ここに無い開放がほかにもあるかもしれません。
            </li>
            <li>
              警報装置の年数（コミュニティ情報・未確認）:{' '}
              {JAIL_LEADS.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && '、'}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>
                    {s.title}
                  </a>
                  （確認日 {s.checkedAt}）
                </span>
              ))}
            </li>
            <li>
              1つのサーバーの上限:{' '}
              <a href={JAIL_CAP_SOURCE.url} target="_blank" rel="noopener noreferrer" className={link}>
                {JAIL_CAP_SOURCE.title}
              </a>
            </li>
            <li>
              Silence マスクの画像は、年数を確かめた MASKS の画面（バージョン 0.7.4.4087）から運営者が切り出したものです。
            </li>
            <li>{ITEM_IMAGE_CREDIT}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
