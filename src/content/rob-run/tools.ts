/**
 * ROB RUN のツールの一覧（2026-12-03・R1）。トップのタイル、/rob-run/tools、サイト内検索がここを読む。
 *
 * ready: false のツールはページがまだ無い。タイルは「準備中」と出し、リンクを付けない。
 * 作り終えたら ready を true にするだけで、トップと一覧にリンクが付く。
 *
 * image は自分で撮ったゲーム内のスクショ（public/ からのパス）。生成画像・公式の宣伝画像は使わない（CLAUDE.md ルール8）。
 * 無いうちは undefined のままにする。タイルは灰色の地に名前だけで出る。
 *
 * size はトップでのタイルの大きさ。large はコレクション表だけ（いちばん使われる想定。2026-12-03 に承認された配置）。
 * button は画像のタイルではなく控えめなボタンで出すもの（同接の推移・ワイプ。サイトの中心ではないため）。
 */

export type RobRunTool = {
  id: string;
  href: string;
  name: string;
  /** タイルとボタンで名前に添える一言 */
  note: string;
  /** 一覧ページと検索で使う説明文 */
  description: string;
  ready: boolean;
  image?: string;
  size: 'large' | 'small' | 'button';
};

export const ROB_RUN_TOOLS: RobRunTool[] = [
  {
    id: 'collection',
    href: '/rob-run/tools/collection',
    name: 'コレクション表',
    note: '集めた物にチェック',
    description: 'コレクションテーブルの各コレクションに必要なアイテムを並べ、集めた物にチェックを付けて進み具合を管理します。',
    ready: false,
    size: 'large',
  },
  {
    id: 'decoder',
    href: '/rob-run/tools/decoder',
    name: 'デコーダー計算',
    note: '必要な数を計算',
    description: 'デコーダーのティアごとの点数から、扉を開けるのに必要な数を計算します。',
    ready: false,
    size: 'small',
  },
  {
    id: 'shipments',
    href: '/rob-run/tools/shipments',
    name: 'Shipments の費用',
    note: '研究と購入の合計',
    description: 'Shipments の研究費用と購入費用を足し合わせ、目当ての物までにかかるお金を計算します。',
    ready: false,
    size: 'small',
  },
  {
    id: 'players',
    href: '/rob-run/tools/players',
    name: '同接の推移',
    note: 'Steam 全体',
    description: 'Steam 全体の同時接続数の推移を、日本時間のグラフで見られます。地域別・サーバー別の数は公開されていないため扱いません。',
    ready: false,
    size: 'button',
  },
  {
    id: 'wipe',
    href: '/rob-run/tools/wipe',
    name: 'ワイプの残り時間',
    note: 'サーバーを選ぶ',
    description: 'サーバーの開設日時から、次のワイプまでの残り時間を日本時間で出します。',
    ready: false,
    size: 'button',
  },
];
