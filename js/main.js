import * as THREE from 'three';
import { detectMobile, getDefaultQuality } from './engine/quality.js';
import { createRenderer, applyRendererQuality, resizeViewport } from './engine/renderer.js';
import { createContext } from './engine/context.js';
import { createLoop } from './engine/loop.js';
import { registerHomeMaterials } from './materials/homeMaterials.js';

const errorOverlay = document.getElementById('error-overlay');
const reportedErrors = new Set();

function reportError(source, err) {
  const msg = err instanceof Error ? err.message : String(err);
  const key = `${source}:${msg}`;
  if (reportedErrors.has(key)) return;
  reportedErrors.add(key);

  console.error(`[${source}]`, err);
  if (!errorOverlay) return;
  errorOverlay.classList.add('has-errors');
  const item = document.createElement('div');
  item.className = 'err-item';
  const strong = document.createElement('strong');
  strong.textContent = `[${source}]`;
  const text = document.createTextNode(' ' + msg);
  item.appendChild(strong);
  item.appendChild(text);
  errorOverlay.appendChild(item);
}

async function safeImport(path, label) {
  try {
    return await import(path);
  } catch (err) {
    reportError(label || path, err);
    return null;
  }
}

async function boot() {
  const appEl = document.getElementById('app');
  const canvas = document.getElementById('scene-canvas');
  if (!appEl || !canvas) {
    reportError('boot', new Error('Missing #app or #scene-canvas'));
    return;
  }

  const isMobile = detectMobile();
  const quality = getDefaultQuality(isMobile);

  const renderer = createRenderer(canvas, { quality, isMobile });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9e3d7);

  const camera = new THREE.PerspectiveCamera(
    isMobile ? 74 : 60,
    (appEl.clientWidth || window.innerWidth) / Math.max(1, appEl.clientHeight || window.innerHeight),
    0.05,
    80
  );
  // 初始机位：全屋鸟瞰，一眼看清三室两厅全布局
  camera.position.set(5.15, 13.6, 13.8);
  camera.lookAt(5.15, 0.5, 5.15);
  resizeViewport(renderer, camera, appEl, null);

  const ctx = createContext({
    renderer,
    scene,
    camera,
    canvas,
    quality,
    isMobile,
    reportError,
  });

  // 全屋默认开启顶面自动隐藏（鸟瞰俯视 y > 3.1m 时自动隐去天花板方便看清全屋）
  ctx.state.showCeiling = true;
  ctx.state.mood = 'day';
  ctx.state.wallScheme = 'A';

  const loop = createLoop(ctx);
  let lighting = null;
  let ui = null;

  const loaderMod = await safeImport('./ui/loader.js', 'ui/loader');
  const setProgress = (p, text) => {
    try { loaderMod?.setProgress?.(p, text); } catch (_) {}
  };
  setProgress(0.06, '初始化全屋渲染引擎...');

  // 1. UV + Palette + Materials (39 bedroom + 13 whole-home PBR materials)
  const uvMod = await safeImport('./materials/uv.js', 'materials/uv');
  if (uvMod?.boxUV) ctx.setUVImpl(uvMod.boxUV);

  const paletteMod = await safeImport('./config/palette.js', 'config/palette');
  if (paletteMod) ctx.config.palette = paletteMod.default || paletteMod.PALETTE || paletteMod;

  setProgress(0.16, '生成全屋 PBR 材质库...');
  const matLibMod = await safeImport('./materials/library.js', 'materials/library');
  if (matLibMod?.createMaterialLibrary) {
    ctx.lib = await matLibMod.createMaterialLibrary(ctx);
    registerHomeMaterials(ctx);
  }

  // Whole-home room dimensions for roam bounds & UI
  const roomCfgMod = await safeImport('./config/room.js', 'config/room');
  const baseRoom = roomCfgMod ? (roomCfgMod.ROOM || roomCfgMod.default || roomCfgMod) : {};
  ctx.config.room = {
    ...baseRoom,
    width: 10.27,
    depth: 10.15,
    height: 2.75,
    isWholeHome: true,
  };

  // 2. 全屋建筑硬装结构（DeepSeek 施工）
  setProgress(0.28, '搭建全屋建筑墙体与吊顶...');
  const shellMod = await safeImport('./home/shell.js', 'home/shell');
  if (shellMod?.buildHomeShell) {
    try { shellMod.buildHomeShell(ctx); } catch (e) { reportError('home/shell', e); }
  }

  // 3. 完整复刻已定稿「我的房间 V3.4」（原点 0..2.77, 0..4.35 零误差贴合）
  setProgress(0.40, '装入已定稿「我的房间」...');
  const cwCfgMod = await safeImport('./config/casework.js', 'config/casework');
  if (cwCfgMod) ctx.config.casework = cwCfgMod.caseworkConfig || cwCfgMod.default || cwCfgMod;
  const softCfgMod = await safeImport('./config/soft.js', 'config/soft');
  if (softCfgMod) ctx.config.soft = softCfgMod.SOFT || softCfgMod.default || softCfgMod;

  const cwMod = await safeImport('./furniture/casework/index.js', 'myroom/casework');
  if (cwMod?.buildCasework) {
    try { cwMod.buildCasework(ctx); } catch (e) { reportError('myroom/casework', e); }
  }
  const softMod = await safeImport('./furniture/soft/index.js', 'myroom/soft');
  if (softMod?.buildSoft) {
    try { softMod.buildSoft(ctx); } catch (e) { reportError('myroom/soft', e); }
  }

  // 4. 全屋其余空间（DeepSeek 严格按设计蓝图施工）
  const homeBuilders = [
    ['./home/livingAndDining.js', 'buildLivingAndDining', 0.54, '布置客厅、玄关、餐厅与生活阳台...'],
    ['./home/kitchen.js', 'buildKitchen', 0.64, '布置灰湖蓝重度做饭厨房...'],
    ['./home/masterSuite.js', 'buildMasterSuite', 0.74, '布置主卧套房与阅读衣帽区...'],
    ['./home/secondBedroom.js', 'buildSecondBedroom', 0.82, '布置老人房（次卧二）适老设施...'],
    ['./home/bathrooms.js', 'buildBathrooms', 0.88, '布置干湿分离公卫与主卫...'],
  ];

  for (const [path, fnName, prog, label] of homeBuilders) {
    setProgress(prog, label);
    const mod = await safeImport(path, path);
    const fn = mod && (mod[fnName] || mod.default);
    if (typeof fn === 'function') {
      try {
        const res = fn(ctx);
        if (res && res.isObject3D && !res.parent) scene.add(res);
      } catch (e) {
        reportError(path, e);
      }
    }
  }

  // 5. 全屋光影系统（带版本参数防 Safari 缓存旧脚本 + 兜底光源）
  setProgress(0.92, '调试全屋光影与夜间起夜灯...');
  const lightMod = await safeImport('./lighting/homeLighting.js?v=3', 'lighting/homeLighting');
  if (lightMod?.createLighting) {
    try {
      lighting = await lightMod.createLighting(ctx);
      loop.setLighting(lighting);
    } catch (err) {
      reportError('lighting/homeLighting', err);
    }
  }
  if (!lighting) {
    scene.add(new THREE.AmbientLight(0xfff8ee, 0.9));
    const hemi = new THREE.HemisphereLight(0xf7f9ff, 0x9b7a58, 1.1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.4);
    sun.position.set(7.5, 13.5, -5.5);
    scene.add(sun);
  }

  // 6. 机位与交互 UI
  const camCfgMod = await safeImport('./config/cameras.js', 'config/cameras');
  if (camCfgMod) ctx.config.cameras = camCfgMod.CAMERAS || camCfgMod.default || camCfgMod;

  const uiMod = await safeImport('./ui/index.js', 'ui');
  if (uiMod?.createUI) {
    ui = await uiMod.createUI(ctx);
    loop.setUI(ui);
  }

  // 鸟瞰俯视自动隐藏顶面，进入室内视角时按开关显示顶面（方便看客厅金柚木吊顶）
  ctx.onFrame(() => {
    if (ctx.ceiling) {
      ctx.ceiling.visible = Boolean(ctx.state.showCeiling) && camera.position.y < 3.05;
    }
  });

  ctx.on('quality', (q) => {
    applyRendererQuality(renderer, q, ctx.isMobile);
    lighting?.setQuality?.(q);
    resizeViewport(renderer, camera, appEl, lighting);
  });

  const onResize = () => resizeViewport(renderer, camera, appEl, lighting);
  window.addEventListener('resize', onResize);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(onResize);
    ro.observe(appEl);
  }
  onResize();

  setProgress(1.0, '全屋初稿就绪');
  loop.start();
  window.__APP__ = { ctx, lighting, ui, loop };
}

window.addEventListener('error', (e) => reportError('window', e.error || e.message));
window.addEventListener('unhandledrejection', (e) => reportError('promise', e.reason));
boot().catch((err) => reportError('boot', err));
