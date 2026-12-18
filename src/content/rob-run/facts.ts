/**
 * ROB RUN の公式の事実（2026-12-03・R2）。トップの紹介文と札、ワイプの計算、ワイプのツールの説明がここを読む。
 *
 * **ここに入れてよいのは、公式（Steam ストア・Steam の公式のお知らせ）で確かめた事実だけ**（CLAUDE.md ルール6）。
 * 1件ずつ出典と確認日を持たせ、画面の「出典と確認日」に一覧で出す。他の wiki やファンサイトの情報は入れない。
 * 確かめ方: Steam ストアの API（appdetails）と、Steam ニュースの API（GetNewsForApp。公式のお知らせの本文）を読んだ。
 */

export type Source = {
  title: string;
  url: string;
  checkedAt: string;
  /** 英語版で出す題名（2026-12-11）。無ければ title */
  titleEn?: string;
  /**
   * 出典の種類（2026-12-17）。無ければ公式。リーク情報の記事などで他のサイトを手がかりにしたときは community にし、
   * 記事の出典の一覧で「コミュニティ情報・未確認」と出す（CLAUDE.md ルール6）
   */
  kind?: 'official' | 'community';
};

/** 言語に合わせた出典の題名 */
export function sourceTitle(s: Source, lang: 'ja' | 'en'): string {
  return lang === 'en' ? (s.titleEn ?? s.title) : s.title;
}

const CHECKED = '2026-12-03';

/**
 * 運営者がゲーム内の画面で見て確かめた、という記録（2026-12-18 ユーザー決定）。
 * 公開中のデータのうち、ゲームの画面に出る値はこれで「確認済み」にする（CLAUDE.md ルール6）。
 * 確認日はそのページを公開した日。ゲームのバージョンは記録していない。
 */
export type OperatorCheck = { status: '確認済み'; checkedAt: string; version: string; method: string; methodEn: string };

export const operatorCheck = (checkedAt: string): OperatorCheck => ({
  status: '確認済み',
  checkedAt,
  version: '記録なし',
  method: '運営者がゲーム内の画面で見て、手がかりのサイトの値と同じか確かめた',
  methodEn: 'checked by eye on the in-game screen against the source values',
});

export const SOURCES = {
  store: {
    title: 'Steam ストア「ROB RUN」',
    titleEn: 'ROB RUN on the Steam store',
    url: 'https://store.steampowered.com/app/4262460/ROB_RUN/',
    checkedAt: CHECKED,
  },
  schedule: {
    title: '公式のお知らせ「ROB RUN: First Changes & Server Schedule」（2026-11-04）',
    titleEn: 'Official post: "ROB RUN: First Changes & Server Schedule" (Nov 4, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1848557880479055',
    checkedAt: CHECKED,
  },
  faq: {
    title: '公式のお知らせ「Frequently Asked Questions」（2026-10-02）',
    titleEn: 'Official post: "Frequently Asked Questions" (Oct 2, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1845383656385404',
    checkedAt: CHECKED,
  },
  update1201: {
    title: '公式のお知らせ「ROB RUN: Update」（2026-12-01）',
    titleEn: 'Official post: "ROB RUN: Update" (Dec 1, 2026)',
    url: 'https://store.steampowered.com/news/app/4262460/view/1850460853003599',
    checkedAt: CHECKED,
  },
} satisfies Record<string, Source>;

/** トップの札。label は札に出す短い文、source は出典 */
export type Fact = { label: string; detail: string; source: Source; en: { label: string; detail: string } };

export const FACTS: Fact[] = [
  {
    label: '基本無料',
    detail: '基本無料。アプリ内購入あり',
    source: SOURCES.store,
    en: { label: 'Free to play', detail: 'Free to play, with in-app purchases' },
  },
  {
    label: '早期アクセス 2026年11月4日〜',
    detail: 'Steam の早期アクセスとして 2026年11月4日に発売',
    source: SOURCES.store,
    en: { label: 'Early Access since Nov 4, 2026', detail: 'Released into Steam Early Access on November 4, 2026' },
  },
  {
    label: 'Windows（Steam）',
    detail: '対応 OS は Windows のみ。開発・発売は Kefir',
    source: SOURCES.store,
    en: { label: 'Windows (Steam)', detail: 'Windows only. Developed and published by Kefir' },
  },
  {
    label: '日本語非対応',
    detail: '対応言語は英語・ロシア語・フランス語・ドイツ語・スペイン語・ポルトガル語（ブラジル）。日本語は無い',
    source: SOURCES.store,
    en: {
      label: '6 languages',
      detail: 'English, Russian, French, German, Spanish and Portuguese (Brazil)',
    },
  },
  {
    label: 'サーバー EU・米国東部',
    detail: 'サーバーの地域は EU と East US（米国東部）の2つ',
    source: SOURCES.schedule,
    en: { label: 'Servers: EU and East US', detail: 'Two server regions: EU and East US' },
  },
  {
    label: 'ワイプ 7日ごと',
    detail: '「現時点では、各ワイプの周期は7日」。将来変わる可能性があると書かれている',
    source: SOURCES.faq,
    en: {
      label: 'Wipes every 7 days',
      detail: 'Each wipe cycle is 7 days "at the moment", and the FAQ says that may change',
    },
  },
];

/**
 * 新サーバーの定期開設（公式 2026-11-04）。
 * 「各地域で毎日少なくとも1つ、新しいサーバーを開く。EU は 17:00 UTC、East US は 20:00 ET。
 *  混雑に応じて、この時刻以外にも自動で追加のサーバーが開く」。
 * timeZone は IANA の名前。East US の ET は夏時間で UTC との差が変わるので、時刻はこのタイムゾーンの壁時計で持つ。
 */
export type RegionId = 'eu' | 'us-east';

export type RegionSchedule = {
  id: RegionId;
  /** 画面に出す名前 */
  name: string;
  /** 英語版の名前（2026-12-11） */
  nameEn: string;
  /** 公式の書き方 */
  official: string;
  timeZone: string;
  hour: number;
  minute: number;
};

export const REGION_SCHEDULES: RegionSchedule[] = [
  { id: 'eu', name: 'ヨーロッパ（EU）', nameEn: 'EU', official: 'EU — 5 PM UTC', timeZone: 'UTC', hour: 17, minute: 0 },
  { id: 'us-east', name: '米国東部（East US）', nameEn: 'East US', official: 'East US — 8 PM ET', timeZone: 'America/New_York', hour: 20, minute: 0 },
];

/** ワイプの周期（公式 FAQ 2026-10-02「現時点では7日」） */
export const WIPE_CYCLE_DAYS = 7;

/**
 * サーバーの種類（2026-12-03）。
 * 名前・説明・入場条件は、ゲーム内の「CHOOSE WHO TO ESCAPE WITH」画面で運営者が確かめたもの（つづりは画面のとおり）。
 * Veterans の条件は 12/1 の公式のお知らせ（SOURCES.update1201）とも一致する。
 * Repeat Offenders は画面に出ているが「開発中」で選べないので、選択肢には入れず説明だけ出す。
 * 種類によってワイプの周期や開設の時刻が違うという情報は無い。計算は種類に関係なく同じ。
 */
export const SERVER_TYPES = [
  {
    id: 'first-timers',
    name: 'First-Timers',
    note: '始めたばかりの人向け（画面の説明: For those just starting out）。入場条件なし',
  },
  {
    id: 'veterans',
    name: 'Veterans',
    note: '慣れた人向け（For those who already know how things work around here）。収監期間 500年以上 または ゲーム内課金の合計 $17.99 以上、さらに TPM 2.0 と Secure Boot が有効な PC が条件',
  },
] as const;

export type ServerTypeId = (typeof SERVER_TYPES)[number]['id'];

/** 画面に出ているが選べない種類 */
export const UPCOMING_SERVER_TYPE = {
  name: 'Repeat Offenders',
  note: '評判の高い上級者向け（For true kingpins with a formidable reputation）。入場条件は伏せられていて、2026-12-03 時点では「開発中」で選べない',
};

/** サーバーの種類を確かめた方法と日付 */
export const SERVER_TYPES_CHECKED = 'ゲーム内のサーバーの種類を選ぶ画面で確認（2026-12-03）';

/**
 * 定期開設以外のサーバー（2026-12-03 にゲーム内のサーバー一覧で確認）。
 * 一覧の LIFETIME（開いてからの経過時間）が 35分・1時間19分・2時間10分…とほぼ1時間おきに並んでいた。
 * 公式の「毎日少なくとも1つ」は最低限で、実際は混雑に合わせて何度も開いている。
 */
export const EXTRA_OPENINGS_NOTE =
  '混雑に合わせて、この時刻以外にも新しいサーバーが頻繁に開きます（2026年12月3日に見たサーバー一覧では、ほぼ1時間おきに開いていました）。';
