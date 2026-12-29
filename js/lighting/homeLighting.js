/**
 * 全屋多空间光影系统（爱博三村 402：10.27m × 10.15m × 2.75m）
 * - 使用 Three.js RoomEnvironment + PMREMGenerator 提供全屋自然环境反射与柔和间接漫反射（不发黑、不发灰）
 * - 宽视锥太阳平行光覆盖全户型（白天 / 黄昏 / 夜晚一键平滑切换）
 * - 每个核心空间配独立实用暖光源 + 夜晚自动亮起「老人房 → 公卫」低位柔和起夜地脚灯
 */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MOOD_PRESETS = {
  day: {
    bg: 0xece6da,
    exposure: 1.08,
    envIntensity: 0.85,
    sunColor: 0xfff5e4,
    sunIntensity: 2.8,
    sunPos: [7.5, 13.5, -5.5],
    hemiSky: 0xf7f9ff,
    hemiGround: 0xa68562,
    hemiIntensity: 1.15,
    lampMult: 0.22,
    kitchenMult: 0.55,
    nightStepMult: 0.0,
    emissiveKey: 'day',
  },
  dusk: {
    bg: 0xd9c2a6,
    exposure: 1.04,
    envIntensity: 0.58,
    sunColor: 0xffb36b,
    sunIntensity: 2.0,
    sunPos: [12.5, 5.0, -5.0],
    hemiSky: 0xf5cca4,
    hemiGround: 0x735235,
    hemiIntensity: 0.72,
    lampMult: 0.85,
    kitchenMult: 0.90,
    nightStepMult: 0.45,
    emissiveKey: 'dusk',
  },
  night: {
    bg: 0x161b26,
    exposure: 0.98,
    envIntensity: 0.24,
    sunColor: 0x7a96c9,
    sunIntensity: 0.22,
    sunPos: [5.0, 10.0, -6.0],
    hemiSky: 0x2e3b56,
    hemiGround: 0x3b2a1c,
    hemiIntensity: 0.36,
    lampMult: 1.45,
    kitchenMult: 1.25,
    nightStepMult: 1.15,
    emissiveKey: 'night',
  },
};

export async function createLighting(ctx) {
  const { THREE, scene, renderer } = ctx;
  const root = new THREE.Group();
  root.name = 'home_lighting_rig';
  scene.add(root);

  // 1. 全屋柔和 IBL 环境贴图（RoomEnvironment -> PMREM）
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;
  roomEnv.dispose();
  pmrem.dispose();

  // 2. 全屋太阳平行光
  const sun = new THREE.DirectionalLight(0xfff5e4, 2.8);
  sun.position.set(7.5, 13.5, -5.5);
  sun.target.position.set(5.1, 0.5, 5.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1.0;
  sun.shadow.camera.far = 35;
  sun.shadow.camera.left = -9.5;
  sun.shadow.camera.right = 9.5;
  sun.shadow.camera.top = 9.5;
  sun.shadow.camera.bottom = -9.5;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  root.add(sun);
  root.add(sun.target);

  // 3. 环境漫反射半球光
  const hemi = new THREE.HemisphereLight(0xf7f9ff, 0xa68562, 1.15);
  hemi.position.set(5.1, 4.5, 5.1);
  root.add(hemi);

  // 4. 分空间实用暖光（无阴影保证手机与电脑 60fps 流畅漫游）
  const roomLights = [
    { name: 'living_main', color: 0xffe2ba, base: 1.75, dist: 8.0, pos: [4.80, 2.15, 2.70], type: 'lamp' },
    { name: 'dining_pendant', color: 0xffd9a3, base: 1.55, dist: 6.5, pos: [4.42, 1.85, 7.10], type: 'lamp' },
    { name: 'foyer_niche', color: 0xffdda8, base: 1.05, dist: 4.8, pos: [2.05, 2.20, 5.25], type: 'lamp' },
    { name: 'kitchen_task', color: 0xfff1dc, base: 1.65, dist: 5.8, pos: [1.65, 2.25, 8.20], type: 'kitchen' },
    { name: 'master_warm', color: 0xffd8a6, base: 1.55, dist: 6.8, pos: [8.45, 2.20, 8.35], type: 'lamp' },
    { name: 'elder_warm', color: 0xffe0b5, base: 1.45, dist: 6.2, pos: [8.55, 2.20, 2.35], type: 'lamp' },
    { name: 'bath_vanity', color: 0xffedd6, base: 1.25, dist: 5.0, pos: [7.65, 2.18, 5.20], type: 'kitchen' },
    { name: 'myroom_pendant', color: 0xffd79e, base: 1.35, dist: 5.5, pos: [1.40, 2.18, 2.20], type: 'lamp' },
    // 适老夜间低位起夜感应地脚灯（老人房床边 -> 走廊 -> 公卫干区）
    { name: 'elder_step_1', color: 0xffb86b, base: 0.65, dist: 2.6, pos: [7.95, 0.25, 3.25], type: 'step' },
    { name: 'elder_step_2', color: 0xffb86b, base: 0.65, dist: 2.8, pos: [6.65, 0.25, 4.45], type: 'step' },
  ].map((spec) => {
    const l = new THREE.PointLight(spec.color, spec.base * 0.25, spec.dist, 1.65);
    l.position.set(...spec.pos);
    l.name = spec.name;
    root.add(l);
    return { light: l, spec };
  });

  let currentMood = ctx.state.mood || 'day';
  let lampBoost = ctx.state.lampBoost ?? 1.0;

  function applyMood(mood) {
    currentMood = MOOD_PRESETS[mood] ? mood : 'day';
    const p = MOOD_PRESETS[currentMood];

    scene.background = new THREE.Color(p.bg);
    scene.environmentIntensity = p.envIntensity;
    renderer.toneMappingExposure = p.exposure;
    sun.color.setHex(p.sunColor);
    sun.intensity = p.sunIntensity;
    sun.position.set(...p.sunPos);
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;

    for (const { light, spec } of roomLights) {
      if (spec.type === 'kitchen') {
        light.intensity = spec.base * p.kitchenMult * lampBoost;
      } else if (spec.type === 'step') {
        light.intensity = spec.base * p.nightStepMult * lampBoost;
      } else {
        light.intensity = spec.base * p.lampMult * lampBoost;
      }
    }

    // Update registered emissives (pendant globes, kitchen LED, elder night-light, myroom lamps)
    if (ctx.emissives && Array.isArray(ctx.emissives)) {
      for (const entry of ctx.emissives) {
        if (!entry || !entry.material) continue;
        const val = entry.levels?.[p.emissiveKey] ?? (currentMood === 'night' ? 1.5 : currentMood === 'dusk' ? 0.6 : 0.0);
        entry.material.emissiveIntensity = val * lampBoost;
      }
    }
  }

  ctx.on('mood', (m) => applyMood(m));
  ctx.on('lampBoost', (b) => {
    lampBoost = Number(b ?? 1.0);
    applyMood(currentMood);
  });

  applyMood(currentMood);

  return {
    setMood: applyMood,
    setQuality: (q) => {
      const sz = q === 'low' ? 1024 : 2048;
      sun.shadow.mapSize.set(sz, sz);
      if (sun.shadow.map) {
        sun.shadow.map.dispose();
        sun.shadow.map = null;
      }
    },
    render: () => {
      renderer.render(scene, ctx.camera);
    },
    resize: () => {},
    update: () => {},
    dispose: () => {
      envRT.dispose();
    },
  };
}

export default { createLighting };
