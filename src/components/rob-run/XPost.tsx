'use client';

import { useEffect, useRef, useState } from 'react';

/*
 * X（旧 Twitter）の投稿を、公式の埋め込みで見せる部品（2026-12-17）。
 * ページを開いた時点では読み込まない。読む人がこの場所の近く（画面の下 200px 手前）まで来たら、自動で
 * platform.twitter.com の widgets.js を読み込んで投稿を出す（12-17 ユーザー決定。最初はボタンで出す形だったが、
 * 流し読みの人の目に留まらないため変えた）。ページを開いた瞬間を重くしないためと、投稿の所まで読まない人に X の Cookie を入れないため。
 * 投稿が出るまでは場所を空けておき、出たときに文章が大きく押し出されないようにする。プライバシーポリシーに1節。
 * 使い道はリーク情報の記事で、元の投稿の画像を見せるときと、ゲーム内の実際の様子を見せるプレイヤーの投稿（2026-12-18 ユーザー決定で広げた。
 * 例: ジャマーの記事の動画）だけ（CLAUDE.md ルール8の例外）。画像や動画を保存して載せ直すことはしない。
 */

type Twttr = {
  widgets: {
    createTweet: (id: string, el: HTMLElement, options?: Record<string, unknown>) => Promise<HTMLElement | undefined>;
  };
};

declare global {
  interface Window {
    twttr?: Twttr;
  }
}

const SCRIPT = 'https://platform.twitter.com/widgets.js';

let loading: Promise<Twttr> | null = null;

function loadWidgets(): Promise<Twttr> {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr);
  if (loading) return loading;
  loading = new Promise<Twttr>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.twttr?.widgets ? resolve(window.twttr) : reject(new Error('no twttr')));
    s.onerror = () => reject(new Error('load failed'));
    document.head.appendChild(s);
  }).catch((e) => {
    loading = null;
    throw e;
  });
  return loading;
}

type Props = {
  /** 投稿の URL（https://x.com/<名前>/status/<番号>） */
  url: string;
  /** 投稿した人の @名前 */
  author: string;
  /** 投稿の日付（日本時間）。YYYY-MM-DD */
  date: string;
  /** 投稿の中身の短い説明（投稿の文は写さない） */
  note: string;
  /** 英語のページでは 'en'（2026-12-19）。ラベルと X の表示の言語が変わる */
  lang?: 'ja' | 'en';
};

export function XPost({ url, author, date, note, lang = 'ja' }: Props) {
  const en = lang === 'en';
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'waiting' | 'loading' | 'shown' | 'failed'>('waiting');
  const id = url.match(/status\/(\d+)/)?.[1];

  useEffect(() => {
    const el = box.current;
    if (!id || !el) return;
    let done = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (done || !entries.some((e) => e.isIntersecting)) return;
        done = true;
        io.disconnect();
        setState('loading');
        loadWidgets()
          .then((twttr) => twttr.widgets.createTweet(id, el, { theme: 'dark', lang, dnt: true, align: 'center' }))
          .then((tweet) => setState(tweet ? 'shown' : 'failed'))
          .catch(() => setState('failed'));
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id, lang]);

  return (
    <figure className="my-5 rounded border border-line bg-night-soft px-4 py-3 text-sm">
      <figcaption className="text-fog-dim">
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-fog underline hover:text-lamp">
          {en ? `${author} on X` : `${author} の X の投稿`}
        </a>
        <span className="text-fog-mute">{en ? ` (${date})` : `（${date}）`}</span>
        <span className="mt-1 block text-xs text-fog-mute">{note}</span>
      </figcaption>
      <div ref={box} className={`relative [&_iframe]:mx-auto ${state === 'shown' ? '' : 'min-h-[420px]'}`}>
        {state !== 'shown' && (
          <p className="absolute inset-0 flex items-center justify-center text-center text-xs text-fog-mute">
            {state === 'failed'
              ? en
                ? "Couldn't load the post. Open it on X with the link above."
                : '投稿を表示できませんでした。上のリンクから X で開いてください。'
              : en
                ? 'Loading the post from X…'
                : 'X の投稿を読み込んでいます…'}
          </p>
        )}
      </div>
    </figure>
  );
}
