import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

// ============================================================
// Procedural Japandi Artwork CanvasTextures
// ============================================================

function createMistyForestTexture() {
  if (typeof document === 'undefined') return null;
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');

  // Cream cotton-rag mat background
  c.fillStyle = '#f2ece0';
  c.fillRect(0, 0, W, H);

  // Subtle paper fiber grain on mat
  c.fillStyle = 'rgba(130, 118, 96, 0.03)';
  for (let i = 0; i < 650; i++) {
    const px = (i * 73) % W;
    const py = (i * 197 + Math.floor(i / 7) * 19) % H;
    c.fillRect(px, py, 2, 1);
  }

  // Inner recessed artwork opening
  const padX = 56;
  const padY = 58;
  const aw = W - padX * 2;
  const ah = H - padY * 2;

  // Fine mat shadow bevel line
  c.strokeStyle = 'rgba(105, 92, 74, 0.25)';
  c.lineWidth = 2;
  c.strokeRect(padX - 1, padY - 1, aw + 2, ah + 2);

  c.save();
  c.beginPath();
  c.rect(padX, padY, aw, ah);
  c.clip();

  // Warm beige morning sky gradient
  const sky = c.createLinearGradient(0, padY, 0, padY + ah);
  sky.addColorStop(0.0, '#ede5d4');
  sky.addColorStop(0.45, '#e3dac8');
  sky.addColorStop(0.75, '#d8d0be');
  sky.addColorStop(1.0, '#c8c2b2');
  c.fillStyle = sky;
  c.fillRect(padX, padY, aw, ah);

  // Distant soft sun glow in mist
  const sun = c.createRadialGradient(
    padX + aw * 0.68,
    padY + ah * 0.28,
    8,
    padX + aw * 0.68,
    padY + ah * 0.28,
    aw * 0.42
  );
  sun.addColorStop(0, 'rgba(255, 248, 232, 0.65)');
  sun.addColorStop(1, 'rgba(255, 248, 232, 0)');
  c.fillStyle = sun;
  c.fillRect(padX, padY, aw, ah);

  // Layered sumi-e misty mountain ridges
  const drawRidge = (baseY, amp, freq, phase, color) => {
    c.beginPath();
    c.moveTo(padX, padY + ah);
    for (let x = 0; x <= aw; x += 6) {
      const t = x / aw;
      const y =
        padY +
        baseY +
        Math.sin(t * Math.PI * freq + phase) * amp +
        Math.sin(t * Math.PI * (freq * 2.1) + phase * 1.7) * (amp * 0.35);
      c.lineTo(padX + x, y);
    }
    c.lineTo(padX + aw, padY + ah);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  };

  drawRidge(ah * 0.46, 26, 1.8, 0.4, 'rgba(176, 171, 155, 0.55)');
  drawRidge(ah * 0.58, 22, 2.2, 2.1, 'rgba(136, 134, 120, 0.62)');
  drawRidge(ah * 0.72, 18, 1.6, 4.0, 'rgba(96, 98, 86, 0.72)');

  // Soft mist veil bands
  const mist = c.createLinearGradient(0, padY + ah * 0.42, 0, padY + ah * 0.85);
  mist.addColorStop(0, 'rgba(240, 234, 221, 0)');
  mist.addColorStop(0.5, 'rgba(240, 234, 221, 0.42)');
  mist.addColorStop(1, 'rgba(240, 234, 221, 0.12)');
  c.fillStyle = mist;
  c.fillRect(padX, padY + ah * 0.42, aw, ah * 0.45);

  // Delicate Japanese ink pines (varying distance & opacity)
  const drawPine = (tx, baseY, height, width, alpha, sway = 0) => {
    c.save();
    c.globalAlpha = alpha;
    // Slender trunk
    c.strokeStyle = '#33362e';
    c.lineWidth = Math.max(1.2, width * 0.08);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(tx, baseY);
    c.quadraticCurveTo(tx + sway * 0.5, baseY - height * 0.55, tx + sway, baseY - height);
    c.stroke();

    // Soft horizontal layered pine needle tiers
    const tiers = Math.floor(5 + height / 28);
    for (let i = 0; i < tiers; i++) {
      const f = i / tiers;
      const ty = baseY - height * (0.28 + f * 0.72);
      const tcx = tx + sway * (0.28 + f * 0.72);
      const tw = width * (1.0 - f * 0.72) * (0.8 + ((i * 37) % 10) * 0.03);
      c.fillStyle = '#3b4036';
      c.beginPath();
      c.ellipse(tcx - tw * 0.12, ty, tw * 0.55, 4.5 + (1 - f) * 4, -0.05, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(tcx + tw * 0.16, ty + 2, tw * 0.45, 3.8 + (1 - f) * 3.2, 0.06, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  };

  // Far misty pines
  drawPine(padX + aw * 0.18, padY + ah * 0.68, 92, 34, 0.35, -3);
  drawPine(padX + aw * 0.25, padY + ah * 0.70, 74, 28, 0.28, 4);
  drawPine(padX + aw * 0.76, padY + ah * 0.66, 86, 30, 0.32, 2);

  // Midground pines
  drawPine(padX + aw * 0.34, padY + ah * 0.80, 128, 46, 0.62, -5);
  drawPine(padX + aw * 0.84, padY + ah * 0.84, 118, 44, 0.58, 3);

  // Foreground hero pines framing the left mist
  drawPine(padX + aw * 0.12, padY + ah * 0.96, 178, 62, 0.88, 6);
  drawPine(padX + aw * 0.27, padY + ah * 0.95, 142, 48, 0.76, -4);

  // Low foreground mist ribbon
  const fgMist = c.createLinearGradient(0, padY + ah * 0.78, 0, padY + ah);
  fgMist.addColorStop(0, 'rgba(232, 226, 212, 0)');
  fgMist.addColorStop(1, 'rgba(232, 226, 212, 0.65)');
  c.fillStyle = fgMist;
  c.fillRect(padX, padY + ah * 0.78, aw, ah * 0.22);

  // Tiny muted vermilion artist seal (hanko)
  c.fillStyle = 'rgba(170, 68, 48, 0.78)';
  c.fillRect(padX + aw - 28, padY + ah - 32, 13, 18);
  c.strokeStyle = '#f2ece0';
  c.lineWidth = 1.2;
  c.strokeRect(padX + aw - 26, padY + ah - 30, 9, 14);

  c.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBotanicalPrintTexture(variant = 'upper') {
  if (typeof document === 'undefined') return null;
  const W = 512;
  const H = 448;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');

  // Warm archival paper mat
  c.fillStyle = '#f4efe4';
  c.fillRect(0, 0, W, H);

  const padX = 64;
  const padY = 58;
  const aw = W - padX * 2;
  const ah = H - padY * 2;

  // Inner pale warm field
  c.fillStyle = '#ebe4d6';
  c.fillRect(padX, padY, aw, ah);
  c.strokeStyle = 'rgba(110, 96, 78, 0.22)';
  c.lineWidth = 2;
  c.strokeRect(padX, padY, aw, ah);

  c.save();
  c.beginPath();
  c.rect(padX, padY, aw, ah);
  c.clip();

  if (variant === 'upper') {
    // Soft sun-wash circle behind branch
    c.fillStyle = 'rgba(202, 192, 170, 0.42)';
    c.beginPath();
    c.arc(padX + aw * 0.62, padY + ah * 0.36, 74, 0, Math.PI * 2);
    c.fill();

    // Arching eucalyptus/olive stem in soft charcoal ink
    c.strokeStyle = '#3c3e36';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(padX + aw * 0.20, padY + ah * 0.94);
    c.bezierCurveTo(
      padX + aw * 0.32,
      padY + ah * 0.52,
      padX + aw * 0.56,
      padY + ah * 0.34,
      padX + aw * 0.78,
      padY + ah * 0.18
    );
    c.stroke();

    // Secondary twig
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(padX + aw * 0.42, padY + ah * 0.52);
    c.quadraticCurveTo(padX + aw * 0.48, padY + ah * 0.32, padX + aw * 0.45, padY + ah * 0.16);
    c.stroke();

    // Organic ink-wash leaves
    const leaves = [
      [0.30, 0.72, -0.5, 22, 10, '#5a6354', 0.85],
      [0.38, 0.62, 0.45, 26, 12, '#4a5244', 0.88],
      [0.44, 0.48, -0.7, 24, 11, '#68715f', 0.72],
      [0.46, 0.36, 0.35, 22, 10, '#50594a', 0.80],
      [0.45, 0.20, -0.35, 20, 9, '#626b59', 0.76],
      [0.54, 0.40, 0.65, 25, 11, '#444b3e', 0.86],
      [0.62, 0.30, -0.55, 23, 10, '#5c6555', 0.78],
      [0.70, 0.25, 0.42, 21, 9, '#4c5446', 0.84],
      [0.76, 0.19, -0.22, 18, 8, '#66705d', 0.70],
    ];
    for (const [fx, fy, ang, rx, ry, col, alpha] of leaves) {
      c.save();
      c.globalAlpha = alpha;
      c.translate(padX + aw * fx, padY + ah * fy);
      c.rotate(ang);
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  } else {
    // Lower print: minimalist leaning meadow grass + organic wabi-sabi stone wash
    c.fillStyle = 'rgba(150, 146, 134, 0.34)';
    c.beginPath();
    c.ellipse(padX + aw * 0.48, padY + ah * 0.82, 118, 28, -0.04, 0, Math.PI * 2);
    c.fill();

    // Tall graceful reeds
    const stems = [
      [0.44, 0.86, 0.36, 0.50, 0.24, 0.22, 2.4, '#3a3b34'],
      [0.48, 0.88, 0.52, 0.46, 0.66, 0.18, 2.8, '#2f322c'],
      [0.54, 0.86, 0.64, 0.54, 0.78, 0.34, 2.0, '#555b4e'],
      [0.40, 0.88, 0.28, 0.64, 0.22, 0.48, 1.8, '#6a6f62'],
    ];
    for (const [x0, y0, x1, y1, x2, y2, lw, col] of stems) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(padX + aw * x0, padY + ah * y0);
      c.quadraticCurveTo(padX + aw * x1, padY + ah * y1, padX + aw * x2, padY + ah * y2);
      c.stroke();
    }

    // Minimalist ink berry/bud ovals along main stems
    const buds = [
      [0.24, 0.22, 10, 5, -0.8],
      [0.30, 0.34, 12, 5.5, -0.4],
      [0.66, 0.18, 11, 5, 0.7],
      [0.60, 0.30, 12, 5.5, 0.3],
      [0.78, 0.34, 10, 4.5, 0.9],
      [0.52, 0.52, 11, 5, -0.3],
    ];
    c.fillStyle = '#474f42';
    for (const [bx, by, rx, ry, ang] of buds) {
      c.save();
      c.translate(padX + aw * bx, padY + ah * by);
      c.rotate(ang);
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  // Tiny muted terracotta seal
  c.fillStyle = 'rgba(170, 68, 48, 0.72)';
  c.fillRect(padX + aw - 26, padY + ah - 28, 10, 14);

  c.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================
// Helper: Build turned Lathe mesh and assign material
// ============================================================

function makeLatheMesh(ctx, matKey, points2D, radialSegs, opts = {}) {
  const vecs = points2D.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const geo = new THREE.LatheGeometry(vecs, radialSegs);
  geo.computeVertexNormals();
  const mat = opts.material || ctx.mat(matKey);
  const mesh = new THREE.Mesh(geo, mat);
  if (opts.pos) mesh.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
  if (opts.rot) mesh.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  mesh.castShadow = opts.castShadow !== undefined ? opts.castShadow : true;
  mesh.receiveShadow = opts.receiveShadow !== undefined ? opts.receiveShadow : true;
  if (opts.name) mesh.name = opts.name;
  return mesh;
}

function makeTubeMesh(ctx, matKey, points3D, radius, tubularSegs = 20, radialSegs = 10, opts = {}) {
  const vecs = points3D.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const curve = new THREE.CatmullRomCurve3(vecs);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
  const mat = opts.material || ctx.mat(matKey);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = opts.castShadow !== undefined ? opts.castShadow : true;
  mesh.receiveShadow = opts.receiveShadow !== undefined ? opts.receiveShadow : true;
  if (opts.name) mesh.name = opts.name;
  return mesh;
}

// Helper for crisp non-shadow-casting glass panes
function addGlassPane(parent, ctx, matKey, w, h, d, pos, name) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, ctx.mat(matKey));
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

// Helper to create Japanese oat-linen slipper pair member
function addSlipper(batch, cx, zToe, yaw = 0) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const toWorld = (lx, lz) => [cx + lx * cos + lz * sin, zToe - lx * sin + lz * cos];

  // Contoured dark walnut thin sole (0.095m wide x 0.245m long)
  batch.addBox('wood_teak_brown', 0.094, 0.011, 0.240, {
    pos: [cx, 0.006, zToe],
    rot: [0, yaw, 0],
    radius: 0.005,
  });
  // Cushioned oat-linen insole footbed
  batch.addBox('fabric_linen_oat', 0.088, 0.014, 0.228, {
    pos: [cx, 0.017, zToe],
    rot: [0, yaw, 0],
    radius: 0.006,
  });
  // Arched linen upper vamp band (towards south +z toe)
  const [vx, vz] = toWorld(0, 0.032);
  batch.addBox('fabric_linen_oat', 0.090, 0.036, 0.095, {
    pos: [vx, 0.038, vz],
    rot: [0, yaw, 0],
    radius: 0.016,
  });
  // Slightly softer rounded toe mound
  const [tx, tz] = toWorld(0, 0.075);
  batch.addSphere('fabric_linen_oat', 0.044, 14, 10, {
    pos: [tx, 0.029, tz],
    rot: [0, yaw, 0],
    scale: [0.98, 0.56, 0.85],
  });
}

// ============================================================
// Main Builder
// ============================================================

export function buildFoyerAndCorridor(ctx) {
  const root = new THREE.Group();
  root.name = 'FoyerAndCorridor';

  const batch = new GeometryBatcher(ctx);

  // ==========================================================
  // 1. DARK WALNUT FRONT ENTRY DOOR (Expanded exact PDF foyer!)
  //    x = 1.45, z: 4.92..5.96, y: 0..2.12
  // ==========================================================
  {
    const dx = 1.45;
    const zMin = 4.92;
    const zMax = 5.96;
    const zMid = (zMin + zMax) * 0.5; // 5.44
    const doorW = zMax - zMin; // 1.04
    const doorH = 2.12;
    const leafThick = 0.056;

    // Low chamfered stone threshold sill (zero-trip bevel)
    batch.addBox('stone_misty_gray', 0.118, 0.015, doorW, {
      pos: [dx, 0.0075, zMid],
      radius: 0.004,
      grain: 'z',
    });

    // Crisp off-white architectural door casing & jamb liners
    // Interior jamb box lining (x: 1.80..1.90)
    batch.addBox('ceramic_white', 0.102, doorH, 0.036, {
      pos: [dx, doorH * 0.5, zMin + 0.018],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('ceramic_white', 0.102, doorH, 0.036, {
      pos: [dx, doorH * 0.5, zMax - 0.018],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('ceramic_white', 0.102, 0.036, doorW, {
      pos: [dx, doorH - 0.018, zMid],
      radius: 0.003,
      grain: 'z',
    });

    // Stepped outer architrave trim (both East interior and West faces)
    const archW = 0.068;
    const archH = doorH + archW;
    for (const faceX of [dx + 0.057, dx - 0.057]) {
      batch.addBox('wall_paint', 0.016, archH, archW, {
        pos: [faceX, archH * 0.5, zMin - archW * 0.5 + 0.020],
        radius: 0.003,
        grain: 'y',
      });
      batch.addBox('wall_paint', 0.016, archH, archW, {
        pos: [faceX, archH * 0.5, zMax + archW * 0.5 - 0.020],
        radius: 0.003,
        grain: 'y',
      });
      batch.addBox('wall_paint', 0.016, archW, doorW + archW * 2 - 0.04, {
        pos: [faceX, doorH + archW * 0.5 - 0.006, zMid],
        radius: 0.003,
        grain: 'z',
      });
    }

    // Solid Walnut Door Leaf (z: 5.056..5.914, y: 0.016..2.084)
    const lz0 = zMin + 0.036; // 5.056
    const lz1 = zMax - 0.036; // 5.914
    const ly0 = 0.016;
    const ly1 = 2.084;
    const lh = ly1 - ly0; // 2.068
    const lMidY = (ly0 + ly1) * 0.5;

    // Slim frosted glass sidelight strip (width 0.14m at z: 5.754..5.894)
    const gW = 0.14;
    const gz0 = 5.754;
    const gz1 = gz0 + gW; // 5.894
    const gzMid = (gz0 + gz1) * 0.5;
    const gy0 = 0.18;
    const gy1 = 1.92;
    const gh = gy1 - gy0;

    // Outer hinge stile (narrow walnut border beyond glass: 5.894..5.914)
    batch.addBox('wood_teak_brown', leafThick, lh, lz1 - gz1, {
      pos: [dx, lMidY, (gz1 + lz1) * 0.5],
      radius: 0.003,
      grain: 'y',
    });
    // Top & bottom walnut rails over sidelight
    batch.addBox('wood_teak_brown', leafThick, gy0 - ly0, gW, {
      pos: [dx, (ly0 + gy0) * 0.5, gzMid],
      radius: 0.003,
      grain: 'z',
    });
    batch.addBox('wood_teak_brown', leafThick, ly1 - gy1, gW, {
      pos: [dx, (gy1 + ly1) * 0.5, gzMid],
      radius: 0.003,
      grain: 'z',
    });
    // Two slender horizontal glazing muntin bars on sidelight
    for (const my of [0.76, 1.34]) {
      batch.addBox('wood_teak_brown', 0.030, 0.020, gW, {
        pos: [dx, my, gzMid],
        radius: 0.002,
        grain: 'z',
      });
    }
    // Frosted fluted glass sidelight pane (no shadow casting!)
    addGlassPane(root, ctx, 'glass_fluted', 0.012, gh, gW - 0.006, [dx, (gy0 + gy1) * 0.5, gzMid], 'entry_sidelight_glass');

    // Center mullion stile separating panel & glass (z: 5.696..5.754)
    batch.addBox('wood_teak_brown', leafThick, lh, 0.058, {
      pos: [dx, lMidY, 5.725],
      radius: 0.003,
      grain: 'y',
    });

    // Main Walnut Frame-and-Panel Section (z: 5.056..5.696, width 0.64)
    // Lock stile (spans cleanly from lz0=4.956 to 5.164 -> width 0.208, center 5.060)
    batch.addBox('wood_teak_brown', leafThick, lh, 5.164 - lz0, {
      pos: [dx, lMidY, (lz0 + 5.164) * 0.5],
      radius: 0.004,
      grain: 'y',
    });
    // Inner panel stile (z: 5.596..5.696)
    batch.addBox('wood_teak_brown', leafThick, lh, 0.100, {
      pos: [dx, lMidY, 5.646],
      radius: 0.004,
      grain: 'y',
    });
    // Bottom kick rail (y: 0.016..0.24)
    batch.addBox('wood_teak_brown', leafThick, 0.224, 0.432, {
      pos: [dx, 0.128, 5.380],
      radius: 0.004,
      grain: 'z',
    });
    // Top rail (y: 1.88..2.084)
    batch.addBox('wood_teak_brown', leafThick, 0.204, 0.432, {
      pos: [dx, 1.982, 5.380],
      radius: 0.004,
      grain: 'z',
    });

    // Tall vertical recessed center panel (z: 5.164..5.596, y: 0.24..1.88)
    const pW = 0.432;
    const pH = 1.64;
    const pMidZ = 5.380;
    const pMidY = 1.06;
    batch.addBox('wood_teak_brown', 0.030, pH, pW, {
      pos: [dx, pMidY, pMidZ],
      radius: 0.003,
      grain: 'y',
    });
    // Raised bolection trim molding around recess on both East & West faces
    for (const sgn of [-1, 1]) {
      const mx = dx + sgn * 0.020;
      batch.addBox('wood_teak_brown', 0.012, 0.022, pW, {
        pos: [mx, 0.251, pMidZ],
        radius: 0.003,
        grain: 'z',
      });
      batch.addBox('wood_teak_brown', 0.012, 0.022, pW, {
        pos: [mx, 1.869, pMidZ],
        radius: 0.003,
        grain: 'z',
      });
      batch.addBox('wood_teak_brown', 0.012, pH, 0.022, {
        pos: [mx, pMidY, 5.175],
        radius: 0.003,
        grain: 'y',
      });
      batch.addBox('wood_teak_brown', 0.012, pH, 0.022, {
        pos: [mx, pMidY, 5.585],
        radius: 0.003,
        grain: 'y',
      });
      // Subtle slender vertical fluted centerpiece molding inside recessed panel
      batch.addBox('wood_teak_brown', 0.008, pH - 0.16, 0.018, {
        pos: [dx + sgn * 0.016, pMidY, pMidZ],
        radius: 0.003,
        grain: 'y',
      });
    }

    // Matte Black Smart Keypad Lock + Horizontal Lever Handle (lock stile z=5.110)
    const lockZ = 5.110;
    const lockY = 1.03;
    // Interior escutcheon body (East face +x)
    batch.addBox('metal_black', 0.024, 0.34, 0.072, {
      pos: [dx + 0.038, lockY, lockZ],
      radius: 0.009,
      grain: 'y',
    });
    // Exterior slim keypad body (West face -x)
    batch.addBox('metal_black', 0.022, 0.33, 0.068, {
      pos: [dx - 0.036, lockY, lockZ],
      radius: 0.008,
      grain: 'y',
    });
    // Keypad subtle chrome dot matrix (exterior + interior quick status buttons)
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        if (r === 3 && col === 0) continue;
        if (r === 3 && col === 2) continue;
        batch.addSphere('metal_chrome', 0.0028, 8, 6, {
          pos: [dx - 0.048, lockY + 0.115 - r * 0.021, lockZ - 0.016 + col * 0.016],
        });
      }
    }
    // Interior horizontal lever handle + return tip + spindle rosette
    batch.addCylinder('metal_black', 0.020, 0.020, 0.024, 14, {
      pos: [dx + 0.052, lockY - 0.03, lockZ - 0.002],
      rot: [0, 0, Math.PI / 2],
    });
    batch.addBox('metal_black', 0.016, 0.022, 0.132, {
      pos: [dx + 0.072, lockY - 0.03, lockZ + 0.056],
      radius: 0.005,
      grain: 'z',
    });
    // Exterior horizontal lever handle
    batch.addCylinder('metal_black', 0.018, 0.018, 0.022, 14, {
      pos: [dx - 0.050, lockY - 0.03, lockZ - 0.002],
      rot: [0, 0, Math.PI / 2],
    });
    batch.addBox('metal_black', 0.016, 0.022, 0.128, {
      pos: [dx - 0.068, lockY - 0.03, lockZ + 0.054],
      radius: 0.005,
      grain: 'z',
    });
    // Thumb-turn deadbolt knob + subtle brass keyhole cap
    batch.addBox('metal_black', 0.024, 0.042, 0.012, {
      pos: [dx + 0.058, lockY + 0.095, lockZ],
      radius: 0.004,
    });
    batch.addCylinder('metal_brass', 0.008, 0.008, 0.006, 12, {
      pos: [dx + 0.051, lockY - 0.12, lockZ],
      rot: [0, 0, Math.PI / 2],
    });

    // 3 Heavy Matte Black Hinges along hinge edge (z = 5.910, x = 1.882)
    for (const hy of [0.30, 1.05, 1.82]) {
      batch.addCylinder('metal_black', 0.0105, 0.0105, 0.105, 12, {
        pos: [dx + 0.033, hy, zMax - 0.036],
      });
      // Finial caps
      batch.addSphere('metal_black', 0.011, 10, 8, {
        pos: [dx + 0.033, hy + 0.054, zMax - 0.036],
      });
      batch.addSphere('metal_black', 0.011, 10, 8, {
        pos: [dx + 0.033, hy - 0.054, zMax - 0.036],
      });
      // Hinge flange plates
      batch.addBox('metal_black', 0.006, 0.092, 0.038, {
        pos: [dx + 0.029, hy, zMax - 0.055],
        radius: 0.002,
      });
    }

    // Overhead Compact Round Walnut-Rimmed Flush Ceiling Light at (2.25, 2.58, 5.36)
    const lx = 2.25;
    const ly = 2.58;
    const lz = 5.36;
    // Recessed ceiling mounting bezel (top base plate)
    batch.addCylinder('wood_teak_brown', 0.218, 0.222, 0.018, 36, {
      pos: [lx, ly + 0.028, lz],
    });
    // Seamless turned walnut outer rim drum (hollow ring via LatheGeometry)
    const rimMesh = makeLatheMesh(
      ctx,
      'wood_teak_brown',
      [
        [0.194, -0.028],
        [0.215, -0.028],
        [0.224, -0.018],
        [0.224, 0.026],
        [0.216, 0.034],
        [0.194, 0.034],
      ],
      40,
      { pos: [lx, ly, lz], name: 'foyer_ceiling_light_rim' }
    );
    root.add(rimMesh);
    // Fine brass inner accent ring
    const brassRing = makeLatheMesh(
      ctx,
      'metal_brass',
      [
        [0.190, -0.029],
        [0.196, -0.029],
        [0.196, -0.014],
        [0.190, -0.014],
      ],
      36,
      { pos: [lx, ly, lz], name: 'foyer_ceiling_light_brass' }
    );
    root.add(brassRing);
    // Warm frosted emissive diffuser disc
    const ceilingDiffMat = new THREE.MeshStandardMaterial({
      color: 0xfff4e0,
      emissive: new THREE.Color(0xffd28e),
      emissiveIntensity: 0.45,
      roughness: 0.38,
    });
    if (ctx.addEmissive) {
      ctx.addEmissive('foyer_ceiling_light', ceilingDiffMat, {
        day: 0.25,
        dusk: 1.0,
        night: 2.0,
      });
    }
    const diffMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.193, 0.190, 0.020, 36),
      ceilingDiffMat
    );
    diffMesh.position.set(lx, ly - 0.016, lz);
    diffMesh.castShadow = false;
    diffMesh.receiveShadow = false;
    diffMesh.name = 'foyer_ceiling_light_diffuser';
    root.add(diffMesh);
  }

  // ==========================================================
  // 2. RECESSED BREATHABLE RATTAN-DOOR FOYER SHOE CABINET (1.34m generous width!)
  //    x: 1.48..2.82, z: 4.40..4.74, y: 0..0.92
  // ==========================================================
  {
    const cx0 = 1.48;
    const cx1 = 2.82;
    const cW = cx1 - cx0; // 1.34
    const cMidX = (cx0 + cx1) * 0.5; // 2.15
    const cz0 = 4.40;
    const cz1 = 4.74;
    const cD = cz1 - cz0; // 0.34
    const cMidZ = (cz0 + cz1) * 0.5; // 4.57
    const legH = 0.18;
    const bodyTop = 0.90;
    const bodyH = bodyTop - legH; // 0.72
    const bodyMidY = (legH + bodyTop) * 0.5; // 0.54
    const sideT = 0.022;

    // 4 Slim Tapered Solid-Wood Legs (y: 0..0.18) + Brass Ferrules + Stretchers
    const legXs = [cx0 + 0.075, cx1 - 0.075];
    const legZs = [cz0 + 0.068, cz1 - 0.068];
    for (const lx of legXs) {
      for (const lz of legZs) {
        batch.addCylinder('wood_golden_teak', 0.020, 0.013, legH - 0.020, 14, {
          pos: [lx, 0.020 + (legH - 0.020) * 0.5, lz],
        });
        batch.addCylinder('metal_brass', 0.0135, 0.012, 0.022, 14, {
          pos: [lx, 0.011, lz],
        });
      }
    }
    // Side leg stretcher rails & rear tie rail (clear front open for slippers!)
    for (const lx of legXs) {
      batch.addBox('wood_golden_teak', 0.018, 0.020, legZs[1] - legZs[0], {
        pos: [lx, 0.11, (legZs[0] + legZs[1]) * 0.5],
        radius: 0.004,
        grain: 'z',
      });
    }
    batch.addBox('wood_golden_teak', legXs[1] - legXs[0], 0.020, 0.018, {
      pos: [cMidX, 0.11, legZs[0]],
      radius: 0.004,
      grain: 'x',
    });

    // Under-cabinet neat props (y: 0..0.15):
    // 2 neat pairs of Japanese oat-linen slippers
    addSlipper(batch, 2.04, 4.585, 0.04);
    addSlipper(batch, 2.155, 4.580, -0.03);
    addSlipper(batch, 2.31, 4.590, 0.02);
    addSlipper(batch, 2.425, 4.585, -0.05);

    // 1 woven rattan storage basket neatly tucked under right side (x=2.63, z=4.56)
    const bx = 2.63;
    const bz = 4.56;
    const bW = 0.22;
    const bD = 0.23;
    const bH = 0.14;
    batch.addBox('rattan_weave', bW, bH, bD, {
      pos: [bx, bH * 0.5, bz],
      radius: 0.012,
      grain: 'x',
    });
    // Dark recessed basket interior cavity top lip illusion
    batch.addBox('wood_teak_brown', bW - 0.028, 0.016, bD - 0.028, {
      pos: [bx, bH - 0.006, bz],
      radius: 0.004,
    });
    // Teak bound rim collar around top of basket
    batch.addBox('wood_golden_teak', bW + 0.008, 0.014, bD + 0.008, {
      pos: [bx, bH - 0.004, bz],
      radius: 0.005,
      grain: 'x',
    });
    // Front leather-tone pull tab
    batch.addBox('wood_teak_brown', 0.046, 0.018, 0.012, {
      pos: [bx, bH * 0.65, bz + bD * 0.5 + 0.005],
      radius: 0.004,
      grain: 'x',
    });
    // Folded oat-linen cloth peeking gently inside basket
    batch.addBox('fabric_linen_oat', 0.14, 0.024, 0.13, {
      pos: [bx - 0.01, bH + 0.004, bz],
      rot: [0, 0.12, 0],
      radius: 0.010,
    });

    // Cabinet Carcass (wood_golden_teak, y: 0.18..0.90)
    // Left & right side panels
    batch.addBox('wood_golden_teak', sideT, bodyH, cD - 0.02, {
      pos: [cx0 + sideT * 0.5, bodyMidY, cMidZ - 0.01],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', sideT, bodyH, cD - 0.02, {
      pos: [cx1 - sideT * 0.5, bodyMidY, cMidZ - 0.01],
      radius: 0.003,
      grain: 'y',
    });
    // Bottom deck panel & back panel
    batch.addBox('wood_golden_teak', cW, 0.024, cD - 0.018, {
      pos: [cMidX, legH + 0.012, cMidZ - 0.009],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wood_teak_brown', cW - sideT * 2, bodyH - 0.024, 0.014, {
      pos: [cMidX, bodyMidY + 0.012, cz0 + 0.008],
      radius: 0.002,
      grain: 'x',
    });
    // Dark recessed interior backing plane behind breathable rattan panels
    batch.addBox('wood_teak_brown', cW - sideT * 2 - 0.006, bodyH - 0.032, cD - 0.056, {
      pos: [cMidX, bodyMidY + 0.010, cMidZ - 0.016],
      radius: 0.002,
      grain: 'x',
    });
    // Beveled overhanging top slab (y: 0.90..0.925)
    batch.addBox('wood_golden_teak', cW + 0.024, 0.025, cD + 0.016, {
      pos: [cMidX, 0.9125, cMidZ + 0.004],
      radius: 0.006,
      grain: 'x',
    });

    // 3 Framed Breathable Rattan-Weave Doors facing South (z = 4.73)
    const innerSpan = cW - sideT * 2; // 0.936
    const doorGap = 0.005;
    const singleW = (innerSpan - doorGap * 2) / 3; // ~0.3087
    const doorBot = legH + 0.024; // 0.204
    const doorTopY = bodyTop - 0.006; // 0.894
    const doorH = doorTopY - doorBot; // 0.690
    const doorMidY = (doorBot + doorTopY) * 0.5;
    const rail = 0.036;
    const doorZ = 4.730;
    const doorThick = 0.022;

    for (let i = 0; i < 3; i++) {
      const dx = cx0 + sideT + singleW * 0.5 + i * (singleW + doorGap);
      // Outer teak frame stiles
      batch.addBox('wood_golden_teak', rail, doorH, doorThick, {
        pos: [dx - singleW * 0.5 + rail * 0.5, doorMidY, doorZ],
        radius: 0.003,
        grain: 'y',
      });
      batch.addBox('wood_golden_teak', rail, doorH, doorThick, {
        pos: [dx + singleW * 0.5 - rail * 0.5, doorMidY, doorZ],
        radius: 0.003,
        grain: 'y',
      });
      // Outer teak frame rails
      batch.addBox('wood_golden_teak', singleW - rail * 2, rail, doorThick, {
        pos: [dx, doorTopY - rail * 0.5, doorZ],
        radius: 0.003,
        grain: 'x',
      });
      batch.addBox('wood_golden_teak', singleW - rail * 2, rail, doorThick, {
        pos: [dx, doorBot + rail * 0.5, doorZ],
        radius: 0.003,
        grain: 'x',
      });
      // Recessed breathable rattan_weave cane panel
      batch.addBox('rattan_weave', singleW - rail * 2 + 0.004, doorH - rail * 2 + 0.004, 0.010, {
        pos: [dx, doorMidY, doorZ - 0.005],
        radius: 0.002,
        grain: 'x',
      });
      // Tiny matte-black round pulls with subtle brass collar stems
      const knobSide = i === 2 ? -1 : 1; // left two open together on right, right opens on left
      const kx = dx + knobSide * (singleW * 0.5 - rail * 0.52);
      const ky = 0.72;
      batch.addCylinder('metal_brass', 0.0055, 0.0065, 0.014, 12, {
        pos: [kx, ky, doorZ + doorThick * 0.5 + 0.005],
        rot: [Math.PI / 2, 0, 0],
      });
      batch.addSphere('metal_black', 0.0105, 14, 10, {
        pos: [kx, ky, doorZ + doorThick * 0.5 + 0.016],
        scale: [1, 1, 0.72],
      });
    }

    // Countertop Curated Still Life (y = 0.925)
    const topY = 0.925;
    // A) Sculptural wide-bellied stoneware vase (stone_misty_gray, r=0.11, h=0.22) at (2.14, 0.925, 4.56)
    const vx = 2.14;
    const vz = 4.56;
    const vaseMesh = makeLatheMesh(
      ctx,
      'stone_misty_gray',
      [
        [0.001, 0.0],
        [0.062, 0.0],
        [0.072, 0.012],
        [0.104, 0.055],
        [0.110, 0.092],
        [0.096, 0.135],
        [0.060, 0.172],
        [0.036, 0.194],
        [0.038, 0.214],
        [0.042, 0.220],
        [0.031, 0.220],
        [0.028, 0.185],
      ],
      32,
      { pos: [vx, topY, vz], name: 'foyer_stoneware_vase' }
    );
    root.add(vaseMesh);

    // Multi-stemmed arching green branches & 20 varied plant_leaf ellipses reaching y=1.42
    const stems = [
      [
        [vx, topY + 0.18, vz],
        [vx - 0.02, topY + 0.29, vz + 0.01],
        [vx - 0.09, topY + 0.39, vz + 0.03],
        [vx - 0.16, topY + 0.46, vz + 0.05],
      ],
      [
        [vx + 0.006, topY + 0.18, vz - 0.004],
        [vx + 0.025, topY + 0.31, vz + 0.01],
        [vx + 0.07, topY + 0.42, vz - 0.01],
        [vx + 0.12, topY + 0.495, vz + 0.02], // reaches y = 1.42
      ],
      [
        [vx - 0.005, topY + 0.18, vz + 0.006],
        [vx + 0.01, topY + 0.27, vz + 0.05],
        [vx + 0.05, topY + 0.34, vz + 0.11],
        [vx + 0.10, topY + 0.38, vz + 0.14],
      ],
      [
        [vx + 0.004, topY + 0.18, vz - 0.006],
        [vx - 0.04, topY + 0.28, vz - 0.03],
        [vx - 0.11, topY + 0.35, vz - 0.04],
      ],
      [
        [vx, topY + 0.18, vz],
        [vx - 0.01, topY + 0.34, vz + 0.02],
        [vx - 0.03, topY + 0.46, vz + 0.03],
      ],
    ];
    stems.forEach((pts, idx) => {
      root.add(makeTubeMesh(ctx, 'wood_teak_brown', pts, 0.0038 - idx * 0.0003, 18, 7, { name: `foyer_branch_${idx}` }));
    });

    // 20 organically varied flattened plant_leaf ellipses
    const leafSpecs = [
      // branch 1 (left sweep)
      [vx - 0.05, topY + 0.33, vz + 0.02, 0.034, 0.015, [0.3, 0.5, 0.6]],
      [vx - 0.09, topY + 0.38, vz + 0.04, 0.038, 0.016, [-0.2, 0.2, 0.8]],
      [vx - 0.13, topY + 0.43, vz + 0.03, 0.032, 0.014, [0.4, -0.3, 0.5]],
      [vx - 0.17, topY + 0.47, vz + 0.06, 0.029, 0.013, [0.1, 0.6, 0.9]],
      // branch 2 (tall hero sweep to y=1.42)
      [vx + 0.03, topY + 0.33, vz + 0.02, 0.035, 0.015, [0.2, -0.4, -0.5]],
      [vx + 0.06, topY + 0.39, vz - 0.01, 0.040, 0.017, [-0.3, 0.3, -0.7]],
      [vx + 0.09, topY + 0.44, vz + 0.01, 0.034, 0.014, [0.3, -0.2, -0.4]],
      [vx + 0.125, topY + 0.49, vz + 0.02, 0.030, 0.013, [0.1, 0.5, -0.6]],
      [vx + 0.08, topY + 0.46, vz - 0.03, 0.028, 0.012, [-0.2, -0.6, -0.3]],
      // branch 3 (forward arching)
      [vx + 0.02, topY + 0.28, vz + 0.06, 0.036, 0.016, [0.7, 0.2, -0.2]],
      [vx + 0.06, topY + 0.34, vz + 0.10, 0.038, 0.016, [0.5, -0.4, -0.5]],
      [vx + 0.105, topY + 0.385, vz + 0.145, 0.032, 0.013, [0.6, 0.3, -0.4]],
      [vx + 0.04, topY + 0.31, vz + 0.12, 0.030, 0.013, [0.8, -0.2, 0.3]],
      // branch 4 (left rear)
      [vx - 0.05, topY + 0.29, vz - 0.02, 0.034, 0.015, [-0.5, 0.4, 0.5]],
      [vx - 0.095, topY + 0.34, vz - 0.045, 0.036, 0.015, [-0.4, -0.2, 0.7]],
      [vx - 0.125, topY + 0.365, vz - 0.03, 0.028, 0.012, [-0.2, 0.5, 0.6]],
      // branch 5 (upright center crest)
      [vx - 0.01, topY + 0.36, vz + 0.02, 0.034, 0.015, [0.2, 0.8, 0.2]],
      [vx - 0.04, topY + 0.41, vz + 0.035, 0.036, 0.015, [-0.2, -0.5, 0.4]],
      [vx - 0.02, topY + 0.455, vz + 0.025, 0.030, 0.013, [0.3, 0.2, 0.1]],
      [vx + 0.01, topY + 0.43, vz + 0.04, 0.028, 0.012, [0.4, -0.3, -0.3]],
    ];
    for (const [lx, ly, lz, sx, sz, rot] of leafSpecs) {
      batch.addSphere('plant_leaf', 1.0, 10, 8, {
        pos: [lx, ly, lz],
        rot,
        scale: [sx, 0.0045, sz],
      });
    }

    // B) Turned dark wood key catchall bowl atop 2 neat stacked hardcover books at (2.58, 0.925, 4.58)
    const stX = 2.58;
    const stZ = 4.58;
    // Bottom navy hardcover book
    batch.addBox('fabric_navy', 0.22, 0.026, 0.164, {
      pos: [stX, topY + 0.013, stZ],
      rot: [0, -0.14, 0],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('ceramic_white', 0.208, 0.020, 0.156, {
      pos: [stX + 0.005, topY + 0.013, stZ + 0.004],
      rot: [0, -0.14, 0],
      radius: 0.002,
      grain: 'x',
    });
    // Top oat-linen hardcover book
    batch.addBox('fabric_linen_oat', 0.192, 0.022, 0.144, {
      pos: [stX - 0.006, topY + 0.026 + 0.011, stZ + 0.003],
      rot: [0, 0.11, 0],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('ceramic_white', 0.180, 0.016, 0.136, {
      pos: [stX - 0.002, topY + 0.026 + 0.011, stZ + 0.007],
      rot: [0, 0.11, 0],
      radius: 0.002,
      grain: 'x',
    });
    // Tiny brass foil spine detail on top book
    batch.addBox('metal_brass', 0.045, 0.004, 0.004, {
      pos: [stX - 0.014, topY + 0.037, stZ - 0.068],
      rot: [0, 0.11, 0],
      radius: 0.001,
    });

    // Turned dark wood catchall bowl (r=0.075, h=0.045)
    const bowlBaseY = topY + 0.048;
    const bowlMesh = makeLatheMesh(
      ctx,
      'wood_teak_brown',
      [
        [0.001, 0.0],
        [0.040, 0.0],
        [0.046, 0.006],
        [0.064, 0.018],
        [0.074, 0.034],
        [0.075, 0.045],
        [0.068, 0.045],
        [0.062, 0.026],
        [0.042, 0.012],
        [0.001, 0.010],
      ],
      30,
      { pos: [stX, bowlBaseY, stZ + 0.002], name: 'foyer_key_bowl' }
    );
    root.add(bowlMesh);
    // Tiny brass key & keyring resting inside bowl
    batch.addCylinder('metal_brass', 0.013, 0.013, 0.003, 14, {
      pos: [stX - 0.014, bowlBaseY + 0.013, stZ + 0.004],
      rot: [0.1, 0.2, 0],
    });
    batch.addBox('metal_brass', 0.042, 0.003, 0.007, {
      pos: [stX + 0.010, bowlBaseY + 0.013, stZ - 0.002],
      rot: [0, -0.35, 0],
      radius: 0.001,
    });

    // C) Framed Landscape Art on North Wall (x: 2.08..2.64, y: 1.18..1.72, z: 4.41)
    const artX = 2.36;
    const artY = 1.45;
    const artZ = 4.412;
    const artW = 0.56;
    const artH = 0.54;
    const artBorder = 0.024;
    const artDepth = 0.026;

    // Outer deep walnut picture frame
    batch.addBox('wood_teak_brown', artW, artBorder, artDepth, {
      pos: [artX, artY + artH * 0.5 - artBorder * 0.5, artZ],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wood_teak_brown', artW, artBorder, artDepth, {
      pos: [artX, artY - artH * 0.5 + artBorder * 0.5, artZ],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wood_teak_brown', artBorder, artH - artBorder * 2, artDepth, {
      pos: [artX - artW * 0.5 + artBorder * 0.5, artY, artZ],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_teak_brown', artBorder, artH - artBorder * 2, artDepth, {
      pos: [artX + artW * 0.5 - artBorder * 0.5, artY, artZ],
      radius: 0.003,
      grain: 'y',
    });
    // Backboard
    batch.addBox('wood_teak_brown', artW - artBorder * 1.4, artH - artBorder * 1.4, 0.008, {
      pos: [artX, artY, artZ - 0.006],
      radius: 0.001,
    });
    // Procedural Japandi misty-forest artwork plane
    const forestTex = createMistyForestTexture();
    const forestMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: forestTex || undefined,
      roughness: 0.88,
      metalness: 0.0,
    });
    if (!forestTex) forestMat.color.setHex(0xe5ddd0);
    const forestArt = new THREE.Mesh(
      new THREE.PlaneGeometry(artW - artBorder * 2 + 0.004, artH - artBorder * 2 + 0.004),
      forestMat
    );
    forestArt.position.set(artX, artY, artZ + 0.004);
    forestArt.receiveShadow = true;
    forestArt.castShadow = false;
    forestArt.name = 'foyer_misty_forest_print';
    root.add(forestArt);

    // D) Vintage Curved-Arm Brass Wall Sconce at (2.36, 1.92, 4.42)
    const sx = 2.36;
    const sy = 1.92;
    const sz = 4.416;
    // Turned brass wall backplate + mounting finial nut
    const plateMesh = makeLatheMesh(
      ctx,
      'metal_brass',
      [
        [0.001, 0.0],
        [0.056, 0.0],
        [0.056, 0.008],
        [0.044, 0.016],
        [0.022, 0.022],
        [0.015, 0.026],
        [0.001, 0.026],
      ],
      28,
      { pos: [sx, sy, sz], rot: [Math.PI / 2, 0, 0], name: 'foyer_sconce_backplate' }
    );
    root.add(plateMesh);
    // Goose-neck curved brass arm
    root.add(
      makeTubeMesh(
        ctx,
        'metal_brass',
        [
          [sx, sy, sz + 0.022],
          [sx, sy + 0.024, sz + 0.072],
          [sx, sy + 0.052, sz + 0.130],
          [sx, sy + 0.018, sz + 0.172],
          [sx, sy - 0.030, sz + 0.174],
        ],
        0.0072,
        24,
        12,
        { name: 'foyer_sconce_arm' }
      )
    );
    // Brass socket cup & gallery collar
    batch.addCylinder('metal_brass', 0.016, 0.022, 0.034, 18, {
      pos: [sx, sy - 0.046, sz + 0.174],
    });
    batch.addCylinder('metal_brass', 0.028, 0.032, 0.012, 20, {
      pos: [sx, sy - 0.065, sz + 0.174],
    });
    // Translucent flared glass bell shade (castShadow = false!)
    const bellGlassMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e4,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bellMesh = makeLatheMesh(
      ctx,
      'glass_clear',
      [
        [0.028, 0.0],
        [0.034, -0.016],
        [0.058, -0.048],
        [0.078, -0.082],
        [0.088, -0.104],
        [0.083, -0.106],
      ],
      30,
      {
        pos: [sx, sy - 0.068, sz + 0.174],
        material: bellGlassMat,
        castShadow: false,
        receiveShadow: false,
        name: 'foyer_sconce_bell_shade',
      }
    );
    root.add(bellMesh);
    // Glowing warm Edison filament bulb inside bell
    const sconceBulbMat = new THREE.MeshStandardMaterial({
      color: 0xffefd0,
      emissive: new THREE.Color(0xffb85c),
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    if (ctx.addEmissive) {
      ctx.addEmissive('foyer_sconce', sconceBulbMat, {
        day: 0.2,
        dusk: 1.1,
        night: 2.2,
      });
    }
    const edisonBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 12),
      sconceBulbMat
    );
    edisonBulb.scale.set(0.82, 1.35, 0.82);
    edisonBulb.position.set(sx, sy - 0.114, sz + 0.174);
    edisonBulb.castShadow = false;
    edisonBulb.receiveShadow = false;
    edisonBulb.name = 'foyer_sconce_bulb';
    root.add(edisonBulb);
  }

  // ==========================================================
  // 3. SENIOR-FRIENDLY SOLID-WOOD SHOE BENCH
  //    x: 3.10..3.56, z: 4.46..4.82, y: 0..0.44
  // ==========================================================
  {
    const bx0 = 3.10;
    const bx1 = 3.56;
    const bz0 = 4.46;
    const bz1 = 4.82;
    const bW = bx1 - bx0; // 0.46
    const bD = bz1 - bz0; // 0.36
    const bMidX = (bx0 + bx1) * 0.5; // 3.33
    const bMidZ = (bz0 + bz1) * 0.5; // 4.64

    // Gently rounded rectangular solid-wood seat (y: 0.408..0.44)
    batch.addBox('wood_golden_teak', bW, 0.032, bD, {
      pos: [bMidX, 0.424, bMidZ],
      radius: 0.011,
      grain: 'x',
    });
    // Recessed under-seat apron rails
    batch.addBox('wood_golden_teak', bW - 0.09, 0.036, 0.020, {
      pos: [bMidX, 0.392, bz0 + 0.048],
      radius: 0.004,
      grain: 'x',
    });
    batch.addBox('wood_golden_teak', bW - 0.09, 0.036, 0.020, {
      pos: [bMidX, 0.392, bz1 - 0.048],
      radius: 0.004,
      grain: 'x',
    });
    batch.addBox('wood_golden_teak', 0.020, 0.036, bD - 0.09, {
      pos: [bx0 + 0.048, 0.392, bMidZ],
      radius: 0.004,
      grain: 'z',
    });
    batch.addBox('wood_golden_teak', 0.020, 0.036, bD - 0.09, {
      pos: [bx1 - 0.048, 0.392, bMidZ],
      radius: 0.004,
      grain: 'z',
    });

    // 4 softly splayed solid tapered legs reaching precisely y=0
    const splayX = 0.075;
    const splayZ = 0.065;
    const legTopY = 0.412;
    const legCorners = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    for (const [sx, sz] of legCorners) {
      const topX = bMidX + sx * (bW * 0.5 - 0.068);
      const topZ = bMidZ + sz * (bD * 0.5 - 0.062);
      const botX = topX + sx * 0.024;
      const botZ = topZ + sz * 0.020;
      const len = Math.hypot(botX - topX, legTopY, botZ - topZ);
      batch.addCylinder('wood_golden_teak', 0.019, 0.0125, len, 14, {
        pos: [(topX + botX) * 0.5, legTopY * 0.5, (topZ + botZ) * 0.5],
        rot: [-sz * splayZ, 0, sx * splayX],
      });
      // Soft matte-black protective floor glide pad
      batch.addCylinder('metal_black', 0.013, 0.013, 0.007, 12, {
        pos: [botX, 0.0035, botZ],
      });
    }

    // Lower slatted shoe rack shelf (y = 0.14)
    const rackY = 0.14;
    // Left & right side cross-stretchers
    for (const sx of [-1, 1]) {
      batch.addBox('wood_golden_teak', 0.020, 0.020, bD - 0.105, {
        pos: [bMidX + sx * (bW * 0.5 - 0.052), rackY, bMidZ],
        radius: 0.004,
        grain: 'z',
      });
    }
    // 4 parallel slim horizontal teak slats
    for (let s = 0; s < 4; s++) {
      const sz = bz0 + 0.072 + s * ((bD - 0.144) / 3);
      batch.addBox('wood_golden_teak', bW - 0.105, 0.013, 0.032, {
        pos: [bMidX, rackY + 0.006, sz],
        radius: 0.003,
        grain: 'x',
      });
    }

    // Tailored oat-linen seat pad (y: 0.44..0.472)
    batch.addBox('fabric_linen_oat', bW - 0.034, 0.032, bD - 0.034, {
      pos: [bMidX, 0.456, bMidZ],
      radius: 0.012,
      grain: 'x',
    });
    // Subtle tufted linen button dimples
    for (const tx of [bMidX - 0.095, bMidX + 0.095]) {
      batch.addSphere('fabric_linen_oat', 0.009, 10, 8, {
        pos: [tx, 0.471, bMidZ],
        scale: [1.0, 0.35, 1.0],
      });
    }
  }

  // ==========================================================
  // 4. KITCHEN NORTH WALL WOODEN-GRID GLASS SLIDING DOOR
  //    x: 2.00..2.92, z: 5.98..6.08, y: 0..2.12
  // ==========================================================
  {
    const kx0 = 2.00;
    const kx1 = 2.92;
    const kW = kx1 - kx0; // 0.92
    const kMidX = (kx0 + kx1) * 0.5; // 2.46
    const kzMid = 6.03;
    const kH = 2.12;

    // Warm golden teak outer jambs & header casing
    batch.addBox('wood_golden_teak', 0.032, kH, 0.104, {
      pos: [kx0 + 0.016, kH * 0.5, kzMid],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', 0.032, kH, 0.104, {
      pos: [kx1 - 0.016, kH * 0.5, kzMid],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', kW + 0.04, 0.034, 0.112, {
      pos: [kMidX, kH - 0.017, kzMid],
      radius: 0.003,
      grain: 'x',
    });
    // Zero-trip slim flush black guide threshold rail
    batch.addBox('metal_black', kW - 0.064, 0.008, 0.068, {
      pos: [kMidX, 0.004, kzMid],
      radius: 0.002,
      grain: 'x',
    });
    // Concealed matte-black twin upper sliding rail track
    batch.addBox('metal_black', kW + 0.02, 0.036, 0.082, {
      pos: [kMidX, kH - 0.046, kzMid],
      radius: 0.002,
      grain: 'x',
    });
    // Slim teak pelmet valance hiding rail from foyer side (north face)
    batch.addBox('wood_golden_teak', kW + 0.04, 0.068, 0.018, {
      pos: [kMidX, kH - 0.044, 5.978],
      radius: 0.003,
      grain: 'x',
    });

    // Helper: Japanese Shoji-Grid Sliding Door Panel (3 columns x 5 rows fine muntins)
    const buildShojiPanel = (xLeft, width, zCenter, namePrefix) => {
      const pBot = 0.012;
      const pTop = 2.048;
      const pH = pTop - pBot; // 2.036
      const pMidY = (pBot + pTop) * 0.5;
      const pMidX = xLeft + width * 0.5;
      const pThick = 0.030;
      const stile = 0.042;
      const topRail = 0.046;
      const botRail = 0.095;

      // Left & right stiles
      batch.addBox('wood_golden_teak', stile, pH, pThick, {
        pos: [xLeft + stile * 0.5, pMidY, zCenter],
        radius: 0.0025,
        grain: 'y',
      });
      batch.addBox('wood_golden_teak', stile, pH, pThick, {
        pos: [xLeft + width - stile * 0.5, pMidY, zCenter],
        radius: 0.0025,
        grain: 'y',
      });
      // Top & bottom rails
      batch.addBox('wood_golden_teak', width - stile * 2, topRail, pThick, {
        pos: [pMidX, pTop - topRail * 0.5, zCenter],
        radius: 0.0025,
        grain: 'x',
      });
      batch.addBox('wood_golden_teak', width - stile * 2, botRail, pThick, {
        pos: [pMidX, pBot + botRail * 0.5, zCenter],
        radius: 0.0025,
        grain: 'x',
      });

      const innerW = width - stile * 2;
      const innerY0 = pBot + botRail;
      const innerY1 = pTop - topRail;
      const innerH = innerY1 - innerY0;

      // 3x5 fine muntin grid (2 vertical muntins, 4 horizontal muntins)
      for (let col = 1; col <= 2; col++) {
        const mx = xLeft + stile + (innerW * col) / 3;
        batch.addBox('wood_golden_teak', 0.015, innerH, 0.022, {
          pos: [mx, (innerY0 + innerY1) * 0.5, zCenter],
          radius: 0.0018,
          grain: 'y',
        });
      }
      for (let row = 1; row <= 4; row++) {
        const my = innerY0 + (innerH * row) / 5;
        batch.addBox('wood_golden_teak', innerW, 0.015, 0.022, {
          pos: [pMidX, my, zCenter],
          radius: 0.0018,
          grain: 'x',
        });
      }

      // Glass panes: lower 3 rows fluted for warm softness, upper 2 rows clear (no shadow casting!)
      const splitY = innerY0 + (innerH * 3) / 5;
      addGlassPane(
        root,
        ctx,
        'glass_fluted',
        innerW - 0.004,
        splitY - innerY0,
        0.008,
        [pMidX, (innerY0 + splitY) * 0.5, zCenter],
        `${namePrefix}_glass_fluted`
      );
      addGlassPane(
        root,
        ctx,
        'glass_clear',
        innerW - 0.004,
        innerY1 - splitY,
        0.008,
        [pMidX, (splitY + innerY1) * 0.5, zCenter],
        `${namePrefix}_glass_clear`
      );

      // Tiny black roller hanger hardware at top
      for (const rx of [xLeft + 0.09, xLeft + width - 0.09]) {
        batch.addCylinder('metal_black', 0.012, 0.012, 0.014, 10, {
          pos: [rx, pTop + 0.014, zCenter],
          rot: [Math.PI / 2, 0, 0],
        });
      }

      // Recessed vertical matte-black edge finger pulls (both faces)
      for (const sgn of [-1, 1]) {
        batch.addBox('metal_black', 0.014, 0.14, 0.006, {
          pos: [xLeft + 0.021, 1.04, zCenter + sgn * (pThick * 0.5 + 0.002)],
          radius: 0.002,
        });
        batch.addBox('metal_black', 0.014, 0.14, 0.006, {
          pos: [xLeft + width - 0.021, 1.04, zCenter + sgn * (pThick * 0.5 + 0.002)],
          radius: 0.002,
        });
      }
    };

    // Rear panel closed against right jamb (x: 2.41..2.89, z=6.050)
    buildShojiPanel(2.41, 0.48, 6.050, 'kitchen_door_east');
    // Front panel slid 20cm ajar toward east (leaving 20cm open gap x: 2.03..2.23 to glimpse warm kitchen!)
    buildShojiPanel(2.23, 0.48, 6.012, 'kitchen_door_west');
  }

  // ==========================================================
  // 5. CORRIDOR END-WALL ART & OPEN NORTH-FACING DRY VANITY
  //    x: 6.02..7.45, z: 5.55..6.35
  // ==========================================================
  {
    const wallH = 2.65;

    // Freestanding West End-Wall structural core (x: 6.02..6.13, z: 5.62..6.34)
    batch.addBox('wall_paint', 0.11, wallH, 0.72, {
      pos: [6.075, wallH * 0.5, 5.98],
      radius: 0.004,
      grain: 'y',
    });
    // Crisp golden teak vertical corner bead trim on north edge facing corridor
    batch.addBox('wood_golden_teak', 0.114, wallH, 0.018, {
      pos: [6.075, wallH * 0.5, 5.622],
      radius: 0.003,
      grain: 'y',
    });

    // Two vertically stacked minimalist framed prints on West Face (x = 6.01, z: 5.72..6.22)
    const addEndWallPrint = (y0, y1, variant) => {
      const pW = 0.50; // along z
      const pH = y1 - y0; // 0.44
      const py = (y0 + y1) * 0.5;
      const pz = 5.97;
      const px = 6.008;
      const bdr = 0.018;
      const depth = 0.024;

      // Slim golden teak frame
      batch.addBox('wood_golden_teak', depth, bdr, pW, {
        pos: [px, y1 - bdr * 0.5, pz],
        radius: 0.0025,
        grain: 'z',
      });
      batch.addBox('wood_golden_teak', depth, bdr, pW, {
        pos: [px, y0 + bdr * 0.5, pz],
        radius: 0.0025,
        grain: 'z',
      });
      batch.addBox('wood_golden_teak', depth, pH - bdr * 2, bdr, {
        pos: [px, py, pz - pW * 0.5 + bdr * 0.5],
        radius: 0.0025,
        grain: 'y',
      });
      batch.addBox('wood_golden_teak', depth, pH - bdr * 2, bdr, {
        pos: [px, py, pz + pW * 0.5 - bdr * 0.5],
        radius: 0.0025,
        grain: 'y',
      });
      // Backing board
      batch.addBox('wood_golden_teak', 0.006, pH - bdr * 1.4, pW - bdr * 1.4, {
        pos: [px + 0.007, py, pz],
        radius: 0.001,
      });

      // Procedural ink botanical artwork plane facing West (-x)
      const artTex = createBotanicalPrintTexture(variant);
      const artMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: artTex || undefined,
        roughness: 0.88,
        metalness: 0.0,
      });
      if (!artTex) artMat.color.setHex(0xede6d8);
      const artPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(pW - bdr * 2 + 0.003, pH - bdr * 2 + 0.003),
        artMat
      );
      artPlane.position.set(px - 0.004, py, pz);
      artPlane.rotation.y = -Math.PI / 2;
      artPlane.castShadow = false;
      artPlane.receiveShadow = true;
      artPlane.name = `corridor_print_${variant}`;
      root.add(artPlane);
    };

    addEndWallPrint(1.02, 1.46, 'lower');
    addEndWallPrint(1.54, 1.98, 'upper');

    // Subtle warm brass picture wash light above upper print at (5.98, 2.09, 5.97)
    batch.addCylinder('metal_brass', 0.028, 0.028, 0.016, 16, {
      pos: [6.012, 2.09, 5.97],
      rot: [0, 0, Math.PI / 2],
    });
    for (const tz of [5.89, 6.05]) {
      batch.addCylinder('metal_brass', 0.005, 0.005, 0.11, 10, {
        pos: [5.96, 2.09, tz],
        rot: [0, 0, Math.PI / 2],
      });
    }
    batch.addCylinder('metal_brass', 0.014, 0.014, 0.30, 18, {
      pos: [5.905, 2.09, 5.97],
      rot: [Math.PI / 2, 0, 0],
    });
    const picLightMat = new THREE.MeshStandardMaterial({
      color: 0xfff3dc,
      emissive: new THREE.Color(0xffd088),
      emissiveIntensity: 0.4,
      roughness: 0.35,
    });
    if (ctx.addEmissive) {
      ctx.addEmissive('corridor_picture_light', picLightMat, {
        day: 0.15,
        dusk: 0.9,
        night: 1.85,
      });
    }
    const picLightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.008, 0.25),
      picLightMat
    );
    picLightStrip.position.set(5.905, 2.076, 5.97);
    picLightStrip.castShadow = false;
    picLightStrip.receiveShadow = false;
    picLightStrip.name = 'corridor_picture_light_strip';
    root.add(picLightStrip);

    // --------------------------------------------------------
    // Open North-Facing Dry Vanity Alcove (x: 6.14..7.42, z: 5.74..6.32)
    // --------------------------------------------------------
    // Structural back wall & east cheek exterior behind lake-blue tiles
    batch.addBox('wall_paint', 1.38, wallH, 0.036, {
      pos: [6.80, wallH * 0.5, 6.342],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wall_paint', 0.032, wallH, 0.62, {
      pos: [7.466, wallH * 0.5, 6.05],
      radius: 0.003,
      grain: 'z',
    });

    // Deep lake-blue handmade tile cladding (tile_lake_blue)
    // Back wall (z=6.32, x: 6.12..7.45, y: 0..2.65)
    batch.addBox('tile_lake_blue', 1.33, wallH, 0.018, {
      pos: [6.785, wallH * 0.5, 6.320],
      radius: 0.002,
      grain: 'x',
      uvScale: 1.25,
    });
    // East side cheek interior (x=7.442, z: 5.74..6.32, y: 0..2.65)
    batch.addBox('tile_lake_blue', 0.018, wallH, 0.58, {
      pos: [7.442, wallH * 0.5, 6.03],
      radius: 0.002,
      grain: 'z',
      uvScale: 1.25,
    });
    // West side cheek interior (x=6.136, z: 5.74..6.32, y: 0..2.65)
    batch.addBox('tile_lake_blue', 0.014, wallH, 0.58, {
      pos: [6.136, wallH * 0.5, 6.03],
      radius: 0.002,
      grain: 'z',
      uvScale: 1.25,
    });
    // Crisp golden teak vertical trim cap on exposed east front tile edge
    batch.addBox('wood_golden_teak', 0.052, wallH, 0.018, {
      pos: [7.458, wallH * 0.5, 5.740],
      radius: 0.003,
      grain: 'y',
    });

    // Floating wood_golden_teak double-drawer vanity cabinet
    // x: 6.16..7.40, z: 5.76..6.30, y: 0.52..0.76
    const vx0 = 6.16;
    const vx1 = 7.40;
    const vW = vx1 - vx0; // 1.24
    const vMidX = (vx0 + vx1) * 0.5; // 6.78
    const vz0 = 5.76;
    const vz1 = 6.30;
    const vD = vz1 - vz0; // 0.54
    const vMidZ = (vz0 + vz1) * 0.5; // 6.03
    const vy0 = 0.52;
    const vy1 = 0.76;
    const vH = vy1 - vy0; // 0.24
    const vMidY = (vy0 + vy1) * 0.5; // 0.64

    // Main carcass recessed 2cm from north front drawer faces
    batch.addBox('wood_golden_teak', vW, vH, vD - 0.022, {
      pos: [vMidX, vMidY, vMidZ + 0.011],
      radius: 0.005,
      grain: 'x',
    });
    // Dark recessed shadow finger-pull J-groove backing channel along top edge (y: 0.730..0.758)
    batch.addBox('wood_teak_brown', vW - 0.020, 0.028, 0.020, {
      pos: [vMidX, 0.744, vz0 + 0.024],
      radius: 0.002,
      grain: 'x',
    });
    // Crisp central vertical reveal shadow behind drawer gap
    batch.addBox('wood_teak_brown', 0.012, 0.206, 0.018, {
      pos: [vMidX, 0.632, vz0 + 0.022],
      radius: 0.002,
    });
    // Two handleless drawer fronts facing North (z = 5.76..5.782)
    const drW = (vW - 0.022) * 0.5; // 0.609
    batch.addBox('wood_golden_teak', drW, 0.204, 0.022, {
      pos: [vx0 + 0.006 + drW * 0.5, 0.632, vz0 + 0.011],
      radius: 0.004,
      grain: 'x',
    });
    batch.addBox('wood_golden_teak', drW, 0.204, 0.022, {
      pos: [vx1 - 0.006 - drW * 0.5, 0.632, vz0 + 0.011],
      radius: 0.004,
      grain: 'x',
    });
    // Subtle minimalist brushed chrome P-trap siphon tucked neatly underneath
    batch.addCylinder('metal_chrome', 0.018, 0.018, 0.14, 14, {
      pos: [vMidX, 0.455, 6.08],
    });
    batch.addCylinder('metal_chrome', 0.020, 0.020, 0.06, 14, {
      pos: [vMidX, 0.390, 6.10],
    });
    batch.addCylinder('metal_chrome', 0.017, 0.017, 0.21, 14, {
      pos: [vMidX, 0.425, 6.19],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addCylinder('metal_chrome', 0.032, 0.032, 0.012, 16, {
      pos: [vMidX, 0.425, 6.305],
      rot: [Math.PI / 2, 0, 0],
    });

    // Cantilevered Misty Blue-Gray Stone Block Washbasin (stone_misty_gray, y: 0.76..0.90)
    // Outer x: 6.15..7.41 (1.26m), z: 5.75..6.31 (0.56m)
    // Recessed basin opening x: 6.47..7.09, z: 5.84..6.18
    const sx0 = 6.15;
    const sx1 = 7.41;
    const sz0 = 5.75;
    const sz1 = 6.31;
    const stoneMidX = (sx0 + sx1) * 0.5; // 6.78
    const stoneMidZ = (sz0 + sz1) * 0.5; // 6.03
    // Bottom slab (y: 0.76..0.79)
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.030, sz1 - sz0, {
      pos: [stoneMidX, 0.775, stoneMidZ],
      radius: 0.005,
      grain: 'x',
    });
    // North front rim (z: 5.75..5.84, y: 0.79..0.90)
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.110, 0.090, {
      pos: [stoneMidX, 0.845, 5.795],
      radius: 0.005,
      grain: 'x',
    });
    // South rear tap deck (z: 6.18..6.31, y: 0.79..0.90)
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.110, 0.130, {
      pos: [stoneMidX, 0.845, 6.245],
      radius: 0.005,
      grain: 'x',
    });
    // West counter wing (x: 6.15..6.47, z: 5.84..6.18, y: 0.79..0.90)
    batch.addBox('stone_misty_gray', 0.320, 0.110, 0.340, {
      pos: [6.310, 0.845, 6.010],
      radius: 0.005,
      grain: 'x',
    });
    // East counter wing (x: 7.09..7.41, z: 5.84..6.18, y: 0.79..0.90)
    batch.addBox('stone_misty_gray', 0.320, 0.110, 0.340, {
      pos: [7.250, 0.845, 6.010],
      radius: 0.005,
      grain: 'x',
    });
    // Low stone backsplash upstand (z: 6.288..6.31, y: 0.90..0.99)
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.090, 0.022, {
      pos: [stoneMidX, 0.945, 6.299],
      radius: 0.004,
      grain: 'x',
    });
    // Recessed terracotta drain cap inside washbasin
    batch.addCylinder('metal_terracotta', 0.026, 0.026, 0.008, 18, {
      pos: [stoneMidX, 0.794, 6.01],
    });
    batch.addCylinder('metal_black', 0.016, 0.016, 0.009, 14, {
      pos: [stoneMidX, 0.794, 6.01],
    });

    // Matte Terracotta Wall-Mounted Faucet (metal_terracotta) projecting North (-z)
    const fY = 1.045;
    batch.addCylinder('metal_terracotta', 0.027, 0.027, 0.016, 20, {
      pos: [stoneMidX, fY, 6.304],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addCylinder('metal_terracotta', 0.0115, 0.0115, 0.23, 18, {
      pos: [stoneMidX, fY, 6.185],
      rot: [Math.PI / 2, 0, 0],
    });
    // Downward curved spout aerator tip
    batch.addSphere('metal_terracotta', 0.012, 12, 10, {
      pos: [stoneMidX, fY, 6.070],
    });
    batch.addCylinder('metal_terracotta', 0.0105, 0.0105, 0.036, 16, {
      pos: [stoneMidX, fY - 0.018, 6.070],
    });
    // Minimalist side single-lever mixer rosette & pin handle
    batch.addCylinder('metal_terracotta', 0.024, 0.024, 0.016, 18, {
      pos: [stoneMidX + 0.125, fY, 6.304],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addCylinder('metal_terracotta', 0.012, 0.012, 0.044, 14, {
      pos: [stoneMidX + 0.125, fY, 6.276],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addBox('metal_terracotta', 0.011, 0.068, 0.011, {
      pos: [stoneMidX + 0.125, fY + 0.032, 6.256],
      radius: 0.004,
      grain: 'y',
    });

    // Amber soap bottle + dish + tumbler + folded linen hand towel (y = 0.90)
    // Ceramic soap tray
    batch.addBox('ceramic_white', 0.135, 0.014, 0.095, {
      pos: [6.33, 0.907, 5.99],
      radius: 0.005,
      grain: 'x',
    });
    // Amber apothecary soap bottle
    batch.addCylinder('ceramic_amber', 0.030, 0.032, 0.105, 20, {
      pos: [6.33, 0.966, 5.99],
    });
    batch.addCylinder('ceramic_amber', 0.014, 0.028, 0.024, 18, {
      pos: [6.33, 1.030, 5.99],
    });
    batch.addCylinder('metal_black', 0.011, 0.012, 0.024, 14, {
      pos: [6.33, 1.052, 5.99],
    });
    batch.addBox('metal_black', 0.010, 0.008, 0.034, {
      pos: [6.33, 1.064, 5.975],
      radius: 0.002,
    });
    // White stoneware tumbler with 2 honey-wood toothbrushes
    batch.addCylinder('ceramic_white', 0.026, 0.024, 0.088, 18, {
      pos: [6.245, 0.944, 6.105],
    });
    batch.addCylinder('wood_honey', 0.004, 0.0035, 0.145, 10, {
      pos: [6.238, 1.005, 6.10],
      rot: [0.14, 0, -0.18],
    });
    batch.addCylinder('wood_honey', 0.004, 0.0035, 0.135, 10, {
      pos: [6.254, 1.000, 6.112],
      rot: [-0.10, 0, 0.16],
    });
    // Neatly folded oat-linen hand towel on right counter wing
    batch.addBox('fabric_linen_oat', 0.19, 0.024, 0.16, {
      pos: [7.245, 0.912, 5.985],
      rot: [0, 0.08, 0],
      radius: 0.010,
      grain: 'x',
    });
    batch.addBox('fabric_linen_oat', 0.18, 0.022, 0.15, {
      pos: [7.245, 0.935, 5.982],
      rot: [0, 0.04, 0],
      radius: 0.010,
      grain: 'x',
    });
    // Terracotta hand-towel hook on east tiled cheek
    batch.addCylinder('metal_terracotta', 0.016, 0.018, 0.040, 14, {
      pos: [7.415, 1.12, 5.90],
      rot: [0, 0, Math.PI / 2],
    });
    batch.addCylinder('metal_terracotta', 0.022, 0.022, 0.012, 16, {
      pos: [7.392, 1.12, 5.90],
      rot: [0, 0, Math.PI / 2],
    });

    // Floating Backlit Teak-Framed Mirror (x: 6.26..7.30, y: 1.12..2.02, z: 6.29)
    const mx0 = 6.26;
    const mx1 = 7.30;
    const mW = mx1 - mx0; // 1.04
    const my0 = 1.12;
    const my1 = 2.02;
    const mH = my1 - my0; // 0.90
    const mMidX = (mx0 + mx1) * 0.5; // 6.78
    const mMidY = (my0 + my1) * 0.5; // 1.57
    const mz = 6.290;
    const mBdr = 0.026;
    const mDepth = 0.030;

    // Slim bevelled golden teak outer frame
    batch.addBox('wood_golden_teak', mW, mBdr, mDepth, {
      pos: [mMidX, my1 - mBdr * 0.5, mz],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wood_golden_teak', mW, mBdr, mDepth, {
      pos: [mMidX, my0 + mBdr * 0.5, mz],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wood_golden_teak', mBdr, mH - mBdr * 2, mDepth, {
      pos: [mx0 + mBdr * 0.5, mMidY, mz],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', mBdr, mH - mBdr * 2, mDepth, {
      pos: [mx1 - mBdr * 0.5, mMidY, mz],
      radius: 0.003,
      grain: 'y',
    });
    // Reflective mirror surface facing North (-z)
    batch.addBox('metal_chrome', mW - mBdr * 2 + 0.004, mH - mBdr * 2 + 0.004, 0.008, {
      pos: [mMidX, mMidY, mz - 0.008],
      radius: 0.001,
    });
    // Recessed mirror backing plate
    batch.addBox('wood_teak_brown', mW - 0.04, mH - 0.04, 0.012, {
      pos: [mMidX, mMidY, mz + 0.016],
      radius: 0.002,
    });

    // Warm backlit LED glow strips along top and bottom edges of mirror
    const vanityLedMat = new THREE.MeshStandardMaterial({
      color: 0xfff2dc,
      emissive: new THREE.Color(0xffcf86),
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    if (ctx.addEmissive) {
      ctx.addEmissive('vanity_mirror_led', vanityLedMat, {
        day: 0.2,
        dusk: 1.0,
        night: 2.0,
      });
    }
    const ledTop = new THREE.Mesh(
      new THREE.BoxGeometry(mW - 0.06, 0.016, 0.018),
      vanityLedMat
    );
    ledTop.position.set(mMidX, my1 + 0.008, 6.302);
    ledTop.castShadow = false;
    ledTop.receiveShadow = false;
    ledTop.name = 'vanity_mirror_led_top';
    root.add(ledTop);

    const ledBot = new THREE.Mesh(
      new THREE.BoxGeometry(mW - 0.06, 0.016, 0.018),
      vanityLedMat
    );
    ledBot.position.set(mMidX, my0 - 0.008, 6.302);
    ledBot.castShadow = false;
    ledBot.receiveShadow = false;
    ledBot.name = 'vanity_mirror_led_bottom';
    root.add(ledBot);
  }

  // Commit all batched static geometry cleanly
  batch.commit(root, 'foyerCorridor');

  ctx.scene.add(root);
  return root;
}
