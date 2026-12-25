/**
 * 更新履歴（2026-09-27 追加。SEO監査の指摘: 更新日がどこにも無く、情報が新しいか分からない）。
 *
 * **各ページの「最終更新」の日付は、ここから決める。** そのページに関係する記録のうち、いちばん新しい日付。
 * git の日付をビルド時に読む方法は使わない。Cloudflare Pages の取り込み方（浅い clone）によっては
 * 全ファイルが同じ日付になり、不正確な日付を出してしまうため。
 *
 * 書き方の決まり:
 * - 日付は git のコミット日（公開した日）。記憶から書かない
 * - 読む人に関係がある変更だけを書く（内部の整理・文言の微修正は書かない）
 * - areas は影響したページのパス。'/rob-run/tools' はツールの一覧と各ツール（/rob-run/tools/…）の両方を指す。
 *   '*' は全ページ。見た目だけの変更（デザインの作り直しなど）では「内容の更新」にならないので付けない
 * - 2026-12-16 に旧コンテンツ（PC・fps）を消したとき、その記録も消した（git の履歴に残っている）
 * - 新しいものを上に足す
 */

export type ChangelogEntry = {
  date: string;
  title: string;
  body?: string;
  areas: string[];
};

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: '2026-12-26',
    title: 'ガイド「資金洗浄のやり方」を公開した',
    body: '家のデスクでお金を洗って口座に移すまでの手順、洗う意味、金額ごとのかかる時間の目安、紙幣計数機の値段と速くなる割合をまとめました。洗う速さはほかのサイトの値から計算したもので、未確認と表示しています。口座の記事には、ワイプで口座のお金も消えることを足しました。',
    areas: ['/rob-run/guides/laundering', '/rob-run/guides/bank-account'],
  },
  {
    date: '2026-12-26',
    title: 'ガイド「初心者の始め方」を公開した',
    body: '刑務所でのサーバーの選び方から、強盗と警報の切り方、最初の家を建てるまでの金額、失う物、警察からの逃げ方、操作キーの一覧、変えておきたい設定までを順番に書きました。',
    areas: ['/rob-run/guides/beginner'],
  },
  {
    date: '2026-12-25',
    title: 'ニュース「追加される職業は？ロードマップと街にある救急車・配達バンの正体」を公開した',
    body: '街に置かれている、配達員・救急隊員・記者になる選択肢の場所と、押したときの表示をまとめました。ゲーム内のロードマップの画面9枚も載せ、街の物との関係は推測として分けています。Weapons Table の記事では、ロードマップにカードがあることを確認済みに変えました。',
    areas: ['/rob-run/news/upcoming-jobs', '/rob-run/news/weapon-table-leak'],
  },
  {
    date: '2026-12-25',
    title: 'ガイド「序盤の金策」を公開した',
    body: 'ワイプ直後に一人で MIXED の街へ入り、宝石店やホテルをあさって10万ドルを貯め、AK と防具を買うまでの順番を書きました。店の場所と換金所の場所は地図で見られます。デコーダーのページには入手方法を足しました。',
    areas: ['/rob-run/guides/early-money', '/rob-run/tools/decoder'],
  },
  {
    date: '2026-12-25',
    title: 'サーバーの確認方法、デコーダーの必要数の早見表、紫と金の鍵部屋の一覧を足した',
    body: 'サーバーの変え方の記事に、今いるサーバーの確認と、フレンドと合流するときの ID の探し方、12月18日の自首の変更を足しました。デコーダーのページには建物ごとの必要数の表、鍵のページには色ごとの鍵部屋、武器の表には修理できるかの答えがあります。ワイプのページには、消えるもの・残るものと、セルフワイプのやり方を足しました。',
    areas: ['/rob-run/tools/wipe', '/rob-run/guides/change-server', '/rob-run/tools/decoder', '/rob-run/tools/keys', '/rob-run/items/weapons'],
  },
  {
    date: '2026-12-24',
    title: 'ニュース「武器の修理と強化ができる Weapons Table のリーク」を公開した',
    body: '12月18日のアップデートのファイルから出たとされる、武器を修理・強化する作業台の画像に何が写っているかを書きました。Kefir が公式に予定としているのは武器の修理だけで、作業台と強化は未発表です。今の武器の耐久（最初は3、死ぬと1減る）も載せています。',
    areas: ['/rob-run/news/weapon-table-leak'],
  },
  {
    date: '2026-12-24',
    title: '「刑期で開放されるもの一覧」を公開した',
    body: '合計の刑期（Jail time）が何年になると何が開放されるかを、5年の AFAK から1,000年の DRM-14 Mk3 まで年数の順に並べました。自分の刑期を入れると、次の開放まであと何年かが分かります。年数は運営者がゲーム内で確かめたものです（警報装置だけ未確認）。',
    areas: ['/rob-run/items', '/rob-run/items/jail-time', '/privacy'],
  },
  {
    date: '2026-12-23',
    title: 'VIP パスのリークの記事に、ゲーム内で見つけた「VIP Room」の扉を足した',
    body: 'ストリップクラブの中で「No VIP pass」と出る扉を、運営者の画面と地図付きで載せました。前は「遊べる範囲の外にあり、ストリップクラブとは別の場所とみられる」と書いていたので、直しています。鍵が必要と出て開かない警察署の部屋と配達のバンも足しました。',
    areas: ['/rob-run/news/vip-pass-leak'],
  },
  {
    date: '2026-12-21',
    title: 'ガイド「コードタブレットの貯め方と使い方」を公開した',
    body: 'Loraine Hills の家の絵の裏にある、鍵もドリルも要らない金庫でコードタブレット（Code Tablet）を貯める方法を、運営者の動画の場面付きで書きました。満タン3個でガラスカッターと交換できることも載せています。',
    areas: ['/rob-run/guides/code-tablet'],
  },
  {
    date: '2026-12-20',
    title: 'ガイド「First Aid Cabinet」を公開した',
    body: '救急箱（First Aid Cabinet）の記事を足しました。置いた建物が復活先に加わるので、全部の建物に置いて戦う装備も一緒に置いておく使い方を、運営者のスクショ付きで書いています。家の記事と Eviction Right の記事からリンクしました。',
    areas: ['/rob-run/guides/first-aid-cabinet', '/rob-run/guides/house', '/rob-run/guides/eviction-right'],
  },
  {
    date: '2026-12-19',
    title: 'Eviction Right の記事に、実際に使っている TikTok の動画を足した',
    body: 'プレイヤーが Eviction Right を使っている TikTok の動画を、TikTok の公式の埋め込みで載せました（動画の近くまで読み進めたときだけ読み込みます）。プライバシーポリシーに TikTok の埋め込みの節を足しました。',
    areas: ['/rob-run/guides/eviction-right', '/privacy'],
  },
  {
    date: '2026-12-19',
    title: 'Eviction Right の記事に、一時保管庫の中身をほかのプレイヤーも取れることを足した',
    body: '立ち退きのあとに出る一時保管庫の中身は、立ち退かせた側だけでなく、ほかのプレイヤーも取れることを、運営者が確かめて「確認済み」で足しました。英語版も同じです。',
    areas: ['/rob-run/guides/eviction-right'],
  },
  {
    date: '2026-12-19',
    title: 'ガイド「Eviction Right」を追加（日本語・英語）',
    body: '相手の土地と家を丸ごと消す Eviction Right の、Lenny のモーテルでの物々交換の条件（デコーダー エピック 50 個＋レジェンダリー 5 個）、11月17日に消えて12月18日に戻った経緯、全部のパネルを破ってから Plot Plan に使う手順、使われる側に残るものをまとめました。物々交換の画面・アイテムの説明・Plot Plan は運営者がゲーム内で撮った画面です。家の記事からもリンクしています。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/eviction-right', '/rob-run/guides/house', '/en/rob-run/guides'],
  },
  {
    date: '2026-12-19',
    title: 'プライバシーポリシー・利用規約・お問い合わせ・更新履歴の見た目を、今のサイトに合わせた',
    body: '前のサイトのままだった見出しの大きさ・文字・色を、ほかのページと同じにしました。お問い合わせの文に残っていた前のサイトの言い回しも直し、連絡先のメールをサイトのドメインのアドレス（contact@pcanchor.jp）に変えました。',
    areas: ['/privacy', '/terms', '/contact', '/changelog'],
  },
  {
    date: '2026-12-19',
    title: 'このサイトについての運営者の紹介に、ROB RUN の遊び方を追加',
    body: 'ROB RUN のプレイ時間（418.3時間）、よく使う武器（AK・ASVAL・グレネード）、ファイトで稼ぐ遊び方を足しました。英語版の About も同じです。',
    areas: ['/about', '/en/about'],
  },
  {
    date: '2026-12-19',
    title: '英語版の記事を7本追加',
    body: '武器の選び方・クラン戦・銀行口座・家・ジャマー・豪邸とクリプトファームのリーク・VIP パスのリークに英語版を足しました。日本語の訳ではなく、英語のプレイヤー向けに書き直したものです。数字と札は日本語の記事と同じです。',
    areas: ['/en/rob-run/guides', '/en/rob-run/news'],
  },
  {
    date: '2026-12-18',
    title: '家の記事とソロモードの記事を、12月のアップデートに合わせて直した',
    body: '家の記事に、Eviction Right がまた物々交換で手に入ること、レイドブロック中の自首、電気の流れる有刺鉄線、コンクリート塀をバンから越えられなくなったことを足しました。ソロモードの記事の MIXED の警察の数を、12月11日の修正に合わせて4人に直しました。',
    areas: ['/rob-run/guides/house', '/rob-run/news/solo-mode'],
  },
  {
    date: '2026-12-18',
    title: 'ニュース「クリスマスのアップデート」を追加',
    body: '12月18日のアップデートの中身を、公式のお知らせをもとにまとめました。レイドブロック中の自首、現金と銀行口座の払い分け、Eviction Right の物々交換、パトカーの席などの変更を、家や銀行口座の記事とつなげて説明しています。Looty Bay の飾り・ブラックマーケットの払い方の切り替え・家の塀は、運営者がゲーム内で撮った画面を載せています。拠点に付ける電気の流れる有刺鉄線は、付け方と、乗り越えようとして気絶した動画を載せています。',
    areas: ['/', '/rob-run/news', '/rob-run/news/christmas-update'],
  },
  {
    date: '2026-12-18',
    title: 'ゲームの画面に出る値を「確認済み」に',
    body: 'アイテムの売値・武器の性能・コレクションの中身・デコーダーの点・Shipments の費用・栽培の短縮の割合・鍵と金庫・ジャマーの売値などのうち、ゲームの画面に出る値を、運営者が画面で見て確かめた「確認済み」に変えました。確認日はそれぞれのページを公開した日です。画面に出ない値（武器の構える秒数、栽培のもとの時間など）と、ゲームにまだ無い品は未確認のままです。',
    areas: ['/rob-run/items', '/rob-run/tools', '/rob-run/guides/jammer', '/rob-run/guides/weapon-picks', '/rob-run/guides/house'],
  },
  {
    date: '2026-12-18',
    title: 'ニュース「有料の VIP パスのリーク」を追加',
    body: 'ゲームのファイルにあるという VIP パスの効果と値段を、出どころと確かさの札を付けてまとめ、Kefir のヘルプの「課金は見た目だけ」との食い違いを書きました。まだ実装されていません。',
    areas: ['/', '/rob-run/news', '/rob-run/news/vip-pass-leak', '/rob-run/news/mansion-crypto-farm-leak'],
  },
  {
    date: '2026-12-18',
    title: 'ジャマーの記事に、実際にジャマーを見つけたプレイヤーの動画を追加',
    body: '悪名レベル1でジャマーを見つけたという X の投稿を、記事の中で再生できるように X の公式の埋め込みで載せました。',
    areas: ['/rob-run/guides/jammer'],
  },
  {
    date: '2026-12-18',
    title: 'ガイド「ジャマーの入手場所と使い方」を追加',
    body: 'グランドホテルのランボ（Buletti Soltempra）を盗むのに要るジャマーについて、公式に書かれていること、見つかった場所の報告、盗む手順、盗むと手に入るカギとスキンを、確かさの札と出典を付けてまとめました。鍵と金庫の地図の下からも、この記事に行けるようにしています。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/jammer', '/rob-run/tools/keys'],
  },
  {
    date: '2026-12-18',
    title: 'ガイド「家の買い方」を追加',
    body: 'トレーラーとスモールハウスの値段・防御の点・ヒューズの枠、セキュリティパネルの強化、レイドの仕組み、仲間との共有、ワイプで家がどうなるかを、運営者がゲーム内で確かめた画面と値でまとめました。サイト内の「小さな家」の呼び名を「スモールハウス」にそろえています。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/house', '/rob-run/tools/decoder', '/rob-run/news/mansion-crypto-farm-leak'],
  },
  {
    date: '2026-12-17',
    title: '豪邸のリーク記事: トレーラーの汚れた金の上限と洗浄を速める枠を埋める',
    body: '比べる表で「不明」にしていたトレーラーの値を、ファンのサイトの値（$5,000,000・1枠、コミュニティ情報・未確認）で埋めました。',
    areas: ['/rob-run/news/mansion-crypto-farm-leak'],
  },
  {
    date: '2026-12-17',
    title: 'ニュース「豪邸とクリプトファームは未実装」',
    body: 'ゲームのファイルから見つかった豪邸（Mansion）とクリプトファーム（Crypto Farm）の数字を、出どころと確かさを付けて並べました。どちらもまだゲームに無く、Kefir も発表していません。豪邸はトレーラー・スモールハウスと表で比べています。',
    areas: ['/', '/rob-run/news', '/rob-run/news/mansion-crypto-farm-leak'],
  },
  {
    date: '2026-12-17',
    title: 'プライバシーポリシーに X の投稿の表示を追記',
    body: '記事の中で X の投稿を公式の埋め込みで表示するときに、X のプログラムと Cookie が読み込まれることを書きました。',
    areas: ['/privacy'],
  },
  {
    date: '2026-12-16',
    title: '鍵と金庫の地図: 美術館とグランドホテルのカードキーで要る Mini Drill を2本に直す',
    body: '美術館の金庫室とグランドホテルの隠し倉庫の中に、大きな金庫が2つずつあるのをゲーム内で確かめました。これまでは中に金庫が無いとして0本にしていました。',
    areas: ['/rob-run/tools/keys'],
  },
  {
    date: '2026-12-16',
    title: '以前の PC・fps のページを削除',
    body: 'ゲーミングPCの fps予想などのツール、GPU・CPU の一覧、ゲーム別のページ、ブログを削除し、サイトを ROB RUN だけにしました。利用規約とお問い合わせを ROB RUN の内容に書き直しています。',
    areas: ['/about', '/privacy', '/terms', '/contact', '/changelog'],
  },
  {
    date: '2026-12-15',
    title: 'ツールに「よくある質問」を追加し、データの確かめ方と広告の扱いを書き直す',
    body: '栽培タイマー・同接・ワイプ・デコーダー・Shipments の各ページに、よく聞かれることを3つずつ足しました。このサイトについてのページに3つの札の意味と間違いの知らせ方を、プライバシーポリシーに Google AdSense と Cookie の扱いを書きました。',
    areas: [
      '/rob-run/tools/grow',
      '/rob-run/tools/players',
      '/rob-run/tools/wipe',
      '/rob-run/tools/decoder',
      '/rob-run/tools/shipments',
      '/about',
      '/privacy',
    ],
  },
  {
    date: '2026-12-15',
    title: '記事「武器の選び方」を追加',
    body: 'ワイプ直後にルーティーベイで KL-545（AK）を買う動きから、Mk3 への研究、AP Scalar（Vector）と SR Reaper（ASVAL）の選び分けまでを、性能比較表の数字と実際に遊んだ感想で書きました。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/weapon-picks', '/rob-run/items/weapons', '/rob-run/tools/shipments'],
  },
  {
    date: '2026-12-15',
    title: '記事「銀行口座の作り方」を追加',
    body: '$5,000 の現金とシビリアンの状態で、Downtown の北の銀行の窓口から口座を開く手順を、実際の画面で説明しました。クラン戦の記事からもリンクしています。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/bank-account', '/rob-run/guides/clan-war'],
  },
  {
    date: '2026-12-15',
    title: '記事「クラン戦のやり方」を追加',
    body: 'Looty Bay のお店の縄張りをクランで取り合う流れ（資金の入れ方・申請・3対3・3時間ごとの収入）を、確かめた度合いを分けて書きました。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/clan-war'],
  },
  {
    date: '2026-12-14',
    title: 'サーバーの変え方とワイプのページの題名を、検索で使われる言い方に合わせる',
    areas: ['/rob-run/guides/change-server', '/rob-run/tools/wipe'],
  },
  {
    date: '2026-12-14',
    title: 'ツールとアイテムのページに「あわせて見るページ」を追加',
    body: '鍵の地図からデコーダー計算へ、ワイプの残り時間からサーバーの変え方の記事へ、のように、続けて使うことの多いページへのリンクを各ページの下に置きました。ページの題名と説明も、探すときの言葉（一覧・研究ツリーなど）に合わせて見直しました。',
    // '/rob-run/tools' と '/rob-run/items' は、その下の全ページも指す
    areas: ['/rob-run/news', '/rob-run/guides', '/rob-run/items', '/rob-run/tools'],
  },
  {
    date: '2026-12-14',
    title: '武器名に通称を添える（Vector・ASVAL・AK）',
    body: 'AP Scalar（Vector）・SR Reaper（ASVAL）・KL-545（AK）のように、プレイヤーのあいだでの呼び名を武器名のあとに書くようにしました。',
    areas: ['/rob-run/items/weapons', '/rob-run/tools/shipments'],
  },
  {
    date: '2026-12-14',
    title: '武器の性能比較表を追加',
    body: '武器46丁（Mk2・Mk3 を含む）を、DPS・ダメージ・連射・装弾数・リロード・全ダメージ距離・値段で並べ替えて比べられる表を作りました。値ごとに出典と確認日を出しています。',
    areas: ['/rob-run/items', '/rob-run/items/weapons'],
  },
  {
    date: '2026-12-11',
    title: '英語版を追加',
    body: '海外のプレイヤーからの声を受けて、ROB RUN のページの英語版（/en）を作りました。ヘッダー右上の「English」で切り替えられます。英語版は検索には載せていません。',
    areas: ['/'],
  },
  {
    date: '2026-12-10',
    title: 'ニュース「ソロ専用の街（SOLO）が追加」',
    body: '12月10日のアップデートで試験的に入った、ソロだけの街のモードについて、入り方を実際の画面で説明し、MIXED との違いと同時に入った変更をまとめました。',
    areas: ['/', '/rob-run/news', '/rob-run/news/solo-mode'],
  },
  {
    date: '2026-12-10',
    title: 'タイマーが保存されていることを表示',
    body: '大麻の栽培タイマーとワイプの「自分のサーバー」に、このブラウザに自動で保存され、タブを閉じても PC を切っても消えないことを、見出しのすぐ下に出しました。保存できない環境では、そのことを知らせます。',
    areas: ['/', '/rob-run/tools/grow', '/rob-run/tools/wipe'],
  },
  {
    date: '2026-12-10',
    title: 'シーズンの終了までの残り時間',
    body: '今のシーズン（バトルパス）が終わるまでの残り時間を、トップとワイプの残り時間のページに出しました。終了は日本時間 2027年1月5日 2:00 で、運営者がゲーム内のバトルパスの残り時間で確かめました。',
    areas: ['/', '/rob-run/tools/wipe'],
  },
  {
    date: '2026-12-10',
    title: '栽培タイマーを、ほかのページでも右下に',
    body: '大麻の栽培タイマーで植えた台があると、サイトのほかのページを見ている間も、画面の右下に残り時間が出るようにしました。収穫の通知も、このサイトのどのページを開いていても届きます。あわせて、植えた直後の残り時間が「1:00:01」のように1秒多く出ることがあったのを直しました。',
    areas: ['/rob-run/tools/grow'],
  },
  {
    date: '2026-12-10',
    title: 'トップと配色を新しく',
    body: 'トップの上の部分を、運営者が撮ったゲーム画面（ヘリと車）を大きく置く形にし、新サーバーとワイプの残り時間と同時接続を大きな数字で並べました。サイト全体の色を、紺とオレンジから、炭色と砂の色に変えました。',
    areas: ['/'],
  },
  {
    date: '2026-12-10',
    title: 'ツールの表紙と、共有したときの画像を新しく',
    body: '大麻の栽培タイマーと Shipments の費用の表紙を、ゲーム内の画面にしました。X などにリンクを貼ったときに出る画像を、ゲームの画面とツールの実際の画面が見える形に作り直しました。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/grow', '/rob-run/tools/shipments'],
  },
  {
    date: '2026-12-09',
    title: '記事の一覧を表紙つきのカードに',
    body: 'ガイドとニュースの一覧で、記事を表紙の画像つきのカードで並べるようにしました。ホームの記事の一覧にも小さな表紙を付けました。',
    areas: ['/', '/rob-run/guides', '/rob-run/news'],
  },
  {
    date: '2026-12-09',
    title: '記事「サーバーの変え方」を追加',
    body: 'ROB RUN でサーバーを変える手順（刑務所に戻って選び直す）と、変えると消えるもの・残るものをまとめました。手順と表は運営者がゲーム内で確かめた内容です。あわせて ROB RUN の記事を載せる仕組みを作りました。',
    areas: ['/', '/rob-run/guides', '/rob-run/guides/change-server'],
  },
  {
    date: '2026-12-09',
    title: '大麻の栽培タイマーを追加',
    body: 'Grow Room の栽培台で大麻が育つ時間を、付けている modification（Fan・Water Pump・UV Lamp）ごとに出し、台ごとに自分のタイマーを置けるようにしました。収穫の時刻は日本時間で出ます。育つ時間と短縮の割合はコミュニティ情報で、ゲームから抜けている間も育つことは運営者が確かめました。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/grow'],
  },
  {
    date: '2026-12-09',
    title: 'ツールのページに共有用の画像と構造化データ',
    body: 'X などにツールのページのリンクを貼ったとき、そのツールの絵が出るようにしました。同接と鍵のページは、探されやすい言葉に合わせて題名を直し、サイトの説明文を、値ごとに出典と確認日を添えているという実際のやり方に合わせました。',
    areas: [
      '/',
      '/rob-run/tools',
      '/rob-run/tools/collection',
      '/rob-run/tools/decoder',
      '/rob-run/tools/keys',
      '/rob-run/tools/players',
      '/rob-run/tools/shipments',
      '/rob-run/tools/wipe',
      '/rob-run/items/valuables',
    ],
  },
  {
    date: '2026-12-09',
    title: '運営者の紹介を更新',
    body: '運営者の紹介に、ROB RUN を遊んでいる時間を書き足しました。',
    areas: ['/about'],
  },
  {
    date: '2026-12-09',
    title: 'ツールの入口を同じ大きさにそろえた',
    body: 'トップとツール一覧で、ツールの入口の大きさがツールごとに違っていたのを、全部同じ横長の形にそろえました。同接の推移には直近24時間の記録から描く小さな折れ線、ワイプの残り時間には運営者が撮ったゲーム内のスクリーンショットを付けています。',
    areas: ['/', '/rob-run/tools'],
  },
  {
    date: '2026-12-09',
    title: 'ホームにいまの同時接続、グラフに急な減りの印',
    body: 'ホームの右上で、いまの同時接続と24時間の小さな折れ線を見られるようにしました。推移のグラフでは、人数が急に減った所を赤い帯と番号で示し、グラフの下に、何人から何人に減ったかと理由を出します。理由は運営者が確かめたもの、同じ時間帯の公式のお知らせの順に添え、分からないものは「原因は未確認」と書きます。',
    areas: ['/', '/rob-run/tools/players'],
  },
  {
    date: '2026-12-09',
    title: '同時接続の推移を追加',
    body: 'ROB RUN の Steam 全体の同時接続数を10分ごとに記録し、24時間・7日・30日の推移を日本時間のグラフと日ごとの最大・最小の表で見られるようにしました。記録はこのサイトで取り始めた日からです。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/players', '/privacy'],
  },
  {
    date: '2026-12-07',
    title: '鍵と金庫の地図を追加',
    body: '鍵32本が開ける建物と扉を、ゲーム内の地図と4つの地区ごとの一覧で見られるようにしました。持っている鍵を押すと、地図の上でその建物の場所に印が出て、鍵で開けた先にある大きな金庫の数から、持っていく Mini Drill の本数と額が出ます。値はコミュニティ情報で、ゲーム内での確認はこれからです。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/keys', '/privacy'],
  },
  {
    date: '2026-12-04',
    title: 'Shipments の費用を追加',
    body: 'Shipments の研究171件を、分野ごとに研究できる順の木で並べました。欲しい物を押すと、そこまでの道すじが光り、前提を含めた研究費と購入費の合計、研究の順番、必要な店のティアと刑期が出ます。所持金を入れると、研究の何歩目まで進めるかも分かります。値はコミュニティ情報で、ゲーム内での確認はこれからです。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/shipments', '/privacy'],
  },
  {
    date: '2026-12-03',
    title: 'デコーダー計算を追加',
    body: '拠点の建物11種から狙う建物を選び、警備パネルの枠にヒューズを入れると、防御点と、落とすのに要るデコーダーの数・取り付け時間が出ます。手持ちのデコーダーを入れると、早さ優先と損の少なさ優先の組み合わせを出します。値はコミュニティ情報で、ゲーム内での確認はこれからです。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/decoder', '/privacy'],
  },
  {
    date: '2026-12-03',
    title: 'アイテムの売値一覧を追加し、アイテム画像をレア度で色分け',
    body: '故買屋に売れるアイテム232件を、売値の高い順に並べました。1マスあたりの値段・大きさ・レア度・使うコレクションも載せ、並べ替えと検索ができます。コレクション表の画像も、レア度の色（エキゾチック＝赤、レジェンダリー＝金、エピック＝紫、アンコモン＝緑、コモン＝灰）の地にしました。',
    areas: ['/rob-run/items', '/rob-run/items/valuables', '/rob-run/tools/collection'],
  },
  {
    date: '2026-12-03',
    title: 'コレクション表を追加',
    body: 'コレクションテーブルの全34セットを、品の画像つきで並べました。持っている品に印を付けると、セットの完成数と受け取れる報酬の合計、次に探すとよい品が分かります。中身はコミュニティ情報で、ゲーム内での確認はこれからです。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/collection', '/privacy'],
  },
  {
    date: '2026-12-03',
    title: '新サーバーとワイプの残り時間を追加',
    body: 'トップに、ヨーロッパと米国東部の次の新サーバー（=定期ワイプ）までの残り時間と、公式の事実（基本無料・早期アクセス開始日・サーバーの地域・ワイプの周期・日本語非対応）を出典つきで載せました。ワイプのツールでは、ゲームに出る自分のサーバーの経過時間（LIFETIME）を入れると、ワイプまでの残り時間が出ます。サーバーの種類（First-Timers・Veterans）の説明も載せています。',
    areas: ['/', '/rob-run/tools', '/rob-run/tools/wipe', '/privacy'],
  },
  {
    date: '2026-12-03',
    title: 'サイト名を「ゲームアンカー」に変え、ROB RUN の攻略・ツールサイトに作り直し',
    body: 'トップを ROB RUN のホームにし、メニューをニュース・ツール・アイテム・ガイド・設定とデバイスの5つにしました。このサイトについてとプライバシーポリシーを書き直しています。',
    areas: ['/', '/about', '/privacy'],
  },
  {
    date: '2026-09-01',
    title: 'サイトを公開',
    areas: ['*'],
  },
];

/** パスがその記録の対象か。'/rob-run/tools' は '/rob-run/tools' と '/rob-run/tools/…' の両方に当たる。'/' はホームだけ */
function covers(area: string, path: string): boolean {
  if (area === '*') return true;
  if (area === '/') return path === '/';
  return path === area || path.startsWith(`${area}/`);
}

/** そのページの最終更新日（YYYY-MM-DD）。関係する記録が無ければ公開日 */
export function lastUpdated(path: string): string {
  const dates = CHANGELOG.filter((e) => e.areas.some((a) => covers(a, path))).map((e) => e.date);
  return dates.sort().at(-1)!;
}

/** サイト全体の最終更新日 */
export function siteLastUpdated(): string {
  return CHANGELOG.map((e) => e.date)
    .sort()
    .at(-1)!;
}
