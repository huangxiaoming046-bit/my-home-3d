import * as THREE from 'three';
import { detectMobile, getDefaultQuality } from './engine/quality.js';
import { createRenderer, applyRendererQuality, resizeViewport } from './engine/renderer.js';
import { createContext } from './engine/context.js';
import { createLoop } from './engine/loop.js';
import { registerHomeMaterials } from './materials/homeMaterials.js';

const VER = 'v8';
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
    return await import(`${path}?${VER}`);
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
  scene.background = new THREE.Color(0xece6da);

  const camera = new THREE.PerspectiveCamera(
    isMobile ? 74 : 60,
    (appEl.clientWidth || window.innerWidth) / Math.max(1, appEl.clientHeight || window.innerHeight),
    0.05,
    80
  );
  // 初始机位：方案C3 客厅全景（原木回字吊顶、满墙书架电视墙、燕麦实木沙发、竖格栅半隔断与双柱垛阳光阳台）
  camera.position.set(4.62, 1.44, 5.20);
  camera.lookAt(4.88, 1.15, 1.40);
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
  setProgress(0.06, '初始化渲染引擎...');

  // 1. UV + Palette + Materials (39 bedroom + 17 Japandi whole-home PBR materials)
  const uvMod = await safeImport('./materials/uv.js', 'materials/uv');
  if (uvMod?.boxUV) ctx.setUVImpl(uvMod.boxUV);

  const paletteMod = await safeImport('./config/palette.js', 'config/palette');
  if (paletteMod) ctx.config.palette = paletteMod.default || paletteMod.PALETTE || paletteMod;

  setProgress(0.18, '生成日式+北欧 PBR 材质库...');
  const matLibMod = await safeImport('./materials/library.js', 'materials/library');
  if (matLibMod?.createMaterialLibrary) {
    ctx.lib = await matLibMod.createMaterialLibrary(ctx);
    registerHomeMaterials(ctx);
  }

  const roomCfgMod = await safeImport('./config/room.js', 'config/room');
  const baseRoom = roomCfgMod ? (roomCfgMod.ROOM || roomCfgMod.default || roomCfgMod) : {};
  ctx.config.room = {
    ...baseRoom,
    width: 10.27,
    depth: 10.15,
    height: 2.75,
    isWholeHome: true,
  };

  // 2. V3 精确建筑骨架（严格按用户确图 V3 墙体、柱垛、门洞、回字原木边吊与北窗横百叶）
  setProgress(0.32, '搭建 V3 精确房屋结构与回字原木吊顶...');
  const shellMod = await safeImport('./home/shell.js', 'home/shell');
  if (shellMod?.buildHomeShell) {
    try { shellMod.buildHomeShell(ctx); } catch (e) { reportError('home/shell', e); }
  }

  // 3. 已定稿「我的房间 V3.4」（原点 0..2.77, 0..4.35 无缝嵌合）
  setProgress(0.46, '载入已定稿「我的房间」...');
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

  // 4. Helium 精建「玄关 + 走廊端景干区」与「客厅日式+北欧核心家具」
  const heroModules = [
    ['./home/foyerAndCorridor.js', 'buildFoyerAndCorridor', 0.64, '精建入户玄关、落尘区与走廊端景干区...'],
    ['./home/livingRoom.js', 'buildLivingRoom', 0.80, '精建客厅实木美背沙发、格栅电视柜与北欧灯具...'],
  ];

  for (const [path, fnName, prog, label] of heroModules) {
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

  // 5. 光影系统（手机 iOS Safari & 桌面双端稳定）
  setProgress(0.90, '调试隐藏灯带、百叶日照与晚间暖光...');
  const lightMod = await safeImport('./lighting/homeLighting.js', 'lighting/homeLighting');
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
    scene.add(new THREE.HemisphereLight(0xf7f9ff, 0x9b7a58, 1.1));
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

  setProgress(1.0, '玄关 + 客厅 精建版就绪');
  loop.start();
  window.__APP__ = { ctx, lighting, ui, loop };
}

window.addEventListener('error', (e) => reportError('window', e.error || e.message));
window.addEventListener('unhandledrejection', (e) => reportError('promise', e.reason));
boot().catch((err) => reportError('boot', err));
