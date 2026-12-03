import type { RobRunSectionId } from './sections';

/**
 * ROB RUN の記事の一覧（2026-12-03・R1 は型と空の一覧だけ）。
 * 記事の書き方・置き場所の仕組みは R2 で作る（ROADMAP.md）。ここに足した記事がトップ・節のページ・検索に出る。
 *
 * 架空の記事を入れない。中身のある記事ができてから足す。
 */

export type RobRunArticle = {
  slug: string;
  section: Exclude<RobRunSectionId, 'tools'>;
  title: string;
  /** 一覧で題名の下に添える一文 */
  summary: string;
  /** YYYY-MM-DD */
  publishedAt: string;
  updatedAt: string;
  /** その記事が扱うゲームのバージョン（アップデート情報など） */
  gameVersion?: string;
  /** 自分で撮ったスクショ（public/ からのパス） */
  image?: string;
  /** トップの「まず読む記事」に出す（手で選ぶ。閲覧数のデータは持っていないので「人気」とは書かない） */
  pick?: boolean;
};

export const ROB_RUN_ARTICLES: RobRunArticle[] = [];

export function articleHref(a: RobRunArticle): string {
  return `/rob-run/${a.section}/${a.slug}`;
}

/** 新しい順（更新日ではなく公開日で並べる） */
export function articlesNewestFirst(section?: RobRunArticle['section']): RobRunArticle[] {
  return ROB_RUN_ARTICLES.filter((a) => !section || a.section === section).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}
