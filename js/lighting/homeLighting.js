/**
 * 全屋多空间光影系统（爱博三村 402 · 手机 iOS Safari & 桌面双端高兼容版）
 * - 1 盏太阳平行光 + 1 盏半球光 + 1 盏柔和环境补光 + 4 盏分区暖光（绝不超出手机 WebGL 着色器光源上限）
 * - RoomEnvironment + PMREM 安全包裹（容错不黑屏）
 * - 白天 / 黄昏 / 夜晚一键平滑切换
 */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MOOD_PRESETS = {
  day: {
    bg: 0xece6da,
    exposure: 1.08,
    envIntensity: 0.72,
    ambientIntensity: 0.55,
    ambientColor: 0xfff8ee,
    sunColor: 0xfff5e4,
    sunIntensity: 2.6,
    sunPos: [7.5, 14.0, -5.5],
    hemiSky: 0xf7f9ff,
    hemiGround: 0xa68562,
    hemiIntensity: 1.05,
    lampMult: 0.25,
    emissiveKey: 'day',
  },
  dusk: {
    bg: 0xd9c2a6,
    exposure: 1.05,
    envIntensity: 0.48,
    ambientIntensity: 0.35,
    ambientColor: 0xffe2c2,
    sunColor: 0xffb36b,
    sunIntensity: 1.9,
    sunPos: [12.5, 5.2, -5.0],
    hemiSky: 0xf5cca4,
    hemiGround: 0x735235,
    hemiIntensity: 0.68,
    lampMult: 0.90,
    emissiveKey: 'dusk',
  },
  night: {
    bg: 0x161b26,
    exposure: 1.0,
    envIntensity: 0.22,
    ambientIntensity: 0.22,
    ambientColor: 0x9fb3d6,
    sunColor: 0x7a96c9,
    sunIntensity: 0.25,
    sunPos: [5.0, 10.0, -6.0],
    hemiSky: 0x2e3b56,
    hemiGround: 0x3b2a1c,
    hemiIntensity: 0.38,
    lampMult: 1.55,
    emissiveKey: 'night',
  },
};

export async function createLighting(ctx) {
  const { THREE, scene, renderer, isMobile } = ctx;
  const root = new THREE.Group();
  root.name = 'home_lighting_rig';
  scene.add(root);

  // 1. 柔和 IBL 环境贴图（安全包裹，任何端都不会导致材质黑屏）
  let envRT = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();
  } catch (err) {
    console.warn('[homeLighting] PMREM skipped, using direct + ambient rig:', err);
  }

  // 2. 基础柔和环境补光（杜绝任何角落发黑）
  const ambient = new THREE.AmbientLight(0xfff8ee, 0.55);
  root.add(ambient);

  // 3. 环境漫反射半球光
  const hemi = new THREE.HemisphereLight(0xf7f9ff, 0xa68562, 1.05);
  hemi.position.set(5.1, 4.5, 5.1);
  root.add(hemi);

  // 4. 全屋太阳平行光（手机 1024 / 桌面 2048 阴影贴图）
  const sun = new THREE.DirectionalLight(0xfff5e4, 2.6);
  sun.position.set(7.5, 14.0, -5.5);
  sun.target.position.set(5.1, 0.5, 5.1);
  sun.castShadow = true;
  const shadowRes = isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 1.0;
  sun.shadow.camera.far = 36;
  sun.shadow.camera.left = -9.5;
  sun.shadow.camera.right = 9.5;
  sun.shadow.camera.top = 9.5;
  sun.shadow.camera.bottom = -9.5;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  root.add(sun);
  root.add(sun.target);

  // 5. 4 盏分区核心实用暖光（严格控制光源数 <= 4，确保 iPhone Safari / Metal 着色器 100% 稳定编译）
  const roomLights = [
    { name: 'hub_living_dining', color: 0xffe2ba, base: 2.2, dist: 10.5, pos: [4.65, 2.20, 4.40] },
    { name: 'hub_kitchen_foyer', color: 0xfff0d8, base: 1.9, dist: 8.5, pos: [1.85, 2.25, 7.60] },
    { name: 'hub_master_bath', color: 0xffd9a8, base: 2.0, dist: 9.0, pos: [8.35, 2.20, 7.55] },
    { name: 'hub_elder_myroom', color: 0xffe0b5, base: 1.9, dist: 9.5, pos: [5.40, 2.20, 2.35] },
  ].map((spec) => {
    const l = new THREE.PointLight(spec.color, spec.base * 0.25, spec.dist, 1.5);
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
    if ('environmentIntensity' in scene) scene.environmentIntensity = p.envIntensity;
    renderer.toneMappingExposure = p.exposure;
    ambient.color.setHex(p.ambientColor);
    ambient.intensity = p.ambientIntensity;
    sun.color.setHex(p.sunColor);
    sun.intensity = p.sunIntensity;
    sun.position.set(...p.sunPos);
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = p.hemiIntensity;

    for (const { light, spec } of roomLights) {
      light.intensity = spec.base * p.lampMult * lampBoost;
    }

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
      const sz = (q === 'low' || isMobile) ? 1024 : 2048;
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
      if (envRT) envRT.dispose();
    },
  };
}

export default { createLighting };
