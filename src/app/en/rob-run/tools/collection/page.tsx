import type { Metadata } from 'next';
import { CollectionTool } from '@/components/rob-run/CollectionTool';
import { RobRunCrumbs } from '@/components/rob-run/RobRunCrumbs';
import { COLLECTION_SETS, COLLECTION_SOURCE, ITEM_IMAGE_CREDIT_EN, TIERS } from '@/content/rob-run/collections';
import { toolJsonLd } from '@/content/rob-run/tools';
import { enDate } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { RelatedLinks } from '@/components/rob-run/RelatedLinks';

export const metadata: Metadata = pageMetadata({
  title: 'ROB RUN Collection Table checklist: all 34 sets, items and rewards',
  description:
    'Every ROB RUN Collection Table set (Basic, Additional, Special, Unique) with pictures of the items you need. Tick what you have to see finished sets, total rewards and what to look for next.',
  path: '/en/rob-run/tools/collection',
  lang: 'en',
});

/* 英語版のコレクションテーブル チェックリスト（2026-12-11）。データは日本語版と同じ。説明文は英語で書き下ろし */

const h2 = 'mb-3 text-lg font-bold text-fog';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function CollectionPageEn() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 text-fog">
      <RobRunCrumbs
        trail={[
          { href: '/rob-run/tools', label: 'Tools' },
          { href: '/rob-run/tools/collection', label: 'Collection Table Checklist' },
        ]}
        extra={[toolJsonLd('collection', 'en')]}
        lang="en"
      />

      <header className="pt-4 pb-6">
        <h1 className="text-2xl font-bold">Collection Table Checklist</h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-fog-dim">
          All {COLLECTION_SETS.length} Collection Table sets with a picture of every item they need. Tap an item you have
          to tick it off and the page counts your finished sets and what the crates are worth to the Smuggler. Items you
          need several of, like ×10, have − / + buttons.
        </p>
        <p className="mt-2 text-xs text-fog-mute">
          The set contents are community info and I haven&apos;t checked them one by one in-game yet (checked{' '}
          {enDate(COLLECTION_SOURCE.checkedAt)}). Patches can change them.
        </p>
      </header>

      <CollectionTool />

      <div className="max-w-[720px] space-y-10 py-12 text-sm leading-relaxed text-fog-dim">
        <section>
          <h2 className={h2}>How collections work</h2>
          <p>
            Put every item of a set into the Collection Table at your base and the set turns into a crate, which the
            Smuggler buys. Crates and payouts per tier:
          </p>
          <ul className="my-3 space-y-1">
            {TIERS.map((t) => (
              <li key={t.id} className="border-l-2 border-line-strong pl-3">
                {t.en}: {t.crateEn}, <span className="font-mono">{money(t.price)}</span>
                {t.unlockEn ? ` (${t.unlockEn.toLowerCase()})` : ''}
              </li>
            ))}
          </ul>
          <p>
            Basic and Additional sets are three named items plus ten of a generic type, like alcohol or car parts. Special
            and Unique sets are mostly three rare items. Items that two sets share, like the Deity Statue, are counted
            separately for each set here.
          </p>
        </section>

        <section>
          <h2 className={h2}>Tips</h2>
          <ul className="space-y-2">
            <li className="border-l-2 border-line-strong pl-3">
              &quot;What to look for next&quot; puts the items that would finish the most sets at the top. Check it before
              a robbery to decide what&apos;s worth carrying out.
            </li>
            <li className="border-l-2 border-line-strong pl-3">
              Your checkmarks live only in this browser and are never sent anywhere. After a wipe, hit &quot;Clear all
              checkmarks&quot; to start fresh.
            </li>
          </ul>
        </section>

        <RelatedLinks from="/rob-run/tools/collection" lang="en" />

        <section className="text-xs text-fog-mute">
          <h2 className="mb-2 text-sm font-bold text-fog">Sources</h2>
          <ul className="space-y-1">
            <li>
              Set contents:{' '}
              <a
                href={COLLECTION_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fog-dim underline hover:text-fog"
              >
                robrun-wiki.com &quot;Rob Run collections tracker&quot;
              </a>{' '}
              (community info, unverified; checked {enDate(COLLECTION_SOURCE.checkedAt)}. {COLLECTION_SOURCE.noteEn}).
            </li>
            <li>{ITEM_IMAGE_CREDIT_EN}</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
