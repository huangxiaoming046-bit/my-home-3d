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
    spawnPosition: [2.45, 1.55, 5.38],
    spawnYaw: -Math.PI * 0.5,
    spawnPitch: -0.04,
  },

  fov: {
    desktop: 60,
    mobilePortrait: 74,
  },

  flyDuration: 1.15,

  // 7 个核心机位：默认开屏即「客厅全景」，一键赏玄关、美背过道、电视墙、窗边阅读角、全屋鸟瞰与我的房间
  presets: [
    {
      id: 'living',
      name: '客厅全景',
      position: [4.65, 1.48, 5.25],
      target: [4.95, 1.12, 1.75],
    },
    {
      id: 'foyer',
      name: '入户玄关',
      position: [2.05, 1.50, 5.36],
      target: [4.75, 1.12, 5.20],
    },
    {
      id: 'tvWall',
      name: '微水泥电视墙',
      position: [4.28, 1.32, 3.12],
      target: [6.55, 1.18, 2.95],
    },
    {
      id: 'sofaBack',
      name: '美背与过道',
      position: [3.38, 1.46, 4.78],
      target: [4.35, 1.02, 2.25],
    },
    {
      id: 'windowNook',
      name: '窗边休闲角',
      position: [5.55, 1.32, 2.75],
      target: [4.68, 0.96, 0.72],
    },
    {
      id: 'overview',
      name: '全屋鸟瞰',
      position: [5.15, 12.8, 12.6],
      target: [5.05, 0.5, 4.85],
    },
    {
      id: 'myroom',
      name: '我的房间',
      position: [2.22, 1.52, 2.52],
      target: [0.96, 1.04, 1.42],
    },
  ],

  targets: {
    living: { presetId: 'living', position: [4.65, 1.48, 5.25], target: [4.95, 1.12, 1.75] },
    foyer: { presetId: 'foyer', position: [2.05, 1.50, 5.36], target: [4.75, 1.12, 5.20] },
    tvWall: { presetId: 'tvWall', position: [4.28, 1.32, 3.12], target: [6.55, 1.18, 2.95] },
    sofaBack: { presetId: 'sofaBack', position: [3.38, 1.46, 4.78], target: [4.35, 1.02, 2.25] },
    windowNook: { presetId: 'windowNook', position: [5.55, 1.32, 2.75], target: [4.68, 0.96, 0.72] },
    corridorVanity: { presetId: 'foyer', position: [5.20, 1.48, 5.15], target: [6.85, 1.18, 5.78] },
    overview: { presetId: 'overview', position: [5.15, 12.8, 12.6], target: [5.05, 0.5, 4.85] },
    myroom: { presetId: 'myroom', position: [2.22, 1.52, 2.52], target: [0.96, 1.04, 1.42] },
    // 兼容其他房间点击跳转
    dining: { presetId: 'living', position: [4.65, 1.50, 5.25], target: [4.45, 0.95, 7.20] },
    kitchen: { presetId: 'foyer', position: [2.45, 1.50, 5.55], target: [1.85, 1.05, 7.60] },
    elder: { presetId: 'overview', position: [5.15, 12.8, 12.6], target: [8.55, 0.5, 2.45] },
    master: { presetId: 'overview', position: [5.15, 12.8, 12.6], target: [8.55, 0.5, 8.55] },
    bath: { presetId: 'foyer', position: [5.20, 1.48, 5.15], target: [6.85, 1.18, 5.78] },
    door: { presetId: 'myroom', position: [2.22, 1.52, 2.52], target: [0.96, 1.04, 1.42] },
    bedTv: { presetId: 'myroom', position: [2.35, 1.25, 2.30], target: [0.72, 0.92, 1.45] },
    desk: { presetId: 'myroom', position: [1.78, 1.42, 2.28], target: [0.82, 1.12, 4.02] },
    bay: { presetId: 'myroom', position: [1.38, 1.32, 0.16], target: [1.38, 1.04, 3.05] },
    westWall: { presetId: 'myroom', position: [2.05, 1.22, 2.25], target: [0.18, 1.02, 2.32] },
  },
};

export const cameras = CAMERAS;
export default CAMERAS;
