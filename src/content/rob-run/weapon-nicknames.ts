/*
 * 武器の通称（プレイヤーのあいだでの呼び名）。2026-12-14 運営者（そうし）が指定。
 * ゲームの名前のあとにかっこで添える（例: KL-545（AK））。どの型でも Mk2・Mk3 に同じ通称が付く。
 * 運営者が実際に聞く呼び名だけを入れる。似た実銃の名前を推測で足さない（CLAUDE.md ルール2）。
 */
import type { Lang } from '@/lib/i18n';

/** 型の id（Mk の _m1 などを除いたもの）→ 通称 */
export const WEAPON_NICKNAMES: Record<string, string> = {
  apscalar: 'Vector',
  srreaper: 'ASVAL',
  kl545: 'AK',
};

/** id（apscalar_m1 など）から通称を引く。無ければ undefined */
export const nickOf = (id: string): string | undefined => WEAPON_NICKNAMES[id.replace(/_m\d$/, '')];

/** 名前に通称をかっこで添える。通称が無ければ名前のまま */
export function withNick(name: string, id: string, lang: Lang = 'ja'): string {
  const nick = nickOf(id);
  if (!nick) return name;
  return lang === 'en' ? `${name} (${nick})` : `${name}（${nick}）`;
}
