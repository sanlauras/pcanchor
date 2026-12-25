/**
 * 左メニューの開け閉めの状態（2026-12-26）。<html data-nav> に持ち、見た目は globals.css の .nav-open-only が決める。
 * 開け閉めはこのブラウザにだけ保存し、次に来たときも同じ状態にする。スマホの幅では毎回閉じて始める（本文に重なるため）。
 */
export const NAV_KEY = 'ga-nav';
/** この幅以上なら、メニューは本文の横に並ぶ（globals.css・SideNav の md: と同じ） */
export const NAV_DOCKED = '(min-width: 48rem)';

/** ページを描く前に、保存した状態を戻す */
export const NAV_RESTORE_SCRIPT = `try{var n=localStorage.getItem('${NAV_KEY}');if((n==='open'||n==='closed')&&matchMedia('${NAV_DOCKED}').matches)document.documentElement.dataset.nav=n}catch(e){}`;

const EVENT = 'ga-nav-change';

export function isNavOpen(): boolean {
  const s = document.documentElement.dataset.nav;
  return s ? s === 'open' : matchMedia('(min-width: 80rem)').matches;
}

export function setNavOpen(open: boolean) {
  const docked = matchMedia(NAV_DOCKED).matches;
  document.documentElement.dataset.nav = open ? 'open' : 'closed';
  if (docked) {
    try {
      localStorage.setItem(NAV_KEY, open ? 'open' : 'closed');
    } catch {
      // 保存できない設定のブラウザでも、開け閉めはできる
    }
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeNav(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('resize', onChange);
  };
}
