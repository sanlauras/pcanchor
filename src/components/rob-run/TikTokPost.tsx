'use client';

import { useEffect, useRef, useState } from 'react';

/*
 * TikTok の動画を、TikTok の公式の埋め込みで見せる部品（2026-12-19）。
 * XPost と同じく、ページを開いた時点では読み込まない。読む人がこの場所の近く（画面の下 200px 手前）まで来たら、
 * TikTok の標準の埋め込みコード（blockquote.tiktok-embed と https://www.tiktok.com/embed.js）を入れる。
 * 動画の所まで読まない人に TikTok の Cookie を入れないため。プライバシーポリシーに1節。
 * 使い道は、ゲーム内の実際の様子を見せるプレイヤーの投稿だけ（2026-12-19 ユーザー決定。CLAUDE.md ルール8の例外）。
 * 動画を保存して載せ直すことはしない。札はコミュニティ情報・未確認。
 * 経緯: 最初は player/v1 の iframe（oEmbed が返す形）にしたが、運営者の Chrome でもサイト内で再生されず TikTok に飛ばされたので、
 * 標準の埋め込みコードに変えた（2026-12-19）。
 */

const SCRIPT = 'https://www.tiktok.com/embed.js';

type Props = {
  /** 投稿の URL（https://www.tiktok.com/@<名前>/video/<番号>） */
  url: string;
  /** 投稿した人の @名前 */
  author: string;
  /** 投稿の日付（日本時間）。YYYY-MM-DD */
  date: string;
  /** 動画の中身の短い説明（投稿の文は写さない） */
  note: string;
  lang?: 'ja' | 'en';
};

export function TikTokPost({ url, author, date, note, lang = 'ja' }: Props) {
  const en = lang === 'en';
  const box = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const id = url.match(/video\/(\d+)/)?.[1];

  useEffect(() => {
    const el = box.current;
    if (!id || !el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        setShow(true);
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  // blockquote を置いたあとで embed.js を読む（読み込むたびに、ページの中の blockquote を埋め込みに置き換える）
  useEffect(() => {
    if (!show) return;
    document.querySelectorAll(`script[src="${SCRIPT}"]`).forEach((s) => s.remove());
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.async = true;
    document.body.appendChild(s);
  }, [show]);

  return (
    <figure className="my-5 rounded border border-line bg-night-soft px-4 py-3 text-sm">
      <figcaption className="text-fog-dim">
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-fog underline hover:text-lamp">
          {en ? `${author} on TikTok` : `${author} の TikTok の動画`}
        </a>
        <span className="text-fog-mute">{en ? ` (${date})` : `（${date}）`}</span>
        <span className="mt-1 block text-xs text-fog-mute">{note}</span>
      </figcaption>
      <div ref={box} className="mx-auto mt-3 min-h-[580px] w-full max-w-[325px] [&_blockquote]:m-0">
        {show && id ? (
          <blockquote className="tiktok-embed" cite={url} data-video-id={id} style={{ maxWidth: 605, minWidth: 325 }}>
            <section>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-fog-mute underline">
                {en ? 'Watch on TikTok' : 'TikTok で見る'}
              </a>
            </section>
          </blockquote>
        ) : (
          <p className="flex min-h-[580px] items-center justify-center px-4 text-center text-xs text-fog-mute">
            {en ? 'Loading the video from TikTok…' : 'TikTok の動画を読み込んでいます…'}
          </p>
        )}
      </div>
    </figure>
  );
}
