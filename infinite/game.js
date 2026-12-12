/* ============================================================
   奇点熔炉 · Singularity Forge
   A single-file, dependency-free incremental game.
   ============================================================ */
(() => {
  'use strict';

  /* ───────────────────────── Data ───────────────────────── */

  const SAVE_KEY = 'singularity-forge-save-v1';
  const SAVE_VERSION = 2;
  const PRESTIGE_REQ = 1e8;

  const MULTIVERSE_COST = 1e12;
  const MULTIVERSE_SING_REQ = 12;
  const CULT_GROWTH = 1.15;
  const TRIBULATION_REQ = 1e18;
  const DAO_BONUS = 0.1;
  const ATTUNE_BONUS = 1;
  const ASCENSION_COLLAPSE_REQ = 3;
  // 升级成本只吃“全局永久加成”的 90%，且科技/玄幻各自独立计算。
  const COST_INFLATION_RATE = 0.9;
  const MOBILE = window.matchMedia('(max-width: 700px)').matches;

  const COMBO_WINDOW = 1.6;
  const MILESTONES = [10, 25, 50, 100, 200, 350, 500];
  const GEN_GROWTH = 1.12;
  const MAX_BUY = 500;

  const NOVA_FIRST_DELAY = 75 * 1000;
  const NOVA_COOLDOWN = 120 * 1000;
  const NOVA_BASE_DURATION = 30;
  const OFFLINE_CAP = 12 * 3600;

  const GENERATORS = [
    { id: 'dust',    name: '引力尘埃',   glyph: '✦', color: '#7dd3fc', baseCost: 8,       baseProd: 0.3,     desc: '从真空中筛出微尘，聚沙成塔。' },
    { id: 'ring',    name: '磁约束环',   glyph: '◎', color: '#67e8f9', baseCost: 90,      baseProd: 3,       desc: '束缚等离子体，让能量开始自转。' },
    { id: 'jet',     name: '等离子喷流', glyph: '≫', color: '#5eead4', baseCost: 1100,    baseProd: 26,      desc: '一束高温射流，持续灼烧虚空。' },
    { id: 'cell',    name: '反物质电池', glyph: '⬢', color: '#86efac', baseCost: 13000,   baseProd: 220,     desc: '湮灭一克，点亮一座城市。' },
    { id: 'star',    name: '恒星引擎',   glyph: '✷', color: '#fde68a', baseCost: 170000,  baseProd: 2100,    desc: '把整颗恒星装进引擎舱。' },
    { id: 'hole',    name: '黑洞涡轮',   glyph: '◍', color: '#fca5a5', baseCost: 2.6e6,   baseProd: 24000,   desc: '借引力深渊的潮汐发电。' },
    { id: 'lattice', name: '时间晶格',   glyph: '▦', color: '#c4b5fd', baseCost: 4.8e7,   baseProd: 280000,  desc: '在时间本身上刻下永恒回路。' },
    { id: 'forge',   name: '维度熔炉',   glyph: '◈', color: '#f0abfc', baseCost: 9e8,     baseProd: 3.6e6,   desc: '将高维碎片锻造成能量。' },
    { id: 'loom',    name: '因果律织机', glyph: '∞', color: '#93c5fd', baseCost: 2.1e10,  baseProd: 5.2e7,   desc: '编织因与果，让收益先于投入发生。' },
    { id: 'seed',    name: '奇点之种',   glyph: '❂', color: '#fbbf24', baseCost: 4.8e11,  baseProd: 8.4e8,   desc: '一颗未诞生的宇宙，正在你掌中呼吸。' },
  ];
  const GEN_BY_ID = Object.fromEntries(GENERATORS.map((g) => [g.id, g]));

  const UPGRADES = [
    { id: 'click1',  name: '动能注入 I',  short: '点击 ×2',   desc: '点击能量 ×2', cost: 300,       kind: 'click', mult: 2,   icon: '✧', req: { type: 'clicks', value: 25 } },
    { id: 'prod1',   name: '聚变过载 I',  short: '产量 ×2',   desc: '所有设施产量 ×2', cost: 800,       kind: 'prod',  mult: 2,   icon: '⚡', req: { type: 'total', value: 300 } },
    { id: 'crit1',   name: '临界焦点',    short: '暴击 +12%', desc: '暴击率 +12%', cost: 3200,         kind: 'crit',  chance: 0.12, icon: '✦', req: { type: 'clicks', value: 80 } },
    { id: 'prod2',   name: '聚变过载 II', short: '产量 ×2',   desc: '所有设施产量 ×2', cost: 12000,      kind: 'prod',  mult: 2,   icon: '⚡', req: { type: 'gen', id: 'jet', value: 1 } },
    { id: 'combo1',  name: '连击引擎',    short: '连击强化',   desc: '连击上限 50 → 100，每层加成 +50%', cost: 15000, kind: 'util', icon: '⌁', req: { type: 'combo', value: 15 } },
    { id: 'click2',  name: '动能注入 II', short: '点击 ×3',   desc: '点击能量 ×3', cost: 25000,        kind: 'click', mult: 3,   icon: '✧', req: { type: 'clicks', value: 250 } },
    { id: 'auto1',   name: '自动注入',    short: '自动点击',   desc: '每秒自动点击 2 次', cost: 90000,   kind: 'auto',  rate: 2,   icon: '⟳', req: { type: 'gen', id: 'cell', value: 3 } },
    { id: 'prod3',   name: '聚变过载 III', short: '产量 ×2',  desc: '所有设施产量 ×2', cost: 260000,     kind: 'prod',  mult: 2,   icon: '⚡', req: { type: 'gen', id: 'star', value: 1 } },
    { id: 'crit2',   name: '奇点棱镜',    short: '暴击强化',   desc: '暴击率 +10%，暴击倍率 ×2.5', cost: 1.2e6, kind: 'crit', chance: 0.1, mult: 2.5, icon: '✹', req: { type: 'crits', value: 60 } },
    { id: 'click3',  name: '动能注入 III', short: '点击 ×4',  desc: '点击能量 ×4', cost: 3.5e6,        kind: 'click', mult: 4,   icon: '✧', req: { type: 'clicks', value: 800 } },
    { id: 'offline1', name: '停滞核心',   short: '离线 +20%',  desc: '离线收益效率 +20%', cost: 4e6,      kind: 'util',  icon: '◷', req: { type: 'total', value: 5e7 } },
    { id: 'prod4',   name: '聚变过载 IV', short: '产量 ×2',   desc: '所有设施产量 ×2', cost: 9e6,        kind: 'prod',  mult: 2,   icon: '⚡', req: { type: 'total', value: 4e7 } },
    { id: 'auto2',   name: '自动注入 II', short: '自动点击',   desc: '额外每秒自动点击 8 次', cost: 6e7,   kind: 'auto',  rate: 8,   icon: '⟳', req: { type: 'upgrade', id: 'auto1' } },
    { id: 'nova1',   name: '超新星之种',  short: '超新星强化', desc: '超新星持续 +15 秒，倍率 +3', cost: 1.2e8, kind: 'util', icon: '✸', req: { type: 'novae', value: 1 } },
    { id: 'prod5',   name: '聚变过载 V',  short: '产量 ×2.5', desc: '所有设施产量 ×2.5', cost: 3e8,       kind: 'prod',  mult: 2.5, icon: '⚡', req: { type: 'gen', id: 'hole', value: 1 } },
    { id: 'offline2', name: '永动核心',   short: '离线 +30%',  desc: '离线收益效率 +30%', cost: 5e8,      kind: 'util',  icon: '◷', req: { type: 'upgrade', id: 'offline1' } },
    { id: 'click4',  name: '动能注入 IV', short: '点击 ×6',   desc: '点击能量 ×6', cost: 8e8,          kind: 'click', mult: 6,   icon: '✧', req: { type: 'clicks', value: 2000 } },
    { id: 'prod6',   name: '聚变过载 VI', short: '产量 ×2.5', desc: '所有设施产量 ×2.5', cost: 2.5e9,     kind: 'prod',  mult: 2.5, icon: '⚡', req: { type: 'gen', id: 'forge', value: 1 } },
    { id: 'click5',  name: '动能注入 V',  short: '点击 ×8',   desc: '点击能量 ×8', cost: 2e10,         kind: 'click', mult: 8,   icon: '✧', req: { type: 'clicks', value: 5000 } },
    { id: 'prod7',   name: '聚变过载 VII', short: '产量 ×3',  desc: '所有设施产量 ×3', cost: 8e10,        kind: 'prod',  mult: 3,   icon: '⚡', req: { type: 'total', value: 1e11 } },
  ];
  const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

  const PROTOCOLS = [
    {
      id: 'p_prod', name: '奇点共鸣', glyph: '◈', max: 8, baseCost: 2, growth: 1.8,
      fmt: (lvl) => `全局产量 +${lvl * 25}%`,
    },
    {
      id: 'p_click', name: '相位之手', glyph: '✦', max: 8, baseCost: 3, growth: 1.85,
      fmt: (lvl) => `点击能量 ×${2 ** lvl}`,
    },
    {
      id: 'p_offline', name: '停滞核心', glyph: '◷', max: 4, baseCost: 4, growth: 2.2,
      fmt: (lvl) => `离线效率 ${Math.min(100, 50 + lvl * 12.5)}%`,
    },
    {
      id: 'p_nova', name: '超新星之种', glyph: '✸', max: 3, baseCost: 8, growth: 2.4,
      fmt: (lvl) => `超新星倍率 +${lvl * 2}`,
    },
    {
      id: 'p_keep', name: '遗物协议', glyph: '⌘', max: 1, baseCost: 20, growth: 1,
      fmt: () => '坍缩后保留全部强化',
    },
  ];
  const PROTOCOL_BY_ID = Object.fromEntries(PROTOCOLS.map((p) => [p.id, p]));

  const ACHIEVEMENTS = [
    { id: 'first_touch', name: '初次点火',  icon: '✦', desc: '点击核心 1 次', bonus: 0.02, target: 1, cur: (s) => s.stats.clicks },
    { id: 'hundred',     name: '百次脉冲',  icon: '✧', desc: '点击核心 100 次', bonus: 0.03, target: 100, cur: (s) => s.stats.clicks },
    { id: 'first_gen',   name: '第一台机器', icon: '◉', desc: '拥有任意设施', bonus: 0.02, target: 1, cur: (s) => Object.values(s.generators).reduce((a, b) => a + b, 0) },
    { id: 'million',     name: '百万级',    icon: '☄', desc: '累计获得 1M 能量', bonus: 0.03, target: 1e6, cur: (s) => s.totalEnergy },
    { id: 'armada',      name: '星海舰队',  icon: '✷', desc: '集齐所有设施', bonus: 0.05, target: 10, cur: (s) => GENERATORS.filter((g) => s.generators[g.id] > 0).length },
    { id: 'crit100',     name: '暴击信徒',  icon: '✹', desc: '累计暴击 100 次', bonus: 0.04, target: 100, cur: (s) => s.stats.crits },
    { id: 'combo50',     name: '连击织者',  icon: '∞', desc: '连击达到 50', bonus: 0.04, target: 50, cur: (s) => s.stats.maxCombo },
    { id: 'first_collapse', name: '第一次坍缩', icon: '◈', desc: '完成一次奇点坍缩', bonus: 0.08, target: 1, cur: (s) => s.collapses },
    { id: 'billion',     name: '十亿俱乐部', icon: '⬢', desc: '累计获得 1B 能量', bonus: 0.06, target: 1e9, cur: (s) => s.totalEnergy },
    { id: 'nova3',       name: '超新星猎手', icon: '❂', desc: '引爆超新星 3 次', bonus: 0.05, target: 3, cur: (s) => s.stats.novae },
  ];

  const CULT_REALMS = [
    { name: '凡人',   mult: 1,       req: 0,      desc: '灵台未启，仍以肉眼观天。' },
    { name: '炼气',   mult: 4,       req: 100,    desc: '引气入体，第一次听见风的形状。' },
    { name: '筑基',   mult: 15,      req: 2e3,    desc: '道基落成，灵气开始在经脉里定居。' },
    { name: '金丹',   mult: 60,      req: 5e4,    desc: '一粒金丹吞入腹，我命由我不由天。' },
    { name: '元婴',   mult: 250,     req: 1.5e6,  desc: '元婴出窍，看见自己站在时间之外。' },
    { name: '化神',   mult: 1200,    req: 5e7,    desc: '神识铺开，山河只是一张薄纸。' },
    { name: '炼虚',   mult: 6000,    req: 2e9,    desc: '把虚空炼成可以呼吸的材料。' },
    { name: '合体',   mult: 30000,   req: 1e11,   desc: '人与道合，呼吸即是潮汐。' },
    { name: '大乘',   mult: 180000,  req: 5e12,   desc: '只差一步，就能把天也翻过去。' },
    { name: '渡劫',   mult: 1000000, req: 1e14,   desc: '九重雷云压顶，渡过即为天人。' },
  ];

  const VEINS = [
    { id: 'wood',  name: '青木灵脉',   glyph: '木', color: '#7dffcf', baseCost: 10,     baseProd: 0.4,   desc: '扎根于灵台之下，缓慢而稳定地抽取地脉。' },
    { id: 'fire',  name: '赤炎地脉',   glyph: '火', color: '#ffb86b', baseCost: 120,    baseProd: 4,     desc: '地火奔涌，把灵台烧成一口不熄的炉。' },
    { id: 'water', name: '玄水灵脉',   glyph: '水', color: '#8fd8ff', baseCost: 1500,   baseProd: 32,    desc: '一泓玄水绕过经脉，洗净灵气的杂质。' },
    { id: 'metal', name: '庚金剑脉',   glyph: '金', color: '#f4f1d0', baseCost: 18000,  baseProd: 280,   desc: '金气如剑，切开灵气与虚空之间的界限。' },
    { id: 'thunder', name: '混沌雷脉', glyph: '雷', color: '#c6a8ff', baseCost: 220000, baseProd: 3000,  desc: '雷声从混沌深处滚来，带着开天的余响。' },
    { id: 'dragon', name: '太虚龙脉',  glyph: '龙', color: '#ffe6a3', baseCost: 3.6e6,  baseProd: 42000, desc: '一条沉睡的龙脉翻身，整片天地的灵气都向东流。' },
  ];
  const VEIN_BY_ID = Object.fromEntries(VEINS.map((v) => [v.id, v]));
  VEINS.forEach((v) => { v.growth = CULT_GROWTH; });

  const TECHNIQUES = [
    { id: 'breath', name: '吐纳诀',   glyph: '息', cost: 8,     kind: 'click', mult: 2,   reqRealm: 1, desc: '吐纳有律，点击灵气 ×2。' },
    { id: 'veinArt', name: '引脉术',   glyph: '脉', cost: 20,    kind: 'prod',  mult: 2,   reqRealm: 2, desc: '灵脉产量 ×2。' },
    { id: 'qiArt',   name: '一气化三清', glyph: '气', cost: 60,  kind: 'prod',  mult: 2.5, reqRealm: 3, desc: '灵脉产量 ×2.5。' },
    { id: 'sword',   name: '御剑诀',   glyph: '剑', cost: 200,   kind: 'util',  sync: 0.01, reqRealm: 4, desc: '点击额外获得灵脉秒产的 1%。' },
    { id: 'auto',    name: '周天运转', glyph: '周', cost: 600,   kind: 'auto',  rate: 3,   reqRealm: 5, desc: '每秒自动吐纳 3 次。' },
    { id: 'crit',    name: '破境眼',   glyph: '眼', cost: 2000,  kind: 'crit',  chance: 0.15, reqRealm: 6, desc: '吐纳暴击率 +15%，暴击 ×8。' },
    { id: 'daoArt',  name: '道韵真解', glyph: '道', cost: 8000,  kind: 'prod',  mult: 3,   reqRealm: 7, desc: '灵脉产量 ×3。' },
    { id: 'unity',   name: '万法归一', glyph: '一', cost: 30000, kind: 'prod',  mult: 5,   reqRealm: 9, desc: '灵脉产量 ×5。' },
  ];
  const TECHNIQUE_BY_ID = Object.fromEntries(TECHNIQUES.map((t) => [t.id, t]));

  /* ── C 层 · 修仙 ─────────────────────────────────────────── */

  const SOURCE_REALMS = [
    { name: '真仙', mult: 1,      req: 0,     desc: '仙体初成，源在经脉里化作第一缕仙光。' },
    { name: '玄仙', mult: 5,      req: 1e3,   desc: '玄之又玄，众妙之门为你开了一条缝。' },
    { name: '玉仙', mult: 25,     req: 1e5,   desc: '玉骨冰肌，源已不再需要容器。' },
    { name: '金仙', mult: 150,    req: 1e7,   desc: '金性不朽，万法不侵。' },
    { name: '仙尊', mult: 1000,   req: 1e9,   desc: '一域之尊，言出法随。' },
    { name: '仙王', mult: 8000,   req: 1e11,  desc: '王道不是统治，是让规则为你让路。' },
    { name: '仙帝', mult: 70000,  req: 1e13,  desc: '帝座之上，再无人为你命名。' },
  ];

  const SOURCE_NODES = [
    { id: 'well',   name: '地脉源井',   glyph: '井', color: '#9fffe0', baseCost: 100,    baseProd: 2,      desc: '把地脉深处的一线源抽到地表。' },
    { id: 'lotus',  name: '混沌青莲',   glyph: '莲', color: '#8fe8ff', baseCost: 1.2e3,  baseProd: 16,     desc: '莲开一瓣，混沌就退后一丈。' },
    { id: 'bell',   name: '东皇钟影',   glyph: '钟', color: '#ffe29a', baseCost: 2e4,    baseProd: 140,    desc: '钟声一响，万古源流都停顿半拍。' },
    { id: 'sword',  name: '诛仙剑阵',   glyph: '剑', color: '#ffb3d9', baseCost: 4e5,    baseProd: 1200,   desc: '四剑悬空，把混沌切成可被理解的形状。' },
    { id: 'river',  name: '时间长河',   glyph: '河', color: '#b8c7ff', baseCost: 9e6,    baseProd: 11000,  desc: '源从上游来，也从下游来。' },
    { id: 'pagoda', name: '三十三重天', glyph: '塔', color: '#f4d58d', baseCost: 2e8,    baseProd: 1e5,    desc: '每一重天都是一层源脉。' },
  ];
  const SOURCE_NODE_BY_ID = Object.fromEntries(SOURCE_NODES.map((n) => [n.id, n]));
  SOURCE_NODES.forEach((n) => { n.growth = 1.16; });

  const LAWS = [
    { id: 'flow',  name: '源流不息', glyph: '流', cost: 1,  kind: 'prod', mult: 2,   desc: '所有源脉产量 ×2。' },
    { id: 'mirror', name: '照见真我', glyph: '镜', cost: 2,  kind: 'click', mult: 3,  desc: '凝源点击 ×3。' },
    { id: 'void',  name: '虚空藏源', glyph: '空', cost: 4,  kind: 'prod', mult: 3,   desc: '所有源脉产量 ×3。' },
    { id: 'chaos', name: '混沌有序', glyph: '沌', cost: 8,  kind: 'chaos', mult: 0.5, desc: '混沌侵袭的减产效果减半。' },
    { id: 'samsara', name: '万劫不加', glyph: '劫', cost: 15, kind: 'realm', mult: 2, desc: '仙途境界加成 ×2。' },
    { id: 'origin', name: '一元复始', glyph: '元', cost: 30, kind: 'prod', mult: 5,   desc: '所有源脉产量 ×5。' },
  ];
  const LAW_BY_ID = Object.fromEntries(LAWS.map((l) => [l.id, l]));

  const ARTIFACTS = [
    { id: 'gourd', name: '吞天葫', glyph: '葫', cost: 2,  kind: 'vein',  mult: 2.5, desc: '灵脉产量 ×2.5。' },
    { id: 'seal',  name: '镇岳印', glyph: '印', cost: 5,  kind: 'click', mult: 3,   desc: '吐纳点击 ×3。' },
    { id: 'bell',  name: '混沌钟', glyph: '钟', cost: 12, kind: 'trib',  keep: 0.1, desc: '天劫后额外保留 10% 灵气。' },
    { id: 'sword', name: '斩劫剑', glyph: '剑', cost: 30, kind: 'dao',   mult: 2,   desc: '渡劫获取的道韵 ×2。' },
  ];
  const ARTIFACT_BY_ID = Object.fromEntries(ARTIFACTS.map((a) => [a.id, a]));

  const COSMIC_EVENTS = [
    { id: 'surge',  kind: 'buff',   glyph: '✸', title: '宇宙潮涌', desc: '全产量 ×3', mult: 3,   duration: 28 },
    { id: 'flare',  kind: 'buff',   glyph: '☀', title: '伽马射线暴', desc: '全产量 ×6，持续较短', mult: 6, duration: 14 },
    { id: 'storm',  kind: 'debuff', glyph: '☄', title: '宇宙灾害', desc: '设施产量 −45%', mult: 0.55, duration: 22 },
    { id: 'decay',  kind: 'debuff', glyph: '◌', title: '真空衰变', desc: '设施产量 −65%', mult: 0.35, duration: 16 },
  ];
  const COSMIC_EVENT_BY_ID = Object.fromEntries(COSMIC_EVENTS.map((e) => [e.id, e]));

  const COSMIC_FIRST_DELAY = 100 * 1000;
  const COSMIC_INTERVAL = 150 * 1000;
  const SOURCE_TRANSCEND_REQ = 1e12;

  const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc', 'OcDc', 'NoDc', 'Vg'];

  const DEFAULT_STATS = {
    clicks: 0, crits: 0, maxCombo: 0, novae: 0, playTime: 0, autoEnergy: 0,
    cultClicks: 0, cultCrits: 0,
  };

  /* ───────────────────────── Utilities ───────────────────────── */

  const now = () => Date.now();
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function trimZeros(str) {
    return str.includes('.') ? str.replace(/0+$/, '').replace(/\.$/, '') : str;
  }

  function fmt(value) {
    if (!Number.isFinite(value)) return '∞';
    if (value < 0) return '-' + fmt(-value);
    if (value < 1000) {
      if (value === 0) return '0';
      if (value < 10) return trimZeros(value.toFixed(2));
      if (value < 100) return trimZeros(value.toFixed(1));
      return Math.floor(value).toString();
    }
    let tier = Math.floor(Math.log10(value) / 3);
    if (tier >= SUFFIXES.length) {
      return value.toExponential(2).replace('e+', 'e');
    }
    let scaled = value / Math.pow(1000, tier);
    let digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
    if (Number(scaled.toFixed(digits)) >= 1000 && tier < SUFFIXES.length - 1) {
      tier += 1;
      scaled = value / Math.pow(1000, tier);
      digits = 2;
    }
    return trimZeros(scaled.toFixed(digits)) + SUFFIXES[tier];
  }

  function fmtMult(value) {
    if (!Number.isFinite(value)) return '∞';
    if (value < 10) return value.toFixed(2);
    if (value < 1000) return value.toFixed(1);
    return fmt(value);
  }

  function exact(value) {
    if (!Number.isFinite(value)) return '∞';
    if (value < 1e21) return Math.floor(value).toLocaleString('zh-CN');
    return value.toExponential(8);
  }

  function fmtClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function fmtDuration(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    if (s < 60) return `${s} 秒`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} 分 ${s % 60} 秒`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} 小时 ${m % 60} 分`;
    return `${Math.floor(h / 24)} 天 ${h % 24} 小时`;
  }

  function setText(node, text) {
    if (node && node.textContent !== text) node.textContent = text;
  }

  function safeNumber(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  }

  function milestoneCount(owned) {
    let count = 0;
    for (const m of MILESTONES) if (owned >= m) count += 1;
    return count;
  }

  function nextMilestone(owned) {
    for (const m of MILESTONES) if (owned < m) return m;
    return null;
  }

  function geometricCost(generator, owned, count) {
    if (count <= 0) return 0;
    const growth = generator.growth || GEN_GROWTH;
    const base = generator.baseCost * Math.pow(growth, owned);
    return base * (Math.pow(growth, count) - 1) / (growth - 1);
  }

  function maxAffordable(generator, owned, energy) {
    if (energy <= 0) return 0;
    const growth = generator.growth || GEN_GROWTH;
    const base = generator.baseCost * Math.pow(growth, owned);
    const n = Math.floor(Math.log(1 + (energy * (growth - 1)) / base) / Math.log(growth));
    return clamp(n, 0, MAX_BUY);
  }

  /* ───────────────────────── State ───────────────────────── */

  function freshCultivation() {
    return {
      unlocked: false,
      spirit: 0,
      runSpirit: 0,
      totalSpirit: 0,
      realm: 0,
      veins: Object.fromEntries(VEINS.map((v) => [v.id, 0])),
      techniques: {},
      buyMode: '1',
      dao: 0,
      tribulations: 0,
      attuned: false,
      bestRealm: 0,
      artifacts: {},
    };
  }

  function freshSource() {
    return {
      unlocked: false,
      source: 0,
      runSource: 0,
      totalSource: 0,
      realm: 0,
      bestRealm: 0,
      nodes: Object.fromEntries(SOURCE_NODES.map((n) => [n.id, 0])),
      laws: {},
      buyMode: '1',
      chaos: 0,
      transcended: false,
    };
  }

  function freshMeta() {
    return { stage: 'none', axiom: '', choice: '', ending: '' };
  }

  function freshState() {
    const t = now();
    return {
      v: SAVE_VERSION,
      energy: 0,
      runEnergy: 0,
      totalEnergy: 0,
      generators: Object.fromEntries(GENERATORS.map((g) => [g.id, 0])),
      upgrades: {},
      protocols: Object.fromEntries(PROTOCOLS.map((p) => [p.id, 0])),
      achievements: {},
      singularities: 0,
      totalSingularities: 0,
      collapses: 0,
      ascensionCollapses: 0,
      layer: 'tech',
      ascensions: 0,
      multiverse: { completed: false, everCompleted: false, totalCompleted: 0 },
      cultivation: freshCultivation(),
      xian: freshSource(),
      meta: freshMeta(),
      stats: { ...DEFAULT_STATS },
      settings: { sound: true, particles: true, consolePass: '114514', rainbowMode: 'auto' },
      buyMode: '1',
      combo: 0,
      comboTimer: 0,
      cosmic: { nextAt: t + COSMIC_FIRST_DELAY, event: null, endsAt: 0, sealed: 0 },
      xianCombo: 0,
      xianComboAt: 0,
      chaosNextAt: t + 120 * 1000,
      chaosEndsAt: 0,
      novaReadyAt: t + NOVA_FIRST_DELAY,
      novaBuffUntil: 0,
      lastSave: t,
      startedAt: t,
      seenWelcome: false,
    };
  }

  let state = freshState();
  let pendingOffline = null;
  let resetting = false;
  let storageOK = true;

  function normalizeState(raw) {
    const s = freshState();
    if (!raw || typeof raw !== 'object') return s;

    for (const key of ['energy', 'runEnergy', 'totalEnergy', 'singularities', 'totalSingularities', 'collapses']) {
      s[key] = safeNumber(raw[key], s[key]);
    }
    s.singularities = Math.floor(s.singularities);
    s.totalSingularities = Math.floor(s.totalSingularities);
    s.collapses = Math.floor(s.collapses);
    // 旧存档没有本轮计数；至少按历史坍缩数补足一次飞升资格。
    s.ascensionCollapses = clamp(
      Math.floor(safeNumber(raw.ascensionCollapses, Math.min(ASCENSION_COLLAPSE_REQ, s.collapses))),
      0,
      999
    );

    if (raw.generators && typeof raw.generators === 'object') {
      for (const g of GENERATORS) s.generators[g.id] = Math.floor(safeNumber(raw.generators[g.id], 0));
    }
    if (raw.upgrades && typeof raw.upgrades === 'object') {
      for (const u of UPGRADES) if (raw.upgrades[u.id] === true) s.upgrades[u.id] = true;
    }
    if (raw.protocols && typeof raw.protocols === 'object') {
      for (const p of PROTOCOLS) s.protocols[p.id] = clamp(Math.floor(safeNumber(raw.protocols[p.id], 0)), 0, p.max);
    }
    if (raw.achievements && typeof raw.achievements === 'object') {
      for (const a of ACHIEVEMENTS) if (raw.achievements[a.id] === true) s.achievements[a.id] = true;
    }
    if (raw.stats && typeof raw.stats === 'object') {
      for (const key of Object.keys(DEFAULT_STATS)) s.stats[key] = safeNumber(raw.stats[key], 0);
      s.stats.maxCombo = Math.floor(s.stats.maxCombo);
    }
    if (raw.settings && typeof raw.settings === 'object') {
      s.settings.sound = raw.settings.sound !== false;
      s.settings.particles = raw.settings.particles !== false;
      if (typeof raw.settings.consolePass === 'string' && raw.settings.consolePass.trim()) {
        s.settings.consolePass = raw.settings.consolePass.trim().slice(0, 32);
      }
      if (['auto', 'on', 'off'].includes(raw.settings.rainbowMode)) s.settings.rainbowMode = raw.settings.rainbowMode;
    }
    if (['1', '10', 'max'].includes(raw.buyMode)) s.buyMode = raw.buyMode;

    s.ascensions = Math.floor(safeNumber(raw.ascensions, 0));
    if (raw.multiverse && typeof raw.multiverse === 'object') {
      s.multiverse.completed = raw.multiverse.completed === true;
      s.multiverse.everCompleted = raw.multiverse.everCompleted === true || s.multiverse.completed;
      s.multiverse.totalCompleted = Math.floor(safeNumber(raw.multiverse.totalCompleted, 0));
    }
    if (raw.cultivation && typeof raw.cultivation === 'object') {
      const c = raw.cultivation;
      s.cultivation.unlocked = c.unlocked === true || s.ascensions > 0;
      s.cultivation.spirit = safeNumber(c.spirit, 0);
      s.cultivation.runSpirit = safeNumber(c.runSpirit, 0);
      s.cultivation.totalSpirit = Math.max(s.cultivation.totalSpirit, safeNumber(c.totalSpirit, 0), s.cultivation.spirit);
      s.cultivation.realm = clamp(Math.floor(safeNumber(c.realm, 0)), 0, CULT_REALMS.length - 1);
      s.cultivation.bestRealm = clamp(Math.floor(safeNumber(c.bestRealm, s.cultivation.realm)), 0, CULT_REALMS.length - 1);
      s.cultivation.dao = safeNumber(c.dao, 0);
      s.cultivation.tribulations = Math.floor(safeNumber(c.tribulations, 0));
      s.cultivation.attuned = c.attuned === true;
      if (['1', '10', 'max'].includes(c.buyMode)) s.cultivation.buyMode = c.buyMode;
      if (c.veins && typeof c.veins === 'object') {
        for (const v of VEINS) s.cultivation.veins[v.id] = Math.floor(safeNumber(c.veins[v.id], 0));
      }
      if (c.techniques && typeof c.techniques === 'object') {
        for (const t of TECHNIQUES) if (c.techniques[t.id] === true) s.cultivation.techniques[t.id] = true;
      }
      if (c.artifacts && typeof c.artifacts === 'object') {
        for (const a of ARTIFACTS) if (c.artifacts[a.id] === true) s.cultivation.artifacts[a.id] = true;
      }
    }
    if (raw.xian && typeof raw.xian === 'object') {
      const x = raw.xian;
      s.xian.unlocked = x.unlocked === true || s.cultivation.tribulations > 0;
      s.xian.source = safeNumber(x.source, 0);
      s.xian.runSource = safeNumber(x.runSource, 0);
      s.xian.totalSource = Math.max(s.xian.totalSource, safeNumber(x.totalSource, 0), s.xian.source);
      s.xian.realm = clamp(Math.floor(safeNumber(x.realm, 0)), 0, SOURCE_REALMS.length - 1);
      s.xian.bestRealm = clamp(Math.floor(safeNumber(x.bestRealm, s.xian.realm)), 0, SOURCE_REALMS.length - 1);
      s.xian.chaos = Math.floor(safeNumber(x.chaos, 0));
      s.xian.transcended = x.transcended === true;
      if (['1', '10', 'max'].includes(x.buyMode)) s.xian.buyMode = x.buyMode;
      if (x.nodes && typeof x.nodes === 'object') {
        for (const n of SOURCE_NODES) s.xian.nodes[n.id] = Math.floor(safeNumber(x.nodes[n.id], 0));
      }
      if (x.laws && typeof x.laws === 'object') {
        for (const l of LAWS) if (x.laws[l.id] === true) s.xian.laws[l.id] = true;
      }
    }
    if (raw.meta && typeof raw.meta === 'object') {
      s.meta.stage = ['none', 'd', 'e', 'done'].includes(raw.meta.stage) ? raw.meta.stage : 'none';
      s.meta.axiom = typeof raw.meta.axiom === 'string' ? raw.meta.axiom.slice(0, 24) : '';
      s.meta.choice = typeof raw.meta.choice === 'string' ? raw.meta.choice.slice(0, 24) : '';
      s.meta.ending = ['close', 'write', 'blank'].includes(raw.meta.ending) ? raw.meta.ending : '';
    }
    if (s.xian.unlocked) s.xian.unlocked = s.cultivation.tribulations > 0 || raw.xian.unlocked === true;
    if (s.xian.transcended) { s.meta.stage = s.meta.stage === 'none' ? 'd' : s.meta.stage; }
    if (raw.layer === 'cultivation' && s.cultivation.unlocked) s.layer = 'cultivation';
    if (raw.layer === 'xian' && s.xian.unlocked) s.layer = 'xian';
    if (raw.layer === 'meta' && s.meta.stage !== 'none') s.layer = 'meta';
    if (s.cultivation.attuned) s.cultivation.unlocked = true;
    if (Number.isFinite(Number(raw.novaReadyAt))) s.novaReadyAt = Number(raw.novaReadyAt);
    if (Number.isFinite(Number(raw.lastSave))) s.lastSave = Number(raw.lastSave);
    if (Number.isFinite(Number(raw.startedAt))) s.startedAt = Number(raw.startedAt);
    s.seenWelcome = raw.seenWelcome === true;

    s.totalEnergy = Math.max(s.totalEnergy, s.energy, s.runEnergy);
    s.totalSingularities = Math.max(s.totalSingularities, s.singularities);
    s.novaBuffUntil = 0;
    return s;
  }

  /* ───────────────────────── Derived numbers ───────────────────────── */

  function hasUpgrade(id) {
    return state.upgrades[id] === true;
  }

  function achievementBonus() {
    let bonus = 0;
    for (const a of ACHIEVEMENTS) if (state.achievements[a.id]) bonus += a.bonus;
    return bonus;
  }

  // 科技层永久加成只取奇点带来的部分；“成本成长”是它的 90%。
  function techPrestigeBonus() {
    return 1 + 0.2 * state.totalSingularities;
  }

  function cultPrestigeBonus() {
    return 1 + DAO_BONUS * state.cultivation.dao;
  }

  function techCostMultiplier() {
    return 1 + COST_INFLATION_RATE * (techPrestigeBonus() - 1);
  }

  function cultCostMultiplier() {
    return 1 + COST_INFLATION_RATE * (cultPrestigeBonus() - 1);
  }

  function upgradeCost(u) {
    return Math.ceil(u.cost * techCostMultiplier());
  }

  function techniqueCost(t) {
    return Math.ceil(t.cost * cultCostMultiplier());
  }

  function canAscend() {
    return state.ascensionCollapses >= ASCENSION_COLLAPSE_REQ;
  }

  function novaActive() {
    return state.novaBuffUntil > now();
  }

  function novaMultiplier() {
    return 7 + (hasUpgrade('nova1') ? 3 : 0) + state.protocols.p_nova * 2;
  }

  function novaDuration() {
    return NOVA_BASE_DURATION + (hasUpgrade('nova1') ? 15 : 0);
  }

  function autoRate() {
    return (hasUpgrade('auto1') ? 2 : 0) + (hasUpgrade('auto2') ? 8 : 0);
  }

  function offlineEfficiency() {
    return clamp(
      0.5 + (hasUpgrade('offline1') ? 0.2 : 0) + (hasUpgrade('offline2') ? 0.3 : 0) + state.protocols.p_offline * 0.125,
      0,
      1
    );
  }

  function cosmicEventData() {
    if (!state.cosmic || !state.cosmic.event) return null;
    return COSMIC_EVENT_BY_ID[state.cosmic.event] || null;
  }

  function cosmicActive() {
    return state.cosmic && state.cosmic.event && state.cosmic.endsAt > now();
  }

  function cosmicMultiplier() {
    if (!cosmicActive()) return 1;
    const e = cosmicEventData();
    return e ? e.mult : 1;
  }

  function productionMultiplier() {
    let m = 1;
    for (const u of UPGRADES) {
      if (u.kind === 'prod' && hasUpgrade(u.id)) m *= u.mult;
    }
    m *= 1 + 0.2 * state.totalSingularities;
    m *= 1 + 0.25 * state.protocols.p_prod;
    m *= 1 + achievementBonus();
    m *= ascensionMultiplier() * (1 + state.cultivation.dao * DAO_BONUS);
    if (state.cultivation.attuned) m *= 1 + ATTUNE_BONUS;
    if (novaActive()) m *= novaMultiplier();
    m *= cosmicMultiplier();
    return Number.isFinite(m) ? m : 1e308;
  }

  function genUnitEps(generator, owned, pm) {
    return generator.baseProd * Math.pow(2, milestoneCount(owned)) * pm;
  }

  function genEpsTotal(pm = productionMultiplier()) {
    let total = 0;
    for (const g of GENERATORS) {
      const count = state.generators[g.id] || 0;
      if (count > 0) total += count * genUnitEps(g, count, pm);
    }
    return Number.isFinite(total) ? total : 1e308;
  }

  function clickMultiplier() {
    let m = 1;
    for (const u of UPGRADES) if (u.kind === 'click' && hasUpgrade(u.id)) m *= u.mult;
    return m;
  }

  function clickPower(pm = productionMultiplier()) {
    const base = clickMultiplier() * Math.pow(2, state.protocols.p_click);
    const sync = genEpsTotal(pm) * 0.004 * (1 + 0.5 * state.protocols.p_click);
    const power = base + sync;
    return Number.isFinite(power) ? power : 1e308;
  }

  function critChance() {
    let chance = 0.05;
    if (hasUpgrade('crit1')) chance += UPGRADE_BY_ID.crit1.chance;
    if (hasUpgrade('crit2')) chance += UPGRADE_BY_ID.crit2.chance;
    return clamp(chance, 0, 0.75);
  }

  function critMultiplier() {
    return 8 * (hasUpgrade('crit2') ? UPGRADE_BY_ID.crit2.mult : 1);
  }

  function comboCap() {
    return hasUpgrade('combo1') ? 100 : 50;
  }

  function comboStep() {
    return hasUpgrade('combo1') ? 0.03 : 0.02;
  }

  function comboMultiplier() {
    return 1 + Math.min(state.combo, comboCap()) * comboStep();
  }

  function totalEps() {
    const pm = productionMultiplier();
    return genEpsTotal(pm) + autoRate() * clickPower(pm);
  }

  function prestigeGain() {
    if (state.runEnergy < PRESTIGE_REQ) return 0;
    return Math.floor(4 * Math.pow(state.runEnergy / PRESTIGE_REQ, 0.42));
  }

  function isGeneratorUnlocked(index) {
    if (index === 0) return true;
    if ((state.generators[GENERATORS[index - 1].id] || 0) > 0) return true;
    return state.totalEnergy >= GENERATORS[index].baseCost * 0.4;
  }

  /* B 层：玄幻 */

  function ascensionMultiplier() {
    return 1 + state.ascensions * 0.5;
  }

  function hasTechnique(id) {
    return state.cultivation.techniques[id] === true;
  }

  function hasArtifact(id) {
    return state.cultivation.artifacts && state.cultivation.artifacts[id] === true;
  }

  function artifactMultiplier(kind) {
    let m = 1;
    for (const a of ARTIFACTS) {
      if (hasArtifact(a.id) && a.kind === kind) m *= a.mult || 1;
    }
    return m;
  }

  function realmData() {
    return CULT_REALMS[clamp(state.cultivation.realm, 0, CULT_REALMS.length - 1)];
  }

  function cultRealmMultiplier() {
    return realmData().mult;
  }

  function techniqueMultiplier(kind) {
    let m = 1;
    for (const t of TECHNIQUES) {
      if (t.kind === kind && hasTechnique(t.id)) m *= t.mult || 1;
    }
    return m;
  }

  function cultProductionMultiplier() {
    let m = cultRealmMultiplier();
    m *= techniqueMultiplier('prod');
    m *= artifactMultiplier('vein');
    m *= 1 + state.cultivation.dao * DAO_BONUS;
    m *= ascensionMultiplier();
    if (state.cultivation.attuned) m *= 1 + ATTUNE_BONUS;
    return Number.isFinite(m) ? m : 1e308;
  }

  function veinUnitEps(vein, owned, pm) {
    return vein.baseProd * Math.pow(2, milestoneCount(owned)) * pm;
  }

  function veinEpsTotal(pm = cultProductionMultiplier()) {
    let total = 0;
    for (const v of VEINS) {
      const count = state.cultivation.veins[v.id] || 0;
      if (count > 0) total += count * veinUnitEps(v, count, pm);
    }
    return Number.isFinite(total) ? total : 1e308;
  }

  function spiritClickPower(pm = cultProductionMultiplier()) {
    const base = (1 + state.cultivation.realm * 0.5) * techniqueMultiplier('click') * artifactMultiplier('click');
    const sync = veinEpsTotal(pm) * (hasTechnique('sword') ? 0.014 : 0.004);
    const power = (base + sync) * (1 + state.cultivation.dao * 0.05);
    return Number.isFinite(power) ? power : 1e308;
  }

  function cultCritChance() {
    return clamp(0.05 + (hasTechnique('crit') ? 0.15 : 0), 0, 0.75);
  }

  const CULT_COMBO_WINDOW = 1800;
  const CULT_COMBO_CAP = 30;
  function cultComboMultiplier() {
    return 1 + clamp(state.cultivation.combo || 0, 0, CULT_COMBO_CAP) * 0.025;
  }

  function cultAutoRate() {
    return hasTechnique('auto') ? 3 : 0;
  }

  function cultTotalEps() {
    const pm = cultProductionMultiplier();
    return veinEpsTotal(pm) + cultAutoRate() * spiritClickPower(pm);
  }

  function activeTotalEps() {
    if (state.layer === 'xian') return sourceTotalEps();
    return state.layer === 'cultivation' ? cultTotalEps() : totalEps();
  }

  /* C 层：修仙 */

  function hasLaw(id) {
    return state.xian.laws[id] === true;
  }

  function sourceRealmData() {
    return SOURCE_REALMS[clamp(state.xian.realm, 0, SOURCE_REALMS.length - 1)];
  }

  function sourceRealmMultiplier() {
    return sourceRealmData().mult * (hasLaw('samsara') ? 2 : 1);
  }

  function sourceLawMultiplier(kind) {
    let m = 1;
    for (const l of LAWS) if (hasLaw(l.id) && l.kind === kind) m *= l.mult || 1;
    return m;
  }

  function chaosActive() {
    return state.chaosEndsAt > now();
  }

  function chaosPenalty() {
    if (!chaosActive()) return 1;
    return hasLaw('chaos') ? 0.775 : 0.55;
  }

  function sourceProductionMultiplier() {
    let m = sourceRealmMultiplier();
    m *= sourceLawMultiplier('prod');
    m *= 1 + state.xian.chaos * 0.015;
    m *= chaosPenalty();
    return Number.isFinite(m) ? m : 1e308;
  }

  function sourceNodeUnitEps(node, owned, pm) {
    return node.baseProd * Math.pow(2, milestoneCount(owned)) * pm;
  }

  function sourceNodeEpsTotal(pm = sourceProductionMultiplier()) {
    let total = 0;
    for (const n of SOURCE_NODES) {
      const count = state.xian.nodes[n.id] || 0;
      if (count > 0) total += count * sourceNodeUnitEps(n, count, pm);
    }
    return Number.isFinite(total) ? total : 1e308;
  }

  function sourceClickPower(pm = sourceProductionMultiplier()) {
    const base = (1 + state.xian.realm * 2) * sourceLawMultiplier('click');
    const sync = sourceNodeEpsTotal(pm) * 0.005;
    return Number.isFinite(base + sync) ? base + sync : 1e308;
  }

  function sourceCritChance() {
    return 0.06 + state.xian.realm * 0.01;
  }

  function sourceTotalEps() {
    // 仙体每境自行凝源，保证修仙层也能离线挂机。
    const pm = sourceProductionMultiplier();
    return sourceNodeEpsTotal(pm) + (state.xian.realm + 1) * sourceClickPower(pm) * 0.35;
  }

  function sourceNodeCost(node, count) {
    return Math.ceil(node.baseCost * Math.pow(node.growth || 1.16, count));
  }

  function sourceMaxAffordable(node) {
    const remaining = state.xian.source;
    let n = 0;
    let cost = sourceNodeCost(node, state.xian.nodes[node.id] || 0);
    while (cost <= remaining && n < 500) {
      remaining -= cost;
      n += 1;
      cost = sourceNodeCost(node, (state.xian.nodes[node.id] || 0) + n);
    }
    return n;
  }

  function canTranscend() {
    return state.xian.realm >= SOURCE_REALMS.length - 1 && state.xian.source >= SOURCE_TRANSCEND_REQ;
  }

  function multiverseRequirementMet() {
    return state.totalSingularities >= MULTIVERSE_SING_REQ;
  }

  function multiverseAvailable() {
    return !state.multiverse.completed;
  }

  function canTribulate() {
    return state.cultivation.realm === CULT_REALMS.length - 1 && state.cultivation.runSpirit >= TRIBULATION_REQ;
  }

  function tribulationGain() {
    if (!canTribulate()) return 0;
    return Math.max(1, 1 + Math.floor(Math.log10(state.cultivation.runSpirit / TRIBULATION_REQ)));
  }

  function canAttune() {
    return state.multiverse.everCompleted && state.cultivation.tribulations > 0 && !state.cultivation.attuned;
  }

  /* ───────────────────────── DOM ───────────────────────── */

  const el = {};
  const refs = {
    gens: [], upgrades: {}, protocols: {}, achievements: {},
    veins: [], techniques: {}, realms: [], sourceNodes: [], laws: [], artifacts: {},
  };

  function cacheDom() {
    const ids = [
      'app', 'soundBtn', 'helpBtn', 'saveIndicator', 'saveText', 'topSingularity', 'topMultiplier', 'topLabelSing',
      'genList', 'genEps', 'forge', 'energyValue', 'epsValue', 'clickValue', 'corePlus',
      'rateMultiplier',
      'reactorWrap', 'reactor', 'coreBtn', 'floatLayer', 'comboChip', 'comboCount',
      'comboMult', 'comboFill', 'novaBtn', 'novaStatus', 'buffRow', 'critHint',
      'eventLog', 'eventText', 'upgradeList', 'ownedWrap', 'ownedToggle', 'ownedList',
      'ownedCount', 'tabBtnUpgrades', 'tabBtnPrestige', 'tabBtnAch', 'tabBtnEnd', 'tabInk',
      'tabUpgrades', 'tabPrestige', 'tabAch', 'tabEnd', 'collapseFill', 'runEnergy',
      'collapseBtn', 'prestigeForecast', 'protocolList', 'achCount', 'achTotal',
      'achBonus', 'achList', 'toasts', 'welcomeDialog', 'offlineDialog', 'collapseDialog',
      'helpDialog', 'resetDialog', 'startBtn', 'offlineAmount', 'offlineMeta',
      'previewRun', 'previewGain', 'previewMult', 'confirmCollapse', 'confirmReset',
      'resetBtn', 'collapseOverlay', 'coGain', 'srStatus', 'brandHome', 'fxCanvas', 'starfield',
      'aurora', 'consoleBtn', 'consoleDialog', 'consoleLock', 'consoleUnlocked', 'consoleLoginForm',
      'consolePass', 'consoleError', 'consoleLockBtn', 'consoleOutput', 'consoleForm', 'consoleInput',
      'layerRibbon', 'layerNow', 'layerNote', 'layerTechBtn', 'layerCultBtn',
      'techGame', 'cultGame', 'veinList', 'veinEps', 'cultForge', 'spiritValue', 'spiritEpsValue',
      'spiritClickValue', 'realmMultiplier', 'cultCorePlus', 'cultBuffRow', 'cultFxCanvas',
      'cultReactorWrap', 'cultReactor', 'cultCoreBtn', 'cultFloatLayer', 'realmChip', 'realmName',
      'realmProgress', 'realmBtn', 'realmBtnTitle', 'realmBtnSub', 'cultHint', 'cultEventLog',
      'cultEventText', 'cultTabBtnTech', 'cultTabBtnRealms', 'cultTabBtnAscend', 'cultTabInk',
      'cultTabTech', 'cultTabRealms', 'cultTabAscend', 'techniqueList', 'realmList', 'daoValue',
      'daoBonus', 'tribulationCount', 'ascensionCount', 'tribulationBadge', 'tribulationBtn',
      'tribulationHint', 'tribulationDialog', 'tribulationRun', 'tribulationGain', 'tribulationLayer',
      'confirmTribulation', 'attuneBadge', 'attuneBtn', 'attuneHint', 'attuneDialog', 'confirmAttune',
      'multiverseCard', 'multiverseEnergy', 'multiverseSing', 'multiverseFill', 'multiverseBtn',
      'multiverseHint', 'ascendCard', 'ascendBtn', 'ascendDialog', 'ascendFrom', 'ascendBonus',
      'ascendUnlock', 'confirmAscend', 'ascendOverlay',
      'cosmicBanner', 'cosmicIco', 'cosmicTitle', 'cosmicDesc', 'cosmicTime', 'cosmicActBtn',
      'layerXianBtn', 'layerMetaBtn', 'layerLogicBtn', 'artifactList', 'ascendCcard', 'ascendCBtn',
      'xianGame', 'sourceNodeList', 'sourceNodeEps', 'sourceValue', 'sourceEpsValue', 'sourceClickValue',
      'sourceRealmValue', 'sourceBuffRow', 'sourceCoreBtn', 'sourceCorePlus', 'sourceFloatLayer',
      'sourceRealmChip', 'sourceRealmName', 'sourceRealmProgress', 'sourceRealmBtn', 'sourceRealmBtnTitle',
      'sourceRealmBtnSub', 'sourceHint', 'sourceEventLog', 'sourceEventText', 'xianFxCanvas',
      'xianReactorWrap', 'xianReactor', 'sourceTabBtnLaws', 'sourceTabBtnRealms', 'sourceTabBtnEnd',
      'sourceTabInk', 'sourceTabLaws', 'sourceTabRealms', 'sourceTabEnd', 'lawList', 'sourceRealmList',
      'sourceTotal', 'sourceRealmStat', 'chaosCount', 'lawCount', 'transcendBadge', 'transcendBtn',
      'transcendHint', 'chaosBanner', 'chaosDesc', 'chaosTime', 'chaosActBtn',
      'metaGame', 'metaEyebrow', 'metaTitle', 'metaLead', 'metaRunes', 'metaChoices', 'metaNote',
    ];
    for (const id of ids) el[id] = document.getElementById(id);
  }

  function buildGenerators() {
    el.genList.innerHTML = `<div class="gen-list">${GENERATORS.map((g, i) => `
      <button type="button" class="gen-card" data-gen="${g.id}" style="--accent:${g.color}">
        <span class="gen-icon" aria-hidden="true">${g.glyph}</span>
        <span class="gen-body">
          <span class="gen-top">
            <span class="gen-name">${g.name}</span>
            <span class="gen-owned">×0</span>
          </span>
          <span class="gen-desc">${g.desc}</span>
          <span class="gen-meta">
            <span class="gen-out">+0 / 秒</span>
            <span class="gen-share">0%</span>
            <span class="gen-next">—</span>
          </span>
          <span class="gen-bar"><i></i></span>
        </span>
        <span class="gen-buy">
          <span class="gen-cost">—</span>
          <span class="gen-buylabel">购买</span>
        </span>
      </button>`).join('')}</div>`;

    refs.gens = GENERATORS.map((g) => {
      const card = el.genList.querySelector(`[data-gen="${g.id}"]`);
      return {
        card,
        owned: card.querySelector('.gen-owned'),
        out: card.querySelector('.gen-out'),
        share: card.querySelector('.gen-share'),
        next: card.querySelector('.gen-next'),
        bar: card.querySelector('.gen-bar i'),
        cost: card.querySelector('.gen-cost'),
        label: card.querySelector('.gen-buylabel'),
      };
    });
  }

  function buildUpgrades() {
    el.upgradeList.innerHTML = UPGRADES.map((u) => `
      <button type="button" class="up-card" data-up="${u.id}" data-kind="${u.kind}" title="${u.desc}">
        <span class="up-ico" aria-hidden="true">${u.icon}</span>
        <span class="up-body">
          <span class="up-name">${u.name}<span class="up-mult">${u.short}</span></span>
          <span class="up-desc">${u.desc}</span>
        </span>
        <span class="up-cost" data-cost="${u.id}">${fmt(u.cost)}</span>
      </button>`).join('');

    refs.upgrades = {};
    for (const u of UPGRADES) {
      const card = el.upgradeList.querySelector(`[data-up="${u.id}"]`);
      refs.upgrades[u.id] = { card, cost: card.querySelector('.up-cost') };
    }
  }

  function buildProtocols() {
    el.protocolList.innerHTML = PROTOCOLS.map((p) => `
      <button type="button" class="protocol-card" data-protocol="${p.id}">
        <span class="protocol-ico" aria-hidden="true">${p.glyph}</span>
        <span class="protocol-body">
          <span class="protocol-name">${p.name}<span class="protocol-lvl">0 / ${p.max}</span></span>
          <span class="protocol-effect">${p.fmt(0)}</span>
        </span>
        <span class="protocol-cost">${p.baseCost}</span>
      </button>`).join('');

    refs.protocols = {};
    for (const p of PROTOCOLS) {
      const card = el.protocolList.querySelector(`[data-protocol="${p.id}"]`);
      refs.protocols[p.id] = {
        card,
        lvl: card.querySelector('.protocol-lvl'),
        effect: card.querySelector('.protocol-effect'),
        cost: card.querySelector('.protocol-cost'),
      };
    }
  }

  function buildAchievements() {
    el.achList.innerHTML = ACHIEVEMENTS.map((a) => `
      <article class="ach-card" data-ach="${a.id}">
        <span class="ach-ico" aria-hidden="true">${a.icon}</span>
        <span class="ach-body">
          <span class="ach-name">${a.name}<span>+${Math.round(a.bonus * 100)}%</span></span>
          <span class="ach-desc">${a.desc}</span>
          <span class="ach-progress"><i></i></span>
        </span>
        <span class="ach-state">0 / ${fmt(a.target)}</span>
      </article>`).join('');

    refs.achievements = {};
    for (const a of ACHIEVEMENTS) {
      const card = el.achList.querySelector(`[data-ach="${a.id}"]`);
      refs.achievements[a.id] = {
        card,
        bar: card.querySelector('.ach-progress i'),
        state: card.querySelector('.ach-state'),
      };
    }
    el.achTotal.textContent = String(ACHIEVEMENTS.length);
  }

  function buildVeins() {
    el.veinList.innerHTML = `<div class="gen-list">${VEINS.map((v) => `
      <button type="button" class="gen-card vein-card" data-vein="${v.id}" style="--accent:${v.color}">
        <span class="gen-icon" aria-hidden="true">${v.glyph}</span>
        <span class="gen-body">
          <span class="gen-top">
            <span class="gen-name">${v.name}</span>
            <span class="gen-owned">×0</span>
          </span>
          <span class="gen-desc">${v.desc}</span>
          <span class="gen-meta">
            <span class="gen-out">+0 / 秒</span>
            <span class="gen-share">0%</span>
            <span class="gen-next">—</span>
          </span>
          <span class="gen-bar"><i></i></span>
        </span>
        <span class="gen-buy">
          <span class="gen-cost">—</span>
          <span class="gen-buylabel">购买</span>
        </span>
      </button>`).join('')}</div>`;

    refs.veins = VEINS.map((v) => {
      const card = el.veinList.querySelector(`[data-vein="${v.id}"]`);
      return {
        card,
        owned: card.querySelector('.gen-owned'),
        out: card.querySelector('.gen-out'),
        share: card.querySelector('.gen-share'),
        next: card.querySelector('.gen-next'),
        bar: card.querySelector('.gen-bar i'),
        cost: card.querySelector('.gen-cost'),
        label: card.querySelector('.gen-buylabel'),
      };
    });
  }

  function buildTechniques() {
    el.techniqueList.innerHTML = TECHNIQUES.map((t) => `
      <button type="button" class="up-card technique-card" data-tech="${t.id}" title="${t.desc}">
        <span class="up-ico" aria-hidden="true">${t.glyph}</span>
        <span class="up-body">
          <span class="up-name">${t.name}<span class="up-mult">${CULT_REALMS[t.reqRealm].name}</span></span>
          <span class="up-desc">${t.desc}</span>
        </span>
        <span class="up-cost">${fmt(t.cost)}</span>
      </button>`).join('');

    refs.techniques = {};
    for (const t of TECHNIQUES) {
      const card = el.techniqueList.querySelector(`[data-tech="${t.id}"]`);
      refs.techniques[t.id] = { card, cost: card.querySelector('.up-cost') };
    }
  }

  function buildRealms() {
    el.realmList.innerHTML = CULT_REALMS.map((r, i) => `
      <article class="realm-row" data-realm="${i}">
        <span class="realm-index">${String(i).padStart(2, '0')}</span>
        <span class="realm-info">
          <span class="realm-title">${r.name}<b>×${fmtMult(r.mult)}</b></span>
          <span class="realm-desc">${r.desc}</span>
          <span class="realm-req">${i === 0 ? '起点' : `突破需 ${fmt(r.req)} 灵气`}</span>
        </span>
        <span class="realm-state">未至</span>
      </article>`).join('');

    refs.realms = CULT_REALMS.map((r, i) => {
      const card = el.realmList.querySelector(`[data-realm="${i}"]`);
      return { card, state: card.querySelector('.realm-state') };
    });
  }

  function buildSourceNodes() {
    el.sourceNodeList.innerHTML = `<div class="gen-list">${SOURCE_NODES.map((n) => `
      <button type="button" class="gen-card source-card" data-source-node="${n.id}" style="--accent:${n.color}">
        <span class="gen-icon" aria-hidden="true">${n.glyph}</span>
        <span class="gen-body">
          <span class="gen-top">
            <span class="gen-name">${n.name}</span>
            <span class="gen-owned">×0</span>
          </span>
          <span class="gen-desc">${n.desc}</span>
          <span class="gen-meta">
            <span class="gen-out">+0 / 秒</span>
            <span class="gen-share">0%</span>
            <span class="gen-next">—</span>
          </span>
          <span class="gen-bar"><i></i></span>
        </span>
        <span class="gen-buy">
          <span class="gen-cost">—</span>
          <span class="gen-buylabel">凝聚</span>
        </span>
      </button>`).join('')}</div>`;
    refs.sourceNodes = SOURCE_NODES.map((n) => {
      const card = el.sourceNodeList.querySelector(`[data-source-node="${n.id}"]`);
      return {
        card,
        owned: card.querySelector('.gen-owned'),
        out: card.querySelector('.gen-out'),
        share: card.querySelector('.gen-share'),
        next: card.querySelector('.gen-next'),
        bar: card.querySelector('.gen-bar i'),
        cost: card.querySelector('.gen-cost'),
        label: card.querySelector('.gen-buylabel'),
      };
    });
  }

  function buildLaws() {
    el.lawList.innerHTML = LAWS.map((l) => `
      <button type="button" class="up-card law-card" data-law="${l.id}" title="${l.desc}">
        <span class="up-ico" aria-hidden="true">${l.glyph}</span>
        <span class="up-body">
          <span class="up-name">${l.name}</span>
          <span class="up-desc">${l.desc}</span>
        </span>
        <span class="up-cost">${fmt(l.cost)} 源</span>
      </button>`).join('');
    refs.laws = {};
    for (const l of LAWS) {
      const card = el.lawList.querySelector(`[data-law="${l.id}"]`);
      refs.laws[l.id] = { card, cost: card.querySelector('.up-cost') };
    }
  }

  function buildSourceRealms() {
    el.sourceRealmList.innerHTML = SOURCE_REALMS.map((r, i) => `
      <article class="realm-row source-realm-row" data-source-realm="${i}">
        <span class="realm-index">${String(i).padStart(2, '0')}</span>
        <span class="realm-info">
          <span class="realm-title">${r.name}<b>×${fmtMult(r.mult)}</b></span>
          <span class="realm-desc">${r.desc}</span>
          <span class="realm-req">${i === 0 ? '仙途起点' : `突破需 ${fmt(r.req)} 源`}</span>
        </span>
        <span class="realm-state">未至</span>
      </article>`).join('');
    refs.sourceRealms = SOURCE_REALMS.map((r, i) => {
      const card = el.sourceRealmList.querySelector(`[data-source-realm="${i}"]`);
      return { card, state: card.querySelector('.realm-state') };
    });
  }

  function buildArtifacts() {
    if (!el.artifactList) return;
    el.artifactList.innerHTML = ARTIFACTS.map((a) => `
      <button type="button" class="artifact-card" data-artifact="${a.id}" title="${a.desc}">
        <span class="artifact-glyph" aria-hidden="true">${a.glyph}</span>
        <span class="artifact-body">
          <span class="artifact-name">${a.name}</span>
          <span class="artifact-desc">${a.desc}</span>
        </span>
        <span class="artifact-cost">${a.cost} 道韵</span>
      </button>`).join('');
    refs.artifacts = {};
    for (const a of ARTIFACTS) {
      const card = el.artifactList.querySelector(`[data-artifact="${a.id}"]`);
      refs.artifacts[a.id] = { card, cost: card.querySelector('.artifact-cost') };
    }
  }

  function renderSourceRealm() {
    const r = sourceRealmData();
    const next = SOURCE_REALMS[state.xian.realm + 1];
    const nameNode = document.getElementById('sourceRealmName');
    const valueNode = document.getElementById('sourceRealmValue');
    const progressNode = document.getElementById('sourceRealmProgress');
    if (nameNode) nameNode.textContent = r.name;
    if (valueNode) valueNode.textContent = r.name;
    if (progressNode) progressNode.textContent = next ? `下一境 · ${next.name}` : '仙途已尽';
    if (el.sourceRealmStat) el.sourceRealmStat.textContent = r.name;
    if (el.sourceRealmBtnTitle) el.sourceRealmBtnTitle.textContent = next ? `突破 · ${next.name}` : '仙帝';
    if (el.sourceRealmBtnSub) {
      el.sourceRealmBtnSub.textContent = next
        ? `${fmt(next.req)} 源`
        : canTranscend() ? '可尝试超脱' : '源尚未足';
    }
    if (el.sourceRealmBtn) {
      const ok = !!next && state.xian.source >= next.req;
      el.sourceRealmBtn.disabled = !ok;
      el.sourceRealmBtn.classList.toggle('ready', ok);
    }
  }

  function renderMeta() {
    const m = state.meta;
    if (!el.metaGame) return;
    if (m.stage === 'none') return;
    el.metaGame.className = `meta-game ${m.stage === 'e' || m.stage === 'done' ? 'meta-e' : 'meta-d'}`;
    el.metaChoices.classList.toggle('single', m.stage === 'done');
    if (m.stage === 'd') {
      el.metaEyebrow.textContent = 'D · PHILOSOPHY';
      el.metaTitle.textContent = '玄学层 · 定义';
      el.metaLead.textContent = '你从仙帝的躯壳里走出来，第一次看见“规则”本身。这里没有产量，只有选择。';
      el.metaNote.textContent = '在 D 层，你不再生产数字；你定义数字为何存在。';
      const axioms = [
        ['cause', '因果', '每一个结果都必须先偿还原因。'],
        ['void', '空无', '让“没有”成为最稳定的存在。'],
        ['dream', '大梦', '世界是一场被观测的梦。'],
      ];
      el.metaChoices.innerHTML = axioms.map(([id, name, desc]) => `
        <button type="button" class="meta-choice ${m.axiom === id ? 'selected' : ''}" data-axiom="${id}">
          <span class="meta-choice-glyph">${name.slice(0, 1)}</span>
          <span><b>${name}</b><small>${desc}</small></span>
        </button>`).join('');
    } else if (m.stage === 'e') {
      el.metaEyebrow.textContent = 'E · HYPERLOGIC';
      el.metaTitle.textContent = '超逻辑层 · 书写';
      el.metaLead.textContent = '公理已经选定。现在你站在故事之外，手里握着最后一句话。';
      el.metaNote.textContent = 'E 层没有资源，只有结局。';
      el.metaChoices.innerHTML = `
        <button type="button" class="meta-choice" data-ending="close"><span class="meta-choice-glyph">终</span><span><b>合上这本书</b><small>让无限停在最美的一页。</small></span></button>
        <button type="button" class="meta-choice" data-ending="write"><span class="meta-choice-glyph">写</span><span><b>继续书写</b><small>保留一切，重新点亮第一簇火。</small></span></button>
        <button type="button" class="meta-choice" data-ending="blank"><span class="meta-choice-glyph">空</span><span><b>成为空白</b><small>清空所有存档，回到“无限”之前。</small></span></button>`;
    } else if (m.stage === 'done') {
      el.metaEyebrow.textContent = '∞ · INFINITY';
      el.metaTitle.textContent = m.ending === 'close' ? '无限，至此合上。' : m.ending === 'write' ? '无限，仍在书写。' : '无限，归于空白。';
      el.metaLead.textContent = '你走完了五层：科幻、玄幻、修仙、玄学、超逻辑。数字不再增长，但故事记得你。';
      const axiomLabel = { cause: '因果', void: '空无', dream: '大梦' }[m.axiom] || '未定';
      el.metaNote.textContent = `公理：${axiomLabel} · 终局：${m.ending || '未定'}`;
      el.metaChoices.innerHTML = `<button type="button" class="meta-choice" data-ending="write"><span class="meta-choice-glyph">∞</span><span><b>回到第一层</b><small>开始新一轮无限，保留终局记录。</small></span></button>`;
    }
  }

  const Sound = {
    ctx: null,
    master: null,
    noiseBuffer: null,
    enabled: true,
    lastClick: 0,

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.55;
        this.master.connect(this.ctx.destination);
        const length = Math.floor(this.ctx.sampleRate * 0.25);
        this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      } catch (e) {
        this.ctx = null;
      }
    },

    active() {
      return this.enabled && this.ctx && this.ctx.state === 'running';
    },

    tone(freq, duration, type = 'sine', volume = 0.05, slideTo = null, delay = 0) {
      if (!this.active()) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + duration);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    },

    noise(duration = 0.12, volume = 0.04, frequency = 1200) {
      if (!this.active() || !this.noiseBuffer) return;
      const t0 = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = frequency;
      filter.Q.value = 0.8;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t0);
      src.stop(t0 + duration);
    },

    click() {
      const stamp = performance.now();
      if (stamp - this.lastClick < 32) return;
      this.lastClick = stamp;
      const pitch = 210 + Math.min(state.combo, 60) * 9;
      this.tone(pitch, 0.065, 'triangle', 0.035, pitch * 1.5);
      this.tone(pitch * 2, 0.045, 'sine', 0.018, pitch * 2.4);
    },

    crit() {
      this.tone(72, 0.22, 'sawtooth', 0.05, 48);
      this.tone(660, 0.18, 'triangle', 0.045, 1320);
      this.noise(0.16, 0.05, 2200);
    },

    buy() {
      this.tone(360, 0.08, 'triangle', 0.04, 520);
      this.tone(720, 0.1, 'sine', 0.025, 880, 0.05);
    },

    unlock() {
      this.tone(523.25, 0.12, 'triangle', 0.04);
      this.tone(659.25, 0.12, 'triangle', 0.04, null, 0.07);
      this.tone(783.99, 0.22, 'sine', 0.04, null, 0.14);
    },

    milestone() {
      this.tone(392, 0.1, 'triangle', 0.04);
      this.tone(587.33, 0.14, 'sine', 0.04, null, 0.07);
      this.tone(880, 0.24, 'sine', 0.035, null, 0.14);
    },

    nova() {
      this.tone(90, 0.7, 'sawtooth', 0.05, 640);
      this.tone(440, 0.5, 'triangle', 0.04, null, 0.08);
      this.tone(880, 0.7, 'sine', 0.035, null, 0.16);
      this.noise(0.5, 0.05, 900);
    },

    prestige() {
      this.tone(60, 1.1, 'sawtooth', 0.055, 220);
      this.tone(220, 1.2, 'sine', 0.04, 880, 0.12);
      this.tone(523.25, 0.8, 'triangle', 0.03, null, 0.35);
      this.tone(783.99, 0.9, 'sine', 0.025, null, 0.48);
      this.noise(0.8, 0.035, 600);
    },

    error() {
      this.tone(130, 0.1, 'square', 0.025);
    },
  };

  /* ───────────────────────── Visual FX ───────────────────────── */

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FX = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    particles: [],
    last: 0,
    idleAcc: 0,
    enabled: true,

    observer: null,

    init(canvas) {
      if (this.observer) this.observer.disconnect();
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles.length = 0;
      this.resize();
      if (typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver(() => this.resize());
        this.observer.observe(canvas.parentElement);
      } else {
        window.addEventListener('resize', () => this.resize());
      }
    },

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, MOBILE ? 1 : 2);
      this.w = Math.max(1, rect.width);
      this.h = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    spawn(x, y, count, options = {}) {
      if (!this.ctx || !state.settings.particles) return;
      const defaultPalette = state.layer === 'cultivation'
        ? ['#7dffcf', '#ffe6a3', '#ffb86b']
        : ['#5ee7ff', '#bff8ff', '#a78bfa'];
      const palette = options.colors || defaultPalette;
      const speed = options.speed || 150;
      const life = options.life || 0.8;
      const size = options.size || 2.4;
      const gravity = options.gravity != null ? options.gravity : 40;
      const total = reducedMotion || MOBILE ? Math.ceil(count * 0.45) : count;
      const maxParticles = MOBILE ? 120 : 520;
      for (let i = 0; i < total; i += 1) {
        if (this.particles.length > maxParticles) break;
        const angle = Math.random() * Math.PI * 2;
        const force = speed * (0.25 + Math.random() * 0.9);
        const lifespan = life * (0.55 + Math.random() * 0.7);
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          life: lifespan,
          maxLife: lifespan,
          size: size * (0.5 + Math.random()),
          color: palette[Math.floor(Math.random() * palette.length)],
          gravity,
          drag: 0.965,
        });
      }
    },

    burstCenter(count, options = {}) {
      this.spawn(this.w / 2, this.h / 2, count, options);
    },

    update(dt) {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = MOBILE ? 0 : 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.4, p.size * (0.4 + alpha * 0.6)), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = 'source-over';
    },

    ambient(dt) {
      if (reducedMotion || !state.settings.particles) return;
      this.idleAcc += dt;
      if (this.idleAcc < (MOBILE ? 1.2 : 0.7)) return;
      this.idleAcc = 0;
      if (this.particles.length > (MOBILE ? 24 : 46)) return;
      const angle = Math.random() * Math.PI * 2;
      const radius = this.w * 0.17 * Math.random();
      const x = this.w / 2 + Math.cos(angle) * radius;
      const y = this.h / 2 + Math.sin(angle) * radius;
      const colors = state.layer === 'cultivation'
        ? (Math.random() > 0.7 ? ['#fff3c4'] : ['#7dffcf', '#ffe6a3'])
        : (Math.random() > 0.7 ? ['#ffd166'] : ['#7defff', '#a78bfa']);
      this.spawn(x, y, 1, {
        colors,
        speed: 24,
        life: 1.4,
        size: 1.7,
        gravity: -18,
      });
    },
  };

  const Starfield = {
    canvas: null,
    ctx: null,
    stars: [],
    w: 0,
    h: 0,
    dpr: 1,
    last: 0,

    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
    },

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, MOBILE ? 1 : 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = `${this.w}px`;
      this.canvas.style.height = `${this.h}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const count = MOBILE ? 45 : Math.min(150, Math.round((this.w * this.h) / 14000));
      this.stars = Array.from({ length: count }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: Math.random() * 1.3 + 0.25,
        speed: Math.random() * 2.4 + 0.4,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.82 ? (Math.random() > 0.5 ? '#9fd8ff' : '#cbb8ff') : '#dcecff',
        depth: Math.random() * 0.7 + 0.3,
      }));
      this.draw(0, true);
    },

    draw(time, staticFrame = false) {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.w, this.h);
      for (const star of this.stars) {
        const twinkle = staticFrame ? 0.7 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.0012 * star.speed + star.phase));
        ctx.globalAlpha = twinkle * star.depth * 0.8;
        ctx.fillStyle = star.hue;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },

    update(dt, time) {
      if (reducedMotion || MOBILE) return;
      for (const star of this.stars) {
        star.y += star.speed * dt;
        if (star.y > this.h + 2) {
          star.y = -2;
          star.x = Math.random() * this.w;
        }
      }
      this.draw(time);
    },
  };

  /* ───────────────────────── Gameplay ───────────────────────── */

  function addEnergy(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    state.energy += amount;
    state.runEnergy += amount;
    state.totalEnergy += amount;
    if (state.energy > 1e308) state.energy = 1e308;
    if (state.runEnergy > 1e308) state.runEnergy = 1e308;
    if (state.totalEnergy > 1e308) state.totalEnergy = 1e308;
    return amount;
  }

  function addSpirit(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    const c = state.cultivation;
    c.spirit += amount;
    c.runSpirit += amount;
    c.totalSpirit += amount;
    if (c.spirit > 1e308) c.spirit = 1e308;
    if (c.runSpirit > 1e308) c.runSpirit = 1e308;
    if (c.totalSpirit > 1e308) c.totalSpirit = 1e308;
    return amount;
  }

  let lastFloatPrune = 0;
  let shakeTimer = 0;

  function spawnFloat(x, y, text, kind = '', target = el.floatLayer) {
    const layer = target || el.floatLayer;
    const node = document.createElement('span');
    node.className = `float-num ${kind}`.trim();
    node.textContent = text;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    layer.appendChild(node);
    const stamp = performance.now();
    if (stamp - lastFloatPrune > 5000 || layer.childElementCount > 36) {
      lastFloatPrune = stamp;
      while (layer.childElementCount > 26) layer.firstElementChild.remove();
    }
    window.setTimeout(() => node.remove(), 1000);
  }

  function spawnRipple(x, y, crit, target = el.floatLayer) {
    const layer = target || el.floatLayer;
    const node = document.createElement('span');
    node.className = `click-ripple${crit ? ' crit' : ''}`;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    layer.appendChild(node);
    window.setTimeout(() => node.remove(), 700);
  }

  function shake() {
    if (reducedMotion) return;
    document.body.classList.remove('shake');
    void document.body.offsetWidth;
    document.body.classList.add('shake');
    window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(() => document.body.classList.remove('shake'), 320);
  }

  function flashCoreCrit() {
    if (reducedMotion) return;
    el.coreBtn.classList.remove('crit-flash');
    el.reactor.classList.remove('crit');
    void el.coreBtn.offsetWidth;
    el.coreBtn.classList.add('crit-flash');
    el.reactor.classList.add('crit');
    window.setTimeout(() => {
      el.coreBtn.classList.remove('crit-flash');
      el.reactor.classList.remove('crit');
    }, 380);
  }

  function flashCultCrit() {
    if (reducedMotion || !el.cultCoreBtn) return;
    el.cultCoreBtn.classList.remove('crit-flash');
    el.cultReactor.classList.remove('crit');
    void el.cultCoreBtn.offsetWidth;
    el.cultCoreBtn.classList.add('crit-flash');
    el.cultReactor.classList.add('crit');
    window.setTimeout(() => {
      el.cultCoreBtn.classList.remove('crit-flash');
      el.cultReactor.classList.remove('crit');
    }, 380);
  }

  function handleCoreClick(event) {
    Sound.init();
    const rect = el.reactorWrap.getBoundingClientRect();
    let x = rect.width / 2;
    let y = rect.height / 2;
    if (event && event.detail !== 0 && Number.isFinite(event.clientX) && event.clientX !== 0) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        x = rect.width / 2;
        y = rect.height / 2;
      }
    }

    const crit = Math.random() < critChance();
    const amount = clickPower() * comboMultiplier() * (crit ? critMultiplier() : 1);
    addEnergy(amount);

    state.combo = Math.min(state.combo + 1, comboCap());
    state.comboTimer = COMBO_WINDOW;
    state.stats.clicks += 1;
    state.stats.maxCombo = Math.max(state.stats.maxCombo, state.combo);
    if (crit) state.stats.crits += 1;

    spawnFloat(x, y, `${crit ? '暴击 ' : ''}+${fmt(amount)}`, crit ? 'crit' : '');
    spawnRipple(x, y, crit);
    FX.spawn(x, y, crit ? 30 : 8, crit
      ? { colors: ['#ffd166', '#fff3c4', '#ff9f6e'], speed: 260, life: 0.7, size: 2.7, gravity: 80 }
      : { colors: ['#5ee7ff', '#bff8ff', '#a78bfa'], speed: 130, life: 0.55, size: 2, gravity: 30 });

    if (crit) {
      Sound.crit();
      flashCoreCrit();
    } else {
      Sound.click();
    }

    if (state.combo === 10 || state.combo === 25 || state.combo === 50 || state.combo === 100) {
      if (state.combo === 10 || state.combo === 50) {
        logEvent(`连击 ${state.combo}！点击收益 ×${fmtMult(comboMultiplier())}`, true);
      }
    }

    checkAchievements();
    updateFastUI();
    updateCombo();
    saveSoon();
  }

  function handleCultClick(event) {
    Sound.init();
    const rect = el.cultReactorWrap.getBoundingClientRect();
    let x = rect.width / 2;
    let y = rect.height / 2;
    if (event && event.detail !== 0 && Number.isFinite(event.clientX) && event.clientX !== 0) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        x = rect.width / 2;
        y = rect.height / 2;
      }
    }

    const c = state.cultivation;
    const now = Date.now();
    c.combo = now - (c.lastClickAt || 0) <= CULT_COMBO_WINDOW
      ? Math.min((c.combo || 0) + 1, CULT_COMBO_CAP)
      : 0;
    c.lastClickAt = now;
    const crit = Math.random() < cultCritChance();
    const amount = spiritClickPower() * cultComboMultiplier() * (crit ? 8 : 1);
    addSpirit(amount);
    state.stats.cultClicks += 1;
    if (crit) state.stats.cultCrits += 1;

    spawnFloat(x, y, `${crit ? '暴击 ' : ''}+${fmt(amount)}`, crit ? 'crit' : '', el.cultFloatLayer);
    spawnRipple(x, y, crit, el.cultFloatLayer);
    FX.spawn(x, y, crit ? 30 : 8, crit
      ? { colors: ['#ffe6a3', '#fff8db', '#ff9f6e'], speed: 260, life: 0.7, size: 2.7, gravity: 80 }
      : { colors: ['#7dffcf', '#d8fff0', '#ffe6a3'], speed: 130, life: 0.55, size: 2, gravity: 30 });

    if (crit) {
      Sound.crit();
      flashCultCrit();
    } else {
      Sound.click();
    }

    updateFastUI();
    updateCultBuffRow();
    saveSoon();
  }

  function buyGenerator(id) {
    const index = GENERATORS.findIndex((g) => g.id === id);
    if (index < 0) return;
    const g = GENERATORS[index];
    if (!isGeneratorUnlocked(index)) {
      Sound.error();
      return;
    }
    const owned = state.generators[g.id] || 0;
    let count = state.buyMode === 'max' ? maxAffordable(g, owned, state.energy) : Number(state.buyMode);
    if (!count) {
      Sound.error();
      return;
    }
    let cost = geometricCost(g, owned, count);
    let guard = 0;
    while (cost > state.energy && count > 0 && guard < 12) {
      count -= 1;
      cost = geometricCost(g, owned, count);
      guard += 1;
    }
    if (count <= 0 || cost > state.energy + 1e-6) {
      Sound.error();
      return;
    }

    const before = milestoneCount(owned);
    state.energy = Math.max(0, state.energy - cost);
    state.generators[g.id] = owned + count;
    const after = milestoneCount(state.generators[g.id]);

    const card = refs.gens[index].card;
    card.classList.remove('bought-flash');
    void card.offsetWidth;
    card.classList.add('bought-flash');
    window.setTimeout(() => card.classList.remove('bought-flash'), 380);

    if (after > before) {
      const reached = MILESTONES[after - 1];
      Sound.milestone();
      toast('产量里程碑', `${g.name} ${reached} 台 · 产量 ×2`, 'gold', '✷');
      logEvent(`${g.name} 达到 ${reached} 台，产量翻倍。`, true);
      FX.burstCenter(26, { colors: [g.color, '#ffffff'], speed: 190, life: 0.7, size: 2.2 });
    } else {
      Sound.buy();
    }

    checkAchievements();
    updateHUD();
    saveSoon();
  }

  function buyUpgrade(id) {
    const u = UPGRADE_BY_ID[id];
    if (!u || hasUpgrade(id)) return;
    if (!upgradeUnlocked(u)) {
      Sound.error();
      return;
    }
    const cost = upgradeCost(u);
    if (state.energy + 1e-6 < cost) {
      Sound.error();
      return;
    }
    state.energy -= cost;
    state.upgrades[id] = true;
    Sound.unlock();
    FX.burstCenter(34, { colors: ['#5ee7ff', '#a78bfa', '#ffd166'], speed: 230, life: 0.8, size: 2.4 });
    toast('强化已激活', `${u.name} · ${u.short}`, 'violet', '◈');
    logEvent(`强化「${u.name}」已上线：${u.desc}`, true);
    renderOwned();
    checkAchievements();
    updateHUD();
    saveSoon();
  }

  function isVeinUnlocked(index) {
    if (index === 0) return true;
    if ((state.cultivation.veins[VEINS[index - 1].id] || 0) > 0) return true;
    return state.cultivation.totalSpirit >= VEINS[index].baseCost * 0.35;
  }

  function buyVein(id) {
    const index = VEINS.findIndex((v) => v.id === id);
    if (index < 0) return;
    const v = VEINS[index];
    if (!isVeinUnlocked(index)) {
      Sound.error();
      return;
    }
    const c = state.cultivation;
    const owned = c.veins[v.id] || 0;
    let count = c.buyMode === 'max' ? maxAffordable(v, owned, c.spirit) : Number(c.buyMode);
    if (!count) {
      Sound.error();
      return;
    }
    let cost = geometricCost(v, owned, count);
    let guard = 0;
    while (cost > c.spirit && count > 0 && guard < 12) {
      count -= 1;
      cost = geometricCost(v, owned, count);
      guard += 1;
    }
    if (count <= 0 || cost > c.spirit + 1e-6) {
      Sound.error();
      return;
    }

    const before = milestoneCount(owned);
    c.spirit = Math.max(0, c.spirit - cost);
    c.veins[v.id] = owned + count;
    const after = milestoneCount(c.veins[v.id]);

    const card = refs.veins[index].card;
    card.classList.remove('bought-flash');
    void card.offsetWidth;
    card.classList.add('bought-flash');
    window.setTimeout(() => card.classList.remove('bought-flash'), 380);

    if (after > before) {
      const reached = MILESTONES[after - 1];
      Sound.milestone();
      toast('灵脉共鸣', `${v.name} ${reached} 条 · 产量 ×2`, 'gold', '✷');
      logCultEvent(`${v.name} 达到 ${reached} 条，灵脉共鸣，产量翻倍。`, true);
      FX.burstCenter(26, { colors: [v.color, '#fff8db'], speed: 190, life: 0.7, size: 2.2 });
    } else {
      Sound.buy();
    }

    updateHUD();
    saveSoon();
  }

  function buyTechnique(id) {
    const t = TECHNIQUE_BY_ID[id];
    const c = state.cultivation;
    if (!t || c.techniques[id]) return;
    if (c.realm < t.reqRealm) {
      Sound.error();
      return;
    }
    const cost = techniqueCost(t);
    if (c.spirit + 1e-6 < cost) {
      Sound.error();
      return;
    }
    c.spirit -= cost;
    c.techniques[id] = true;
    Sound.unlock();
    FX.burstCenter(34, { colors: ['#7dffcf', '#ffe6a3', '#fff8db'], speed: 230, life: 0.8, size: 2.4 });
    toast('功法已参悟', `${t.name} · ${t.desc}`, 'violet', '☯');
    logCultEvent(`参悟「${t.name}」：${t.desc}`, true);
    updateHUD();
    saveSoon();
  }

  function upgradeUnlocked(u) {
    if (!u.req) return true;
    const r = u.req;
    switch (r.type) {
      case 'total': return state.totalEnergy >= r.value;
      case 'clicks': return state.stats.clicks >= r.value;
      case 'crits': return state.stats.crits >= r.value;
      case 'combo': return state.stats.maxCombo >= r.value;
      case 'novae': return state.stats.novae >= r.value;
      case 'collapse': return state.collapses >= r.value;
      case 'gen': return (state.generators[r.id] || 0) >= r.value;
      case 'upgrade': return state.upgrades[r.id] === true;
      default: return true;
    }
  }

  function reqText(u) {
    const r = u.req;
    if (!r) return '可用';
    switch (r.type) {
      case 'total': return `累计 ${fmt(r.value)} 能量`;
      case 'clicks': return `点击 ${fmt(r.value)} 次`;
      case 'crits': return `暴击 ${fmt(r.value)} 次`;
      case 'combo': return `连击 ${r.value}`;
      case 'novae': return `超新星 ${r.value} 次`;
      case 'collapse': return `坍缩 ${r.value} 次`;
      case 'gen': return `${GEN_BY_ID[r.id] ? GEN_BY_ID[r.id].name : r.id} ×${r.value}`;
      case 'upgrade': return `需要「${UPGRADE_BY_ID[r.id] ? UPGRADE_BY_ID[r.id].name : r.id}」`;
      default: return '未解锁';
    }
  }

  function buyProtocol(id) {
    const p = PROTOCOL_BY_ID[id];
    if (!p) return;
    const level = state.protocols[id] || 0;
    if (level >= p.max) return;
    const cost = Math.ceil(p.baseCost * Math.pow(p.growth, level));
    if (state.singularities < cost) {
      Sound.error();
      return;
    }
    state.singularities -= cost;
    state.protocols[id] = level + 1;
    Sound.unlock();
    toast('奇点协议', `${p.name} → Lv.${level + 1}`, 'violet', '◈');
    logEvent(`奇点协议「${p.name}」提升至 Lv.${level + 1}。`, true);
    updateHUD();
    saveSoon();
  }

  function checkAchievements() {
    let unlockedAny = false;
    for (const a of ACHIEVEMENTS) {
      if (state.achievements[a.id]) continue;
      if (a.cur(state) >= a.target) {
        state.achievements[a.id] = true;
        unlockedAny = true;
        toast('成就解锁', `${a.name} · 产量 +${Math.round(a.bonus * 100)}%`, 'gold', '★');
        logEvent(`成就「${a.name}」解锁，永久产量 +${Math.round(a.bonus * 100)}%。`, true);
        Sound.milestone();
      }
    }
    if (unlockedAny) updateAchievementUI();
  }

  /* ───────────────────────── Nova ───────────────────────── */

  function novaReady() {
    return now() >= state.novaReadyAt;
  }

  function fireNova() {
    if (!novaReady() || novaActive()) return;
    Sound.init();
    const burst = Math.max(totalEps(), clickPower() * 2) * 45;
    addEnergy(burst);
    state.novaBuffUntil = now() + novaDuration() * 1000;
    state.novaReadyAt = now() + NOVA_COOLDOWN;
    state.stats.novae += 1;

    FX.spawn(FX.w / 2, FX.h / 2, 130, {
      colors: ['#ffd166', '#fff3c4', '#ff9f6e', '#5ee7ff'],
      speed: 340,
      life: 1.15,
      size: 3.2,
      gravity: 50,
    });
    spawnFloat(FX.w / 2, FX.h / 2 - 14, `+${fmt(burst)}`, 'nova');
    spawnRipple(FX.w / 2, FX.h / 2, true);
    document.body.classList.remove('nova-flash');
    void document.body.offsetWidth;
    document.body.classList.add('nova-flash');
    window.setTimeout(() => document.body.classList.remove('nova-flash'), 620);
    shake();
    Sound.nova();
    toast('超新星爆发', `立即获得 ${fmt(burst)} 能量 · 30 秒产量增幅`, 'gold', '✸');
    logEvent(`超新星点燃：+${fmt(burst)} 能量，产量 ×${novaMultiplier()} 持续 ${novaDuration()} 秒。`, true);
    checkAchievements();
    updateHUD();
    saveSoon();
  }

  /* ───────────────────────── Prestige ───────────────────────── */

  function openCollapseDialog() {
    const gain = prestigeGain();
    if (gain <= 0) return;
    el.previewRun.textContent = fmt(state.runEnergy);
    el.previewGain.textContent = `+${fmt(gain)}`;
    el.previewMult.textContent = `×${fmtMult(1 + 0.2 * (state.totalSingularities + gain))}`;
    showDialog(el.collapseDialog);
  }

  function performCollapse() {
    const gain = prestigeGain();
    if (gain <= 0) return;
    el.collapseDialog.close();
    Sound.init();
    Sound.prestige();

    state.stats.maxCombo = Math.max(state.stats.maxCombo, state.combo);
    state.singularities += gain;
    state.totalSingularities += gain;
    state.collapses += 1;
    state.ascensionCollapses = Math.min(999, state.ascensionCollapses + 1);
    if (state.runEnergy > (state.stats.bestRun || 0)) state.stats.bestRun = state.runEnergy;

    const keepUpgrades = state.protocols.p_keep > 0;
    state.energy = 0;
    state.runEnergy = 0;
    state.generators = Object.fromEntries(GENERATORS.map((g) => [g.id, 0]));
    if (!keepUpgrades) state.upgrades = {};
    state.combo = 0;
    state.comboTimer = 0;
    state.novaBuffUntil = 0;
    state.novaReadyAt = now() + NOVA_FIRST_DELAY;

    el.coGain.textContent = `+${fmt(gain)}`;
    el.collapseOverlay.classList.remove('play');
    void el.collapseOverlay.offsetWidth;
    el.collapseOverlay.classList.add('play');
    window.setTimeout(() => el.collapseOverlay.classList.remove('play'), 1800);
    renderOwned();
    checkAchievements();
    updateHUD();
    save();
    logEvent(`宇宙坍缩。你获得了 ${fmt(gain)} 颗奇点，永久产量提升。`, true);
  }

  /* ───────────────────────── 科技终局 · 飞升 ───────────────────────── */

  function buyMultiverse() {
    if (!multiverseAvailable()) return;
    if (!multiverseRequirementMet()) {
      Sound.error();
      return;
    }
    if (state.energy + 1e-6 < MULTIVERSE_COST) {
      Sound.error();
      return;
    }
    state.energy -= MULTIVERSE_COST;
    state.multiverse.completed = true;
    state.multiverse.everCompleted = true;
    state.multiverse.totalCompleted += 1;
    Sound.prestige();
    FX.burstCenter(150, { colors: ['#5ee7ff', '#ffd166', '#ff6ec7', '#a78bfa'], speed: 360, life: 1.2, size: 3, gravity: 20 });
    toast('多元宇宙开拓完成', '机器的坐标已写入所有宇宙的常数', 'gold', 'Ω');
    logEvent('多元宇宙开拓完成。所有宇宙的常数里，都出现了同一座熔炉。', true);
    updatePrismatic();
    updateHUD();
    save();
  }

  function openAscendDialog() {
    if (!canAscend()) return;
    const next = state.ascensions + 1;
    el.ascendFrom.textContent = `${state.ascensions} → ${next}`;
    el.ascendBonus.textContent = `+${Math.round((next * 0.5) * 100)}%`;
    el.ascendUnlock.textContent = `${state.ascensionCollapses} / ${ASCENSION_COLLAPSE_REQ} 次坍缩`;
    showDialog(el.ascendDialog);
  }

  function performAscension() {
    if (!canAscend()) return;
    el.ascendDialog.close();
    Sound.init();
    Sound.prestige();

    state.ascensions += 1;
    state.cultivation.unlocked = true;
    state.ascensionCollapses = 0;
    state.multiverse.completed = false;
    state.layer = 'cultivation';

    state.energy = 0;
    state.runEnergy = 0;
    state.generators = Object.fromEntries(GENERATORS.map((g) => [g.id, 0]));
    state.upgrades = {};
    state.combo = 0;
    state.comboTimer = 0;
    state.novaBuffUntil = 0;
    state.novaReadyAt = now() + NOVA_FIRST_DELAY;

    el.ascendOverlay.classList.remove('play');
    void el.ascendOverlay.offsetWidth;
    el.ascendOverlay.classList.add('play');
    window.setTimeout(() => el.ascendOverlay.classList.remove('play'), 2800);

    switchLayer('cultivation', { silent: true });
    checkAchievements();
    updatePrismatic();
    updateHUD();
    save();
    toast('飞升成功', '科技层已化作道基，玄幻层开启', 'gold', '☯');
    logCultEvent('你从机器的灰烬里听见一声鹤鸣。灵台已开，玄幻层开启。', true);
  }

  /* ───────────────────────── 玄幻层 · 境界 / 渡劫 / 归一 ───────────────────────── */

  function breakthrough() {
    const c = state.cultivation;
    if (c.realm >= CULT_REALMS.length - 1) {
      openTribulationDialog();
      return;
    }
    const next = CULT_REALMS[c.realm + 1];
    if (c.spirit + 1e-6 < next.req) {
      Sound.error();
      return;
    }
    c.spirit -= next.req;
    c.realm += 1;
    c.bestRealm = Math.max(c.bestRealm, c.realm);
    Sound.milestone();
    FX.burstCenter(80, { colors: ['#7dffcf', '#ffe6a3', '#fff8db'], speed: 300, life: 0.95, size: 2.8, gravity: 10 });
    toast('境界突破', `${next.name} · 全局产量 ×${fmtMult(next.mult)}`, 'gold', '☯');
    logCultEvent(`破境入「${next.name}」，灵台轰鸣，天地灵气倒灌。`, true);
    if (c.realm === CULT_REALMS.length - 1) {
      toast('天劫将至', '在渡劫境积累 1.00Sx 灵气，可引动九重天劫', 'danger', '⚡');
    }
    updateHUD();
    save();
  }

  function openTribulationDialog() {
    if (!canTribulate()) return;
    el.tribulationRun.textContent = fmt(state.cultivation.runSpirit);
    el.tribulationGain.textContent = `+${tribulationGain()} 道韵`;
    el.tribulationLayer.textContent = `+${Math.round((state.cultivation.dao + tribulationGain()) * DAO_BONUS * 100)}%`;
    showDialog(el.tribulationDialog);
  }

  function performTribulation() {
    if (!canTribulate()) return;
    const gain = Math.max(1, Math.floor(tribulationGain() * artifactMultiplier('dao')));
    const kept = hasArtifact('bell') ? state.cultivation.runSpirit * 0.1 : 0;
    el.tribulationDialog.close();
    Sound.init();
    Sound.prestige();

    const c = state.cultivation;
    c.dao += gain;
    c.tribulations += 1;
    c.spirit = kept;
    c.runSpirit = 0;
    c.realm = 0;
    c.veins = Object.fromEntries(VEINS.map((v) => [v.id, 0]));
    c.techniques = {};
    state.xian.unlocked = true;

    document.body.classList.remove('tribulation-flash');
    void document.body.offsetWidth;
    document.body.classList.add('tribulation-flash');
    window.setTimeout(() => document.body.classList.remove('tribulation-flash'), 900);
    FX.burstCenter(180, { colors: ['#ffe6a3', '#ffffff', '#c6a8ff', '#ff9f6e'], speed: 400, life: 1.25, size: 3.2, gravity: 60 });

    updateHUD();
    save();
    toast('渡过九重天劫', `道韵 +${gain} · 修仙层已开启`, 'danger', '⚡');
    logCultEvent(`九重天劫落下，你活了下来。道韵 +${gain}，本层重置。`, true);
    window.setTimeout(() => {
      toast('飞升之路', '玄幻层 · 飞升页已出现「入修仙层」', 'rainbow', '仙');
    }, 900);
  }

  function openAttuneDialog() {
    if (!canAttune()) return;
    showDialog(el.attuneDialog);
  }

  function performAttunement() {
    if (!canAttune()) return;
    el.attuneDialog.close();
    state.cultivation.attuned = true;
    Sound.init();
    Sound.prestige();
    FX.burstCenter(220, { colors: ['#ff6ec7', '#5ee7ff', '#ffd166', '#7dffcf', '#a78bfa'], speed: 430, life: 1.4, size: 3.4, gravity: 10 });
    updatePrismatic();
    updateHUD();
    save();
    toast('万界归一', '科技与玄幻合成同一道公式，终局炫彩已开启', 'rainbow', '∞');
    logEvent('万界归一。冷光与灵气叠进同一道公式，宇宙开始显色。', true);
    logCultEvent('万界归一。你终于看清，机器与大道本是同一条路的两种写法。', true);
  }

  /* ───────────────────────── A 层 · 宇宙事件 ───────────────────────── */

  function updateCosmicUI() {
    if (!el.cosmicBanner) return;
    if (!cosmicActive()) {
      el.cosmicBanner.hidden = true;
      return;
    }
    const e = cosmicEventData();
    if (!e) return;
    el.cosmicBanner.hidden = false;
    el.cosmicBanner.className = `cosmic-banner ${e.kind}`;
    el.cosmicIco.textContent = e.glyph;
    el.cosmicTitle.textContent = e.title;
    el.cosmicDesc.textContent = e.desc;
    el.cosmicTime.textContent = fmtClock(state.cosmic.endsAt - now());
    el.cosmicActBtn.hidden = e.kind !== 'debuff';
  }

  function spawnCosmicEvent() {
    const pool = COSMIC_EVENTS.filter((e) => {
      if (e.kind === 'debuff' && state.protocols.p_keep > 0) return Math.random() < 0.7;
      return true;
    });
    const e = pool[Math.floor(Math.random() * pool.length)];
    state.cosmic = {
      nextAt: now() + COSMIC_INTERVAL,
      event: e.id,
      endsAt: now() + e.duration * 1000,
      sealed: 0,
    };
    updateCosmicUI();
    Sound.init();
    if (e.kind === 'buff') {
      Sound.milestone();
      toast(e.title, `${e.desc} · 持续 ${e.duration} 秒`, 'gold', e.glyph);
      logEvent(`${e.title}：${e.desc}，持续 ${e.duration} 秒。`, true);
    } else {
      Sound.error();
      toast(e.title, `${e.desc} · 持续 ${e.duration} 秒`, 'danger', e.glyph);
      logEvent(`${e.title}：${e.desc}。点击「稳定」可提前终止。`, true);
    }
    updateHUD();
  }

  function stabilizeCosmic() {
    if (!cosmicActive()) return;
    const e = cosmicEventData();
    if (!e || e.kind !== 'debuff') return;
    const cost = Math.max(10, state.energy * 0.1);
    if (state.energy + 1e-6 < cost) {
      Sound.error();
      toast('稳定失败', `需要 ${fmt(cost)} 能量`, 'danger', '⚠');
      return;
    }
    state.energy -= cost;
    state.cosmic.endsAt = 0;
    state.cosmic.sealed += 1;
    Sound.unlock();
    updateHUD();
    saveSoon();
    toast('灾害已稳定', `消耗 ${fmt(cost)} 能量，宇宙恢复平静`, 'gold', '◈');
    logEvent(`宇宙灾害被稳定，消耗 ${fmt(cost)} 能量。`, true);
  }

  function tickCosmic() {
    if (cosmicActive()) {
      if (state.cosmic.endsAt <= now()) {
        state.cosmic.event = null;
        updateCosmicUI();
      }
      return;
    }
    if (state.cosmic.event) state.cosmic.event = null;
    if (now() >= state.cosmic.nextAt) spawnCosmicEvent();
  }

  /* ───────────────────────── B 层 · 法宝 ───────────────────────── */

  function buyArtifact(id) {
    const a = ARTIFACT_BY_ID[id];
    const c = state.cultivation;
    if (!a || hasArtifact(id)) return;
    if (c.dao + 1e-6 < a.cost) {
      Sound.error();
      return;
    }
    c.dao -= a.cost;
    c.artifacts[id] = true;
    Sound.unlock();
    FX.burstCenter(42, { colors: ['#ffe6a3', '#ffb86b', '#7dffcf'], speed: 260, life: 0.9, size: 2.6 });
    toast('法宝炼成', `${a.name} · ${a.desc}`, 'gold', a.glyph);
    logCultEvent(`道韵凝成法宝「${a.name}」：${a.desc}`, true);
    updateHUD();
    save();
  }

  /* ───────────────────────── C 层 · 修仙 ───────────────────────── */

  function addSource(amount) {
    const x = state.xian;
    x.source += amount;
    x.runSource += amount;
    x.totalSource += amount;
  }

  function isSourceNodeUnlocked(index) {
    if (index === 0) return true;
    if ((state.xian.nodes[SOURCE_NODES[index - 1].id] || 0) > 0) return true;
    return state.xian.totalSource >= SOURCE_NODES[index].baseCost * 0.35;
  }

  function handleSourceClick(event) {
    Sound.init();
    const rect = el.xianReactorWrap.getBoundingClientRect();
    let x = rect.width / 2;
    let y = rect.height / 2;
    if (event && event.detail !== 0 && Number.isFinite(event.clientX) && event.clientX !== 0) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        x = rect.width / 2;
        y = rect.height / 2;
      }
    }
    const crit = Math.random() < sourceCritChance();
    const amount = sourceClickPower() * (crit ? 8 : 1);
    addSource(amount);
    state.xianCombo = now() - (state.xianComboAt || 0) < 1800 ? Math.min(state.xianCombo + 1, 50) : 0;
    state.xianComboAt = now();
    const combo = 1 + state.xianCombo * 0.012;
    if (combo > 1) addSource(sourceClickPower() * (combo - 1));

    spawnFloat(x, y, `${crit ? '暴击 ' : ''}+${fmt(amount)}`, crit ? 'crit' : '', el.sourceFloatLayer);
    spawnRipple(x, y, crit, el.sourceFloatLayer);
    FX.spawn(x, y, crit ? 34 : 9, crit
      ? { colors: ['#fff1a8', '#ffd6f2', '#a4f7ff'], speed: 300, life: 0.8, size: 2.8, gravity: 40 }
      : { colors: ['#bdf7ff', '#e6d6ff', '#ffe9a8'], speed: 140, life: 0.55, size: 2, gravity: 20 });
    if (crit) {
      Sound.crit();
      el.xianReactor.classList.remove('crit');
      void el.xianReactor.offsetWidth;
      el.xianReactor.classList.add('crit');
      window.setTimeout(() => el.xianReactor.classList.remove('crit'), 320);
    } else {
      Sound.click();
    }
    updateFastUI();
    saveSoon();
  }

  function buySourceNode(id) {
    const index = SOURCE_NODES.findIndex((n) => n.id === id);
    if (index < 0) return;
    const n = SOURCE_NODES[index];
    if (!isSourceNodeUnlocked(index)) {
      Sound.error();
      return;
    }
    const owned = state.xian.nodes[n.id] || 0;
    const mode = state.xian.buyMode;
    let count = mode === 'max' ? sourceMaxAffordable(n) : Number(mode);
    if (!count) {
      Sound.error();
      return;
    }
    let cost = 0;
    for (let i = 0; i < count; i += 1) cost += sourceNodeCost(n, owned + i);
    let guard = 0;
    while (cost > state.xian.source && count > 0 && guard < 12) {
      count -= 1;
      cost = 0;
      for (let i = 0; i < count; i += 1) cost += sourceNodeCost(n, owned + i);
      guard += 1;
    }
    if (count <= 0 || cost > state.xian.source + 1e-6) {
      Sound.error();
      return;
    }
    state.xian.source -= cost;
    state.xian.nodes[n.id] = owned + count;
    const card = refs.sourceNodes[index].card;
    card.classList.remove('bought-flash');
    void card.offsetWidth;
    card.classList.add('bought-flash');
    window.setTimeout(() => card.classList.remove('bought-flash'), 380);
    Sound.buy();
    updateHUD();
    saveSoon();
  }

  function openAscendCDialog() {
    if (state.cultivation.tribulations < 1) return;
    state.xian.unlocked = true;
    state.layer = 'xian';
    if (state.xian.source <= 0) state.xian.source = 100;
    switchLayer('xian', { silent: true });
    Sound.init();
    Sound.prestige();
    FX.burstCenter(150, { colors: ['#fff1a8', '#bdf7ff', '#ffb3d9'], speed: 380, life: 1.2, size: 3.2, gravity: 10 });
    toast('飞升修仙层', '源核已开 · 真仙之路开始', 'rainbow', '仙');
    logSourceEvent('你越过天劫，源核在机器的残骸上睁开眼。');
    updateHUD();
    save();
  }

  function breakthroughSource() {
    const x = state.xian;
    const next = SOURCE_REALMS[x.realm + 1];
    if (!next) return;
    if (x.source + 1e-6 < next.req) {
      Sound.error();
      return;
    }
    x.source -= next.req;
    x.realm += 1;
    x.bestRealm = Math.max(x.bestRealm, x.realm);
    Sound.milestone();
    FX.burstCenter(90, { colors: ['#bdf7ff', '#e6d6ff', '#fff1a8'], speed: 320, life: 1, size: 2.8, gravity: 8 });
    toast('仙途突破', `${next.name} · 源脉产量 ×${fmtMult(next.mult)}`, 'gold', '仙');
    logSourceEvent(`仙体破境入「${next.name}」，源在经脉里涨潮。`);
    updateHUD();
    save();
  }

  function buyLaw(id) {
    const l = LAW_BY_ID[id];
    if (!l || hasLaw(id)) return;
    if (state.xian.source + 1e-6 < l.cost) {
      Sound.error();
      return;
    }
    state.xian.source -= l.cost;
    state.xian.laws[id] = true;
    Sound.unlock();
    FX.burstCenter(50, { colors: ['#bdf7ff', '#ffe9a8', '#e6d6ff'], speed: 280, life: 0.9, size: 2.6 });
    toast('大道参悟', `${l.name} · ${l.desc}`, 'violet', l.glyph);
    logSourceEvent(`参悟大道「${l.name}」：${l.desc}`);
    updateHUD();
    save();
  }

  function openTranscendDialog() {
    if (!canTranscend()) return;
    state.xian.transcended = true;
    state.meta.stage = 'd';
    state.layer = 'meta';
    state.xian.source = 0;
    switchLayer('meta', { silent: true });
    Sound.init();
    Sound.prestige();
    FX.burstCenter(260, { colors: ['#ffffff', '#bdf7ff', '#ffb3d9', '#ffe9a8', '#c6a8ff'], speed: 480, life: 1.5, size: 3.4, gravity: 0 });
    toast('超脱', '你从仙帝的躯壳里走了出来', 'rainbow', '∞');
    save();
  }

  function chooseAxiom(id) {
    if (state.meta.stage !== 'd') return;
    state.meta.axiom = id;
    state.meta.stage = 'e';
    Sound.init();
    Sound.unlock();
    updateLayerRibbon();
    renderMeta();
    save();
  }

  function chooseEnding(kind) {
    if (kind === 'write' && state.meta.stage === 'done') {
      restartFromMeta();
      return;
    }
    state.meta.ending = kind;
    state.meta.stage = 'done';
    Sound.init();
    Sound.prestige();
    document.body.classList.add('ending-flash');
    window.setTimeout(() => document.body.classList.remove('ending-flash'), 1800);
    FX.burstCenter(180, { colors: ['#ffe6a8', '#9df4ff', '#ffb7e8', '#cbb7ff'], speed: 420, life: 1.4, size: 3.4, gravity: 4 });
    updateLayerRibbon();
    renderMeta();
    save();
    if (kind === 'blank') {
      window.setTimeout(() => {
        resetting = true;
        localStorage.removeItem(SAVE_KEY);
        window.location.reload();
      }, 900);
    }
  }

  function restartFromMeta() {
    const meta = { ...state.meta };
    state = freshState();
    state.meta = { ...meta, stage: 'done', ending: 'write' };
    state.seenWelcome = true;
    save();
    window.location.reload();
  }

  /* ───────────────────────── C 层 · 混沌侵袭 ───────────────────────── */

  function spawnChaos() {
    state.chaosEndsAt = now() + 45 * 1000;
    state.chaosNextAt = now() + 130 * 1000;
    state.xian.chaos += 1;
    Sound.error();
    toast('混沌侵袭', '源脉产量被侵蚀 45% · 可消耗源镇压', 'danger', '◈');
    logSourceEvent('混沌从仙途的裂缝里渗进来，源脉开始枯萎。');
    updateHUD();
  }

  function suppressChaos() {
    if (!chaosActive()) return;
    const cost = Math.max(10, state.xian.source * 0.1);
    if (state.xian.source + 1e-6 < cost) {
      Sound.error();
      toast('镇压失败', `需要 ${fmt(cost)} 源`, 'danger', '⚠');
      return;
    }
    state.xian.source -= cost;
    state.chaosEndsAt = 0;
    state.chaosNextAt = now() + 130 * 1000;
    Sound.unlock();
    toast('混沌已镇压', `消耗 ${fmt(cost)} 源，源脉恢复`, 'gold', '◈');
    logSourceEvent('混沌退去。源脉重新开始流动。');
    updateHUD();
    saveSoon();
  }

  function updateChaosUI() {
    if (!el.chaosBanner) return;
    const active = chaosActive();
    el.chaosBanner.hidden = !active;
    if (!active) return;
    el.chaosDesc.textContent = hasLaw('chaos') ? '源脉产量被侵蚀 22.5%' : '源脉产量被侵蚀 45%';
    el.chaosTime.textContent = fmtClock(state.chaosEndsAt - now());
  }

  function tickChaos() {
    if (state.layer !== 'xian') return;
    if (chaosActive()) return;
    if (state.chaosEndsAt && state.chaosEndsAt <= now()) {
      state.chaosEndsAt = 0;
      updateHUD();
    }
    if (now() >= state.chaosNextAt) spawnChaos();
  }

  /* ───────────────────────── UI updating ───────────────────────── */

  function updateTopBar(pm) {
    if (state.layer === 'xian') {
      setText(el.topLabelSing, '源');
      setText(el.topSingularity, fmt(state.xian.source));
      el.topSingularity.parentElement.title = `源 ${exact(state.xian.source)} · 累计 ${fmt(state.xian.totalSource)} · 仙途 ${sourceRealmData().name}`;
      setText(el.topMultiplier, `×${fmtMult(pm)}`);
      el.topMultiplier.parentElement.title = `修仙层源脉倍率 ×${fmtMult(pm)}`;
    } else if (state.layer === 'cultivation') {
      setText(el.topLabelSing, '灵气');
      setText(el.topSingularity, fmt(state.cultivation.spirit));
      el.topSingularity.parentElement.title = `灵气 ${exact(state.cultivation.spirit)} · 本轮累计 ${fmt(state.cultivation.runSpirit)} · 境界 ${realmData().name}`;
      setText(el.topMultiplier, `×${fmtMult(pm)}`);
      el.topMultiplier.parentElement.title = `玄幻层全局产量倍率 ×${fmtMult(pm)}`;
    } else {
      setText(el.topLabelSing, '奇点');
      setText(el.topSingularity, fmt(state.singularities));
      el.topSingularity.parentElement.title = `可用奇点 ${fmt(state.singularities)} · 累计 ${fmt(state.totalSingularities)} · 全局产量 +${fmt(20 * state.totalSingularities)}%`;
      setText(el.topMultiplier, `×${fmtMult(pm)}`);
      el.topMultiplier.parentElement.title = `科技层全局产量倍率 ×${fmtMult(pm)}`;
    }
    setText(el.rateMultiplier, `×${fmtMult(pm)}`);
  }

  let buffSignature = '';

  function updateBuffRow() {
    const hasNova = novaActive();
    const hasCombo = state.combo >= 10;
    const signature = `${hasNova ? 'nova' : ''}|${hasCombo ? `combo:${fmtMult(comboMultiplier())}` : ''}`;

    if (signature !== buffSignature) {
      buffSignature = signature;
      const chunks = [];
      if (hasNova) {
        chunks.push(`<span class="buff-pill"><span>超新星</span><b>×${fmt(novaMultiplier())}</b><span class="buff-time" id="buffTime"></span></span>`);
      }
      if (hasCombo) {
        chunks.push(`<span class="buff-pill" style="border-color:rgba(94,231,255,.3);background:rgba(94,231,255,.07);color:var(--cyan)"><span>连击</span><b>×${fmtMult(comboMultiplier())}</b></span>`);
      }
      el.buffRow.innerHTML = chunks.join('');
    }

    const buffTime = document.getElementById('buffTime');
    if (buffTime) setText(buffTime, `剩余 ${fmtClock(state.novaBuffUntil - now())}`);
  }

  function updateCombo() {
    const active = state.combo > 0;
    el.comboChip.hidden = !active;
    if (active) {
      setText(el.comboCount, `×${fmt(state.combo)}`);
      setText(el.comboMult, `点击 ×${fmtMult(comboMultiplier())}`);
      el.comboFill.style.transform = `scaleX(${clamp(state.comboTimer / COMBO_WINDOW, 0, 1)})`;
    }
  }

  function updateNova() {
    const active = novaActive();
    const ready = novaReady();
    el.novaBtn.hidden = !ready || active;
    if (active) {
      el.novaStatus.hidden = true;
    } else if (ready) {
      el.novaStatus.hidden = true;
    } else {
      el.novaStatus.hidden = false;
      el.novaStatus.classList.remove('hot');
      setText(el.novaStatus, `超新星 · 冷却 ${fmtClock(state.novaReadyAt - now())}`);
    }
  }

  function updateGeneratorCards(pm, genEps) {
    const total = genEps || 1;
    const mode = state.buyMode;
    GENERATORS.forEach((g, i) => {
      const view = refs.gens[i];
      const owned = state.generators[g.id] || 0;
      const unlocked = isGeneratorUnlocked(i);
      const unit = genUnitEps(g, owned, pm);
      const output = owned * unit;
      const share = output > 0 ? Math.round((output / total) * 100) : 0;
      const next = nextMilestone(owned);
      const prev = [...MILESTONES].reverse().find((m) => m <= owned) || 0;
      const bar = next ? clamp((owned - prev) / (next - prev), 0, 1) : 1;

      setText(view.owned, `×${fmt(owned)}`);
      setText(view.out, `+${fmt(output)} / 秒`);
      setText(view.share, `${share}%`);
      view.bar.style.width = `${(bar * 100).toFixed(1)}%`;

      let count;
      if (mode === 'max') count = maxAffordable(g, owned, state.energy);
      else count = Number(mode);
      const shownCount = count > 0 ? count : 1;
      const cost = geometricCost(g, owned, shownCount);
      const canBuy = unlocked && count > 0 && state.energy + 1e-6 >= cost;

      if (!unlocked) {
        setText(view.next, `累计 ${fmt(g.baseCost * 0.4)} 能量解锁`);
        setText(view.cost, '锁定');
        setText(view.label, '未解锁');
      } else if (next) {
        setText(view.next, `还差 ${fmt(next - owned)} 台 → ×2`);
        setText(view.cost, fmt(cost));
        setText(view.label, mode === 'max' ? (count > 0 ? `购买 ×${fmt(count)}` : '购买 MAX') : `购买 ×${mode}`);
      } else {
        setText(view.next, '里程碑已满');
        setText(view.cost, fmt(cost));
        setText(view.label, mode === 'max' ? (count > 0 ? `购买 ×${fmt(count)}` : '购买 MAX') : `购买 ×${mode}`);
      }

      view.card.classList.toggle('is-locked', !unlocked);
      view.card.classList.toggle('can-buy', canBuy);
      view.card.disabled = !canBuy;
      view.card.setAttribute('aria-label', `${g.name}，拥有 ${owned} 台，每秒产出 ${fmt(output)}，${unlocked ? `购买 ${fmt(count)} 台需要 ${fmt(cost)} 能量` : '尚未解锁'}`);
    });
  }

  function updateUpgradeCards() {
    for (const u of UPGRADES) {
      const view = refs.upgrades[u.id];
      if (!view) continue;
      const bought = hasUpgrade(u.id);
      const unlocked = upgradeUnlocked(u);
      const cost = upgradeCost(u);
      const affordable = state.energy + 1e-6 >= cost;
      view.card.classList.toggle('is-bought', bought);
      view.card.classList.toggle('is-locked', !unlocked && !bought);
      view.card.classList.toggle('can-buy', unlocked && affordable && !bought);
      view.card.disabled = bought || !unlocked || !affordable;
      if (!unlocked && !bought) {
        setText(view.cost, reqText(u));
      } else {
        setText(view.cost, fmt(cost));
        view.cost.title = `坍缩使强化成本 ×${techCostMultiplier().toFixed(2)}`;
      }
    }
  }

  function updatePrestigeUI() {
    const gain = prestigeGain();
    const ratio = clamp(state.runEnergy / PRESTIGE_REQ, 0, 1);
    el.collapseFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    setText(el.runEnergy, fmt(state.runEnergy));

    if (gain > 0) {
      el.collapseBtn.disabled = false;
      setText(el.collapseBtn, `坍缩 · +${fmt(gain)} 奇点`);
      el.prestigeForecast.innerHTML = `坍缩可获得 <b>${fmt(gain)}</b> 奇点 · 全局产量 +${fmt(20 * gain)}%`;
    } else {
      el.collapseBtn.disabled = true;
      setText(el.collapseBtn, state.runEnergy > 0 ? `还需 ${fmt(PRESTIGE_REQ - state.runEnergy)} 能量` : '尚未达到坍缩门槛');
      el.prestigeForecast.innerHTML = `还需获得 <b>${fmt(Math.max(0, PRESTIGE_REQ - state.runEnergy))}</b> 本局能量`;
    }

    for (const p of PROTOCOLS) {
      const view = refs.protocols[p.id];
      if (!view) continue;
      const level = state.protocols[p.id] || 0;
      const maxed = level >= p.max;
      const cost = maxed ? 0 : Math.ceil(p.baseCost * Math.pow(p.growth, level));
      setText(view.lvl, `${level} / ${p.max}`);
      if (p.id === 'p_keep') {
        setText(view.effect, level > 0 ? '坍缩后保留全部强化' : '解锁：坍缩后保留全部强化');
      } else {
        setText(view.effect, maxed ? p.fmt(level) : `${p.fmt(level)} → ${p.fmt(level + 1)}`);
      }
      setText(view.cost, maxed ? '满级' : fmt(cost));
      view.card.classList.toggle('maxed', maxed);
      view.card.disabled = maxed || state.singularities < cost;
      view.card.setAttribute('aria-label', `${p.name}，等级 ${level} / ${p.max}，${maxed ? '已满级' : `升级需要 ${cost} 奇点`}`);
    }
  }

  function updateAchievementUI() {
    let unlocked = 0;
    for (const a of ACHIEVEMENTS) {
      const view = refs.achievements[a.id];
      if (!view) continue;
      const isUnlocked = !!state.achievements[a.id];
      if (isUnlocked) unlocked += 1;
      const current = Math.min(a.cur(state), a.target);
      view.card.classList.toggle('unlocked', isUnlocked);
      view.bar.style.width = `${clamp(current / a.target, 0, 1) * 100}%`;
      setText(view.state, isUnlocked ? '已解锁' : `${fmt(current)} / ${fmt(a.target)}`);
    }
    setText(el.achCount, String(unlocked));
    setText(el.achBonus, `+${Math.round(achievementBonus() * 100)}% 产量`);
  }

  function updateEndUI() {
    const completed = state.multiverse.completed;
    const ratio = clamp(state.energy / MULTIVERSE_COST, 0, 1);
    el.multiverseFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    setText(el.multiverseEnergy, `${fmt(state.energy)} / ${fmt(MULTIVERSE_COST)}`);
    setText(el.multiverseSing, `${fmt(state.totalSingularities)} / ${MULTIVERSE_SING_REQ}`);

    if (completed) {
      el.multiverseBtn.disabled = true;
      setText(el.multiverseBtn, '工程已完成 · 坐标已写入');
      setText(el.multiverseHint, '工程已完成。万界归一需要它；飞升只需本轮 3 次坍缩。');
      el.multiverseCard.classList.add('is-complete');
    } else {
      el.multiverseCard.classList.remove('is-complete');
      if (!multiverseRequirementMet()) {
        el.multiverseBtn.disabled = true;
        setText(el.multiverseBtn, '开拓尚未开始');
        setText(el.multiverseHint, `需要累计 ${MULTIVERSE_SING_REQ} 颗奇点，并通过坍缩获得。`);
      } else if (state.energy + 1e-6 < MULTIVERSE_COST) {
        el.multiverseBtn.disabled = true;
        setText(el.multiverseBtn, `还需 ${fmt(MULTIVERSE_COST - state.energy)} 能量`);
        setText(el.multiverseHint, '能量达标后，可启动不可逆的多元宇宙开拓。');
      } else {
        el.multiverseBtn.disabled = false;
        setText(el.multiverseBtn, '启动多元宇宙开拓');
        setText(el.multiverseHint, '启动后将消耗全部所需能量，并永久记录这次开拓。');
      }
    }

    // 飞升不再绑定多元宇宙；本轮坍缩 3 次即可。
    const ascendReady = canAscend();
    el.ascendCard.hidden = !ascendReady;
    if (ascendReady) {
      el.ascendBtn.disabled = false;
      el.ascendBtn.setAttribute('aria-label', `飞升，已满足本轮 ${ASCENSION_COLLAPSE_REQ} 次坍缩条件`);
    }
  }

  function updateCultBuffRow() {
    const c = state.cultivation;
    const hasCombo = c.combo > 0;
    const signature = `${c.dao}|${state.ascensions}|${c.attuned}|${c.realm}|${hasCombo}`;
    if (signature !== updateCultBuffRow.last) {
      updateCultBuffRow.last = signature;
      const chunks = [`<span class="buff-pill cult"><span>境界</span><b>${realmData().name}</b></span>`];
      if (hasCombo) chunks.push(`<span class="buff-pill cult-combo"><span>共鸣</span><b>×${fmtMult(cultComboMultiplier())}</b><span class="buff-time">${c.combo} 连</span></span>`);
      if (c.dao > 0) chunks.push(`<span class="buff-pill"><span>道韵</span><b>+${Math.round(c.dao * DAO_BONUS * 100)}%</b></span>`);
      if (state.ascensions > 0) chunks.push(`<span class="buff-pill"><span>飞升</span><b>×${fmtMult(ascensionMultiplier())}</b></span>`);
      if (c.attuned) chunks.push(`<span class="buff-pill rainbow"><span>归一</span><b>×2.00</b></span>`);
      el.cultBuffRow.innerHTML = chunks.join('');
    }
    const comboPill = el.cultBuffRow.querySelector('.cult-combo');
    if (comboPill) {
      const value = comboPill.querySelector('b');
      const timer = comboPill.querySelector('.buff-time');
      if (value) setText(value, `×${fmtMult(cultComboMultiplier())}`);
      if (timer) setText(timer, `${c.combo} 连`);
    }
  }

  function updateVeinCards(pm, veinEps) {
    const total = veinEps || 1;
    const c = state.cultivation;
    const mode = c.buyMode;
    VEINS.forEach((v, i) => {
      const view = refs.veins[i];
      if (!view) return;
      const owned = c.veins[v.id] || 0;
      const unlocked = isVeinUnlocked(i);
      const unit = veinUnitEps(v, owned, pm);
      const output = owned * unit;
      const share = output > 0 ? Math.round((output / total) * 100) : 0;
      const next = nextMilestone(owned);
      const prev = [...MILESTONES].reverse().find((m) => m <= owned) || 0;
      const bar = next ? clamp((owned - prev) / (next - prev), 0, 1) : 1;

      setText(view.owned, `×${fmt(owned)}`);
      setText(view.out, `+${fmt(output)} / 秒`);
      setText(view.share, `${share}%`);
      view.bar.style.width = `${(bar * 100).toFixed(1)}%`;

      const count = mode === 'max' ? maxAffordable(v, owned, c.spirit) : Number(mode);
      const shownCount = count > 0 ? count : 1;
      const cost = geometricCost(v, owned, shownCount);
      const canBuy = unlocked && count > 0 && c.spirit + 1e-6 >= cost;

      if (!unlocked) {
        setText(view.next, `累计 ${fmt(v.baseCost * 0.35)} 灵气解锁`);
        setText(view.cost, '锁定');
        setText(view.label, '未解锁');
      } else if (next) {
        setText(view.next, `还差 ${fmt(next - owned)} 条 → ×2`);
        setText(view.cost, fmt(cost));
        setText(view.label, mode === 'max' ? (count > 0 ? `购买 ×${fmt(count)}` : '购买 MAX') : `购买 ×${mode}`);
      } else {
        setText(view.next, '灵脉已满阶');
        setText(view.cost, fmt(cost));
        setText(view.label, mode === 'max' ? (count > 0 ? `购买 ×${fmt(count)}` : '购买 MAX') : `购买 ×${mode}`);
      }

      view.card.classList.toggle('is-locked', !unlocked);
      view.card.classList.toggle('can-buy', canBuy);
      view.card.disabled = !canBuy;
      view.card.setAttribute('aria-label', `${v.name}，拥有 ${owned} 条，每秒产出 ${fmt(output)}，${unlocked ? `购买 ${fmt(count)} 条需要 ${fmt(cost)} 灵气` : '尚未解锁'}`);
    });
  }

  function updateTechniqueCards() {
    const c = state.cultivation;
    for (const t of TECHNIQUES) {
      const view = refs.techniques[t.id];
      if (!view) continue;
      const bought = !!c.techniques[t.id];
      const unlocked = c.realm >= t.reqRealm;
      const cost = techniqueCost(t);
      const affordable = c.spirit + 1e-6 >= cost;
      view.card.classList.toggle('is-bought', bought);
      view.card.classList.toggle('is-locked', !unlocked && !bought);
      view.card.classList.toggle('can-buy', unlocked && affordable && !bought);
      view.card.disabled = bought || !unlocked || !affordable;
      setText(view.cost, bought ? '已参悟' : !unlocked ? `${CULT_REALMS[t.reqRealm].name}解锁` : fmt(cost));
      if (!bought && unlocked) view.cost.title = `道韵使功法成本 ×${cultCostMultiplier().toFixed(2)}`;
    }
  }

  function updateRealmChip() {
    const c = state.cultivation;
    setText(el.realmName, realmData().name);
    el.realmChip.classList.toggle('max', c.realm === CULT_REALMS.length - 1);

    if (c.realm < CULT_REALMS.length - 1) {
      const next = CULT_REALMS[c.realm + 1];
      const enough = c.spirit + 1e-6 >= next.req;
      setText(el.realmProgress, enough ? `可突破 · ${next.name}` : `下一境 ${next.name} · 还需 ${fmt(Math.max(0, next.req - c.spirit))}`);
      el.realmBtn.disabled = !enough;
      setText(el.realmBtnTitle, `突破 · ${next.name}`);
      setText(el.realmBtnSub, `${fmt(next.req)} 灵气 · ×${fmtMult(next.mult)}`);
      el.realmBtn.classList.remove('ready-tribulation');
    } else {
      const ready = canTribulate();
      setText(el.realmProgress, ready ? '九重天劫已至' : `渡劫境 · 还需 ${fmt(Math.max(0, TRIBULATION_REQ - c.runSpirit))} 本局灵气`);
      el.realmBtn.disabled = !ready;
      setText(el.realmBtnTitle, '渡劫 · 九重天劫');
      setText(el.realmBtnSub, ready ? `可获 ${tribulationGain()} 道韵 · 本层重置` : '积累 1.00Sx 本局灵气');
      el.realmBtn.classList.toggle('ready-tribulation', ready);
    }
  }

  function updateRealmUI() {
    const c = state.cultivation;
    CULT_REALMS.forEach((r, i) => {
      const view = refs.realms[i];
      if (!view) return;
      const current = i === c.realm;
      const passed = i < c.realm;
      view.card.classList.toggle('current', current);
      view.card.classList.toggle('passed', passed);
      setText(view.state, current ? '当前' : passed ? '已过' : '未至');
    });
    updateRealmChip();
  }

  function updateDaoUI() {
    const c = state.cultivation;
    setText(el.daoValue, fmt(c.dao));
    setText(el.daoBonus, `+${Math.round(c.dao * DAO_BONUS * 100)}%`);
    setText(el.tribulationCount, String(c.tribulations));
    setText(el.ascensionCount, String(state.ascensions));
    const ready = canTribulate();
    el.tribulationBtn.disabled = !ready;
    setText(el.tribulationBtn, ready ? `引动天劫 · +${tribulationGain()} 道韵` : '天劫未至');
    setText(el.tribulationHint, ready
      ? `本局灵气 ${fmt(c.runSpirit)} · 天劫将重置本层进度`
      : c.realm === CULT_REALMS.length - 1
        ? `还需积累 ${fmt(Math.max(0, TRIBULATION_REQ - c.runSpirit))} 本局灵气。`
        : '抵达渡劫境，并积累 1.00Sx 灵气。');
    setText(el.tribulationBadge, ready ? '已至' : c.tribulations > 0 ? `已渡 ${c.tribulations} 次` : '未至');

    const attuneReady = canAttune();
    el.attuneBtn.disabled = !attuneReady;
    setText(el.attuneBtn, c.attuned ? '万界已归一' : attuneReady ? '归一 · 开启终局炫彩' : '尚未满足条件');
    setText(el.attuneBadge, c.attuned ? '已完成' : attuneReady ? '可归一' : '未开启');
    setText(el.attuneHint, c.attuned
      ? '科技与玄幻已合一。终局炫彩形态生效。'
      : !state.multiverse.everCompleted
        ? '需要先在科技层完成「多元宇宙开拓」。'
        : c.tribulations < 1
          ? '需要至少渡过一次九重天劫。'
          : '条件已满足，可以尝试归一。');
    if (el.ascendCcard) el.ascendCcard.hidden = c.tribulations < 1 || state.xian.unlocked;
    if (el.ascendCBtn) el.ascendCBtn.disabled = c.tribulations < 1;
    updateArtifactCards();
  }

  function updateCultHUD() {
    const pm = cultProductionMultiplier();
    const veins = veinEpsTotal(pm);
    const click = spiritClickPower(pm);
    const eps = veins + cultAutoRate() * click;
    const c = state.cultivation;

    setText(el.spiritValue, fmt(c.spirit));
    el.spiritValue.title = exact(c.spirit);
    setText(el.spiritEpsValue, `+${fmt(eps)}`);
    setText(el.spiritClickValue, `+${fmt(click)}`);
    setText(el.cultCorePlus, `+${fmt(click)}`);
    setText(el.veinEps, `+${fmt(veins)} / 秒`);
    setText(el.realmMultiplier, realmData().name);
    updateRealmChip();
    setText(el.cultHint, `点击灵台吐纳灵气 · 暴击 ×8 · 当前境界 ${realmData().name}`);

    updateTopBar(pm);
    updateCultBuffRow();
    updateVeinCards(pm, veins);
    if (activeCultTab === 'tech') updateTechniqueCards();
    else if (activeCultTab === 'realms') updateRealmUI();
    else updateDaoUI();
  }

  function updateArtifactCards() {
    const c = state.cultivation;
    for (const a of ARTIFACTS) {
      const view = refs.artifacts[a.id];
      if (!view) continue;
      const bought = hasArtifact(a.id);
      const affordable = c.dao + 1e-6 >= a.cost;
      view.card.classList.toggle('is-bought', bought);
      view.card.classList.toggle('can-buy', !bought && affordable);
      view.card.disabled = bought || !affordable;
      setText(view.cost, bought ? '已炼成' : `${a.cost} 道韵`);
    }
  }

  function updateSourceBuffRow() {
    const x = state.xian;
    const signature = `${x.realm}|${x.chaos}|${Object.keys(x.laws).length}|${x.transcended}|${chaosActive()}`;
    if (signature === updateSourceBuffRow.last) return;
    updateSourceBuffRow.last = signature;
    const chunks = [
      `<span class="buff-pill xian"><span>仙途</span><b>${sourceRealmData().name}</b></span>`,
      `<span class="buff-pill xian"><span>大道</span><b>${Object.keys(x.laws).length}/${LAWS.length}</b></span>`,
    ];
    if (x.chaos > 0) chunks.push(`<span class="buff-pill chaos"><span>混沌</span><b>${x.chaos}</b></span>`);
    if (chaosActive()) chunks.push(`<span class="buff-pill danger"><span>侵袭</span><b>−45%</b></span>`);
    if (x.transcended) chunks.push(`<span class="buff-pill rainbow"><span>超脱</span><b>∞</b></span>`);
    el.sourceBuffRow.innerHTML = chunks.join('');
  }

  function updateSourceCards(pm, nodeEps) {
    const total = nodeEps || 1;
    const mode = state.xian.buyMode;
    SOURCE_NODES.forEach((n, i) => {
      const view = refs.sourceNodes[i];
      if (!view) return;
      const owned = state.xian.nodes[n.id] || 0;
      const unlocked = isSourceNodeUnlocked(i);
      const unit = sourceNodeUnitEps(n, owned, pm);
      const output = owned * unit;
      const share = output > 0 ? Math.round((output / total) * 100) : 0;
      const next = nextMilestone(owned);
      const prev = [...MILESTONES].reverse().find((m) => m <= owned) || 0;
      const bar = next ? clamp((owned - prev) / (next - prev), 0, 1) : 1;

      setText(view.owned, `×${fmt(owned)}`);
      setText(view.out, `+${fmt(output)} / 秒`);
      setText(view.share, `${share}%`);
      view.bar.style.width = `${(bar * 100).toFixed(1)}%`;
      const count = mode === 'max' ? sourceMaxAffordable(n) : Number(mode);
      const shownCount = count > 0 ? count : 1;
      let cost = 0;
      for (let k = 0; k < shownCount; k += 1) cost += sourceNodeCost(n, owned + k);
      const canBuy = unlocked && count > 0 && state.xian.source + 1e-6 >= cost;

      if (!unlocked) {
        setText(view.next, `累计 ${fmt(n.baseCost * 0.35)} 源解锁`);
        setText(view.cost, '锁定');
        setText(view.label, '未解锁');
      } else {
        setText(view.next, next ? `还差 ${fmt(next - owned)} 座 → ×2` : '源脉已满阶');
        setText(view.cost, fmt(cost));
        setText(view.label, mode === 'max' ? (count > 0 ? `凝聚 ×${fmt(count)}` : '凝聚 MAX') : `凝聚 ×${mode}`);
      }
      view.card.classList.toggle('is-locked', !unlocked);
      view.card.classList.toggle('can-buy', canBuy);
      view.card.disabled = !canBuy;
      view.card.setAttribute('aria-label', `${n.name}，拥有 ${owned} 座，每秒产出 ${fmt(output)}，${unlocked ? `凝聚 ${fmt(count)} 座需要 ${fmt(cost)} 源` : '尚未解锁'}`);
    });
  }

  function updateLawCards() {
    for (const l of LAWS) {
      const view = refs.laws[l.id];
      if (!view) continue;
      const bought = hasLaw(l.id);
      const affordable = state.xian.source + 1e-6 >= l.cost;
      view.card.classList.toggle('is-bought', bought);
      view.card.classList.toggle('is-locked', false);
      view.card.classList.toggle('can-buy', !bought && affordable);
      view.card.disabled = bought || !affordable;
      setText(view.cost, bought ? '已参悟' : `${fmt(l.cost)} 源`);
    }
  }

  function updateSourceRealmUI() {
    const x = state.xian;
    SOURCE_REALMS.forEach((r, i) => {
      const view = refs.sourceRealms[i];
      if (!view) return;
      const current = i === x.realm;
      const passed = i < x.realm;
      view.card.classList.toggle('current', current);
      view.card.classList.toggle('passed', passed);
      setText(view.state, current ? '当前' : passed ? '已过' : '未至');
    });
    renderSourceRealm();
    setText(el.sourceTotal, fmt(x.totalSource));
    setText(el.sourceRealmStat, sourceRealmData().name);
    setText(el.chaosCount, String(x.chaos));
    setText(el.lawCount, `${Object.keys(x.laws).length} / ${LAWS.length}`);
    const ready = canTranscend();
    el.transcendBtn.disabled = !ready;
    setText(el.transcendBtn, x.transcended ? '已超脱' : ready ? '超脱 · 进入玄学层 →' : '尚未抵达仙帝');
    setText(el.transcendBadge, x.transcended ? '已超脱' : ready ? '可超脱' : '未至');
    setText(el.transcendHint, x.transcended
      ? '你已离开修仙层，进入 D 层。'
      : ready
        ? '条件已满足，可以尝试超脱。'
        : `抵达仙帝，并积累 ${fmt(SOURCE_TRANSCEND_REQ)} 源。`);
  }

  function updateSourceHUD() {
    const pm = sourceProductionMultiplier();
    const nodes = sourceNodeEpsTotal(pm);
    const click = sourceClickPower(pm);
    const eps = nodes + (state.xian.realm + 1) * click * 0.35;
    const x = state.xian;

    setText(el.sourceValue, fmt(x.source));
    el.sourceValue.title = exact(x.source);
    setText(el.sourceEpsValue, `+${fmt(eps)}`);
    setText(el.sourceClickValue, `+${fmt(click)}`);
    setText(el.sourceCorePlus, `+${fmt(click)}`);
    setText(el.sourceNodeEps, `+${fmt(nodes)} / 秒`);
    setText(el.sourceHint, `点击源核凝聚源 · 暴击 ×8 · ${chaosActive() ? '混沌侵袭中' : '仙途稳定'}`);
    updateTopBar(pm);
    updateSourceBuffRow();
    updateSourceCards(pm, nodes);
    updateChaosUI();
    if (activeSourceTab === 'laws') updateLawCards();
    else if (activeSourceTab === 'realms') updateSourceRealmUI();
    else updateSourceRealmUI();
  }

  function updatePrismatic() {
    const autoPhase = state.cultivation.attuned ? 2 : (state.multiverse.everCompleted || state.ascensions > 0 ? 1 : 0);
    let phase = autoPhase;
    if (state.settings.rainbowMode === 'on') phase = 2;
    else if (state.settings.rainbowMode === 'off') phase = 0;
    document.body.classList.toggle('prismatic', phase >= 1);
    document.body.classList.toggle('prismatic-max', phase >= 2);
    if (el.aurora) el.aurora.setAttribute('aria-hidden', 'true');
  }

  function updateHUD() {
    if (state.layer === 'xian') {
      updateSourceHUD();
      return;
    }
    if (state.layer === 'meta') {
      renderMeta();
      return;
    }
    if (state.layer === 'cultivation') {
      updateCultHUD();
      return;
    }
    const pm = productionMultiplier();
    const genEps = genEpsTotal(pm);
    const click = clickPower(pm);
    const eps = genEps + autoRate() * click;

    setText(el.energyValue, fmt(state.energy));
    el.energyValue.title = exact(state.energy);
    setText(el.epsValue, `+${fmt(eps)}`);
    setText(el.clickValue, `+${fmt(click)}`);
    setText(el.corePlus, `+${fmt(click)}`);
    setText(el.genEps, `+${fmt(genEps)} / 秒`);
    setText(el.critHint, `×${fmt(critMultiplier())}`);

    updateTopBar(pm);
    updateBuffRow();
    updateCombo();
    updateNova();
    updateGeneratorCards(pm, genEps);
    if (activeTab === 'upgrades') updateUpgradeCards();
    else if (activeTab === 'prestige') updatePrestigeUI();
    else if (activeTab === 'ach') updateAchievementUI();
    else if (activeTab === 'end') updateEndUI();
  }

  function updateFastUI() {
    if (state.layer === 'xian') {
      const pm = sourceProductionMultiplier();
      setText(el.sourceValue, fmt(state.xian.source));
      setText(el.sourceEpsValue, `+${fmt(sourceTotalEps())}`);
      setText(el.sourceClickValue, `+${fmt(sourceClickPower(pm))}`);
      setText(el.sourceCorePlus, `+${fmt(sourceClickPower(pm))}`);
      return;
    }
    if (state.layer === 'cultivation') {
      const pm = cultProductionMultiplier();
      setText(el.spiritValue, fmt(state.cultivation.spirit));
      setText(el.spiritEpsValue, `+${fmt(cultTotalEps())}`);
      setText(el.spiritClickValue, `+${fmt(spiritClickPower(pm))}`);
      setText(el.cultCorePlus, `+${fmt(spiritClickPower(pm))}`);
      return;
    }
    const pm = productionMultiplier();
    setText(el.energyValue, fmt(state.energy));
    setText(el.epsValue, `+${fmt(genEpsTotal(pm) + autoRate() * clickPower(pm))}`);
    setText(el.clickValue, `+${fmt(clickPower(pm))}`);
    setText(el.corePlus, `+${fmt(clickPower(pm))}`);
  }

  function renderOwned() {
    const bought = UPGRADES.filter((u) => hasUpgrade(u.id));
    el.ownedWrap.hidden = bought.length === 0;
    setText(el.ownedCount, String(bought.length));
    el.ownedList.innerHTML = bought.map((u) => `<div class="owned-item"><span>${u.name}</span><b>${u.short}</b></div>`).join('');
  }

  /* ───────────────────────── Tabs ───────────────────────── */

  let activeTab = 'upgrades';

  function switchTab(tab) {
    activeTab = tab;
    const map = {
      upgrades: [el.tabBtnUpgrades, el.tabUpgrades, 0],
      prestige: [el.tabBtnPrestige, el.tabPrestige, 1],
      ach: [el.tabBtnAch, el.tabAch, 2],
      end: [el.tabBtnEnd, el.tabEnd, 3],
    };
    for (const key of Object.keys(map)) {
      const [btn, panel, index] = map[key];
      const selected = key === tab;
      btn.setAttribute('aria-selected', String(selected));
      panel.hidden = !selected;
      if (selected) {
        el.tabInk.style.transform = `translateX(calc(${index * 100}% + ${index * 3}px))`;
      }
    }
    updateHUD();
  }

  let activeCultTab = 'tech';

  function switchCultTab(tab) {
    activeCultTab = tab;
    const map = {
      tech: [el.cultTabBtnTech, el.cultTabTech, 0],
      realms: [el.cultTabBtnRealms, el.cultTabRealms, 1],
      ascend: [el.cultTabBtnAscend, el.cultTabAscend, 2],
    };
    for (const key of Object.keys(map)) {
      const [btn, panel, index] = map[key];
      const selected = key === tab;
      btn.setAttribute('aria-selected', String(selected));
      panel.hidden = !selected;
      if (selected) {
        el.cultTabInk.style.transform = `translateX(calc(${index * 100}% + ${index * 3}px))`;
      }
    }
    updateHUD();
  }

  let activeSourceTab = 'laws';

  function switchSourceTab(tab) {
    activeSourceTab = tab;
    const map = {
      laws: [el.sourceTabBtnLaws, el.sourceTabLaws, 0],
      realms: [el.sourceTabBtnRealms, el.sourceTabRealms, 1],
      end: [el.sourceTabBtnEnd, el.sourceTabEnd, 2],
    };
    for (const key of Object.keys(map)) {
      const [btn, panel, index] = map[key];
      const selected = key === tab;
      btn.setAttribute('aria-selected', String(selected));
      panel.hidden = !selected;
      if (selected) {
        el.sourceTabInk.style.transform = `translateX(calc(${index * 100}% + ${index * 3}px))`;
      }
    }
    updateHUD();
  }

  function updateLayerRibbon() {
    const unlocked = state.cultivation.unlocked;
    el.layerRibbon.hidden = !unlocked;
    if (!unlocked) return;
    const labels = {
      tech: '科幻层', cultivation: '玄幻层', xian: '修仙层', meta: '玄学层', logic: '超逻辑层',
    };
    const cur = state.layer === 'meta' ? (state.meta.stage === 'e' || state.meta.stage === 'done' ? 'logic' : 'meta') : state.layer;
    el.layerNow.textContent = labels[cur] || '科幻层';
    const active = {
      tech: el.layerTechBtn, cultivation: el.layerCultBtn, xian: el.layerXianBtn,
      meta: el.layerMetaBtn, logic: el.layerLogicBtn,
    };
    for (const [key, btn] of Object.entries(active)) {
      if (!btn) continue;
      btn.classList.toggle('active', key === cur);
    }
    el.layerTechBtn.disabled = false;
    el.layerCultBtn.disabled = false;
    el.layerXianBtn.disabled = !state.xian.unlocked;
    el.layerMetaBtn.disabled = state.meta.stage === 'none';
    el.layerLogicBtn.disabled = state.meta.stage !== 'e' && state.meta.stage !== 'done';
    const notes = {
      tech: '机器是舟，渡你去看另一片海。',
      cultivation: `飞升 ${state.ascensions} 次 · 道韵 ${fmt(state.cultivation.dao)}`,
      xian: `仙途 ${sourceRealmData().name} · 源 ${fmt(state.xian.source)}`,
      meta: `公理 ${state.meta.axiom || '未定'} · 定义层`,
      logic: '故事之外，还剩最后一句话。',
    };
    el.layerNote.textContent = notes[cur] || notes.tech;
  }

  function switchLayer(layer, opts = {}) {
    if (layer === 'cultivation' && !state.cultivation.unlocked) return;
    if (layer === 'xian' && !state.xian.unlocked) return;
    if (layer === 'meta' && state.meta.stage === 'none') return;
    if (layer === 'logic' && state.meta.stage === 'none') return;
    if (layer === 'logic') {
      state.meta.stage = 'e';
      layer = 'meta';
    }
    state.layer = layer;
    document.body.classList.remove('cult-layer', 'xian-layer', 'meta-layer');
    document.body.classList.toggle('cult-layer', layer === 'cultivation');
    document.body.classList.toggle('xian-layer', layer === 'xian');
    document.body.classList.toggle('meta-layer', layer === 'meta');
    el.techGame.hidden = layer !== 'tech';
    el.cultGame.hidden = layer !== 'cultivation';
    el.xianGame.hidden = layer !== 'xian';
    el.metaGame.hidden = layer !== 'meta';
    updateLayerRibbon();

    if (layer === 'cultivation') {
      FX.init(el.cultFxCanvas);
      switchCultTab(activeCultTab);
    } else if (layer === 'xian') {
      FX.init(el.xianFxCanvas);
      switchSourceTab(activeSourceTab);
    } else if (layer === 'meta') {
      renderMeta();
    } else {
      FX.init(el.fxCanvas);
      switchTab(activeTab);
    }

    updateHUD();
    if (!opts.silent) {
      const msg = layer === 'cultivation'
        ? '已进入玄幻层。灵台在机器的残骸上亮起。'
        : layer === 'xian'
          ? '已进入修仙层。源核在仙途尽头呼吸。'
          : layer === 'meta'
            ? '已进入定义层。数字退场，公理登场。'
            : '已回到科技层。反应堆重新点火。';
      logEvent(msg, true);
      saveSoon();
    }
  }

  /* ───────────────────────── Toasts & log ───────────────────────── */

  function toast(title, sub, kind = '', icon = '◆') {
    if (!el.toasts) return;
    while (el.toasts.childElementCount >= 2) el.toasts.firstElementChild.remove();
    const node = document.createElement('div');
    node.className = `toast ${kind}`.trim();
    const iconEl = document.createElement('span');
    iconEl.className = 'toast-ico';
    iconEl.textContent = icon;
    const body = document.createElement('span');
    body.className = 'toast-body';
    const t = document.createElement('span');
    t.className = 'toast-title';
    t.textContent = title;
    const s = document.createElement('span');
    s.className = 'toast-sub';
    s.textContent = sub;
    body.append(t, s);
    node.append(iconEl, body);
    el.toasts.appendChild(node);
    window.setTimeout(() => {
      node.classList.add('out');
      window.setTimeout(() => node.remove(), 320);
    }, 3600);
  }

  let logTimer = 0;
  function logEvent(text, hot = false) {
    if (!el.eventText) return;
    el.eventText.textContent = text;
    el.eventLog.classList.toggle('hot', hot);
    el.eventLog.title = text;
    window.clearTimeout(logTimer);
    if (hot) logTimer = window.setTimeout(() => el.eventLog.classList.remove('hot'), 5000);
  }

  let cultLogTimer = 0;
  function logCultEvent(text, hot = false) {
    if (!el.cultEventText) return;
    el.cultEventText.textContent = text;
    el.cultEventLog.classList.toggle('hot', hot);
    el.cultEventLog.title = text;
    window.clearTimeout(cultLogTimer);
    if (hot) cultLogTimer = window.setTimeout(() => el.cultEventLog.classList.remove('hot'), 5000);
  }

  let sourceLogTimer = 0;
  function logSourceEvent(text, hot = false) {
    if (!el.sourceEventText) return;
    el.sourceEventText.textContent = text;
    el.sourceEventLog.classList.toggle('hot', hot);
    el.sourceEventLog.title = text;
    window.clearTimeout(sourceLogTimer);
    if (hot) sourceLogTimer = window.setTimeout(() => el.sourceEventLog.classList.remove('hot'), 5000);
  }

  /* ───────────────────────── Save / load ───────────────────────── */

  let saveSoonTimer = 0;
  let saveFlashTimer = 0;

  function showSaveState(mode) {
    if (!el.saveIndicator) return;
    el.saveIndicator.classList.remove('saving', 'error');
    if (mode === 'saving') {
      el.saveIndicator.classList.add('saving');
      setText(el.saveText, '保存中');
    } else if (mode === 'error') {
      el.saveIndicator.classList.add('error');
      setText(el.saveText, '无法保存');
    } else {
      setText(el.saveText, '已保存');
    }
  }

  function serializeState() {
    return {
      v: SAVE_VERSION,
      energy: state.energy,
      runEnergy: state.runEnergy,
      totalEnergy: state.totalEnergy,
      generators: state.generators,
      upgrades: state.upgrades,
      protocols: state.protocols,
      achievements: state.achievements,
      singularities: state.singularities,
      totalSingularities: state.totalSingularities,
      collapses: state.collapses,
      ascensionCollapses: state.ascensionCollapses,
      layer: state.layer,
      ascensions: state.ascensions,
      multiverse: state.multiverse,
      cultivation: state.cultivation,
      xian: state.xian,
      meta: state.meta,
      stats: state.stats,
      settings: state.settings,
      buyMode: state.buyMode,
      novaReadyAt: state.novaReadyAt,
      novaBuffUntil: 0,
      lastSave: now(),
      startedAt: state.startedAt,
      seenWelcome: state.seenWelcome,
    };
  }

  function save() {
    if (resetting) return;
    const data = serializeState();
    state.lastSave = data.lastSave;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      showSaveState('saved');
    } catch (e) {
      storageOK = false;
      showSaveState('error');
    }
  }

  function saveSoon() {
    showSaveState('saving');
    window.clearTimeout(saveSoonTimer);
    saveSoonTimer = window.setTimeout(save, 700);
  }

  function loadGame() {
    let raw = null;
    try {
      const stored = localStorage.getItem(SAVE_KEY);
      if (stored) raw = JSON.parse(stored);
    } catch (e) {
      storageOK = false;
    }
    if (!raw) {
      state = freshState();
      return;
    }

    state = normalizeState(raw);
    const stamp = now();
    const away = (stamp - state.lastSave) / 1000;
    state.novaBuffUntil = 0;

    if (away > 60) {
      const offlineLayer = state.layer;
      const eps = offlineLayer === 'cultivation' ? cultTotalEps() : totalEps();
      const gain = eps * Math.min(away, OFFLINE_CAP) * offlineEfficiency();
      if (gain > 0 && Number.isFinite(gain)) {
        if (offlineLayer === 'cultivation') addSpirit(gain);
        else addEnergy(gain);
        pendingOffline = {
          seconds: away,
          gain,
          efficiency: offlineEfficiency(),
          capped: away > OFFLINE_CAP,
          layer: offlineLayer,
        };
      }
    }

    state.combo = 0;
    state.comboTimer = 0;
    state.lastSave = stamp;
    state.novaReadyAt = Math.min(state.novaReadyAt, stamp + NOVA_FIRST_DELAY);
  }

  /* ───────────────────────── Dialogs ───────────────────────── */

  function showDialog(dialog) {
    if (!dialog) return;
    document.querySelectorAll('dialog[open]').forEach((d) => {
      if (d !== dialog) d.close();
    });
    if (!dialog.open) dialog.showModal();
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  function showOfflineReport() {
    if (!pendingOffline) return;
    const { seconds, gain, efficiency, capped, layer } = pendingOffline;
    el.offlineAmount.textContent = `+${fmt(gain)} ${layer === 'cultivation' ? '灵气' : '能量'}`;
    const capText = capped ? ' · 已达 12 小时上限' : '';
    el.offlineMeta.textContent = `离线 ${fmtDuration(seconds)} · 效率 ${Math.round(efficiency * 100)}%${capText}`;
    showDialog(el.offlineDialog);
    pendingOffline = null;
  }

  function openHelp() {
    Sound.init();
    Sound.tone(420, 0.08, 'sine', 0.03);
    showDialog(el.helpDialog);
  }

  /* ───────────────────────── Ticking ───────────────────────── */

  let achievementAcc = 0;

  function tick(dt) {
    state.stats.playTime += dt;
    tickCosmic();
    tickChaos();

    const eps = activeTotalEps();
    if (eps > 0) {
      if (state.layer === 'xian') addSource(eps * dt);
      else if (state.layer === 'cultivation') addSpirit(eps * dt);
      else if (state.layer !== 'meta') addEnergy(eps * dt);
    }

    if (state.combo > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.comboTimer = 0;
      }
    }

    const cult = state.cultivation;
    if (cult.combo > 0 && Date.now() - (cult.lastClickAt || 0) > CULT_COMBO_WINDOW) {
      cult.combo = 0;
      if (state.layer === 'cultivation') updateCultBuffRow();
    }
    if (state.xianCombo > 0 && Date.now() - (state.xianComboAt || 0) > 1800) {
      state.xianCombo = 0;
    }

    if (state.settings.particles) FX.ambient(dt);

    achievementAcc += dt;
    if (achievementAcc >= 0.5) {
      achievementAcc = 0;
      checkAchievements();
      if (state.layer === 'xian') updateChaosUI();
      if (state.layer === 'tech') updateCosmicUI();
    }
  }

  /* ───────────────────────── Console ───────────────────────── */

  let consoleAuthed = false;
  let consoleHistory = [];
  let consoleHistoryIndex = 0;

  function consolePrint(text, kind = '') {
    if (!el.consoleOutput) return;
    const line = document.createElement('div');
    line.className = `console-line ${kind}`.trim();
    line.textContent = text;
    el.consoleOutput.appendChild(line);
    while (el.consoleOutput.children.length > 80) el.consoleOutput.firstElementChild.remove();
    el.consoleOutput.scrollTop = el.consoleOutput.scrollHeight;
  }

  function consoleHelp() {
    const lines = [
      '可用命令：',
      '  help                         显示本帮助',
      '  status                       查看五层状态',
      '  give <energy|spirit|singularity|source|dao|ascension> <数值>',
      '  layer <tech|cultivation|xian|meta>  切换层级',
      '  unlock                       强制解锁玄幻层',
      '  xian                         强制解锁修仙层',
      '  multiverse                   完成「多元宇宙开拓」',
      '  ascend                       执行飞升（需本轮坍缩 3 次）',
      '  tribulation                  立即引动九重天劫',
      '  attune                       归一 · 开启终局炫彩',
      '  chaos                        立即引发混沌侵袭',
      '  cosmic                       立即引发一次宇宙事件',
      '  meta                         进入 D 层定义',
      '  rainbow <on|off|auto>        控制炫彩形态',
      '  passwd <新密码>              修改控制台密码',
      '  save / clear / close / reset',
    ];
    lines.forEach((line) => consolePrint(line));
  }

  function parseAmount(value) {
    const raw = String(value || '').trim().replace(/,/g, '').toLowerCase();
    if (!raw) return NaN;
    const direct = Number(raw);
    if (Number.isFinite(direct)) return direct;
    const match = raw.match(/^([0-9]*\.?[0-9]+)\s*([a-z]+)$/);
    if (!match) return NaN;
    const units = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, qa: 1e15, qi: 1e18, sx: 1e21 };
    const factor = units[match[2]];
    if (!factor) return NaN;
    return Number(match[1]) * factor;
  }

  function consoleStatus() {
    consolePrint(`科技层 · 能量 ${fmt(state.energy)} / 奇点 ${fmt(state.singularities)} / 总奇点 ${fmt(state.totalSingularities)}`);
    consolePrint(`科技倍率 ×${fmtMult(productionMultiplier())} · 多元宇宙 ${state.multiverse.completed ? '已完成' : state.multiverse.everCompleted ? '曾完成' : '未开启'} · 飞升 ${state.ascensions} 次`);
    consolePrint(`飞升进度：本轮坍缩 ${state.ascensionCollapses} / ${ASCENSION_COLLAPSE_REQ} · 强化成本 ×${techCostMultiplier().toFixed(2)}`);
    consolePrint(`玄幻层 · ${state.cultivation.unlocked ? '已解锁' : '未解锁'} / 灵气 ${fmt(state.cultivation.spirit)} / 境界 ${realmData().name} / 道韵 ${fmt(state.cultivation.dao)} / 功法成本 ×${cultCostMultiplier().toFixed(2)} / 天劫 ${state.cultivation.tribulations} 次`);
    consolePrint(`修仙层 · ${state.xian.unlocked ? '已解锁' : '未解锁'} / 源 ${fmt(state.xian.source)} / ${sourceRealmData().name} / 大道 ${Object.keys(state.xian.laws).length} / 混沌 ${state.xian.chaos} / 超脱 ${state.xian.transcended ? '是' : '否'}`);
    consolePrint(`玄学层 · 阶段 ${state.meta.stage} / 公理 ${state.meta.axiom || '未定'} / 结局 ${state.meta.ending || '未定'}`);
    const layerNames = { tech: '科技层', cultivation: '玄幻层', xian: '修仙层', meta: '玄学层' };
    consolePrint(`当前层级：${layerNames[state.layer] || state.layer} · 自动存档 ${storageOK ? '正常' : '失败'}`);
  }

  function consoleRun(input) {
    const raw = String(input || '').trim();
    if (!raw) return;
    consolePrint(`root@forge:~$ ${raw}`, 'input');
    const match = raw.match(/^(\S+)\s*(.*)$/);
    const cmd = (match ? match[1] : '').toLowerCase();
    const rest = match ? match[2].trim() : '';
    const args = rest ? rest.split(/\s+/) : [];

    if (cmd === 'help') { consoleHelp(); return; }
    if (cmd === 'status') { consoleStatus(); return; }
    if (cmd === 'clear') { el.consoleOutput.innerHTML = ''; consolePrint('终端已清空。', 'ok'); return; }
    if (cmd === 'close') { closeDialog(el.consoleDialog); return; }
    if (cmd === 'save') { save(); consolePrint('存档已写入本地。', 'ok'); return; }
    if (cmd === 'version') { consolePrint('SINGULARITY FORGE v2.0 · ROOT TERMINAL', 'ok'); return; }
    if (cmd === 'reset') { showDialog(el.resetDialog); consolePrint('已打开重置确认。', 'warn'); return; }
    if (cmd === 'layer') {
      if (args[0] === 'tech') { switchLayer('tech'); consolePrint('已切换到科技层。', 'ok'); }
      else if (args[0] === 'cultivation' || args[0] === 'cult') {
        if (!state.cultivation.unlocked) consolePrint('玄幻层尚未解锁。先执行 unlock。', 'err');
        else { switchLayer('cultivation'); consolePrint('已切换到玄幻层。', 'ok'); }
      } else if (args[0] === 'xian') {
        if (!state.xian.unlocked) consolePrint('修仙层尚未解锁。先执行 xian。', 'err');
        else { switchLayer('xian'); consolePrint('已切换到修仙层。', 'ok'); }
      } else if (args[0] === 'meta') {
        if (state.meta.stage === 'none') consolePrint('玄学层尚未解锁。先执行 meta。', 'err');
        else { switchLayer('meta'); consolePrint('已切换到玄学层。', 'ok'); }
      } else consolePrint('用法：layer tech | cultivation | xian | meta', 'err');
      return;
    }
    if (cmd === 'unlock') {
      state.cultivation.unlocked = true;
      state.ascensions = Math.max(1, state.ascensions);
      state.cultivation.unlocked = true;
      updateLayerRibbon();
      switchLayer('cultivation');
      updatePrismatic();
      saveSoon();
      consolePrint('玄幻层已解锁。灵台在机器的残骸上亮起。', 'ok');
      return;
    }
    if (cmd === 'give') {
      const type = (args[0] || '').toLowerCase();
      const amount = parseAmount(args[1]);
      if (!type || !Number.isFinite(amount) || amount <= 0) {
        consolePrint('用法：give <energy|spirit|singularity|dao|ascension> <正数>', 'err');
        return;
      }
      if (type === 'energy') { addEnergy(amount); consolePrint(`已注入 ${fmt(amount)} 能量。`, 'ok'); }
      else if (type === 'spirit') {
        if (!state.cultivation.unlocked) { consolePrint('玄幻层尚未解锁。', 'err'); return; }
        addSpirit(amount); consolePrint(`已注入 ${fmt(amount)} 灵气。`, 'ok');
      } else if (type === 'source') {
        if (!state.xian.unlocked) { consolePrint('修仙层尚未解锁。', 'err'); return; }
        addSource(amount); consolePrint(`已注入 ${fmt(amount)} 源。`, 'ok');
      } else if (type === 'singularity' || type === 'sing') {
        const n = Math.floor(amount);
        state.singularities += n;
        state.totalSingularities += n;
        consolePrint(`已写入 ${fmt(n)} 颗奇点。`, 'ok');
      } else if (type === 'dao') {
        state.cultivation.dao += Math.floor(amount);
        consolePrint(`已写入 ${fmt(Math.floor(amount))} 道韵。`, 'ok');
      } else if (type === 'ascension' || type === 'asc') {
        state.ascensions += Math.floor(amount);
        state.cultivation.unlocked = true;
        updateLayerRibbon();
        updatePrismatic();
        consolePrint(`飞升次数 +${Math.floor(amount)}。`, 'ok');
      } else { consolePrint('未知资源类型。', 'err'); return; }
      updateHUD();
      saveSoon();
      return;
    }
    if (cmd === 'multiverse') {
      state.multiverse.completed = true;
      state.multiverse.everCompleted = true;
      state.multiverse.totalCompleted += 1;
      updateHUD();
      updatePrismatic();
      saveSoon();
      consolePrint('多元宇宙开拓完成。飞升协议已解锁。', 'ok');
      return;
    }
    if (cmd === 'ascend') {
      if (!canAscend()) {
        consolePrint(`本轮还需 ${Math.max(0, ASCENSION_COLLAPSE_REQ - state.ascensionCollapses)} 次奇点坍缩才能飞升。`, 'err');
        return;
      }
      performAscension();
      consolePrint('飞升完成。你已离开科技层。', 'ok');
      return;
    }
    if (cmd === 'tribulation' || cmd === 'tribulate') {
      if (!canTribulate()) { consolePrint('天劫未至：需要渡劫境与 1.00Sx 本局灵气。', 'err'); return; }
      const tribulationReward = tribulationGain();
      performTribulation();
      consolePrint('九重天劫已过。道韵 +' + tribulationReward + '。', 'ok');
      return;
    }
    if (cmd === 'attune') {
      if (!canAttune()) { consolePrint('归一条件未满足：需完成多元宇宙开拓，并至少渡过一次天劫。', 'err'); return; }
      performAttunement();
      consolePrint('万界归一。终局炫彩形态已开启。', 'ok');
      return;
    }
    if (cmd === 'xian') {
      state.cultivation.unlocked = true;
      state.xian.unlocked = true;
      if (state.xian.source <= 0) state.xian.source = 1000;
      switchLayer('xian');
      updateHUD();
      saveSoon();
      consolePrint('修仙层已解锁。源核开始凝聚。', 'ok');
      return;
    }
    if (cmd === 'chaos') {
      if (!state.xian.unlocked) { consolePrint('修仙层尚未解锁。', 'err'); return; }
      spawnChaos();
      updateHUD();
      saveSoon();
      consolePrint('混沌侵袭已降临。', 'warn');
      return;
    }
    if (cmd === 'cosmic') {
      switchLayer('tech', { silent: true });
      spawnCosmicEvent();
      updateHUD();
      saveSoon();
      consolePrint('宇宙事件已引发。', 'warn');
      return;
    }
    if (cmd === 'meta') {
      if (!canTranscend() && !state.xian.transcended) {
        state.xian.unlocked = true;
        state.xian.realm = SOURCE_REALMS.length - 1;
        state.xian.source = Math.max(state.xian.source, SOURCE_TRANSCEND_REQ);
      }
      openTranscendDialog();
      consolePrint(state.meta.stage === 'd' ? '已进入玄学层。' : '超脱条件未满足。', 'ok');
      return;
    }
    if (cmd === 'rainbow') {
      const mode = (args[0] || '').toLowerCase();
      if (!['on', 'off', 'auto'].includes(mode)) { consolePrint('用法：rainbow on | off | auto', 'err'); return; }
      state.settings.rainbowMode = mode;
      updatePrismatic();
      saveSoon();
      consolePrint(`炫彩形态：${mode === 'on' ? '强制开启' : mode === 'off' ? '关闭' : '自动'}。`, 'ok');
      return;
    }
    if (cmd === 'passwd') {
      const next = rest.trim();
      if (next.length < 1 || next.length > 32) { consolePrint('密码长度需为 1–32 个字符。', 'err'); return; }
      state.settings.consolePass = next;
      saveSoon();
      consolePrint('控制台密码已更新。', 'ok');
      return;
    }
    consolePrint(`未知命令：${cmd}。输入 help 查看命令。`, 'err');
  }

  function setConsoleAuth(auth) {
    consoleAuthed = auth;
    el.consoleLock.hidden = auth;
    el.consoleUnlocked.hidden = !auth;
    el.consoleError.textContent = '';
    el.consolePass.value = '';
    if (auth) {
      if (!el.consoleOutput.dataset.ready) {
        el.consoleOutput.dataset.ready = '1';
        consolePrint('SINGULARITY FORGE ROOT TERMINAL v2.0', 'ok');
        consolePrint(`已接入：${new Date().toLocaleString('zh-CN', { hour12: false })}`);
        consolePrint('输入 help 查看命令。');
      }
      window.setTimeout(() => el.consoleInput.focus(), 30);
    } else {
      window.setTimeout(() => el.consolePass.focus(), 30);
    }
  }

  function openConsole() {
    Sound.init();
    Sound.tone(520, 0.06, 'square', 0.02);
    showDialog(el.consoleDialog);
    if (consoleAuthed) setConsoleAuth(true);
    else window.setTimeout(() => el.consolePass.focus(), 60);
  }

  function tryConsoleLogin(event) {
    event.preventDefault();
    const pass = el.consolePass.value.trim();
    if (pass !== state.settings.consolePass) {
      el.consoleError.textContent = '密码错误。核心拒绝接入。';
      el.consoleDialog.classList.remove('shake');
      void el.consoleDialog.offsetWidth;
      el.consoleDialog.classList.add('shake');
      Sound.error();
      return;
    }
    setConsoleAuth(true);
    Sound.tone(880, 0.08, 'sine', 0.03);
  }

  /* ───────────────────────── Boot ───────────────────────── */

  let lastTick = now();
  let uiAccumulator = 0;
  let fullUiAccumulator = 0;
  let visualAccumulator = 0;

  function economyLoop() {
    const stamp = now();
    if (document.hidden) {
      lastTick = stamp;
      return;
    }
    let dt = (stamp - lastTick) / 1000;
    lastTick = stamp;
    if (!Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, 2);
    tick(dt);
    uiAccumulator += dt;
    fullUiAccumulator += dt;
    if (uiAccumulator >= 0.1) {
      uiAccumulator = 0;
      updateFastUI();
    }
    if (fullUiAccumulator >= (MOBILE ? 0.4 : 0.3)) {
      fullUiAccumulator = 0;
      updateHUD();
    }
  }

  function visualLoop(stamp) {
    if (!Starfield.last) Starfield.last = stamp;
    if (!FX.last) FX.last = stamp;
    const dt = Math.min((stamp - FX.last) / 1000, 0.05);
    FX.last = stamp;
    Starfield.last = stamp;
    if (!MOBILE) {
      Starfield.update(dt, stamp);
      FX.update(dt);
    } else {
      // 手机端把 Canvas 降到 ~30fps，并把星空换成静态帧。
      visualAccumulator += dt;
      if (visualAccumulator >= 0.033) {
        FX.update(visualAccumulator);
        visualAccumulator = 0;
      }
    }
    window.requestAnimationFrame(visualLoop);
  }

  function bindEvents() {
    el.coreBtn.addEventListener('click', handleCoreClick);
    el.cultCoreBtn.addEventListener('click', handleCultClick);

    el.veinList.addEventListener('click', (event) => {
      const card = event.target.closest('[data-vein]');
      if (!card) return;
      buyVein(card.dataset.vein);
    });

    el.techniqueList.addEventListener('click', (event) => {
      const card = event.target.closest('[data-tech]');
      if (!card) return;
      buyTechnique(card.dataset.tech);
    });

    document.querySelectorAll('[data-cult-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cultivation.buyMode = btn.dataset.cultMode;
        document.querySelectorAll('[data-cult-mode]').forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        Sound.init();
        Sound.tone(500, 0.05, 'sine', 0.02);
        updateHUD();
        saveSoon();
      });
      btn.setAttribute('aria-pressed', String(btn.dataset.cultMode === state.cultivation.buyMode));
    });

    el.realmBtn.addEventListener('click', () => {
      if (state.cultivation.realm >= CULT_REALMS.length - 1) openTribulationDialog();
      else breakthrough();
    });
    el.tribulationBtn.addEventListener('click', openTribulationDialog);
    el.confirmTribulation.addEventListener('click', performTribulation);
    el.attuneBtn.addEventListener('click', openAttuneDialog);
    el.confirmAttune.addEventListener('click', performAttunement);
    el.multiverseBtn.addEventListener('click', buyMultiverse);
    el.ascendBtn.addEventListener('click', openAscendDialog);
    el.confirmAscend.addEventListener('click', performAscension);

    el.layerTechBtn.addEventListener('click', () => switchLayer('tech'));
    el.layerCultBtn.addEventListener('click', () => switchLayer('cultivation'));

    el.consoleBtn.addEventListener('click', openConsole);
    el.consoleLoginForm.addEventListener('submit', tryConsoleLogin);
    el.consoleForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = el.consoleInput.value;
      if (!value.trim()) return;
      consoleHistory.push(value);
      if (consoleHistory.length > 40) consoleHistory.shift();
      consoleHistoryIndex = consoleHistory.length;
      consoleRun(value);
      el.consoleInput.value = '';
      saveSoon();
    });
    el.consoleLockBtn.addEventListener('click', () => setConsoleAuth(false));
    el.consoleInput.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (!consoleHistory.length) return;
        consoleHistoryIndex = Math.max(0, consoleHistoryIndex - 1);
        el.consoleInput.value = consoleHistory[consoleHistoryIndex] || '';
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        consoleHistoryIndex = Math.min(consoleHistory.length, consoleHistoryIndex + 1);
        el.consoleInput.value = consoleHistory[consoleHistoryIndex] || '';
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.ctrlKey && event.shiftKey && (event.key === '`' || event.key === '~')) {
        event.preventDefault();
        openConsole();
      }
    });

    el.genList.addEventListener('click', (event) => {
      const card = event.target.closest('[data-gen]');
      if (!card) return;
      buyGenerator(card.dataset.gen);
    });

    el.upgradeList.addEventListener('click', (event) => {
      const card = event.target.closest('[data-up]');
      if (!card) return;
      buyUpgrade(card.dataset.up);
    });

    el.protocolList.addEventListener('click', (event) => {
      const card = event.target.closest('[data-protocol]');
      if (!card) return;
      buyProtocol(card.dataset.protocol);
    });

    document.querySelectorAll('.buy-modes button').forEach((btn) => {
      if (btn.dataset.sourceMode) return;
      btn.addEventListener('click', () => {
        state.buyMode = btn.dataset.mode;
        document.querySelectorAll('.buy-modes button').forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        Sound.init();
        Sound.tone(480, 0.05, 'sine', 0.02);
        updateHUD();
        saveSoon();
      });
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.buyMode));
    });

    document.querySelectorAll('.tabs [role="tab"][data-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        switchTab(tab.dataset.tab);
        Sound.init();
        Sound.tone(560, 0.05, 'sine', 0.018);
      });
    });

    document.querySelectorAll('[data-cult-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        switchCultTab(tab.dataset.cultTab);
        Sound.init();
        Sound.tone(620, 0.05, 'sine', 0.018);
      });
    });

    document.querySelectorAll('[data-source-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        switchSourceTab(tab.dataset.sourceTab);
        Sound.init();
        Sound.tone(700, 0.05, 'sine', 0.018);
      });
    });

    document.querySelectorAll('[data-source-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.xian.buyMode = btn.dataset.sourceMode;
        document.querySelectorAll('[data-source-mode]').forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        Sound.init();
        Sound.tone(520, 0.05, 'sine', 0.02);
        updateSourceHUD();
        saveSoon();
      });
      btn.setAttribute('aria-pressed', String(btn.dataset.sourceMode === state.xian.buyMode));
    });

    if (el.sourceCoreBtn) el.sourceCoreBtn.addEventListener('click', handleSourceClick);
    if (el.sourceNodeList) {
      el.sourceNodeList.addEventListener('click', (event) => {
        const card = event.target.closest('[data-source-node]');
        if (!card) return;
        buySourceNode(card.dataset.sourceNode);
      });
    }
    if (el.lawList) {
      el.lawList.addEventListener('click', (event) => {
        const card = event.target.closest('[data-law]');
        if (!card) return;
        buyLaw(card.dataset.law);
      });
    }
    if (el.sourceRealmBtn) el.sourceRealmBtn.addEventListener('click', breakthroughSource);
    if (el.ascendCBtn) el.ascendCBtn.addEventListener('click', openAscendCDialog);
    if (el.artifactList) {
      el.artifactList.addEventListener('click', (event) => {
        const card = event.target.closest('[data-artifact]');
        if (!card) return;
        buyArtifact(card.dataset.artifact);
      });
    }
    if (el.transcendBtn) el.transcendBtn.addEventListener('click', openTranscendDialog);
    if (el.cosmicActBtn) el.cosmicActBtn.addEventListener('click', stabilizeCosmic);
    if (el.chaosActBtn) el.chaosActBtn.addEventListener('click', suppressChaos);
    if (el.metaChoices) {
      el.metaChoices.addEventListener('click', (event) => {
        const axiom = event.target.closest('[data-axiom]');
        const ending = event.target.closest('[data-ending]');
        if (axiom) chooseAxiom(axiom.dataset.axiom);
        else if (ending) chooseEnding(ending.dataset.ending);
      });
    }

    document.querySelectorAll('[data-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sound.init();
        Sound.tone(760, 0.08, 'sine', 0.025);
        switchLayer(btn.dataset.layer);
      });
    });

    el.novaBtn.addEventListener('click', fireNova);
    el.collapseBtn.addEventListener('click', openCollapseDialog);
    el.confirmCollapse.addEventListener('click', performCollapse);

    el.soundBtn.addEventListener('click', () => {
      state.settings.sound = !state.settings.sound;
      Sound.enabled = state.settings.sound;
      el.soundBtn.setAttribute('aria-pressed', String(state.settings.sound));
      el.soundBtn.setAttribute('aria-label', state.settings.sound ? '关闭音效' : '开启音效');
      if (state.settings.sound) {
        Sound.init();
        Sound.tone(660, 0.1, 'sine', 0.035);
      }
      saveSoon();
    });

    el.helpBtn.addEventListener('click', openHelp);
    el.resetBtn.addEventListener('click', () => {
      closeDialog(el.helpDialog);
      showDialog(el.resetDialog);
    });

    el.confirmReset.addEventListener('click', () => {
      resetting = true;
      try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* noop */ }
      window.location.reload();
    });

    el.startBtn.addEventListener('click', () => {
      state.seenWelcome = true;
      Sound.init();
      Sound.unlock();
      FX.burstCenter(60, { colors: ['#5ee7ff', '#a78bfa', '#ffd166'], speed: 240, life: 1, size: 2.6 });
      closeDialog(el.welcomeDialog);
      save();
      logEvent('核心已点燃。第一次点击，永远是最重要的一次。', true);
      if (pendingOffline) window.setTimeout(showOfflineReport, 500);
      if (state.layer === 'cultivation') el.cultCoreBtn.focus({ preventScroll: true });
      else if (state.layer === 'xian') el.sourceCoreBtn.focus({ preventScroll: true });
      else if (state.layer === 'tech') el.coreBtn.focus({ preventScroll: true });
    });

    el.welcomeDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
    });

    el.ownedToggle.addEventListener('click', () => {
      const expanded = el.ownedToggle.getAttribute('aria-expanded') === 'true';
      el.ownedToggle.setAttribute('aria-expanded', String(!expanded));
      el.ownedList.hidden = expanded;
    });

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dialog = btn.closest('dialog');
        closeDialog(dialog);
      });
    });

    document.querySelectorAll('dialog').forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog && dialog !== el.welcomeDialog) closeDialog(dialog);
      });
    });

    el.brandHome.addEventListener('click', (event) => {
      event.preventDefault();
      if (state.layer === 'cultivation') el.cultCoreBtn.focus({ preventScroll: true });
      else if (state.layer === 'xian') el.sourceCoreBtn.focus({ preventScroll: true });
      else if (state.layer === 'tech') el.coreBtn.focus({ preventScroll: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        save();
      } else {
        const stamp = now();
        const away = (stamp - lastTick) / 1000;
        if (away > 60) {
          const eps = activeTotalEps();
          const gain = eps * away * 0.5;
          if (gain > 0) {
            let unit = '能量';
            if (state.layer === 'xian') { addSource(gain); unit = '源'; }
            else if (state.layer === 'cultivation') { addSpirit(gain); unit = '灵气'; }
            else if (state.layer === 'tech') addEnergy(gain);
            toast(state.layer === 'cultivation' ? '灵台持续吐纳' : state.layer === 'xian' ? '源核持续凝聚' : '核心持续运转', `离开 ${fmtDuration(away)}，获得 +${fmt(gain)} ${unit}`, 'green', '◷');
            logEvent(`你离开的 ${fmtDuration(away)} 里，${state.layer === 'cultivation' ? '灵台以 50% 效率继续吐纳' : state.layer === 'xian' ? '源核以 50% 效率继续凝聚' : '核心以 50% 效率继续运转'}。`, true);
          }
        }
        lastTick = stamp;
        updateHUD();
      }
    });

    window.addEventListener('pagehide', save);
    window.addEventListener('beforeunload', () => {
      if (!resetting) save();
    });

    window.setInterval(save, 5000);
    window.setInterval(economyLoop, 100);
    window.requestAnimationFrame(visualLoop);
  }

  function init() {
    cacheDom();
    loadGame();
    Sound.enabled = state.settings.sound;
    FX.enabled = state.settings.particles;

    buildGenerators();
    buildUpgrades();
    buildProtocols();
    buildAchievements();
    buildVeins();
    buildTechniques();
    buildRealms();
    buildSourceNodes();
    buildLaws();
    buildSourceRealms();
    buildArtifacts();
    renderOwned();

    el.soundBtn.setAttribute('aria-pressed', String(state.settings.sound));
    el.soundBtn.setAttribute('aria-label', state.settings.sound ? '关闭音效' : '开启音效');
    el.ownedToggle.setAttribute('aria-expanded', 'false');
    el.ownedList.hidden = true;

    switchTab('upgrades');
    switchLayer(state.cultivation.unlocked ? state.layer : 'tech', { silent: true });
    updatePrismatic();
    updateHUD();
    Starfield.init(el.starfield);
    bindEvents();

    lastTick = now();
    if (!state.seenWelcome) {
      showDialog(el.welcomeDialog);
    } else if (pendingOffline) {
      window.setTimeout(showOfflineReport, 900);
    }

    if (!storageOK) {
      showSaveState('error');
      logEvent('浏览器禁止了本地存储，本次进度可能无法保留。', true);
    } else if (state.seenWelcome) {
      logEvent('熔炉重新上线。所有设施继续运转。', false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
