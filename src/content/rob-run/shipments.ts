import { operatorCheck } from './facts';
import type { RarityId } from './rarity';

/**
 * Shipments（Lenny のパソコンでの研究）の木（2026-12-04）。研究すると Black Market で買えるようになる。
 *
 * 2026-12-18 ユーザー決定: ゲームの画面に出る値は「確認済み」（運営者が画面で見て確かめた。確認日は公開した日・バージョンは記録なし）。
 *   出典のサイトは「手がかり」として残す。 値段・研究費が対象。
 * 手がかりは robrun-wiki.com の Shipments プランナーで、
 * その wiki も robrun.info が読んだゲームデータとしている。ゲーム内で確かめたら SHIPMENTS_SOURCE を直し、
 * 値が違えばその行を直す。日本語の名前はこのサイトで付けたもの（車と銃の型名は英語のまま）。
 *
 * 1行: S(id, 英語名, 日本語名, 分野, 店のティア(0=不明), レア度, 研究費, 購入費, 前提の id, 必要な刑期(年))
 * 前提はどれも 0〜1件なので、分野ごとに木になる。画像は public/rob-run/shipments/<id>.webp
 */

export type BranchId = 'vehicles' | 'weapons' | 'equipment' | 'gadgets' | 'furniture' | 'production' | 'titles' | 'construction';

export const BRANCHES: { id: BranchId; ja: string; en: string }[] = [
  { id: 'vehicles', ja: '車両', en: 'Vehicles' },
  { id: 'weapons', ja: '武器', en: 'Weapons' },
  { id: 'equipment', ja: '装備', en: 'Equipment' },
  { id: 'gadgets', ja: 'ガジェット', en: 'Gadgets' },
  { id: 'furniture', ja: '家具', en: 'Furniture' },
  { id: 'production', ja: '生産', en: 'Production' },
  { id: 'titles', ja: '権利書・バッジ', en: 'Documents' },
  { id: 'construction', ja: '建築', en: 'Construction' },
];

export type Shipment = {
  id: string;
  en: string;
  ja: string;
  branch: BranchId;
  /** 売っている店のティア（1〜3）。0 は不明 */
  tier: 0 | 1 | 2 | 3;
  rarity: RarityId;
  research: number;
  price: number;
  /** 先に研究が要る物の id */
  pre?: string;
  /** 必要な刑期（年） */
  jail?: number;
};

const S = (
  id: string,
  en: string,
  ja: string,
  branch: BranchId,
  tier: 0 | 1 | 2 | 3,
  rarity: RarityId,
  research: number,
  price: number,
  pre = '',
  jail = 0,
): Shipment => ({ id, en, ja, branch, tier, rarity, research, price, ...(pre ? { pre } : {}), ...(jail ? { jail } : {}) });

export const SHIPMENTS: Shipment[] = [
  // 車両
  S('car_inventory_1', 'Trunk Bags', 'トランクバッグ', 'vehicles', 1, 'uncommon', 20000, 1200, 'longhorn_van'),
  S('car_ecu_1', 'ECU', 'ECU', 'vehicles', 1, 'uncommon', 30000, 14000, 'fukurou_tensa'),
  S('fukurou_tensa', 'Fukurou Tensa', 'Fukurou Tensa', 'vehicles', 1, 'uncommon', 50000, 200000),
  S('longhorn_van', 'Longhorn Van', 'Longhorn Van', 'vehicles', 1, 'uncommon', 50000, 180000),
  S('car_steering_rack_1', 'Steering Rack', 'ステアリングラック', 'vehicles', 2, 'epic', 100000, 68000, 'fukurou_tensa'),
  S('car_suspension_2', 'Racing Rotor', 'レース用ローター', 'vehicles', 2, 'epic', 100000, 61500, 'car_steering_rack_1', 75),
  S('car_turbocharger_1', 'Turbo Kit', 'ターボキット', 'vehicles', 2, 'epic', 110000, 79500, 'royal_e'),
  S('car_engine_cooling_1', 'Intercooler', 'インタークーラー', 'vehicles', 2, 'epic', 120000, 72000, 'fukurou_tensa'),
  S('car_inventory_2', 'Large Trunk Bags', '大きいトランクバッグ', 'vehicles', 2, 'epic', 130000, 70500, 'car_inventory_1'),
  S('car_cargo_1', 'Cargo Rack', '荷台ラック', 'vehicles', 2, 'epic', 150000, 86500, 'longhorn_titan'),
  S('car_ecu_2', 'Improved ECU', '改良型ECU', 'vehicles', 2, 'epic', 160000, 75000, 'car_ecu_1'),
  S('longhorn_titan', 'Longhorn Titan', 'Longhorn Titan', 'vehicles', 2, 'epic', 200000, 900000, 'longhorn_van'),
  S('royal_e', 'Royal E', 'Royal E', 'vehicles', 2, 'epic', 200000, 1000000, 'fukurou_tensa'),
  S('car_engine_cooling_2', 'Improved Intercooler', '改良型インタークーラー', 'vehicles', 3, 'legendary', 200000, 270000, 'car_engine_cooling_1'),
  S('car_police_radio_1', 'Police Radio Car Module', '車載の警察無線', 'vehicles', 3, 'legendary', 200000, 300000, 'longhorn_titan', 275),
  S('car_turbocharger_2', 'Improved Turbo Kit', '改良型ターボキット', 'vehicles', 3, 'legendary', 210000, 238000, 'car_turbocharger_1'),
  S('car_inventory_3', 'Spacious Trunk Bags', '広いトランクバッグ', 'vehicles', 3, 'legendary', 220000, 270000, 'car_inventory_2'),
  S('car_steering_rack_2', 'Reinforced Steering Rack', '強化ステアリングラック', 'vehicles', 3, 'legendary', 220000, 270000, 'car_steering_rack_1'),
  S('car_cargo_2', 'Reinforced Cargo Rack', '強化荷台ラック', 'vehicles', 3, 'legendary', 250000, 350000, 'car_cargo_1'),
  S('car_ecu_3', 'High-performance ECU', '高性能ECU', 'vehicles', 3, 'legendary', 260000, 330000, 'car_ecu_2'),
  S('longhorn_wild', 'Longhorn Wild', 'Longhorn Wild', 'vehicles', 3, 'legendary', 500000, 4500000, 'royal_e'),
  S('royal_j', 'Royal J', 'Royal J', 'vehicles', 3, 'legendary', 500000, 4000000, 'longhorn_titan'),
  S('buletti_soltempra', 'Buletti Soltempra', 'Buletti Soltempra', 'vehicles', 3, 'exotic', 2000000, 10000000, 'longhorn_wild'),
  S('romanov_r8', 'Romanov R8', 'Romanov R8', 'vehicles', 3, 'exotic', 2000000, 10000000),

  // 武器
  S('dp9_m1', 'DP-9', 'DP-9', 'weapons', 1, 'uncommon', 0, 300),
  S('cb45_m1', 'CB45', 'CB45', 'weapons', 1, 'uncommon', 15000, 3780, 'mc10_m1', 15),
  S('harris500_m1', 'Harris 500', 'Harris 500', 'weapons', 1, 'uncommon', 15000, 3500),
  S('mc10_m1', 'MC-10', 'MC-10', 'weapons', 1, 'uncommon', 15000, 3500),
  S('dp9_m2', 'DP-9 Mk2', 'DP-9 Mk2', 'weapons', 1, 'uncommon', 25000, 300, 'dp9_m1'),
  S('kl545_m1', 'KL-545', 'KL-545', 'weapons', 1, 'uncommon', 25000, 6000),
  S('cb45_m2', 'CB45 Mk2', 'CB45 Mk2', 'weapons', 1, 'uncommon', 30000, 3780, 'cb45_m1', 25),
  S('harris500_m2', 'Harris 500 Mk2', 'Harris 500 Mk2', 'weapons', 1, 'uncommon', 30000, 3500, 'harris500_m1'),
  S('mc10_m2', 'MC-10 Mk2', 'MC-10 Mk2', 'weapons', 1, 'uncommon', 30000, 3500, 'mc10_m1'),
  S('kl545_m2', 'KL-545 Mk2', 'KL-545 Mk2', 'weapons', 1, 'uncommon', 50000, 6000, 'kl545_m1'),
  S('cb45_m3', 'CB45 Mk3', 'CB45 Mk3', 'weapons', 2, 'uncommon', 60000, 3780, 'cb45_m2', 35),
  S('harris500_m3', 'Harris 500 Mk3', 'Harris 500 Mk3', 'weapons', 2, 'uncommon', 60000, 3500, 'harris500_m2'),
  S('mc10_m3', 'MC-10 Mk3', 'MC-10 Mk3', 'weapons', 2, 'uncommon', 60000, 3500, 'mc10_m2'),
  S('kl545_m3', 'KL-545 Mk3', 'KL-545 Mk3', 'weapons', 2, 'uncommon', 100000, 6000, 'kl545_m2'),
  S('lbr44_m1', 'LBR-44', 'LBR-44', 'weapons', 2, 'epic', 100000, 20000, 'dp9_m1'),
  S('starh_m1', 'STAR-H', 'STAR-H', 'weapons', 2, 'epic', 100000, 27500, 'kl545_m1', 180),
  S('jp7_m1', 'JP-7', 'JP-7', 'weapons', 2, 'epic', 160000, 29000, 'mc10_m1'),
  S('ordr12_m1', 'ORDR-12', 'ORDR-12', 'weapons', 2, 'epic', 160000, 28000, 'harris500_m1'),
  S('lbr44_m2', 'LBR-44 Mk2', 'LBR-44 Mk2', 'weapons', 2, 'epic', 200000, 20000, 'lbr44_m1'),
  S('rc556_m1', 'RC 5.56', 'RC 5.56', 'weapons', 2, 'epic', 200000, 32000, 'kl545_m1'),
  S('starh_m2', 'STAR-H Mk2', 'STAR-H Mk2', 'weapons', 2, 'epic', 200000, 27500, 'starh_m1', 190),
  S('jp7_m2', 'JP-7 Mk2', 'JP-7 Mk2', 'weapons', 2, 'epic', 320000, 29000, 'jp7_m1'),
  S('ordr12_m2', 'ORDR-12 Mk2', 'ORDR-12 Mk2', 'weapons', 2, 'epic', 320000, 28000, 'ordr12_m1'),
  S('rc556_m2', 'RC 5.56 Mk2', 'RC 5.56 Mk2', 'weapons', 2, 'epic', 400000, 32000, 'rc556_m1'),
  S('drm14_m1', 'DRM-14', 'DRM-14', 'weapons', 3, 'legendary', 200000, 103500, 'rc556_m1', 950),
  S('vulture50_m1', 'Vulture 50', 'Vulture 50', 'weapons', 3, 'legendary', 300000, 50000, 'lbr44_m1'),
  S('apscalar_m1', 'AP Scalar', 'AP Scalar', 'weapons', 3, 'legendary', 400000, 115000, 'jp7_m1'),
  S('drm14_m2', 'DRM-14 Mk2', 'DRM-14 Mk2', 'weapons', 3, 'legendary', 400000, 103500, 'drm14_m1', 975),
  S('srreaper_m1', 'SR Reaper', 'SR Reaper', 'weapons', 3, 'legendary', 400000, 120000, 'rc556_m1'),
  S('starh_m3', 'STAR-H Mk3', 'STAR-H Mk3', 'weapons', 3, 'epic', 400000, 27500, 'starh_m2', 200),
  S('tag12k_m1', 'TAG-12K', 'TAG-12K', 'weapons', 3, 'legendary', 400000, 110000, 'ordr12_m1'),
  S('vulture50_m2', 'Vulture 50 Mk2', 'Vulture 50 Mk2', 'weapons', 3, 'legendary', 600000, 50000, 'vulture50_m1'),
  S('jp7_m3', 'JP-7 Mk3', 'JP-7 Mk3', 'weapons', 3, 'epic', 640000, 29000, 'jp7_m2'),
  S('ordr12_m3', 'ORDR-12 Mk3', 'ORDR-12 Mk3', 'weapons', 3, 'epic', 640000, 28000, 'ordr12_m2'),
  S('apscalar_m2', 'AP Scalar Mk2', 'AP Scalar Mk2', 'weapons', 3, 'legendary', 800000, 115000, 'apscalar_m1'),
  S('drm14_m3', 'DRM-14 Mk3', 'DRM-14 Mk3', 'weapons', 3, 'legendary', 800000, 103500, 'drm14_m2', 1000),
  S('rc556_m3', 'RC 5.56 Mk3', 'RC 5.56 Mk3', 'weapons', 3, 'epic', 800000, 32000, 'rc556_m2'),
  S('srreaper_m2', 'SR Reaper Mk2', 'SR Reaper Mk2', 'weapons', 3, 'legendary', 800000, 120000, 'srreaper_m1'),
  S('tag12k_m2', 'TAG-12K Mk2', 'TAG-12K Mk2', 'weapons', 3, 'legendary', 800000, 110000, 'tag12k_m1'),
  S('apscalar_m3', 'AP Scalar Mk3', 'AP Scalar Mk3', 'weapons', 3, 'legendary', 1600000, 115000, 'apscalar_m2'),
  S('srreaper_m3', 'SR Reaper Mk3', 'SR Reaper Mk3', 'weapons', 3, 'legendary', 1600000, 120000, 'srreaper_m2'),
  S('tag12k_m3', 'TAG-12K Mk3', 'TAG-12K Mk3', 'weapons', 3, 'legendary', 1600000, 110000, 'tag12k_m2'),

  // 装備
  S('belt_1', 'Versatile Pouch', '多用途ポーチ（コモン）', 'equipment', 0, 'common', 5000, 250),
  S('afak_1', 'AFAK', 'AFAK（救急キット）', 'equipment', 1, 'uncommon', 5000, 500, 'painkiller_1', 5),
  S('armor_plate_1', 'Steel Plate', '鋼板プレート', 'equipment', 1, 'uncommon', 5000, 1000, 'vest1_m1'),
  S('backpack_2', 'Sports Bag', 'スポーツバッグ', 'equipment', 1, 'uncommon', 5000, 5000),
  S('vest1_m1', 'Light Body Armor', '軽量ボディアーマー', 'equipment', 1, 'common', 5000, 4000),
  S('belt_2', 'Versatile Pouch', '多用途ポーチ（アンコモン）', 'equipment', 1, 'uncommon', 10000, 1200, 'belt_1'),
  S('painkiller_1', 'Painkillers', '鎮痛剤', 'equipment', 1, 'uncommon', 10000, 500, 'belt_1'),
  S('vest2_m1', 'Medium Body Armor', '中型ボディアーマー', 'equipment', 1, 'uncommon', 15000, 15000, 'vest1_m1'),
  S('flash_grenade_1', 'Flash Grenade', '閃光手榴弾', 'equipment', 1, 'epic', 25000, 4000, 'belt_2'),
  S('painkiller_2', 'Painkillers Epic', '鎮痛剤（エピック）', 'equipment', 2, 'epic', 20000, 1600, 'painkiller_1'),
  S('belt_3', 'Versatile Pouch', '多用途ポーチ（エピック）', 'equipment', 2, 'epic', 25000, 2700, 'belt_2'),
  S('injector_1', 'Injector Epic', '注射器（エピック）', 'equipment', 2, 'epic', 25000, 2000, 'painkiller_2'),
  S('backpack_3', 'Sports Bag Epic', 'スポーツバッグ（エピック）', 'equipment', 2, 'epic', 35000, 15000, 'backpack_2'),
  S('frag_grenade_1', 'Frag Grenade', '破片手榴弾', 'equipment', 2, 'legendary', 75000, 14960, 'flash_grenade_1'),
  S('vest3_m1', 'Assault Body Armor', '突撃用ボディアーマー', 'equipment', 2, 'epic', 250000, 70000, 'vest2_m1'),
  S('belt_4', 'Versatile Pouch', '多用途ポーチ（レジェンダリー）', 'equipment', 3, 'legendary', 50000, 12000, 'belt_3'),
  S('injector_2', 'Injector Legendary', '注射器（レジェンダリー）', 'equipment', 3, 'legendary', 50000, 6000, 'injector_1'),
  S('armor_plate_2', 'Steel Plate Legendary', '鋼板プレート（レジェンダリー）', 'equipment', 3, 'legendary', 100000, 5000, 'armor_plate_1', 225),
  S('backpack_4', 'Sports Bag Legendary', 'スポーツバッグ（レジェンダリー）', 'equipment', 3, 'legendary', 150000, 40000, 'backpack_3'),
  S('vest4_m1', 'Heavy Body Armor', '重ボディアーマー', 'equipment', 3, 'legendary', 500000, 140000, 'vest3_m1'),

  // ガジェット
  S('action_camera_1_cumulative', 'Action Camera', 'アクションカメラ（アンコモン）', 'gadgets', 0, 'uncommon', 5000, 15000),
  S('lockpick_1', 'Lockpick', 'ピッキングツール', 'gadgets', 1, 'uncommon', 5000, 99),
  S('police_radio_1', 'Police Radio', '警察無線', 'gadgets', 2, 'epic', 25000, 10000, '', 60),
  S('tablet_1_cumulative', 'Code Tablet', 'コード解析タブレット', 'gadgets', 2, 'epic', 25000, 20000, 'action_camera_1_cumulative'),
  S('action_camera_2_cumulative', 'Action Camera', 'アクションカメラ（エピック）', 'gadgets', 2, 'epic', 35000, 30000, 'action_camera_1_cumulative'),
  S('cargo_manifest_2_cumulative', 'Cargo Sheet', '積荷リスト', 'gadgets', 2, 'epic', 50000, 30000, 'action_camera_1_cumulative', 410),
  S('storage_lockpick_1', 'Master Key', 'マスターキー', 'gadgets', 2, 'epic', 50000, 55000, 'lockpick_1'),
  S('usb_1_cumulative', 'USB Hacking Tool', 'USBハッキングツール', 'gadgets', 2, 'legendary', 50000, 50000, 'tablet_1_cumulative'),
  S('mini_drill_1', 'Mini Drill', '小型ドリル', 'gadgets', 2, 'epic', 100000, 18000, 'lockpick_1'),
  S('action_camera_3_cumulative', 'Action Camera', 'アクションカメラ（レジェンダリー）', 'gadgets', 3, 'legendary', 80000, 50000, 'action_camera_2_cumulative'),
  S('deposit_box_1_cumulative', 'Deposit Box Keys', '貸金庫の鍵', 'gadgets', 3, 'legendary', 100000, 100000, 'usb_1_cumulative'),

  // 家具
  S('cargo_workbench_1', 'Cargo Workbench', '荷物の作業台', 'furniture', 1, 'uncommon', 5000, 15000),
  S('collection_table', 'Collection Table', 'コレクションテーブル', 'furniture', 1, 'uncommon', 5000, 15000),
  S('first_aid_cabinet_1', 'First Aid Cabinet', '救急箱の棚', 'furniture', 1, 'uncommon', 5000, 15000),
  S('money_workbench_speedup_1', 'Banknote Counter', '紙幣計数機（アンコモン）', 'furniture', 1, 'uncommon', 10000, 30000),
  S('shelving_1', 'Small Rack', '小さい棚', 'furniture', 1, 'common', 12000, 3500),
  S('cargo_exchange_workbench_speedup_upgrade_1', 'Label Printer', 'ラベルプリンター（アンコモン）', 'furniture', 1, 'uncommon', 15000, 30000, 'cargo_exchange_workbench_1'),
  S('storage_4', 'Small Nightstand', '小さいナイトテーブル', 'furniture', 1, 'common', 15000, 4000),
  S('cargo_exchange_workbench_1', 'Contraband Workbench', '密輸品の作業台', 'furniture', 1, 'uncommon', 20000, 20000),
  S('cargo_workbench_toolbox_1', 'Locksmith Tools', '錠前師の工具', 'furniture', 1, 'uncommon', 20000, 15000, 'cargo_workbench_1'),
  S('collection_upgrade_1', 'Additional Collection', '追加コレクション', 'furniture', 1, 'uncommon', 25000, 34000, 'collection_table'),
  S('shelving_4', 'Small Security Cabinet', '小さい保管庫', 'furniture', 1, 'uncommon', 40000, 30300, 'shelving_1', 30),
  S('storage_1', 'Small Safe', '小さい金庫', 'furniture', 1, 'uncommon', 50000, 32000, 'storage_4'),
  S('shelving_2', 'Medium Rack', '中くらいの棚', 'furniture', 2, 'uncommon', 25000, 26500, 'shelving_1'),
  S('storage_5', 'Medium Nightstand', '中くらいのナイトテーブル', 'furniture', 2, 'uncommon', 30000, 29200, 'storage_4'),
  S('cargo_workbench_circular_saw_1', 'Cargo Saw', '荷物用の丸ノコ', 'furniture', 2, 'epic', 45000, 41000, 'cargo_workbench_toolbox_1'),
  S('collection_upgrade_2', 'Special Collection', '特別コレクション', 'furniture', 2, 'epic', 50000, 100000, 'collection_upgrade_1'),
  S('money_workbench_speedup_2', 'Banknote Counter Epic', '紙幣計数機（エピック）', 'furniture', 2, 'epic', 50000, 65000, 'money_workbench_speedup_1'),
  S('shelving_5', 'Medium Security Cabinet', '中くらいの保管庫', 'furniture', 2, 'epic', 90000, 70000, 'shelving_4', 140),
  S('storage_2', 'Medium Safe', '中くらいの金庫', 'furniture', 2, 'epic', 100000, 68000, 'storage_1'),
  S('cargo_exchange_workbench_additional_slot_upgrade', 'Tool Box Epic', '工具箱（エピック）', 'furniture', 2, 'epic', 150000, 200000, 'cargo_exchange_workbench_1'),
  S('shelving_3', 'Large Rack', '大きい棚', 'furniture', 3, 'epic', 45000, 46500, 'shelving_2'),
  S('storage_6', 'Large Nightstand', '大きいナイトテーブル', 'furniture', 3, 'epic', 50000, 45400, 'storage_5'),
  S('cargo_exchange_workbench_speedup_upgrade_2', 'Label Printer', 'ラベルプリンター（レジェンダリー）', 'furniture', 3, 'legendary', 75000, 150000, 'cargo_exchange_workbench_speedup_upgrade_1'),
  S('cargo_workbench_slot_1', 'Bench Vise', '万力', 'furniture', 3, 'legendary', 100000, 250000, 'cargo_workbench_circular_saw_1'),
  S('collection_upgrade_3', 'Unique Collection', 'ユニークコレクション', 'furniture', 3, 'legendary', 100000, 250000, 'collection_upgrade_2'),
  S('shelving_6', 'Large Security Cabinet', '大きい保管庫', 'furniture', 3, 'legendary', 130000, 132000, 'shelving_5', 500),
  S('money_workbench_speedup_3', 'Banknote Counter', '紙幣計数機（レジェンダリー）', 'furniture', 3, 'legendary', 150000, 150000, 'money_workbench_speedup_2'),
  S('storage_3', 'Large Safe', '大きい金庫', 'furniture', 3, 'legendary', 150000, 127000, 'storage_2'),
  S('cargo_exchange_workbench_additional_double_slot_upgrade', 'Tool Box', '工具箱（レジェンダリー）', 'furniture', 3, 'legendary', 300000, 400000, 'cargo_exchange_workbench_additional_slot_upgrade'),

  // 生産
  S('cargo_production_workbench_upgrade_engine_1', 'Industrial Engine', '工業用エンジン', 'production', 1, 'uncommon', 10000, 20000, 'cargo_production_workbench_1'),
  S('cargo_workbench_lab_table_1', 'Lab Table', '実験台', 'production', 1, 'uncommon', 10000, 15000, 'meth_lab_1'),
  S('cargo_charge_workbench_lab_freezer_1', 'Industrial Freezer', '業務用冷凍庫（アンコモン）', 'production', 1, 'uncommon', 15000, 20000, 'cargo_production_workbench_1'),
  S('cargo_production_workbench_1', 'Chemical Reactor', '化学反応器（アンコモン）', 'production', 1, 'uncommon', 20000, 40000, 'meth_lab_1'),
  S('cargo_charge_workbench_garden_bed', 'Grow Table', '栽培台', 'production', 1, 'uncommon', 30000, 40000, 'narco_farm_1'),
  S('fan_1', 'Fan', '換気扇', 'production', 1, 'uncommon', 100000, 25000, 'cargo_charge_workbench_garden_bed'),
  S('narco_farm_1', 'Grow Room', '栽培室', 'production', 1, 'epic', 150000, 100000),
  S('meth_lab_1', 'Chemical Laboratory', '化学ラボ', 'production', 1, 'epic', 160000, 110000),
  S('cargo_open_workbench_upgrade_additional_slot_2', 'Laboratory Scales', '実験用はかり', 'production', 2, 'uncommon', 15000, 15000, 'cargo_workbench_lab_table_1', 335),
  S('cargo_charge_workbench_lab_freezer_2', 'Industrial Freezer', '業務用冷凍庫（エピック）', 'production', 2, 'epic', 30000, 90000, 'cargo_charge_workbench_lab_freezer_1'),
  S('cargo_charge_workbench_upgrade_evaporator_1', 'Improved Evaporator', '改良型エバポレーター', 'production', 2, 'epic', 40000, 100000, 'cargo_charge_workbench_lab_freezer_1'),
  S('cargo_production_workbench_upgrade_thermometer_1', 'Industrial Thermometer', '工業用温度計', 'production', 2, 'epic', 50000, 120000, 'cargo_production_workbench_upgrade_engine_1'),
  S('cargo_production_workbench_2', 'Chemical Reactor', '化学反応器（エピック）', 'production', 2, 'epic', 150000, 300000, 'cargo_production_workbench_1'),
  S('water_pump_2', 'Water Pump', '水ポンプ', 'production', 2, 'epic', 200000, 70000, 'fan_1'),
  S('cargo_charge_workbench_lab_freezer_3', 'Industrial Freezer', '業務用冷凍庫（レジェンダリー）', 'production', 3, 'legendary', 100000, 250000, 'cargo_charge_workbench_lab_freezer_2'),
  S('cargo_charge_workbench_upgrade_refrigerant_1', 'Quality Refrigerant', '高品質の冷媒', 'production', 3, 'legendary', 100000, 250000, 'cargo_charge_workbench_upgrade_evaporator_1'),
  S('cargo_production_workbench_upgrade_converter_1', 'Chemical Converter', '化学変換器', 'production', 3, 'legendary', 150000, 300000, 'cargo_production_workbench_upgrade_thermometer_1'),
  S('cargo_production_workbench_3', 'Chemical Reactor', '化学反応器（レジェンダリー）', 'production', 3, 'legendary', 350000, 700000, 'cargo_production_workbench_2'),
  S('uv_lamp_3', 'UV Lamp', 'UVランプ', 'production', 3, 'legendary', 500000, 250000, 'water_pump_2'),

  // 権利書・バッジ
  S('police_badge_1', "Sergeant's Badge", '巡査部長のバッジ', 'titles', 1, 'uncommon', 30000, 8000),
  S('plot_sale_1', 'Land Plot Title Level 1', '土地の権利書 Lv.1', 'titles', 1, 'uncommon', 50000, 100000),
  S('settlement_sale_1', 'Settlement Title Level 1', '集落の権利書 Lv.1', 'titles', 1, 'uncommon', 100000, 200000),
  S('plot_sale_2', 'Land Plot Title Level 2', '土地の権利書 Lv.2', 'titles', 1, 'epic', 200000, 800000, 'plot_sale_1'),
  S('settlement_sale_2', 'Settlement Title Level 2', '集落の権利書 Lv.2', 'titles', 1, 'epic', 500000, 2000000, 'settlement_sale_1'),
  S('police_badge_2', "Lieutenant's Badge", '警部補のバッジ', 'titles', 2, 'epic', 200000, 40000, 'police_badge_1'),
  S('plot_sale_3', 'Land Plot Title Level 3', '土地の権利書 Lv.3', 'titles', 2, 'legendary', 1000000, 2000000, 'plot_sale_2'),
  S('settlement_sale_3', 'Settlement Title Level 3', '集落の権利書 Lv.3', 'titles', 2, 'legendary', 2000000, 6000000, 'settlement_sale_2'),
  S('police_badge_3', "Captain's Badge", '警部のバッジ', 'titles', 3, 'legendary', 500000, 100000, 'police_badge_2'),

  // 建築
  S('home_1', 'Trailer', 'トレーラー', 'construction', 1, 'uncommon', 0, 10000),
  S('car_lift_1', 'Car Lift', 'カーリフト', 'construction', 1, 'uncommon', 5000, 10000),
  S('car_garage_1', 'Car Garage', 'ガレージ', 'construction', 1, 'uncommon', 10000, 25000, 'car_lift_1'),
  S('defense_module_1', 'Electronic Fuse', 'ヒューズ（アンコモン）', 'construction', 1, 'uncommon', 10000, 20000),
  S('location_alarm_1', 'Alarm System', '警報装置（アンコモン）', 'construction', 1, 'uncommon', 15000, 30000, 'defense_module_1', 105),
  S('wall_2', 'Mesh Fence', '金網フェンス', 'construction', 1, 'uncommon', 25000, 15000),
  S('workshop_building_1', 'Workshop', '作業場', 'construction', 1, 'epic', 125000, 75000, 'car_lift_1'),
  S('storage_building_1', 'Warehouse', '倉庫', 'construction', 1, 'epic', 130000, 100000, 'workshop_building_1'),
  S('personal_alarm_1', 'Alarm System', '警報装置（エピック）', 'construction', 2, 'epic', 25000, 60000, 'defense_module_1'),
  S('car_garage_2', 'Large Car Garage', '大きいガレージ', 'construction', 2, 'epic', 40000, 70000, 'car_garage_1'),
  S('clan_alarm_1', 'Alarm System', '警報装置（レジェンダリー）', 'construction', 2, 'legendary', 50000, 200000, 'personal_alarm_1'),
  S('wall_3', 'Metal Fence', '鉄板フェンス', 'construction', 2, 'epic', 100000, 50000, 'wall_2'),
  S('defense_module_2', 'Electronic Fuse Epic', 'ヒューズ（エピック）', 'construction', 2, 'epic', 150000, 100000, 'defense_module_1'),
  S('helicopter_garage_1', 'Helipad', 'ヘリポート', 'construction', 2, 'legendary', 200000, 500000, 'car_garage_2'),
  S('home_2', 'Small House', 'スモールハウス', 'construction', 2, 'epic', 200000, 600000, 'home_1'),
  S('wall_4', 'Concrete Fence', 'コンクリート塀', 'construction', 3, 'legendary', 200000, 500000, 'wall_3'),
  S('defense_module_3', 'Electronic Fuse Legendary', 'ヒューズ（レジェンダリー）', 'construction', 3, 'legendary', 500000, 250000, 'defense_module_2'),
];

export const SHIPMENT_BY_ID = new Map(SHIPMENTS.map((s) => [s.id, s]));

export const shipmentImage = (id: string) => `/rob-run/shipments/${id}.webp`;

export const SHIPMENTS_SOURCE = {
  status: 'コミュニティ情報・未確認' as const,
  title: 'robrun-wiki.com の Shipments プランナー（robrun.info のゲームデータが元）',
  titleEn: 'robrun-wiki.com Shipments planner (based on game data from robrun.info)',
  url: 'https://robrun-wiki.com/ja/tools/shipments-planner/',
  checkedAt: '2026-12-04',
  /** 値段・研究費を運営者が画面で確かめた（2026-12-18 決定・確認日は公開日） */
  confirmed: operatorCheck('2026-12-04'),
};
