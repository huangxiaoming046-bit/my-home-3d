/**
 * 全屋预设机位与漫游配置（爱博三村 21 号 402，10.27m × 10.15m × 2.75m）
 */
export const CAMERAS = {
  orbit: {
    target: [5.15, 0.9, 5.10],
    minDistance: 0.85,
    maxDistance: 24.0,
    minPolarAngle: 0.08,
    maxPolarAngle: Math.PI * 0.488,
    dampingFactor: 0.075,
  },

  roam: {
    eyeHeight: 1.55,
    radius: 0.22,
    walkSpeed: 2.35,
    sprintMultiplier: 1.8,
    spawnPosition: [4.85, 1.55, 4.95],
    spawnYaw: 0.0,
    spawnPitch: -0.05,
  },

  fov: {
    desktop: 65,
    mobilePortrait: 76,
  },

  flyDuration: 1.15,

  // 8 个全屋核心机位（顶部/底部快捷栏展示顺序）
  presets: [
    {
      id: 'overview',
      name: '全屋鸟瞰',
      position: [5.15, 13.6, 13.8],
      target: [5.15, 0.5, 5.15],
    },
    {
      id: 'living',
      name: '客厅全景',
      position: [4.95, 1.56, 5.15],
      target: [4.75, 1.10, 1.70],
    },
    {
      id: 'dining',
      name: '餐厅玄关',
      position: [4.75, 1.58, 4.80],
      target: [4.20, 0.95, 7.35],
    },
    {
      id: 'kitchen',
      name: '灰湖蓝厨房',
      position: [2.42, 1.52, 6.50],
      target: [1.18, 1.02, 9.10],
    },
    {
      id: 'master',
      name: '主卧套房',
      position: [6.55, 1.52, 8.75],
      target: [9.15, 0.95, 8.35],
    },
    {
      id: 'elder',
      name: '老人房·次卧',
      position: [7.22, 1.52, 3.55],
      target: [9.15, 0.96, 2.25],
    },
    {
      id: 'bath',
      name: '公卫干湿区',
      position: [6.20, 1.52, 5.55],
      target: [8.35, 1.05, 5.10],
    },
    {
      id: 'myroom',
      name: '我的房间',
      position: [2.22, 1.52, 2.52],
      target: [0.96, 1.04, 1.42],
    },
  ],

  targets: {
    overview: { presetId: 'overview', position: [5.15, 13.6, 13.8], target: [5.15, 0.5, 5.15] },
    living: { presetId: 'living', position: [4.95, 1.56, 5.15], target: [4.75, 1.10, 1.70] },
    foyer: { presetId: 'dining', position: [3.25, 1.52, 5.45], target: [1.75, 1.05, 4.95] },
    dining: { presetId: 'dining', position: [4.75, 1.58, 4.80], target: [4.20, 0.95, 7.35] },
    balcony: { presetId: 'dining', position: [4.45, 1.48, 7.75], target: [4.45, 0.95, 9.65] },
    kitchen: { presetId: 'kitchen', position: [2.42, 1.52, 6.50], target: [1.18, 1.02, 9.10] },
    master: { presetId: 'master', position: [6.55, 1.52, 8.75], target: [9.15, 0.95, 8.35] },
    masterBath: { presetId: 'master', position: [7.35, 1.50, 7.70], target: [6.75, 1.00, 6.90] },
    elder: { presetId: 'elder', position: [7.22, 1.52, 3.55], target: [9.15, 0.96, 2.25] },
    bath: { presetId: 'bath', position: [6.20, 1.52, 5.55], target: [8.35, 1.05, 5.10] },
    myroom: { presetId: 'myroom', position: [2.22, 1.52, 2.52], target: [0.96, 1.04, 1.42] },
    // 兼容我的房间内部标签点击
    door: { presetId: 'myroom', position: [2.22, 1.52, 2.52], target: [0.96, 1.04, 1.42] },
    bedTv: { presetId: 'myroom', position: [2.35, 1.25, 2.30], target: [0.72, 0.92, 1.45] },
    desk: { presetId: 'myroom', position: [1.78, 1.42, 2.28], target: [0.82, 1.12, 4.02] },
    bay: { presetId: 'myroom', position: [1.38, 1.32, 0.16], target: [1.38, 1.04, 3.05] },
    westWall: { presetId: 'myroom', position: [2.05, 1.22, 2.25], target: [0.18, 1.02, 2.32] },
  },
};

export const cameras = CAMERAS;
export default CAMERAS;
