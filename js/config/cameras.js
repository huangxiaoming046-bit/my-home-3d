/**
 * 爱博三村 402 · 玄关 + 客厅 精细实景版 预设机位配置
 */
export const CAMERAS = {
  orbit: {
    target: [4.85, 1.05, 3.05],
    minDistance: 0.70,
    maxDistance: 22.0,
    minPolarAngle: 0.08,
    maxPolarAngle: Math.PI * 0.488,
    dampingFactor: 0.075,
  },

  roam: {
    eyeHeight: 1.55,
    radius: 0.22,
    walkSpeed: 2.2,
    sprintMultiplier: 1.75,
    spawnPosition: [2.45, 1.55, 5.45],
    spawnYaw: -Math.PI * 0.5,
    spawnPitch: -0.04,
  },

  fov: {
    desktop: 60,
    mobilePortrait: 74,
  },

  flyDuration: 1.15,

  // 7 个核心机位：默认开屏即「方案C3 客厅全景」，一键赏玄关、满墙书架、茶水吧过道、双柱垛阳光阳台、全屋鸟瞰与我的房间
  presets: [
    {
      id: 'living',
      name: '客厅全景',
      position: [4.62, 1.44, 5.20],
      target: [4.88, 1.15, 1.40],
    },
    {
      id: 'foyer',
      name: '入户玄关',
      position: [1.98, 1.46, 5.48],
      target: [5.80, 1.15, 5.55],
    },
    {
      id: 'tvWall',
      name: '满墙书架电视墙',
      position: [4.18, 1.34, 3.05],
      target: [6.48, 1.24, 2.90],
    },
    {
      id: 'sofaBack',
      name: '茶水吧与过道',
      position: [3.46, 1.42, 4.32],
      target: [3.62, 1.12, 1.55],
    },
    {
      id: 'windowNook',
      name: '双柱垛阳光阳台',
      position: [4.85, 1.34, 2.45],
      target: [4.85, 1.02, 0.20],
    },
    {
      id: 'overview',
      name: '全屋鸟瞰',
      position: [5.55, 13.4, 13.2],
      target: [5.45, 0.5, 4.95],
    },
    {
      id: 'myroom',
      name: '我的房间',
      position: [2.22, 1.52, 2.52],
      target: [0.96, 1.04, 1.42],
    },
  ],

  targets: {
    living: { presetId: 'living', position: [4.62, 1.44, 5.20], target: [4.88, 1.15, 1.40] },
    foyer: { presetId: 'foyer', position: [1.98, 1.46, 5.48], target: [5.80, 1.15, 5.55] },
    tvWall: { presetId: 'tvWall', position: [4.18, 1.34, 3.05], target: [6.48, 1.24, 2.90] },
    sofaBack: { presetId: 'sofaBack', position: [3.46, 1.42, 4.32], target: [3.62, 1.12, 1.55] },
    windowNook: { presetId: 'windowNook', position: [4.85, 1.34, 2.45], target: [4.85, 1.02, 0.20] },
    corridorVanity: { presetId: 'foyer', position: [5.80, 1.48, 5.35], target: [7.50, 1.18, 6.45] },
    overview: { presetId: 'overview', position: [5.55, 13.4, 13.2], target: [5.45, 0.5, 4.95] },
    myroom: { presetId: 'myroom', position: [2.22, 1.52, 2.52], target: [0.96, 1.04, 1.42] },
    // 兼容其他房间点击跳转
    dining: { presetId: 'living', position: [4.65, 1.50, 5.25], target: [5.35, 0.95, 7.50] },
    kitchen: { presetId: 'foyer', position: [2.85, 1.50, 5.60], target: [2.60, 1.05, 7.80] },
    elder: { presetId: 'overview', position: [5.55, 13.4, 13.2], target: [8.55, 0.5, 2.45] },
    master: { presetId: 'overview', position: [5.55, 13.4, 13.2], target: [8.55, 0.5, 8.55] },
    bath: { presetId: 'foyer', position: [5.80, 1.48, 5.35], target: [7.50, 1.18, 6.45] },
    door: { presetId: 'myroom', position: [2.22, 1.52, 2.52], target: [0.96, 1.04, 1.42] },
    bedTv: { presetId: 'myroom', position: [2.35, 1.25, 2.30], target: [0.72, 0.92, 1.45] },
    desk: { presetId: 'myroom', position: [1.78, 1.42, 2.28], target: [0.82, 1.12, 4.02] },
    bay: { presetId: 'myroom', position: [1.38, 1.32, 0.16], target: [1.38, 1.04, 3.05] },
    westWall: { presetId: 'myroom', position: [2.05, 1.22, 2.25], target: [0.18, 1.02, 2.32] },
  },
};

export const cameras = CAMERAS;
export default CAMERAS;
