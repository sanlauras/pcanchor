import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'お問い合わせ',
  description:
    'ゲームアンカーへのお問い合わせ。ROB RUN の値の誤りやアップデートで変わった値のご指摘、掲載についてのご連絡はこちらから。',
  path: '/contact',
});

const topics = [
  {
    title: '値の誤りを見つけた',
    body: 'アイテムの値段や性能、研究の費用などが違っていたら、ページの名前と項目、ゲーム内で見た値を教えてください。分かればゲームのバージョンも添えてください。ゲーム内で確かめてから直し、更新履歴に残します。',
  },
  {
    title: 'アップデートで値が変わった',
    body: 'ROB RUN はアーリーアクセスで、アップデートのたびに値が変わることがあります。変わった項目に気づいたら、どのアップデートの後かを添えて教えてください。',
  },
  {
    title: '掲載について',
    body: '画像や情報の扱いについて、権利をお持ちの方からのご連絡もこちらへお願いします。',
  },
];

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-[820px] px-5">
      <Breadcrumbs trail={[{ href: '/contact', label: 'お問い合わせ' }]} />
      <header className="border-b border-frame pt-8 pb-7">
        <h1 className="mb-4 font-cond text-[clamp(1.8rem,5vw,3rem)] leading-none font-bold tracking-tight">
          お問い合わせ
        </h1>
        <p className="max-w-[60ch] text-dim">
          数値の誤りのご指摘は特に歓迎しています。訂正した内容は記録に残しています。
        </p>
      </header>

      <div className="space-y-8 py-8 text-sm leading-relaxed">
        <section className="rounded-lg border border-rule bg-panel p-5">
          <h2 className="mb-2 font-cond text-lg font-bold">連絡先</h2>
          <p className="text-dim">
            メールでご連絡ください。
            <br />
            <a
              href="mailto:sososi222777@gmail.com"
              className="mt-1 inline-block font-mono text-base text-accent underline"
            >
              sososi222777@gmail.com
            </a>
          </p>
          <p className="mt-3 text-xs text-dim">
            返信までお時間をいただくことがあります。数値の誤りのご指摘は、該当するモデル名とページのURLを添えていただけると助かります。
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-cond text-lg font-bold">ご連絡いただく内容の例</h2>
          <dl className="space-y-4">
            {topics.map((t) => (
              <div key={t.title} className="border-l-2 border-rule pl-4">
                <dt className="font-medium text-ink">{t.title}</dt>
                <dd className="mt-1 text-dim">{t.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="text-dim">
          データの扱いについては
          <Link href="/privacy" className="text-accent underline">プライバシーポリシー</Link>
          を、掲載内容の条件については
          <Link href="/terms" className="text-accent underline">利用規約</Link>
          をご確認ください。
        </p>
      </div>
    </main>
  );
}
