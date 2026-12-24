import type { Metadata } from 'next';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { toolJsonLd } from '@/content/rob-run/tools';
import { PlayersChart } from '@/components/rob-run/PlayersChart';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';
import { ToolFaq } from '@/components/rob-run/ToolFaq';
import { faqJsonLd } from '@/content/rob-run/faq';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN の同接（同時接続数）の推移｜Steam 全体・日本時間',
  description:
    'ROB RUN（ロブラン）の Steam 全体の同時接続数を10分ごとに記録し、24時間・7日・30日の推移を日本時間のグラフで出します。急に減った所には印と理由を付け、日ごとの最大と最小の表も載せています。',
  path: '/rob-run/tools/players',
  image: { url: '/og/rob-run/players.jpg', alt: 'ROB RUN 同接の推移' },
});

/*
 * 同時接続の推移（2026-12-09・R4）。記録は workers/players の Cloudflare Worker が Steam Web API から取ったものだけ。
 * SteamDB などほかのサイトのグラフや数値は使わない（CLAUDE.md ルール1の考え方・ルール7）。
 */

const h2 = 'mb-3 text-lg font-bold text-fog';

export default function PlayersPage() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'ツール' },
          { href: '/rob-run/tools/players', label: '同時接続の推移' },
        ]}
        extra={[toolJsonLd('players'), faqJsonLd('/rob-run/tools/players')]}
      />

      <header className="border-b border-line pt-4 pb-6">
        <h1 className="text-2xl font-bold">ROB RUN の同接（同時接続数）の推移</h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-fog-dim">
          ROB RUN を Steam
          で遊んでいる人の数を、このサイトで10分ごとに記録しています。日本の夜に人が多いか少ないか、ワイプの前後や週末で変わるかを、日本時間のグラフで見られます。
        </p>
      </header>

      <section aria-label="グラフ" className="py-8">
        <PlayersChart />
      </section>

      <div className="max-w-[720px] space-y-10 pb-4 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>何の数か</h2>
          <p>
            Steam が公開している「いまこのゲームを起動している人の数」です。Steam Web API の GetNumberOfCurrentPlayers
            を10分ごとに呼んで、その値をそのまま残しています。EU と米国東部のサーバーを合わせた、世界全体の人数です。
          </p>
          <p className="mt-3">
            Steam の説明どおり、Steam に接続していない状態で遊んでいる人は入りません。取れなかった回（Steam
            側の不調など）は数を埋めずに、グラフの線を切っています。
          </p>
        </section>

        <section>
          <h2 className={h2}>グラフの赤い印</h2>
          <p>
            直前1時間の最大から3割以上減った所を、記録から自動で見つけて赤い帯と番号を付けています。夜にかけての自然な減りはここまで急ではないので、印が付くのはサーバーの停止やアップデートの配信、Steam
            の不調などで人が一斉に抜けたときです。
          </p>
          <p className="mt-3">
            人数だけでは理由は分かりません。運営者が確かめた理由があればそれを、無ければ同じ時間帯に出た Kefir
            の公式のお知らせ（Steam）を添えます。お知らせは「関係がありそう」というだけで、原因だと確かめたものではありません。どちらも無ければ「原因は未確認」と出します。
          </p>
        </section>

        <section>
          <h2 className={h2}>出していない数</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              地域別（EU・米国東部）やサーバーごとの人数は、Kefir も Steam
              も公開していません。推測で作ることも、ゲームの通信から読み取ることもしないので、このページには出しません。
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              記録はこのサイトで取り始めた日からです。発売直後のいちばん多かった頃の推移は持っていません。ほかのサイトのグラフの数値も写していません。
            </li>
          </ul>
        </section>

        <ToolFaq from="/rob-run/tools/players" />


        <RelatedLinks from="/rob-run/tools/players" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">データの取得元</h2>
          <p>
            人数は Steam Web API（
            <a
              href="https://partner.steamgames.com/doc/webapi/ISteamUserStats"
              target="_blank"
              rel="noopener"
              className="text-fog-dim underline hover:text-fog"
            >
              ISteamUserStats / GetNumberOfCurrentPlayers
            </a>
            ）から取得しています。Steam は Valve Corporation の登録商標です。このサイトは Valve・Kefir
            とは関係のない非公式サイトです。
          </p>
        </section>
      </div>
    </main>
  );
}
