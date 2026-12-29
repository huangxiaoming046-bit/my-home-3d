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
  // 默认「日间自然光」：午后斜阳穿百叶 + 隐藏洗顶灯槽柔光补亮，玄关/走廊同样明亮通透
  day: {
    bg: 0xe6dfd2,
    exposure: 1.12,
    envIntensity: 0.56,
    ambientIntensity: 0.14,
    ambientColor: 0xfff5e6,
    sunColor: 0xffecd4,
    sunIntensity: 4.3,
    sunPos: [3.8, 4.3, -5.2],
    hemiSky: 0xe2ecfc,
    hemiGround: 0x764f2a,
    hemiIntensity: 0.68,
    lampMult: 0.72,
    emissiveKey: 'day',
    post: { bloomStrength: 0.14, bloomRadius: 0.50, bloomThreshold: 1.10, vignette: 0.09, saturation: 1.07 },
  },
  dusk: {
    bg: 0xc9ab8b,
    exposure: 1.10,
    envIntensity: 0.36,
    ambientIntensity: 0.09,
    ambientColor: 0xffe0bc,
    sunColor: 0xffa458,
    sunIntensity: 3.0,
    sunPos: [8.8, 2.7, -4.6],
    hemiSky: 0xffd5a8,
    hemiGround: 0x624022,
    hemiIntensity: 0.46,
    lampMult: 1.65,
    emissiveKey: 'dusk',
    post: { bloomStrength: 0.22, bloomRadius: 0.56, bloomThreshold: 0.98, vignette: 0.12, saturation: 1.09 },
  },
  // 「晚间居家照明」：无主灯隐藏灯槽 + 深防眩微孔全开，保持正常居家明亮通透度，绝不发暗！
  night: {
    bg: 0x11151f,
    exposure: 1.12,
    envIntensity: 0.24,
    ambientIntensity: 0.11,
    ambientColor: 0xffe6c6,
    sunColor: 0x5c7db8,
    sunIntensity: 0.18,
    sunPos: [4.5, 8.5, -5.5],
    hemiSky: 0xffe2ba,
    hemiGround: 0x6c4829,
    hemiIntensity: 0.48,
    lampMult: 2.65,
    emissiveKey: 'night',
    post: { bloomStrength: 0.24, bloomRadius: 0.60, bloomThreshold: 0.94, vignette: 0.12, saturation: 1.07 },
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

  // 5. 4 组 3000K 隐藏建筑漫反射光源（见光不见灯 + 正常居家均匀亮度，iOS Safari 100% 稳定）
  const roomLights = [
    { name: 'living_cove_main', color: 0xffdfae, base: 3.15, dist: 10.0, pos: [4.80, 2.48, 2.55] },
    { name: 'foyer_concealed_wash', color: 0xffdca6, base: 2.65, dist: 8.2, pos: [2.75, 2.30, 5.38] },
    { name: 'tv_wall_and_nook_wash', color: 0xffdfa9, base: 2.45, dist: 8.2, pos: [5.65, 1.88, 2.75] },
    { name: 'transition_corridor_wash', color: 0xffddaa, base: 2.85, dist: 9.6, pos: [6.45, 2.38, 5.55] },
  ].map((spec) => {
    const l = new THREE.PointLight(spec.color, spec.base * 0.72, spec.dist, 1.35);
    l.position.set(...spec.pos);
    l.name = spec.name;
    root.add(l);
    return { light: l, spec };
  });

  // 6. 后期渲染管线（GTAO + Bloom + AgX + Filmic Grade）
  const post = createPostPipeline(ctx, POST_CFG);

  let currentMood = ctx.state.mood || 'day';
  let lampBoost = ctx.state.lightIntensity ?? ctx.state.lampBoost ?? 1.0;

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
        // 严格按各隐藏灯槽/微孔自身克制级别调光，保证「见光不见灯」不刺眼
        const fallback = currentMood === 'night' ? 1.7 : (currentMood === 'dusk' ? 1.0 : 0.25);
        const val = entry.levels?.[p.emissiveKey] ?? fallback;
        entry.material.emissiveIntensity = val * lampBoost;
      }
    }

    if (post && p.post) post.setMoodParams(p.post);
  }

  ctx.on('mood', (m) => applyMood(m));
  const onIntensity = (b) => {
    lampBoost = Number(b ?? 1.0);
    applyMood(currentMood);
  };
  ctx.on('lampBoost', onIntensity);
  ctx.on('lightIntensity', onIntensity);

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
