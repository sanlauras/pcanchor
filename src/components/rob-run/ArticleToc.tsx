import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import type { Lang } from '@/lib/i18n';

/*
 * 記事の目次（2026-12-18 ユーザーの依頼「全部の記事に目次とアンカーリンクを」）。
 *
 * 目次は手で書かず、記事の本文の h2 から自動で作る。見出しを直したり節を足したりしても、目次が古いまま残らないようにするため。
 * 作るのはサーバー側（ビルドのとき）なので、ページを開いた時点で目次が HTML に入っている（あとから出て文章が押し下がることはない）。
 *
 * 決まり: 記事の h2 には必ず id を付ける（id が目次の飛び先になる）。id の無い h2 は目次に出ない。
 * 本文の部品（表や手順など）の中の h2 も拾う。'use client' の部品の中は見ない（中に h2 を置かない）。
 */

export type TocItem = { id: string; text: string };

const CLIENT_REFERENCE = Symbol.for('react.client.reference');

function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/** 本文（Body() の戻り値）から、id の付いた h2 を順に集める */
export function collectHeadings(node: ReactNode, out: TocItem[] = []): TocItem[] {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ id?: string; children?: ReactNode }>;
    if (el.type === 'h2') {
      if (el.props.id) out.push({ id: el.props.id, text: textOf(el.props.children).replace(/\s+/g, ' ').trim() });
      return;
    }
    const t = el.type as unknown;
    if (typeof t === 'function' && (t as { $$typeof?: symbol }).$$typeof !== CLIENT_REFERENCE) {
      // 記事の中の部品（表・手順・よくある質問など）。中身を作って、その中の h2 を探す
      try {
        collectHeadings((t as (p: unknown) => ReactNode)(el.props), out);
      } catch {
        // フックを使う部品などは中を見ない
      }
      return;
    }
    collectHeadings(el.props.children, out);
  });
  return out;
}

/** 題名の下に出す目次。見出しが2つ未満なら出さない */
export function ArticleToc({ items, lang }: { items: TocItem[]; lang: Lang }) {
  if (items.length < 2) return null;
  const en = lang === 'en';
  return (
    <nav aria-label={en ? 'Contents' : '目次'} className="mt-6 border-l-2 border-line-strong py-1 pl-4 text-sm">
      <p className="text-xs text-fog-mute">{en ? 'Contents' : '目次'}</p>
      <ol className="mt-2 space-y-1.5">
        {items.map((h, i) => (
          <li key={h.id} className="grid grid-cols-[1.5rem_1fr] leading-snug">
            <span className="font-mono text-xs leading-5 text-fog-mute">{i + 1}</span>
            <a href={`#${h.id}`} className="text-fog-dim hover:text-lamp hover:underline">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
