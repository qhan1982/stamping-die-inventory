/* ==========================================================================
   冲压模具部件库存管理系统 · 基础数据与演示数据生成
   - 零依赖；首次打开（或恢复演示数据）时按“当前日期”回溯生成出入库流水
   - 所有日期均为相对生成时刻计算，保证图表与“本月/近6个月”统计始终有数据
   ========================================================================== */
(function () {
  'use strict';

  var DAY = 86400000;
  var HOUR = 3600000;

  /* 部件类别（颜色用于图表与标签） */
  var CATEGORIES = [
    { id: 'work',       name: '工作部件',   color: '#2563eb' },
    { id: 'guide',      name: '导向部件',   color: '#0891b2' },
    { id: 'elastic',    name: '弹性元件',   color: '#d97706' },
    { id: 'fastener',   name: '紧固件',     color: '#64748b' },
    { id: 'position',   name: '定位限位',   color: '#7c3aed' },
    { id: 'frame',      name: '模架结构件', color: '#4f46e5' },
    { id: 'pneumatic',  name: '气动元件',   color: '#db2777' },
    { id: 'consumable', name: '辅助耗材',   color: '#0d9488' }
  ];

  /* 新增类别时可选的配色 */
  var PALETTE = ['#2563eb', '#0891b2', '#d97706', '#64748b', '#7c3aed', '#4f46e5', '#db2777', '#0d9488', '#65a30d', '#b45309', '#be123c', '#0f766e'];

  /* 库区（与库位编码首字母对应，如 A-01-03 属于 A 区） */
  var ZONES = [
    { code: 'A', name: 'A区 · 工作部件',   desc: '冲头、凹模、成形镶块等' },
    { code: 'B', name: 'B区 · 导向弹性',   desc: '导柱导套、弹簧、氮气缸等' },
    { code: 'C', name: 'C区 · 紧固定位',   desc: '螺钉、销钉、限位件等' },
    { code: 'D', name: 'D区 · 模架结构',   desc: '模座、垫板、模脚等大件' },
    { code: 'E', name: 'E区 · 气动辅材',   desc: '气动元件、油品、耗材等' }
  ];

  var OPERATORS = ['张伟', '李静', '王强', '赵敏', '陈磊'];

  var UNITS = ['支', '件', '个', '块', '根', '颗', '套', '片', '桶', '罐', '瓶', '张', '卷'];

  /* 出入库业务类型（按操作方向划分） */
  var BIZ_TYPES = {
    in: ['采购入库', '退料入库', '调拨入库', '其他入库'],
    out: ['生产领用', '模具维修', '报废出库', '调拨出库', '其他出库'],
    adjust: ['盘点调整']
  };

  /* 演示数据中“呆滞料”候选（最近一次出库距今超过 90 天） */
  var SLOW_CODES = ['MJ-6001', 'MJ-6002', 'MJ-6007', 'EL-3005', 'HC-8005'];

  /* 演示部件台账：55 个冲压模具常用部件，覆盖 8 个类别与 5 个库区 */
  var SEED_PARTS = [
    /* ---------------- 工作部件 ---------------- */
    { code: 'WP-1001', name: '圆形冲头', cat: 'work', spec: 'φ12×80', material: 'SKD11', hardness: 'HRC58-60', brand: '盘起 PUNCH', mold: 'M-2024-018', unit: '支', stock: 36, safety: 20, max: 100, loc: 'A-01-03', price: 86.5, supplier: '东莞盘起工业', remark: '常规模具通用冲头' },
    { code: 'WP-1002', name: '圆形冲头', cat: 'work', spec: 'φ16×90', material: 'SKD11', hardness: 'HRC58-60', brand: '盘起 PUNCH', mold: 'M-2024-018', unit: '支', stock: 8, safety: 15, max: 80, loc: 'A-01-04', price: 112.0, supplier: '东莞盘起工业', remark: '' },
    { code: 'WP-1003', name: '异形冲头', cat: 'work', spec: '30×18×95', material: 'SKH51', hardness: 'HRC60-62', brand: '米思米 MISUMI', mold: 'M-2023-042', unit: '支', stock: 0, safety: 6, max: 30, loc: 'A-01-06', price: 268.0, supplier: '米思米（中国）', remark: '需按图纸定制，交期约 12 天' },
    { code: 'WP-1004', name: '凹模镶块', cat: 'work', spec: 'φ20×35', material: 'SKD11', hardness: 'HRC60-62', brand: '自制', mold: 'M-2024-018', unit: '件', stock: 14, safety: 8, max: 40, loc: 'A-02-01', price: 420.0, supplier: '模具车间自制', remark: '慢走丝精加工' },
    { code: 'WP-1005', name: '刀口镶块', cat: 'work', spec: '120×80×28', material: 'DC53', hardness: 'HRC60-62', brand: '自制', mold: 'M-2022-007', unit: '件', stock: 5, safety: 6, max: 24, loc: 'A-02-02', price: 680.0, supplier: '模具车间自制', remark: '落料模刀口备件' },
    { code: 'WP-1006', name: '成形镶块', cat: 'work', spec: '65×45×32', material: 'SKD11', hardness: 'HRC58-60', brand: '自制', mold: 'M-2023-042', unit: '件', stock: 12, safety: 6, max: 30, loc: 'A-02-03', price: 960.0, supplier: '模具车间自制', remark: '' },
    { code: 'WP-1007', name: '压料板镶件', cat: 'work', spec: '90×60×20', material: 'Cr12MoV', hardness: 'HRC56-58', brand: '自制', mold: 'M-2022-007', unit: '件', stock: 22, safety: 10, max: 40, loc: 'A-02-05', price: 310.0, supplier: '模具车间自制', remark: '' },
    { code: 'WP-1008', name: '精冲凸模', cat: 'work', spec: 'φ8×60', material: 'ASP23', hardness: 'HRC62-64', brand: '盘起 PUNCH', mold: 'M-2025-003', unit: '支', stock: 26, safety: 12, max: 60, loc: 'A-01-08', price: 245.0, supplier: '东莞盘起工业', remark: '粉末高速钢' },
    { code: 'WP-1009', name: '侧冲斜楔冲头', cat: 'work', spec: '25×20×70', material: 'SKD11', hardness: 'HRC60-62', brand: '米思米 MISUMI', mold: 'M-2023-042', unit: '支', stock: 18, safety: 8, max: 40, loc: 'A-01-09', price: 520.0, supplier: '米思米（中国）', remark: '' },
    { code: 'WP-1010', name: '拉伸凸模', cat: 'work', spec: 'φ60×110', material: '钨钢 CD650', hardness: 'HRC64-66', brand: '自制', mold: 'M-2025-011', unit: '件', stock: 4, safety: 2, max: 10, loc: 'A-03-01', price: 2850.0, supplier: '模具车间自制', remark: '高价值件，领用需登记' },

    /* ---------------- 导向部件 ---------------- */
    { code: 'GD-2001', name: '滚珠导柱', cat: 'guide', spec: 'φ25×180', material: 'SUJ2', hardness: 'HRC60-62', brand: '盘起 PUNCH', mold: '通用', unit: '支', stock: 48, safety: 20, max: 100, loc: 'B-02-01', price: 158.0, supplier: '东莞盘起工业', remark: '' },
    { code: 'GD-2002', name: '滚珠导套', cat: 'guide', spec: 'φ25×60', material: 'SUJ2', hardness: 'HRC60-62', brand: '盘起 PUNCH', mold: '通用', unit: '个', stock: 40, safety: 20, max: 100, loc: 'B-02-02', price: 128.0, supplier: '东莞盘起工业', remark: '' },
    { code: 'GD-2003', name: '自润滑导板', cat: 'guide', spec: '80×50×12', material: '铜基合金', hardness: '—', brand: '米思米 MISUMI', mold: 'M-2022-007', unit: '块', stock: 6, safety: 10, max: 40, loc: 'B-02-04', price: 235.0, supplier: '米思米（中国）', remark: '' },
    { code: 'GD-2004', name: '斜楔导板', cat: 'guide', spec: '100×60×16', material: 'GCr15', hardness: 'HRC58-60', brand: '自制', mold: 'M-2023-042', unit: '块', stock: 16, safety: 8, max: 30, loc: 'B-02-05', price: 460.0, supplier: '模具车间自制', remark: '' },
    { code: 'GD-2005', name: '导柱座', cat: 'guide', spec: 'φ25', material: '45#', hardness: '—', brand: '盘起 PUNCH', mold: '通用', unit: '个', stock: 30, safety: 15, max: 60, loc: 'B-02-06', price: 75.0, supplier: '东莞盘起工业', remark: '' },
    { code: 'GD-2006', name: '导套座', cat: 'guide', spec: 'φ25', material: '45#', hardness: '—', brand: '盘起 PUNCH', mold: '通用', unit: '个', stock: 28, safety: 15, max: 60, loc: 'B-02-07', price: 72.0, supplier: '东莞盘起工业', remark: '' },

    /* ---------------- 弹性元件 ---------------- */
    { code: 'EL-3001', name: '矩形弹簧', cat: 'elastic', spec: '40×80（黄簧）', material: '50CrV', hardness: 'HRC48-52', brand: '米思米 MISUMI', mold: '通用', unit: '根', stock: 120, safety: 60, max: 300, loc: 'B-01-01', price: 28.5, supplier: '米思米（中国）', remark: '轻载系列' },
    { code: 'EL-3002', name: '矩形弹簧', cat: 'elastic', spec: '30×60（红簧）', material: '50CrV', hardness: 'HRC48-52', brand: '米思米 MISUMI', mold: '通用', unit: '根', stock: 45, safety: 60, max: 300, loc: 'B-01-02', price: 19.8, supplier: '米思米（中国）', remark: '重载系列' },
    { code: 'EL-3003', name: '氮气弹簧', cat: 'elastic', spec: 'GSB-1000-50（缸径32）', material: '—', hardness: '—', brand: '凯乐 KALLER', mold: 'M-2025-011', unit: '支', stock: 6, safety: 4, max: 12, loc: 'B-01-05', price: 1280.0, supplier: '凯乐（上海）贸易', remark: '充氮压力 150bar' },
    { code: 'EL-3004', name: '聚氨酯弹簧', cat: 'elastic', spec: 'φ30×50', material: 'PU 90A', hardness: '—', brand: '米思米 MISUMI', mold: '通用', unit: '个', stock: 64, safety: 30, max: 120, loc: 'B-01-07', price: 12.6, supplier: '米思米（中国）', remark: '' },
    { code: 'EL-3005', name: '碟形弹簧', cat: 'elastic', spec: '50×25.4×3', material: '60Si2Mn', hardness: 'HRC45-50', brand: '国产', mold: '通用', unit: '片', stock: 240, safety: 100, max: 500, loc: 'B-01-08', price: 6.8, supplier: '宁波弹簧厂', remark: '组合使用，按组领用' },
    { code: 'EL-3006', name: '氮气弹簧', cat: 'elastic', spec: 'GSB-500-32（缸径25）', material: '—', hardness: '—', brand: '凯乐 KALLER', mold: 'M-2023-042', unit: '支', stock: 2, safety: 4, max: 10, loc: 'B-01-06', price: 890.0, supplier: '凯乐（上海）贸易', remark: '' },
    { code: 'EL-3007', name: '优力胶', cat: 'elastic', spec: 'φ40×60', material: 'PU 95A', hardness: '—', brand: '国产', mold: '通用', unit: '个', stock: 86, safety: 40, max: 160, loc: 'B-01-09', price: 15.0, supplier: '宁波弹簧厂', remark: '' },

    /* ---------------- 紧固件 ---------------- */
    { code: 'FS-4001', name: '内六角圆柱头螺钉', cat: 'fastener', spec: 'M10×40', material: '12.9级', hardness: '—', brand: '东明 TONG', mold: '通用', unit: '颗', stock: 860, safety: 400, max: 800, loc: 'C-01-01', price: 1.85, supplier: '东明紧固件', remark: '上月集中采购，库存偏高' },
    { code: 'FS-4002', name: '内六角圆柱头螺钉', cat: 'fastener', spec: 'M12×50', material: '12.9级', hardness: '—', brand: '东明 TONG', mold: '通用', unit: '颗', stock: 520, safety: 300, max: 1500, loc: 'C-01-02', price: 3.2, supplier: '东明紧固件', remark: '' },
    { code: 'FS-4003', name: '等高螺钉', cat: 'fastener', spec: 'M10×60', material: '12.9级', hardness: '—', brand: '米思米 MISUMI', mold: '通用', unit: '颗', stock: 96, safety: 120, max: 500, loc: 'C-01-04', price: 8.6, supplier: '米思米（中国）', remark: '卸料板限位用' },
    { code: 'FS-4004', name: '卸料螺钉', cat: 'fastener', spec: 'M10×70', material: '12.9级', hardness: '—', brand: '米思米 MISUMI', mold: '通用', unit: '颗', stock: 180, safety: 100, max: 400, loc: 'C-01-05', price: 9.8, supplier: '米思米（中国）', remark: '' },
    { code: 'FS-4005', name: '圆柱销', cat: 'fastener', spec: 'φ8×40', material: 'SUJ2', hardness: 'HRC58-62', brand: '盘起 PUNCH', mold: '通用', unit: '根', stock: 340, safety: 200, max: 800, loc: 'C-02-01', price: 2.4, supplier: '东莞盘起工业', remark: '' },
    { code: 'FS-4006', name: '圆柱销', cat: 'fastener', spec: 'φ10×50', material: 'SUJ2', hardness: 'HRC58-62', brand: '盘起 PUNCH', mold: '通用', unit: '根', stock: 210, safety: 150, max: 600, loc: 'C-02-02', price: 3.1, supplier: '东莞盘起工业', remark: '' },
    { code: 'FS-4007', name: '吊环螺钉', cat: 'fastener', spec: 'M16', material: '12.9级', hardness: '—', brand: '国产', mold: '通用', unit: '个', stock: 24, safety: 10, max: 40, loc: 'C-02-05', price: 26.0, supplier: '东明紧固件', remark: '吊装模座专用' },
    { code: 'FS-4008', name: '六角螺母', cat: 'fastener', spec: 'M12', material: '8级', hardness: '—', brand: '国产', mold: '通用', unit: '颗', stock: 620, safety: 300, max: 1200, loc: 'C-03-01', price: 0.65, supplier: '东明紧固件', remark: '' },

    /* ---------------- 定位限位 ---------------- */
    { code: 'PS-5001', name: '限位柱', cat: 'position', spec: 'φ20×50', material: '45#', hardness: 'HRC40-45', brand: '自制', mold: '通用', unit: '根', stock: 34, safety: 20, max: 80, loc: 'C-04-01', price: 45.0, supplier: '模具车间自制', remark: '' },
    { code: 'PS-5002', name: '导正销', cat: 'position', spec: 'φ10×70', material: 'SKD11', hardness: 'HRC58-60', brand: '盘起 PUNCH', mold: 'M-2024-018', unit: '支', stock: 18, safety: 10, max: 40, loc: 'C-04-02', price: 88.0, supplier: '东莞盘起工业', remark: '' },
    { code: 'PS-5003', name: '误送检测销', cat: 'position', spec: 'φ6×55', material: 'SKD11', hardness: 'HRC56-58', brand: '盘起 PUNCH', mold: 'M-2024-018', unit: '支', stock: 12, safety: 6, max: 24, loc: 'C-04-03', price: 96.0, supplier: '东莞盘起工业', remark: '连续模用' },
    { code: 'PS-5004', name: '浮料销', cat: 'position', spec: 'φ12×45', material: 'SKD11', hardness: 'HRC56-58', brand: '米思米 MISUMI', mold: '通用', unit: '支', stock: 42, safety: 20, max: 80, loc: 'C-04-05', price: 52.0, supplier: '米思米（中国）', remark: '' },
    { code: 'PS-5005', name: '定位键', cat: 'position', spec: '20×12×40', material: '45#', hardness: 'HRC40-45', brand: '自制', mold: '通用', unit: '块', stock: 16, safety: 12, max: 40, loc: 'C-05-01', price: 38.0, supplier: '模具车间自制', remark: '' },
    { code: 'PS-5006', name: '止动块', cat: 'position', spec: '50×25×20', material: 'Cr12MoV', hardness: 'HRC55-58', brand: '自制', mold: 'M-2022-007', unit: '块', stock: 9, safety: 6, max: 20, loc: 'C-05-02', price: 126.0, supplier: '模具车间自制', remark: '' },

    /* ---------------- 模架结构件 ---------------- */
    { code: 'MJ-6001', name: '上模座', cat: 'frame', spec: '400×320×45', material: 'HT300', hardness: '—', brand: '国产', mold: '通用', unit: '件', stock: 3, safety: 2, max: 6, loc: 'D-01-01', price: 1650.0, supplier: '东莞模架厂', remark: '大件，叉车搬运' },
    { code: 'MJ-6002', name: '下模座', cat: 'frame', spec: '400×320×55', material: 'HT300', hardness: '—', brand: '国产', mold: '通用', unit: '件', stock: 3, safety: 2, max: 6, loc: 'D-01-02', price: 1980.0, supplier: '东莞模架厂', remark: '大件，叉车搬运' },
    { code: 'MJ-6003', name: '垫板', cat: 'frame', spec: '350×280×20', material: '45#', hardness: '—', brand: '自制', mold: '通用', unit: '件', stock: 8, safety: 4, max: 16, loc: 'D-01-04', price: 420.0, supplier: '模具车间自制', remark: '' },
    { code: 'MJ-6004', name: '固定板', cat: 'frame', spec: '350×280×25', material: '45#', hardness: '—', brand: '自制', mold: '通用', unit: '件', stock: 6, safety: 4, max: 12, loc: 'D-01-05', price: 560.0, supplier: '模具车间自制', remark: '' },
    { code: 'MJ-6005', name: '卸料板', cat: 'frame', spec: '350×280×28', material: '45#', hardness: '—', brand: '自制', mold: '通用', unit: '件', stock: 4, safety: 3, max: 10, loc: 'D-01-06', price: 880.0, supplier: '模具车间自制', remark: '' },
    { code: 'MJ-6006', name: '模脚', cat: 'frame', spec: '300×60×90', material: '45#', hardness: '—', brand: '自制', mold: '通用', unit: '件', stock: 12, safety: 8, max: 24, loc: 'D-02-01', price: 320.0, supplier: '模具车间自制', remark: '' },
    { code: 'MJ-6007', name: '下托板', cat: 'frame', spec: '420×340×25', material: 'Q235', hardness: '—', brand: '国产', mold: '通用', unit: '件', stock: 10, safety: 6, max: 20, loc: 'D-02-03', price: 380.0, supplier: '东莞模架厂', remark: '' },
    { code: 'MJ-6008', name: '模架', cat: 'frame', spec: '400×320×260', material: '45# / HT300', hardness: '—', brand: '米思米 MISUMI', mold: '通用', unit: '套', stock: 1, safety: 2, max: 4, loc: 'D-03-01', price: 8600.0, supplier: '米思米（中国）', remark: '标准两板模架，交期 15 天' },

    /* ---------------- 气动元件 ---------------- */
    { code: 'QD-7001', name: '气缸', cat: 'pneumatic', spec: 'MA25×50', material: '—', hardness: '—', brand: '亚德客 AirTAC', mold: '通用', unit: '支', stock: 14, safety: 8, max: 30, loc: 'E-01-01', price: 168.0, supplier: '亚德客（东莞）', remark: '' },
    { code: 'QD-7002', name: '电磁阀', cat: 'pneumatic', spec: '4V210-08', material: '—', hardness: '—', brand: '亚德客 AirTAC', mold: '通用', unit: '个', stock: 9, safety: 6, max: 20, loc: 'E-01-02', price: 92.0, supplier: '亚德客（东莞）', remark: '' },
    { code: 'QD-7003', name: '气管接头', cat: 'pneumatic', spec: 'PC8-02', material: '—', hardness: '—', brand: '亚德客 AirTAC', mold: '通用', unit: '个', stock: 260, safety: 150, max: 500, loc: 'E-01-04', price: 1.6, supplier: '亚德客（东莞）', remark: '' },
    { code: 'QD-7004', name: '真空发生器', cat: 'pneumatic', spec: 'ZH10DS', material: '—', hardness: '—', brand: '亚德客 AirTAC', mold: '通用', unit: '个', stock: 0, safety: 4, max: 12, loc: 'E-01-05', price: 210.0, supplier: '亚德客（东莞）', remark: '吸盘取件工位使用' },
    { code: 'QD-7005', name: '气压传感器', cat: 'pneumatic', spec: 'DPS-250', material: '—', hardness: '—', brand: '亚德客 AirTAC', mold: 'M-2025-011', unit: '个', stock: 7, safety: 4, max: 12, loc: 'E-01-06', price: 320.0, supplier: '亚德客（东莞）', remark: '' },

    /* ---------------- 辅助耗材 ---------------- */
    { code: 'HC-8001', name: '冲压润滑油', cat: 'consumable', spec: '20L/桶', material: '—', hardness: '—', brand: '长城', mold: '通用', unit: '桶', stock: 18, safety: 10, max: 40, loc: 'E-02-01', price: 480.0, supplier: '长城润滑油', remark: '挥发型，适用于硅钢板' },
    { code: 'HC-8002', name: '二硫化钼润滑脂', cat: 'consumable', spec: '1kg/罐', material: '—', hardness: '—', brand: '长城', mold: '通用', unit: '罐', stock: 26, safety: 15, max: 50, loc: 'E-02-02', price: 68.0, supplier: '长城润滑油', remark: '' },
    { code: 'HC-8003', name: '模具清洗剂', cat: 'consumable', spec: '500ml/瓶', material: '—', hardness: '—', brand: '国产', mold: '通用', unit: '瓶', stock: 34, safety: 20, max: 80, loc: 'E-02-03', price: 22.0, supplier: '东莞五金城', remark: '' },
    { code: 'HC-8004', name: '砂纸', cat: 'consumable', spec: '800目', material: '—', hardness: '—', brand: '国产', mold: '通用', unit: '张', stock: 1420, safety: 200, max: 1000, loc: 'E-02-05', price: 0.8, supplier: '东莞五金城', remark: '批量采购，注意防潮' },
    { code: 'HC-8005', name: '防锈油', cat: 'consumable', spec: '1L/瓶', material: '—', hardness: '—', brand: '长城', mold: '通用', unit: '瓶', stock: 12, safety: 8, max: 30, loc: 'E-02-06', price: 36.0, supplier: '长城润滑油', remark: '模具长期存放防锈' }
  ];

  /* 可复现的伪随机数（mulberry32） */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pad(n, len) { return String(n).padStart(len, '0'); }

  function makeRef(bizType, ts, rnd, mold) {
    var d = new Date(ts);
    var yy = String(d.getFullYear()).slice(2);
    var mm = pad(d.getMonth() + 1, 2);
    var dd = pad(d.getDate(), 2);
    var n2 = pad(1 + Math.floor(rnd() * 98), 2);
    var n3 = pad(1 + Math.floor(rnd() * 998), 3);
    switch (bizType) {
      case '采购入库': return 'PO-' + yy + mm + '-' + pad(10 + Math.floor(rnd() * 89), 2);
      case '退料入库': return 'TL-' + yy + mm + dd + '-' + n2;
      case '调拨入库':
      case '调拨出库': return 'DB-' + yy + mm + dd + '-' + n2;
      case '生产领用': return 'WO-' + yy + mm + dd + '-' + n2;
      case '模具维修': return (mold && mold !== '通用') ? mold : 'WX-' + yy + mm + dd + '-' + n2;
      case '报废出库': return 'BF-' + yy + mm + dd + '-' + n2;
      case '盘点调整': return 'PD-' + yy + mm + '-' + pad(1 + Math.floor(rnd() * 9), 2);
      default: return 'QT-' + yy + mm + dd + '-' + n3;
    }
  }

  function makeRemark(bizType, rnd, pick) {
    if (rnd() < 0.48) return '';
    var pools = {
      '采购入库': ['月度补货', '安全库存补货', '紧急采购', '供应商送货'],
      '退料入库': ['项目余料退回', '换模余料退库'],
      '调拨入库': ['分厂调拨', '兄弟车间调拨'],
      '调拨出库': ['支援二车间', '分厂调拨'],
      '生产领用': ['换模备件', '产线领用', '计划领用', '修模更换'],
      '模具维修': ['修模更换', '定期保养更换', '崩刃更换'],
      '报废出库': ['磨损超差报废', '崩刃报废', '锈蚀报废'],
      '盘点调整': ['月度盘点', '季度盘点', '循环盘点'],
      '其他入库': ['盘盈入账'],
      '其他出库': ['样品领用']
    };
    return pick(pools[bizType] || ['']);
  }

  /**
   * 生成演示数据状态。
   * 流水按“从当前库存倒推”的方式构造：每条记录的 beforeQty / afterQty 首尾相接，
   * 任一时刻库存均不为负，最后一条流水之后的库存等于部件当前库存。
   */
  function buildSeedState(nowInput) {
    var now = nowInput instanceof Date ? nowInput : new Date(nowInput || Date.now());
    var nowMs = now.getTime();
    var rnd = mulberry32(20261219);
    var pick = function (arr) { return arr[Math.floor(rnd() * arr.length)]; };
    var randInt = function (a, b) { return a + Math.floor(rnd() * (b - a + 1)); };

    var parts = [];
    var events = [];

    SEED_PARTS.forEach(function (s, idx) {
      var partId = 'P' + pad(idx + 1, 4);
      var slow = SLOW_CODES.indexOf(s.code) !== -1;
      var n = slow ? randInt(4, 6) : randInt(4, 7);
      var after = s.stock;
      var t = nowMs - (slow ? randInt(105, 150) : randInt(0, 10)) * DAY - randInt(1, 9) * HOUR;
      var avg = Math.max(2, Math.round((s.safety + s.max) / 2));
      var list = [];

      for (var i = 0; i < n; i++) {
        /* 非呆滞料：最近一条流水强制为出库，保证近 90 天内有出库记录 */
        var type = slow ? (rnd() < 0.5 ? 'out' : 'in')
                        : (i === 0 ? 'out' : (rnd() < 0.56 ? 'out' : (rnd() < 0.95 ? 'in' : 'adjust')));
        var qty = 0, before = 0, bizType = '';

        if (type === 'in') {
          if (after <= 0) {
            type = 'out';
          } else {
            var cap = Math.min(after, Math.max(2, Math.round(avg * (0.35 + rnd() * 0.55))));
            qty = Math.max(1, Math.min(after, cap));
            before = after - qty;
            bizType = pick(['采购入库', '采购入库', '采购入库', '退料入库', '调拨入库']);
          }
        }
        if (type === 'out') {
          var base = Math.max(after, Math.round(avg * 0.55), 2);
          qty = Math.max(1, Math.round(base * (0.18 + rnd() * 0.4)));
          qty = Math.min(qty, Math.max(2, s.max));
          before = after + qty;
          bizType = pick(['生产领用', '生产领用', '生产领用', '生产领用', '模具维修', '报废出库', '调拨出库']);
        }
        if (type === 'adjust') {
          var diff;
          if (after >= 3 && rnd() < 0.5) diff = randInt(1, Math.min(3, after));
          else diff = -randInt(1, 3);
          before = after - diff;
          if (before < 0) { diff = after; before = 0; }
          if (diff === 0) { diff = -1; before = after + 1; }
          qty = Math.abs(diff);
          bizType = '盘点调整';
        }

        list.push({
          partId: partId,
          partCode: s.code,
          partName: s.name,
          spec: s.spec,
          unit: s.unit,
          unitPrice: s.price,
          type: type,
          bizType: bizType,
          qty: qty,
          beforeQty: before,
          afterQty: after,
          operator: pick(['张伟', '张伟', '李静', '李静', '王强', '王强', '赵敏', '陈磊']),
          refNo: makeRef(bizType, t, rnd, s.mold),
          remark: makeRemark(bizType, rnd, pick),
          time: new Date(t).toISOString()
        });

        after = before;
        t -= randInt(13, 32) * DAY + randInt(1, 8) * HOUR;
      }

      var times = list.map(function (e) { return new Date(e.time).getTime(); });
      var earliest = Math.min.apply(null, times);
      var latest = Math.max.apply(null, times);
      var createdAt = new Date(earliest - randInt(20, 60) * DAY).toISOString();

      parts.push({
        id: partId,
        code: s.code,
        name: s.name,
        categoryId: s.cat,
        spec: s.spec,
        material: s.material || '',
        hardness: s.hardness || '',
        brand: s.brand || '',
        applicableMold: s.mold || '通用',
        unit: s.unit,
        stock: s.stock,
        safetyStock: s.safety,
        maxStock: s.max,
        location: s.loc,
        unitPrice: s.price,
        supplier: s.supplier || '',
        remark: s.remark || '',
        createdAt: createdAt,
        updatedAt: new Date(latest).toISOString()
      });

      Array.prototype.push.apply(events, list);
    });

    /* 按时间升序编号：MV-YYYYMMDD-序号（同一天内递增） */
    events.sort(function (a, b) { return new Date(a.time) - new Date(b.time); });
    var dayCount = {};
    events.forEach(function (e) {
      var d = new Date(e.time);
      var key = String(d.getFullYear()) + pad(d.getMonth() + 1, 2) + pad(d.getDate(), 2);
      dayCount[key] = (dayCount[key] || 0) + 1;
      e.id = 'MV-' + key + '-' + pad(dayCount[key], 3);
    });

    /* 流水按时间倒序保存（最新在前） */
    var movements = events.slice().sort(function (a, b) { return new Date(b.time) - new Date(a.time); });

    return {
      version: 1,
      parts: parts,
      movements: movements,
      categories: CATEGORIES.map(function (c) { return { id: c.id, name: c.name, color: c.color }; }),
      operators: OPERATORS.slice(),
      meta: {
        createdAt: now.toISOString(),
        seededAt: now.toISOString(),
        lastBackupAt: null
      }
    };
  }

  window.SDData = {
    CATEGORIES: CATEGORIES,
    PALETTE: PALETTE,
    ZONES: ZONES,
    OPERATORS: OPERATORS,
    UNITS: UNITS,
    BIZ_TYPES: BIZ_TYPES,
    SEED_PARTS: SEED_PARTS,
    buildSeedState: buildSeedState
  };
})();
