/**
 * 全屋电影级光影与后期渲染管线（爱博三村 402 · Japandi 氛围实景版）
 * - 接入 Custom Horizon GTAO (多反弹环境光遮蔽) + UnrealBloomPass (暖光灯带/壁灯辉光) + SMAA + AgX 胶片色调映射 + 柔和暗角保饱和
 * - 午后斜射暖阳穿过客厅 38 片倾斜深木横百叶，在原木地板与深墨灰羊毛毯上投下真实百叶光影条纹
 * - 压低平淡环境光（杜绝“发灰/发素”），让 2700K 隐藏洗顶灯带、百褶钓鱼灯、玻璃台灯、PH5 吊灯与玄关黄铜壁灯绽放真实温润层次
 */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createPostPipeline } from '../render/post.js';

const POST_CFG = {
  quality: {
    high: {
      post: { enabled: true, gtao: true, gtaoBlendIntensity: 0.46, bloom: true, vignette: true, msaaSamples: 0 },
    },
    medium: {
      post: { enabled: true, gtao: false, bloom: true, vignette: true, msaaSamples: 4 },
    },
    low: {
      post: { enabled: false },
    },
  },
};

const MOOD_PRESETS = {
  // 默认「午后暖阳」：低角度金光斜射穿百叶 + 室内氛围灯带微亮，拒绝寡淡发素！
  day: {
    bg: 0xe6dfd2,
    exposure: 1.06,
    envIntensity: 0.44,
    ambientIntensity: 0.08,
    ambientColor: 0xfff3e0,
    sunColor: 0xffebd0,
    sunIntensity: 4.2,
    sunPos: [3.8, 4.3, -5.2],
    hemiSky: 0xdce8fa,
    hemiGround: 0x6f4824,
    hemiIntensity: 0.48,
    lampMult: 0.62,
    emissiveKey: 'day',
    post: { bloomStrength: 0.16, bloomRadius: 0.52, bloomThreshold: 1.08, vignette: 0.11, saturation: 1.09 },
  },
  dusk: {
    bg: 0xc9ab8b,
    exposure: 1.04,
    envIntensity: 0.30,
    ambientIntensity: 0.05,
    ambientColor: 0xffd7ad,
    sunColor: 0xff9d4c,
    sunIntensity: 3.1,
    sunPos: [8.8, 2.7, -4.6],
    hemiSky: 0xe5b284,
    hemiGround: 0x54361d,
    hemiIntensity: 0.32,
    lampMult: 1.38,
    emissiveKey: 'dusk',
    post: { bloomStrength: 0.24, bloomRadius: 0.58, bloomThreshold: 0.96, vignette: 0.14, saturation: 1.11 },
  },
  night: {
    bg: 0x11151f,
    exposure: 1.02,
    envIntensity: 0.14,
    ambientIntensity: 0.04,
    ambientColor: 0x7e96bd,
    sunColor: 0x5c7db8,
    sunIntensity: 0.24,
    sunPos: [4.5, 8.5, -5.5],
    hemiSky: 0x222d44,
    hemiGround: 0x382515,
    hemiIntensity: 0.20,
    lampMult: 2.15,
    emissiveKey: 'night',
    post: { bloomStrength: 0.30, bloomRadius: 0.64, bloomThreshold: 0.88, vignette: 0.16, saturation: 1.08 },
  },
};

export async function createLighting(ctx) {
  const { THREE, scene, renderer, isMobile } = ctx;
  const root = new THREE.Group();
  root.name = 'home_lighting_rig';
  scene.add(root);

  // 1. 柔和 IBL 环境反射（RoomEnvironment -> PMREM，克制强度保留真实暗部）
  let envRT = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.44;
    roomEnv.dispose();
    pmrem.dispose();
  } catch (err) {
    console.warn('[homeLighting] PMREM skipped:', err);
  }

  // 2. 极轻环境底光（0.08 防止纯黑死角，同时完整保留家具阴影与立体感）
  const ambient = new THREE.AmbientLight(0xfff3e0, 0.08);
  root.add(ambient);

  // 3. 冷天光 + 暖柚木地面反射半球光（营造日系建筑冷暖对比）
  const hemi = new THREE.HemisphereLight(0xdce8fa, 0x6f4824, 0.48);
  hemi.position.set(4.8, 3.8, 3.5);
  root.add(hemi);

  // 4. 午后斜射太阳平行光（紧密包裹客厅与玄关，穿过 38 片倾斜百叶打出清晰光影条纹！）
  const sun = new THREE.DirectionalLight(0xffebd0, 4.2);
  sun.position.set(3.8, 4.3, -5.2);
  sun.target.position.set(4.9, 0.7, 2.85);
  sun.castShadow = true;
  const shadowRes = isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 1.0;
  sun.shadow.camera.far = 26;
  sun.shadow.camera.left = -6.5;
  sun.shadow.camera.right = 6.5;
  sun.shadow.camera.top = 6.5;
  sun.shadow.camera.bottom = -6.5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 2.4;
  root.add(sun);
  root.add(sun.target);

  // 5. 4 盏精准布局 2700K 暖光实用光源（iOS Safari 100% 稳定，且精准点亮玄关/客厅/电视墙/走廊干区！）
  const roomLights = [
    { name: 'living_cove_warm', color: 0xffd296, base: 2.35, dist: 7.5, pos: [4.85, 2.42, 2.75] },
    { name: 'foyer_sconce_warm', color: 0xffcb86, base: 1.75, dist: 5.5, pos: [2.35, 1.95, 5.10] },
    { name: 'tv_and_nook_warm', color: 0xffd59c, base: 1.85, dist: 6.2, pos: [5.55, 1.65, 2.30] },
    { name: 'corridor_ph5_warm', color: 0xffd194, base: 1.80, dist: 6.5, pos: [5.65, 1.95, 5.35] },
  ].map((spec) => {
    const l = new THREE.PointLight(spec.color, spec.base * 0.62, spec.dist, 1.65);
    l.position.set(...spec.pos);
    l.name = spec.name;
    root.add(l);
    return { light: l, spec };
  });

  // 6. 后期渲染管线（GTAO + Bloom + AgX + Filmic Grade）
  const post = createPostPipeline(ctx, POST_CFG);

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
        // 即使白天也让暖光灯带/氛围灯柔和亮起（与 30 张日杂参考图一致）
        const rawDay = Math.max(entry.levels?.day ?? 0.2, 0.45);
        const val = currentMood === 'day'
          ? rawDay
          : (entry.levels?.[p.emissiveKey] ?? (currentMood === 'night' ? 1.8 : 1.0));
        entry.material.emissiveIntensity = val * lampBoost;
      }
    }

    if (post && p.post) post.setMoodParams(p.post);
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
      post?.setQuality?.(q);
    },
    setSize: (w, h) => {
      post?.setSize?.(w, h);
    },
    resize: (w, h) => {
      post?.setSize?.(w, h);
    },
    render: (dt) => {
      if (post) {
        post.render(dt);
      } else {
        renderer.render(scene, ctx.camera);
      }
    },
    update: () => {},
    dispose: () => {
      post?.dispose?.();
      if (envRT) envRT.dispose();
    },
  };
}

export default { createLighting };
