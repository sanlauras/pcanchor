import { ADSENSE_CLIENT } from '@/lib/site';

/**
 * Google AdSense のタグ（2026-12-19。ROADMAP R6）。
 *
 * AdSense の画面が出したコードと同じもの（async の script 1本）。next/script を使わないのは、
 * next/script が付ける data-nscript 属性を AdSense が嫌がる（警告が出る）ため。
 * React 19 は src 付きの async の script を <head> に移して出すので、置き場所は body の中でよい。
 * 広告の枠はまだ置いていない（審査の後、置き場所を決めてから足す。プライバシーポリシーに書いた
 * 「ツールの上に重ねない・追いかけてくる広告やポップアップを出さない」を守る）。
 * 開発中は読み込まない（Analytics と同じ）。
 */
export function AdSense() {
  if (process.env.NODE_ENV !== 'production') return null;
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
    />
  );
}
