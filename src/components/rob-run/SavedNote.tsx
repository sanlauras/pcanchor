'use client';

import { useEffect, useState } from 'react';
import { useLang } from '@/lib/use-lang';

/**
 * 「保存済み」の1行（2026-12-10・ユーザー「閉じても PC を切っても維持されることを、利用者がひと目で分かるように」）。
 * 栽培タイマーと自分のサーバーは localStorage に「植えた瞬間」「開いた瞬間」を保存しているので、閉じている間も時間は進む。
 * 開いたあとで本当に保存できるかを試し、できないとき（保存が止められた環境）は警告に変える。
 * Chrome のシークレットウィンドウなどは保存できても閉じると消えるので、ふつうの文にもそう書く。
 */

const TEST_KEY = 'gameanchor:storage-test';

export function canSave(): boolean {
  try {
    window.localStorage.setItem(TEST_KEY, '1');
    window.localStorage.removeItem(TEST_KEY);
    return true;
  } catch {
    return false;
  }
}

export function SavedNote({ what }: { what: string }) {
  const [ok, setOk] = useState<boolean | undefined>(undefined);
  const en = useLang() === 'en';
  useEffect(() => {
    // 保存できるかはブラウザでしか分からないので、開いた後に試す
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(canSave());
  }, []);

  if (en) {
    // 英語版（2026-12-11）。what は英語で渡す（例: 'Your tables and planting times'）
    if (ok === false)
      return (
        <p className="mb-4 rounded-md border border-rarity-exotic/60 bg-night px-3 py-2.5 text-sm leading-relaxed text-fog">
          <span className="font-bold text-rarity-exotic">Can&apos;t save</span>
          <span className="mx-2 text-line-strong" aria-hidden>
            |
          </span>
          This window can&apos;t store data, so {what.toLowerCase()} will be lost when you close it. Open the site in a
          normal window instead.
        </p>
      );
    return (
      <div className="mb-4 flex gap-3 rounded-md border border-line bg-night px-3 py-2.5 text-sm leading-relaxed">
        <span className="flex shrink-0 items-center gap-1.5 self-start font-bold whitespace-nowrap text-lamp">
          <span aria-hidden className="size-2 rounded-full bg-lamp" />
          Saved
        </span>
        <p className="text-fog">
          {what} are saved in this browser automatically. Close the tab or turn off your PC and they&apos;re still here,
          with the clock still running.
          <span className="block text-xs text-fog-mute">
            They don&apos;t carry over to other devices, other browsers or private windows, and clearing this site&apos;s
            data in your browser deletes them.
          </span>
        </p>
      </div>
    );
  }
  if (ok === false)
    return (
      <p className="mb-4 rounded-md border border-rarity-exotic/60 bg-night px-3 py-2.5 text-sm leading-relaxed text-fog">
        <span className="font-bold text-rarity-exotic">保存できません</span>
        <span className="mx-2 text-line-strong" aria-hidden>
          |
        </span>
        このウィンドウでは{what}を保存できないため、閉じると消えます。ふつうのウィンドウで開き直してください。
      </p>
    );

  return (
    <div className="mb-4 flex gap-3 rounded-md border border-line bg-night px-3 py-2.5 text-sm leading-relaxed">
      <span className="flex shrink-0 items-center gap-1.5 self-start font-bold whitespace-nowrap text-lamp">
        <span aria-hidden className="size-2 rounded-full bg-lamp" />
        保存済み
      </span>
      <p className="text-fog">
        {what}は、このブラウザに自動で保存されます。タブを閉じても、PC を切っても消えず、時間は進み続けます。
        <span className="block text-xs text-fog-mute">
          別の端末・別のブラウザ・シークレットウィンドウでは引き継がれません。ブラウザのサイトのデータを消すと消えます。
        </span>
      </p>
    </div>
  );
}
