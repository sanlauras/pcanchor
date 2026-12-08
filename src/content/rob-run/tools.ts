/**
 * ROB RUN のツールの一覧（2026-12-03・R1）。トップのタイル、/rob-run/tools、サイト内検索がここを読む。
 *
 * ready: false のツールはページがまだ無い。タイルは「準備中」と出し、リンクを付けない。
 * 作り終えたら ready を true にするだけで、トップと一覧にリンクが付く。
 *
 * image は自分で撮ったゲーム内のスクショ（public/ からのパス）。生成画像・公式の宣伝画像は使わない（CLAUDE.md ルール8）。
 * 無いうちは undefined のままにする。タイルは灰色の地に名前だけで出る。
 *
 * size はトップでのタイルの大きさ。large はコレクションテーブル チェックリストだけ（いちばん使われる想定。2026-12-03 に承認された配置）。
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
    name: 'コレクションテーブル チェックリスト',
    note: '集めた物にチェック',
    description: 'コレクションテーブルの全34セットに必要な品を画像つきで並べ、集めた物に印を付けて、完成数と報酬の合計を出します。',
    ready: true,
    image: '/rob-run/tiles/collection.png',
    size: 'large',
  },
  {
    id: 'decoder',
    href: '/rob-run/tools/decoder',
    name: 'デコーダー計算',
    note: '必要な数を計算',
    description:
      '拠点の建物を選び、警備パネルのヒューズを入れると、防御点と、落とすのに要るデコーダーの数・取り付け時間が出ます。手持ちから早さ優先・損の少なさ優先の組み合わせも出します。',
    ready: true,
    image: '/rob-run/tiles/decoder.png',
    size: 'small',
  },
  {
    id: 'shipments',
    href: '/rob-run/tools/shipments',
    name: 'Shipments の費用',
    note: '研究と購入の合計',
    description:
      'Shipments の研究171件を分野ごとの木で並べ、欲しい物までの研究費・購入費の合計、研究の順番、必要な店のティアと刑期を出します。',
    ready: true,
    image: '/rob-run/tiles/shipments.png',
    size: 'small',
  },
  {
    id: 'keys',
    href: '/rob-run/tools/keys',
    name: '鍵と金庫の地図',
    note: '要るドリルの数',
    description:
      '鍵32本がどの建物の扉を開けるかを地区ごとに並べ、持っている鍵を押すと、行く建物の大きな金庫の数と、持っていく Mini Drill の本数・額を出します。',
    ready: true,
    image: '/rob-run/tiles/keys.png',
    size: 'small',
  },
  {
    id: 'players',
    href: '/rob-run/tools/players',
    name: '同接の推移',
    note: 'Steam 全体',
    description: 'Steam 全体の同時接続数を10分ごとに記録し、24時間・7日・30日の推移を日本時間のグラフで見られます。地域別・サーバー別の数は公開されていないため扱いません。',
    ready: true,
    size: 'button',
  },
  {
    id: 'wipe',
    href: '/rob-run/tools/wipe',
    name: 'ワイプの残り時間',
    note: '経過時間を入れるだけ',
    description: '新サーバーが開く時刻と、ワイプまでの残り時間を日本時間で出します。ゲームに出る自分のサーバーの経過時間を入れると、ワイプまでの残り時間が分かります。',
    ready: true,
    size: 'button',
  },
];
