import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

// ============================================================
// Procedural Scheme C2 Artwork & Photo CanvasTextures
// ============================================================

/**
 * Vertical Japandi-Nordic abstract canvas matching approved Scheme C2:
 * warm linen ground, soft golden-ochre & warm taupe washes, and ONE
 * restrained, poetic indigo-blue brushstroke sweeping the lower right.
 */
function createSchemeC2AbstractTexture() {
  if (typeof document === 'undefined') return null;
  const W = 512;
  const H = 696;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');

  // Warm raw linen cotton canvas ground
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0.0, '#f1eadc');
  bg.addColorStop(0.5, '#ede4d4');
  bg.addColorStop(1.0, '#e6dccb');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  // Fine woven linen cross-hatch tooth
  c.fillStyle = 'rgba(130, 114, 92, 0.045)';
  for (let y = 0; y < H; y += 3) {
    c.fillRect(0, y, W, 1);
  }
  c.fillStyle = 'rgba(120, 106, 86, 0.032)';
  for (let x = 0; x < W; x += 4) {
    c.fillRect(x, 0, 1, H);
  }

  // Deterministic pseudo-random helper for painterly grain
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft cloudy off-white & cream gesso field on right/lower regions
  const drawSoftWash = (cx, cy, rx, ry, rot, colorStops) => {
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    for (const [stop, col] of colorStops) g.addColorStop(stop, col);
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, rx, 0, Math.PI * 2);
    c.fill();
    c.restore();
  };

  // Warm sand / pale taupe undertone across mid-bottom
  drawSoftWash(W * 0.56, H * 0.68, 220, 150, -0.08, [
    [0.0, 'rgba(198, 185, 166, 0.55)'],
    [0.65, 'rgba(208, 196, 178, 0.25)'],
    [1.0, 'rgba(208, 196, 178, 0.0)'],
  ]);

  // Layered warm taupe / greige painterly blocks along lower edge & upper right
  c.save();
  c.fillStyle = 'rgba(176, 163, 146, 0.36)';
  for (let i = 0; i < 40; i++) {
    const px = W * (0.48 + rand() * 0.42);
    const py = H * (0.14 + rand() * 0.32);
    c.fillRect(px, py, 24 + rand() * 68, 6 + rand() * 14);
  }
  c.restore();

  // Warm golden-ochre primary painterly mass (upper-left to mid-left, echoing C2)
  c.save();
  c.beginPath();
  c.moveTo(W * 0.08, H * 0.06);
  c.lineTo(W * 0.48, H * 0.08);
  c.bezierCurveTo(W * 0.55, H * 0.20, W * 0.52, H * 0.36, W * 0.45, H * 0.46);
  c.bezierCurveTo(W * 0.34, H * 0.51, W * 0.16, H * 0.48, W * 0.07, H * 0.44);
  c.closePath();
  const ochreG = c.createLinearGradient(W * 0.08, H * 0.08, W * 0.48, H * 0.48);
  ochreG.addColorStop(0.0, 'rgba(182, 128, 70, 0.88)');
  ochreG.addColorStop(0.52, 'rgba(196, 144, 84, 0.78)');
  ochreG.addColorStop(1.0, 'rgba(208, 168, 114, 0.48)');
  c.fillStyle = ochreG;
  c.fill();
  c.restore();

  // Organic textured golden-sienna impasto vertical brush marks inside ochre field
  for (let i = 0; i < 160; i++) {
    const x = W * (0.09 + rand() * 0.38);
    const y = H * (0.07 + rand() * 0.38);
    const bw = 6 + rand() * 20;
    const bh = 22 + rand() * 64;
    const tone = rand();
    if (tone < 0.35) c.fillStyle = 'rgba(154, 102, 50, 0.16)';
    else if (tone < 0.7) c.fillStyle = 'rgba(212, 162, 102, 0.18)';
    else c.fillStyle = 'rgba(239, 229, 210, 0.15)';
    c.fillRect(x, y, bw, bh);
  }

  // Secondary pale ochre soft echo wash lower-left
  drawSoftWash(W * 0.24, H * 0.56, 110, 72, 0.14, [
    [0.0, 'rgba(198, 156, 102, 0.32)'],
    [0.7, 'rgba(210, 178, 134, 0.12)'],
    [1.0, 'rgba(210, 178, 134, 0.0)'],
  ]);

  // Creamy opaque palette-knife cloud overlap separating ochre & blue
  drawSoftWash(W * 0.42, H * 0.49, 135, 62, -0.06, [
    [0.0, 'rgba(241, 234, 221, 0.88)'],
    [0.6, 'rgba(238, 230, 216, 0.52)'],
    [1.0, 'rgba(238, 230, 216, 0.0)'],
  ]);
  drawSoftWash(W * 0.68, H * 0.36, 120, 90, 0.18, [
    [0.0, 'rgba(240, 233, 218, 0.82)'],
    [0.7, 'rgba(235, 227, 212, 0.35)'],
    [1.0, 'rgba(235, 227, 212, 0.0)'],
  ]);

  // Soft warm gray-taupe lower horizon shelf
  c.fillStyle = 'rgba(166, 158, 146, 0.22)';
  c.fillRect(W * 0.06, H * 0.58, W * 0.88, H * 0.26);
  for (let i = 0; i < 65; i++) {
    const x = W * (0.07 + rand() * 0.84);
    const y = H * (0.58 + rand() * 0.28);
    c.fillStyle = i % 2 === 0 ? 'rgba(238, 231, 218, 0.22)' : 'rgba(154, 144, 130, 0.12)';
    c.fillRect(x, y, 24 + rand() * 88, 3 + rand() * 11);
  }

  // ONE restrained, poetic indigo-blue horizontal brushstroke (approx. 8-10% blue accent!)
  c.save();
  // Soft watery halo under the main brush sweep
  drawSoftWash(W * 0.64, H * 0.545, 145, 24, -0.055, [
    [0.0, 'rgba(72, 98, 128, 0.30)'],
    [0.65, 'rgba(92, 118, 146, 0.14)'],
    [1.0, 'rgba(92, 118, 146, 0.0)'],
  ]);
  // Layered dry-brush indigo bristles sweeping gently upward left-to-right
  const bristles = 34;
  for (let i = 0; i < bristles; i++) {
    const t = i / (bristles - 1);
    const yStart = H * (0.528 + t * 0.044);
    const x0 = W * (0.34 + rand() * 0.09);
    const x1 = W * (0.79 + rand() * 0.13);
    const lift = (rand() - 0.5) * 4 - (x1 - x0) * 0.055;
    const alpha = (0.16 + rand() * 0.42) * (1 - Math.abs(t - 0.5) * 1.15);
    c.strokeStyle =
      i % 5 === 0
        ? `rgba(42, 64, 90, ${alpha.toFixed(3)})`
        : i % 3 === 0
          ? `rgba(72, 100, 128, ${alpha.toFixed(3)})`
          : `rgba(54, 78, 106, ${alpha.toFixed(3)})`;
    c.lineWidth = 1.6 + rand() * 4.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0, yStart);
    c.quadraticCurveTo(
      (x0 + x1) * 0.5,
      yStart + lift * 0.55 + (rand() - 0.5) * 5,
      x1,
      yStart + lift
    );
    c.stroke();
  }
  // Tiny subtle dry-brush tail flecks on left
  for (let i = 0; i < 16; i++) {
    c.fillStyle = `rgba(58, 84, 112, ${(0.08 + rand() * 0.18).toFixed(3)})`;
    c.fillRect(W * (0.28 + rand() * 0.12), H * (0.535 + rand() * 0.036), 6 + rand() * 18, 1.5 + rand() * 2.5);
  }
  c.restore();

  // Subtle cream veil feathering the bottom edge
  const botFade = c.createLinearGradient(0, H * 0.78, 0, H);
  botFade.addColorStop(0.0, 'rgba(239, 232, 218, 0.0)');
  botFade.addColorStop(1.0, 'rgba(239, 232, 218, 0.55)');
  c.fillStyle = botFade;
  c.fillRect(0, H * 0.78, W, H * 0.22);

  // Subtle fine artist graphite frame-inner line & tiny warm signature mark
  c.fillStyle = 'rgba(138, 112, 82, 0.42)';
  c.fillRect(W * 0.84, H * 0.89, 14, 10);
  c.strokeStyle = 'rgba(239, 232, 218, 0.65)';
  c.lineWidth = 1;
  c.strokeRect(W * 0.84 + 2, H * 0.89 + 2, 10, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Warm miniature framed family photo texture for the corridor shelf.
 */
function createFamilyPhotoTexture() {
  if (typeof document === 'undefined') return null;
  const W = 256;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');

  // Cream archival mat border
  c.fillStyle = '#f3ede2';
  c.fillRect(0, 0, W, H);

  const px = 28;
  const py = 32;
  const pw = W - px * 2;
  const ph = H - py * 2;

  // Warm sunlit backdrop
  const bg = c.createLinearGradient(0, py, 0, py + ph);
  bg.addColorStop(0.0, '#e8dcc8');
  bg.addColorStop(0.55, '#d5c1a4');
  bg.addColorStop(1.0, '#b99f7e');
  c.fillStyle = bg;
  c.fillRect(px, py, pw, ph);

  // Soft sunlit window glow
  const sun = c.createRadialGradient(px + pw * 0.72, py + ph * 0.25, 6, px + pw * 0.72, py + ph * 0.25, 95);
  sun.addColorStop(0.0, 'rgba(255, 248, 230, 0.72)');
  sun.addColorStop(1.0, 'rgba(255, 248, 230, 0.0)');
  c.fillStyle = sun;
  c.fillRect(px, py, pw, ph);

  // Soft painterly family silhouette trio (cozy & understated)
  const drawFigure = (cx, headY, headR, shoulderW, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(cx, headY, headR, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(cx, headY + shoulderW * 1.45, shoulderW, shoulderW * 1.25, 0, Math.PI, Math.PI * 2);
    c.lineTo(cx + shoulderW, py + ph);
    c.lineTo(cx - shoulderW, py + ph);
    c.closePath();
    c.fill();
  };

  drawFigure(px + pw * 0.34, py + ph * 0.44, 18, 36, '#5a5248');
  drawFigure(px + pw * 0.67, py + ph * 0.47, 17, 34, '#46586b'); // subtle indigo coat echo
  drawFigure(px + pw * 0.50, py + ph * 0.59, 13, 24, '#7d6954');

  // Fine mat bevel border
  c.strokeStyle = 'rgba(110, 96, 78, 0.26)';
  c.lineWidth = 2;
  c.strokeRect(px, py, pw, ph);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================
// Geometry Helpers
// ============================================================

function makeLatheMesh(ctx, matKey, points2D, radialSegs, opts = {}) {
  const vecs = points2D.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const geo = new THREE.LatheGeometry(vecs, radialSegs);
  geo.computeVertexNormals();
  const mat = opts.material || ctx.mat(matKey);
  const mesh = new THREE.Mesh(geo, mat);
  if (opts.pos) mesh.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
  if (opts.rot) mesh.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  if (opts.scale) mesh.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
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

function makeConcealedLedMat(ctx, name, emissiveHex, levels) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfff5e2,
    emissive: new THREE.Color(emissiveHex),
    emissiveIntensity: levels.day,
    roughness: 0.30,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive(name, mat, levels);
  }
  return mat;
}

function addLedBar(parent, mat, w, h, d, pos, name) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

// Helper: Japanese oat-linen house slipper
function addSlipper(batch, cx, zToe, yaw = 0) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const toWorld = (lx, lz) => [cx + lx * cos + lz * sin, zToe - lx * sin + lz * cos];

  // Contoured dark walnut thin sole (0.092m wide x 0.236m long)
  batch.addBox('wood_teak_brown', 0.092, 0.011, 0.236, {
    pos: [cx, 0.0055, zToe],
    rot: [0, yaw, 0],
    radius: 0.005,
  });
  // Cushioned oat-linen insole footbed
  batch.addBox('fabric_linen_oat', 0.086, 0.014, 0.224, {
    pos: [cx, 0.016, zToe],
    rot: [0, yaw, 0],
    radius: 0.006,
  });
  // Arched linen upper vamp band (facing south +z toe)
  const [vx, vz] = toWorld(0, 0.032);
  batch.addBox('fabric_linen_oat', 0.088, 0.034, 0.092, {
    pos: [vx, 0.036, vz],
    rot: [0, yaw, 0],
    radius: 0.015,
  });
  // Softly rounded toe mound
  const [tx, tz] = toWorld(0, 0.072);
  batch.addSphere('fabric_linen_oat', 0.043, 14, 10, {
    pos: [tx, 0.028, tz],
    rot: [0, yaw, 0],
    scale: [0.98, 0.54, 0.84],
  });
}

// Helper: Framed wood_golden_teak + breathable rattan_weave cabinet door
function addRattanFrameDoor(batch, cx, cy, zFront, doorW, doorH, opts = {}) {
  const rail = opts.rail || 0.036;
  const thick = opts.thick || 0.022;
  const pullSide = opts.pullSide || 1; // +1 right, -1 left
  const pullY = opts.pullY !== undefined ? opts.pullY : cy;

  // Outer golden-teak stiles & rails
  batch.addBox('wood_golden_teak', rail, doorH, thick, {
    pos: [cx - doorW * 0.5 + rail * 0.5, cy, zFront],
    radius: 0.0025,
    grain: 'y',
  });
  batch.addBox('wood_golden_teak', rail, doorH, thick, {
    pos: [cx + doorW * 0.5 - rail * 0.5, cy, zFront],
    radius: 0.0025,
    grain: 'y',
  });
  batch.addBox('wood_golden_teak', doorW - rail * 2, rail, thick, {
    pos: [cx, cy + doorH * 0.5 - rail * 0.5, zFront],
    radius: 0.0025,
    grain: 'x',
  });
  batch.addBox('wood_golden_teak', doorW - rail * 2, rail, thick, {
    pos: [cx, cy - doorH * 0.5 + rail * 0.5, zFront],
    radius: 0.0025,
    grain: 'x',
  });

  // Recessed breathable rattan_weave cane panel
  batch.addBox('rattan_weave', doorW - rail * 2 + 0.004, doorH - rail * 2 + 0.004, 0.010, {
    pos: [cx, cy, zFront - 0.004],
    radius: 0.0015,
    grain: 'x',
  });

  // Slim brushed-brass vertical bar pull with two tiny standoffs
  const px = cx + pullSide * (doorW * 0.5 - rail * 0.52);
  const pullH = opts.pullH || 0.068;
  const pz = zFront + thick * 0.5;
  batch.addBox('metal_brass', 0.007, pullH, 0.007, {
    pos: [px, pullY, pz + 0.015],
    radius: 0.0025,
    grain: 'y',
  });
  for (const dy of [-pullH * 0.34, pullH * 0.34]) {
    batch.addCylinder('metal_brass', 0.0032, 0.0032, 0.016, 10, {
      pos: [px, pullY + dy, pz + 0.007],
      rot: [Math.PI / 2, 0, 0],
    });
  }
}

// ============================================================
// Main Builder
// ============================================================

export function buildFoyerAndCorridor(ctx) {
  const root = new THREE.Group();
  root.name = 'FoyerAndCorridor';

  const batch = new GeometryBatcher(ctx);

  // ==========================================================
  // 1. SOLID WALNUT FRONT ENTRY DOOR + FLUTED SIDELIGHT + SMART LOCK
  //    x = 1.83, z: 5.10..6.10, y: 0..2.12 (NO ceiling drum light!)
  // ==========================================================
  {
    const dx = 1.83;
    const zMin = 5.10;
    const zMax = 6.10;
    const zMid = (zMin + zMax) * 0.5; // 5.60
    const doorW = zMax - zMin; // 1.00
    const doorH = 2.12;
    const leafThick = 0.056;

    // Low chamfered stone threshold sill (zero-trip bevel)
    batch.addBox('stone_misty_gray', 0.118, 0.015, doorW, {
      pos: [dx, 0.0075, zMid],
      radius: 0.004,
      grain: 'z',
    });

    // Crisp off-white architectural door casing & jamb liners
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

    // Solid Walnut Door Leaf (z: 5.136..6.064, y: 0.016..2.084)
    const lz0 = zMin + 0.036;
    const lz1 = zMax - 0.036;
    const ly0 = 0.016;
    const ly1 = 2.084;
    const lh = ly1 - ly0; // 2.068
    const lMidY = (ly0 + ly1) * 0.5;

    // Slim frosted fluted glass sidelight strip (width 0.14m at z: 5.894..6.034)
    const gW = 0.14;
    const hingeStileW = 0.030;
    const gz1 = lz1 - hingeStileW; // 6.034
    const gz0 = gz1 - gW; // 5.894
    const gzMid = (gz0 + gz1) * 0.5; // 5.964
    const gy0 = 0.18;
    const gy1 = 1.92;
    const gh = gy1 - gy0;

    // Outer hinge stile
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
    addGlassPane(
      root,
      ctx,
      'glass_fluted',
      0.012,
      gh,
      gW - 0.006,
      [dx, (gy0 + gy1) * 0.5, gzMid],
      'entry_sidelight_glass'
    );

    // Center mullion stile separating panel & glass (z: 5.836..5.894)
    const mullionW = 0.058;
    const mullionZ1 = gz0;
    const mullionZ0 = mullionZ1 - mullionW; // 5.836
    batch.addBox('wood_teak_brown', leafThick, lh, mullionW, {
      pos: [dx, lMidY, (mullionZ0 + mullionZ1) * 0.5],
      radius: 0.003,
      grain: 'y',
    });

    // Main Walnut Frame-and-Panel Section (z: 5.136..5.836)
    const lockStileW = 0.196;
    const innerStileW = 0.096;
    const panelZ0 = lz0 + lockStileW; // 5.332
    const panelZ1 = mullionZ0 - innerStileW; // 5.740
    const pW = panelZ1 - panelZ0; // 0.408
    const pH = 1.64;
    const pMidZ = (panelZ0 + panelZ1) * 0.5; // 5.536
    const pMidY = 1.06;

    batch.addBox('wood_teak_brown', leafThick, lh, lockStileW, {
      pos: [dx, lMidY, (lz0 + panelZ0) * 0.5],
      radius: 0.004,
      grain: 'y',
    });
    batch.addBox('wood_teak_brown', leafThick, lh, innerStileW, {
      pos: [dx, lMidY, (panelZ1 + mullionZ0) * 0.5],
      radius: 0.004,
      grain: 'y',
    });
    batch.addBox('wood_teak_brown', leafThick, 0.224, pW, {
      pos: [dx, 0.128, pMidZ],
      radius: 0.004,
      grain: 'z',
    });
    batch.addBox('wood_teak_brown', leafThick, 0.204, pW, {
      pos: [dx, 1.982, pMidZ],
      radius: 0.004,
      grain: 'z',
    });

    // Tall vertical recessed center panel (z: 5.332..5.740, y: 0.24..1.88)
    batch.addBox('wood_teak_brown', 0.030, pH, pW, {
      pos: [dx, pMidY, pMidZ],
      radius: 0.003,
      grain: 'y',
    });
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
        pos: [mx, pMidY, panelZ0 + 0.011],
        radius: 0.003,
        grain: 'y',
      });
      batch.addBox('wood_teak_brown', 0.012, pH, 0.022, {
        pos: [mx, pMidY, panelZ1 - 0.011],
        radius: 0.003,
        grain: 'y',
      });
      batch.addBox('wood_teak_brown', 0.008, pH - 0.16, 0.018, {
        pos: [dx + sgn * 0.016, pMidY, pMidZ],
        radius: 0.003,
        grain: 'y',
      });
    }

    // Matte Black Smart Keypad Lock + Horizontal Lever Handle (lock stile z=5.278)
    const lockZ = lz0 + 0.142; // 5.278
    const lockY = 1.03;
    batch.addBox('metal_black', 0.024, 0.34, 0.072, {
      pos: [dx + 0.038, lockY, lockZ],
      radius: 0.009,
      grain: 'y',
    });
    batch.addBox('metal_black', 0.022, 0.33, 0.068, {
      pos: [dx - 0.036, lockY, lockZ],
      radius: 0.008,
      grain: 'y',
    });
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        if (r === 3 && (col === 0 || col === 2)) continue;
        batch.addSphere('metal_chrome', 0.0028, 8, 6, {
          pos: [dx - 0.048, lockY + 0.115 - r * 0.021, lockZ - 0.016 + col * 0.016],
        });
      }
    }
    batch.addCylinder('metal_black', 0.020, 0.020, 0.024, 14, {
      pos: [dx + 0.052, lockY - 0.03, lockZ - 0.002],
      rot: [0, 0, Math.PI / 2],
    });
    batch.addBox('metal_black', 0.016, 0.022, 0.132, {
      pos: [dx + 0.072, lockY - 0.03, lockZ + 0.056],
      radius: 0.005,
      grain: 'z',
    });
    batch.addCylinder('metal_black', 0.018, 0.018, 0.022, 14, {
      pos: [dx - 0.050, lockY - 0.03, lockZ - 0.002],
      rot: [0, 0, Math.PI / 2],
    });
    batch.addBox('metal_black', 0.016, 0.022, 0.128, {
      pos: [dx - 0.068, lockY - 0.03, lockZ + 0.054],
      radius: 0.005,
      grain: 'z',
    });
    batch.addBox('metal_black', 0.024, 0.042, 0.012, {
      pos: [dx + 0.058, lockY + 0.095, lockZ],
      radius: 0.004,
    });
    batch.addCylinder('metal_brass', 0.008, 0.008, 0.006, 12, {
      pos: [dx + 0.051, lockY - 0.12, lockZ],
      rot: [0, 0, Math.PI / 2],
    });

    // 3 Heavy Matte Black Hinges along hinge edge (z = 6.064)
    for (const hy of [0.30, 1.05, 1.82]) {
      batch.addCylinder('metal_black', 0.0105, 0.0105, 0.105, 12, {
        pos: [dx + 0.033, hy, zMax - 0.036],
      });
      batch.addSphere('metal_black', 0.011, 10, 8, {
        pos: [dx + 0.033, hy + 0.054, zMax - 0.036],
      });
      batch.addSphere('metal_black', 0.011, 10, 8, {
        pos: [dx + 0.033, hy - 0.054, zMax - 0.036],
      });
      batch.addBox('metal_black', 0.006, 0.092, 0.038, {
        pos: [dx + 0.029, hy, zMax - 0.055],
        radius: 0.002,
      });
    }
  }

  // ==========================================================
  // 2. FULL-HEIGHT BUILT-IN WARM NATURAL WOOD & BREATHABLE RATTAN
  //    FOYER STATION (Scheme C2, ZERO blue doors!)
  //    x: 1.84..3.00 (1.16m), z: 4.36..4.68 (0.32m), y: 0..2.58
  //    Clean vertical split at x = 2.32:
  //      - Left  48cm (1.84..2.32): Elderly-Friendly Bench Nook
  //      - Right 68cm (2.32..3.00): Rattan Grocery & Shoe Cabinet
  // ==========================================================
  {
    const x0 = 1.84;
    const x1 = 3.00;
    const zBack = 4.36;
    const zFront = 4.68;
    const depth = zFront - zBack; // 0.32
    const zMid = (zBack + zFront) * 0.5; // 4.52
    const totalH = 2.58;
    const panelT = 0.022;

    // --- Shared Concealed Warm Shadow-Slot LED Materials ---
    const benchLedMat = makeConcealedLedMat(ctx, 'foyer_bench_led', 0xffd18d, {
      day: 0.32,
      dusk: 1.15,
      night: 1.95,
    });
    const kickLedMat = makeConcealedLedMat(ctx, 'foyer_kick_led', 0xffcf88, {
      day: 0.25,
      dusk: 1.05,
      night: 1.90,
    });
    const counterLedMat = makeConcealedLedMat(ctx, 'foyer_counter_led', 0xffd290, {
      day: 0.32,
      dusk: 1.15,
      night: 1.95,
    });
    const coveLedMat = makeConcealedLedMat(ctx, 'foyer_cove_led', 0xffd699, {
      day: 0.28,
      dusk: 1.05,
      night: 1.80,
    });

    // --- Outer Structural Vertical Cheeks & Center Divider ---
    // Left cheek (x: 1.84..1.862)
    batch.addBox('wood_golden_teak', panelT, totalH, depth, {
      pos: [x0 + panelT * 0.5, totalH * 0.5, zMid],
      radius: 0.0025,
      grain: 'y',
    });
    // Center divider cheek (inner bench face at x = 2.31, east face at x = 2.332)
    const divWestX = 2.31;
    const divEastX = divWestX + panelT; // 2.332
    batch.addBox('wood_golden_teak', panelT, totalH, depth, {
      pos: [divWestX + panelT * 0.5, totalH * 0.5, zMid],
      radius: 0.0025,
      grain: 'y',
    });
    // Right cheek (x: 2.978..3.00)
    batch.addBox('wood_golden_teak', panelT, totalH, depth, {
      pos: [x1 - panelT * 0.5, totalH * 0.5, zMid],
      radius: 0.0025,
      grain: 'y',
    });
    // Continuous top crown cap panel (y: 2.558..2.580)
    batch.addBox('wood_golden_teak', x1 - x0, panelT, depth, {
      pos: [(x0 + x1) * 0.5, totalH - panelT * 0.5, zMid],
      radius: 0.002,
      grain: 'x',
    });

    // Concealed Top Ceiling-Cove Edge LED (tucked cleanly at y = 2.588 along z = 4.66)
    batch.addBox('metal_black', x1 - x0 - 0.04, 0.010, 0.018, {
      pos: [(x0 + x1) * 0.5, 2.594, zFront - 0.02],
      radius: 0.001,
    });
    addLedBar(root, coveLedMat, x1 - x0 - 0.04, 0.007, 0.012, [(x0 + x1) * 0.5, 2.588, zFront - 0.02], 'foyer_cove_led_strip');

    // --------------------------------------------------------
    // 2A. LEFT 48cm (x: 1.84..2.32) — ELDERLY-FRIENDLY BENCH NOOK
    // --------------------------------------------------------
    const bIn0 = x0 + panelT; // 1.862
    const bIn1 = divWestX; // 2.31
    const bW = bIn1 - bIn0; // 0.448
    const bMidX = (bIn0 + bIn1) * 0.5; // 2.086

    // Subtle recessed dark toe-kick (y: 0..0.04, set 6cm back from front)
    batch.addBox('wood_teak_brown', bW, 0.040, depth - 0.06, {
      pos: [bMidX, 0.020, zBack + (depth - 0.06) * 0.5],
      radius: 0.002,
      grain: 'x',
    });
    // Closed solid-teak bench base carcass (y: 0.04..0.38)
    batch.addBox('wood_golden_teak', bW, 0.340, depth - 0.024, {
      pos: [bMidX, 0.210, zBack + (depth - 0.024) * 0.5],
      radius: 0.003,
      grain: 'x',
    });
    // Dark recessed finger-pull reveal channel along top of bench drawer
    batch.addBox('wood_teak_brown', bW - 0.008, 0.026, 0.018, {
      pos: [bMidX, 0.357, zFront - 0.026],
      radius: 0.001,
      grain: 'x',
    });
    // Flush golden-teak bench drawer front (y: 0.056..0.346, facing south z = 4.668)
    batch.addBox('wood_golden_teak', bW - 0.008, 0.290, 0.020, {
      pos: [bMidX, 0.201, zFront - 0.012],
      radius: 0.004,
      grain: 'x',
    });
    // Top bench deck panel under cushion (y: 0.360..0.380)
    batch.addBox('wood_golden_teak', bW, 0.020, depth, {
      pos: [bMidX, 0.370, zMid],
      radius: 0.003,
      grain: 'x',
    });

    // Plump Warm Honey-Caramel Tufted Leather Seat Cushion (y: 0.38..0.45)
    batch.addBox('leather_honey_caramel', bW - 0.006, 0.070, depth - 0.010, {
      pos: [bMidX, 0.415, zMid + 0.003],
      radius: 0.022,
      grain: 'x',
    });
    // Soft bullnose rounded front edge roll on cushion for plush senior comfort
    batch.addCylinder('leather_honey_caramel', 0.026, 0.026, bW - 0.044, 18, {
      pos: [bMidX, 0.414, zFront - 0.014],
      rot: [0, 0, Math.PI / 2],
    });
    // Two gentle tailored seam indentations (subtle stitched creases across cushion)
    for (const sx of [bIn0 + bW * 0.333, bIn0 + bW * 0.667]) {
      batch.addBox('wood_teak_brown', 0.0045, 0.005, depth - 0.070, {
        pos: [sx, 0.449, zMid - 0.002],
        radius: 0.002,
      });
    }

    // Vertical Slatted Golden-Teak Backrest Wall (y: 0.45..2.02, z = 4.375)
    const nookTopY = 2.02;
    const slatH = nookTopY - 0.45; // 1.57
    const slatMidY = (0.45 + nookTopY) * 0.5;
    // Deep recessed dark backing board behind slats for crisp architectural rhythm
    batch.addBox('wood_teak_brown', bW, slatH, 0.012, {
      pos: [bMidX, slatMidY, zBack + 0.006],
      radius: 0.001,
      grain: 'y',
    });
    // 12 crisp vertical golden-teak slats (16mm wide × 18mm deep)
    const slatCount = 12;
    const slatW = 0.016;
    const slatPitch = (bW - slatW - 0.016) / (slatCount - 1);
    for (let i = 0; i < slatCount; i++) {
      const sx = bIn0 + 0.008 + slatW * 0.5 + i * slatPitch;
      batch.addBox('wood_golden_teak', slatW, slatH, 0.018, {
        pos: [sx, slatMidY, zBack + 0.020],
        radius: 0.002,
        grain: 'y',
      });
    }

    // Sturdy Vertical Solid-Teak Elderly Grab Handle (起身借力扶手)
    // Mounted vertically on right divider cheek (x = 2.31, z = 4.61, y: 0.72..1.32)
    // Bar offset cleanly 42mm west so elderly fingers wrap comfortably around the grip!
    const grabMountX = divWestX; // 2.31
    const grabBarX = grabMountX - 0.042; // 2.268
    const grabZ = 4.61;
    const grabY0 = 0.72;
    const grabY1 = 1.32;
    batch.addCylinder('wood_golden_teak', 0.017, 0.017, grabY1 - grabY0, 18, {
      pos: [grabBarX, (grabY0 + grabY1) * 0.5, grabZ],
    });
    // Smoothly turned rounded top & bottom dome ends
    batch.addSphere('wood_golden_teak', 0.017, 16, 12, {
      pos: [grabBarX, grabY1, grabZ],
      scale: [1, 1.05, 1],
    });
    batch.addSphere('wood_golden_teak', 0.017, 16, 12, {
      pos: [grabBarX, grabY0, grabZ],
      scale: [1, 1.05, 1],
    });
    // 2 Brushed-Brass Standoff Brackets + Wall Escutcheon Rosettes
    for (const by of [grabY0 + 0.085, grabY1 - 0.085]) {
      // Wall flange rosette flush on divider cheek (x = 2.31)
      batch.addCylinder('metal_brass', 0.021, 0.022, 0.010, 16, {
        pos: [grabMountX - 0.005, by, grabZ],
        rot: [0, 0, Math.PI / 2],
      });
      // Standoff horizontal brass neck rod
      batch.addCylinder('metal_brass', 0.0075, 0.0085, 0.044, 12, {
        pos: [grabMountX - 0.022, by, grabZ],
        rot: [0, 0, Math.PI / 2],
      });
      // Brass collar sleeve around teak handle shaft
      batch.addCylinder('metal_brass', 0.0192, 0.0192, 0.022, 16, {
        pos: [grabBarX, by, grabZ],
      });
    }

    // Upper Warm-Wood Coat Peg Rail (y = 1.80, z = 4.395) with 4 turned pegs
    const railY = 1.80;
    const railZ = zBack + 0.035;
    batch.addBox('wood_golden_teak', bW - 0.024, 0.056, 0.018, {
      pos: [bMidX, railY, railZ],
      radius: 0.004,
      grain: 'x',
    });
    const pegXs = [bIn0 + 0.064, bIn0 + 0.176, bIn0 + 0.288, bIn0 + 0.386];
    for (const px of pegXs) {
      // Turned tapered wooden peg projecting south (+z)
      batch.addCylinder('wood_golden_teak', 0.010, 0.0125, 0.064, 14, {
        pos: [px, railY, zBack + 0.068],
        rot: [Math.PI / 2, 0, 0],
      });
      batch.addSphere('wood_golden_teak', 0.011, 12, 10, {
        pos: [px, railY, zBack + 0.100],
      });
    }

    // Daily-Life Coat Rail Props:
    // 1) Peg 1: Folded beige linen everyday jacket draped organically
    {
      const jx = pegXs[0];
      const jy = railY;
      const jz = zBack + 0.082;
      // Collar loop resting directly over peg 1
      root.add(
        makeTubeMesh(
          ctx,
          'fabric_linen_oat',
          [
            [jx - 0.018, jy - 0.028, jz + 0.008],
            [jx - 0.016, jy + 0.014, jz - 0.014],
            [jx, jy + 0.020, jz - 0.018],
            [jx + 0.016, jy + 0.014, jz - 0.014],
            [jx + 0.018, jy - 0.028, jz + 0.008],
          ],
          0.010,
          14,
          8,
          { name: 'foyer_linen_jacket_collar' }
        )
      );
      // Draped narrow folded jacket body panels (hanging cleanly y: 1.18..1.77)
      batch.addBox('fabric_linen_oat', 0.088, 0.56, 0.036, {
        pos: [jx + 0.004, 1.47, zBack + 0.078],
        rot: [0.03, 0.08, 0.02],
        radius: 0.016,
        grain: 'y',
      });
      // Outer soft lapel/fold pleat
      batch.addBox('fabric_linen_oat', 0.062, 0.50, 0.028, {
        pos: [jx + 0.020, 1.45, zBack + 0.102],
        rot: [0.04, 0.22, -0.02],
        radius: 0.013,
        grain: 'y',
      });
      // Left gently curved draped sleeve
      root.add(
        makeTubeMesh(
          ctx,
          'fabric_linen_oat',
          [
            [jx - 0.022, 1.72, zBack + 0.082],
            [jx - 0.032, 1.54, zBack + 0.096],
            [jx - 0.028, 1.36, zBack + 0.104],
            [jx - 0.020, 1.24, zBack + 0.094],
          ],
          0.022,
          16,
          10,
          { name: 'foyer_linen_jacket_sleeve' }
        )
      );
      // Subtle small horn button detail along placket
      for (const by of [1.56, 1.44, 1.32]) {
        batch.addCylinder('wood_teak_brown', 0.006, 0.006, 0.005, 10, {
          pos: [jx + 0.024, by, zBack + 0.116],
          rot: [Math.PI / 2, 0, 0],
        });
      }
    }

    // 2) Peg 2: Natural cream canvas grocery tote bag with 2 looped straps
    {
      const tx = pegXs[1];
      const tz = zBack + 0.080;
      // Front & rear looped canvas straps draping over peg 2
      for (const dz of [-0.012, 0.012]) {
        root.add(
          makeTubeMesh(
            ctx,
            'fabric_linen_oat',
            [
              [tx - 0.038, 1.55, tz + dz],
              [tx - 0.022, 1.71, tz + dz * 0.7],
              [tx, 1.816, tz + dz * 0.5],
              [tx + 0.022, 1.71, tz + dz * 0.7],
              [tx + 0.038, 1.55, tz + dz],
            ],
            0.0065,
            18,
            8,
            { name: `foyer_tote_strap_${dz > 0 ? 'f' : 'b'}` }
          )
        );
      }
      // Gently puffed hanging canvas tote pouch (y: 1.26..1.57)
      batch.addBox('fabric_linen_oat', 0.120, 0.300, 0.042, {
        pos: [tx + 0.002, 1.415, tz + 0.008],
        rot: [0.02, -0.06, 0.015],
        radius: 0.016,
        grain: 'y',
      });
      // Soft folded side gusset highlight
      batch.addBox('fabric_linen_oat', 0.022, 0.270, 0.052, {
        pos: [tx + 0.054, 1.41, tz + 0.006],
        rot: [0, 0.12, 0.02],
        radius: 0.010,
      });
    }

    // 3) Peg 3: Slim folded umbrella with curved wood J-handle
    {
      const ux = pegXs[2];
      const uz = zBack + 0.082;
      // Curved turned dark-wood J-handle hooking smoothly over peg 3
      root.add(
        makeTubeMesh(
          ctx,
          'wood_teak_brown',
          [
            [ux, 1.70, uz],
            [ux, 1.79, uz - 0.006],
            [ux, 1.825, uz + 0.012],
            [ux, 1.805, uz + 0.032],
            [ux, 1.755, uz + 0.030],
          ],
          0.0085,
          18,
          10,
          { name: 'foyer_umbrella_handle' }
        )
      );
      // Slim dark muted navy-charcoal folded canopy cone (echoing restrained blue accent!)
      batch.addCylinder('fabric_navy', 0.023, 0.012, 0.34, 14, {
        pos: [ux, 1.525, uz + 0.002],
        rot: [0.02, 0, -0.02],
      });
      // Brass snap wrap strap band around folded canopy waist
      batch.addCylinder('wood_teak_brown', 0.0205, 0.0205, 0.018, 14, {
        pos: [ux, 1.52, uz + 0.002],
      });
      batch.addSphere('metal_brass', 0.0045, 8, 6, {
        pos: [ux, 1.52, uz + 0.022],
      });
      // Slender matte-black ferrule tip at bottom
      batch.addCylinder('metal_black', 0.0055, 0.0035, 0.055, 10, {
        pos: [ux + 0.004, 1.335, uz - 0.002],
      });
    }

    // Upper Overhead Warm-Oak Storage Cabinet (y: 2.02..2.58)
    const upY0 = 2.02;
    const upY1 = totalH - panelT; // 2.558
    const upH = upY1 - upY0; // 0.538
    const upMidY = (upY0 + upY1) * 0.5;
    // Bottom soffit deck panel
    batch.addBox('wood_golden_teak', bW, 0.022, depth, {
      pos: [bMidX, upY0 + 0.011, zMid],
      radius: 0.002,
      grain: 'x',
    });
    // Recessed cabinet box behind doors
    batch.addBox('wood_teak_brown', bW - 0.008, upH - 0.022, depth - 0.036, {
      pos: [bMidX, upMidY + 0.011, zBack + (depth - 0.036) * 0.5],
      radius: 0.002,
    });
    // Twin flush golden-teak doors (facing south z = 4.670)
    const upDoorGap = 0.004;
    const upDoorW = (bW - upDoorGap - 0.008) * 0.5;
    for (let i = 0; i < 2; i++) {
      const dcx = bIn0 + 0.004 + upDoorW * 0.5 + i * (upDoorW + upDoorGap);
      batch.addBox('wood_golden_teak', upDoorW, upH - 0.008, 0.020, {
        pos: [dcx, upMidY, zFront - 0.010],
        radius: 0.0025,
        grain: 'y',
      });
      // Tiny discreet brass knob pull near lower meeting edge
      const kx = dcx + (i === 0 ? 1 : -1) * (upDoorW * 0.5 - 0.026);
      batch.addCylinder('metal_brass', 0.006, 0.004, 0.014, 12, {
        pos: [kx, upY0 + 0.075, zFront + 0.006],
        rot: [Math.PI / 2, 0, 0],
      });
    }

    // Concealed Warm Shadow-Slot LED Strip tucked under y = 2.012 washing slatted wall & coats
    batch.addBox('metal_black', bW - 0.03, 0.008, 0.016, {
      pos: [bMidX, 2.016, zBack + 0.065],
      radius: 0.001,
    });
    addLedBar(root, benchLedMat, bW - 0.04, 0.006, 0.010, [bMidX, 2.012, zBack + 0.065], 'foyer_bench_led_strip');

    // --------------------------------------------------------
    // 2B. RIGHT 68cm (x: 2.32..3.00) — RATTAN GROCERY & SHOE CABINET
    // --------------------------------------------------------
    const cIn0 = divEastX; // 2.332
    const cIn1 = x1 - panelT; // 2.978
    const cW = cIn1 - cIn0; // 0.646
    const cMidX = (cIn0 + cIn1) * 0.5; // 2.655

    // Bottom 18cm Floating Shoe Recess (y: 0..0.18)
    // Recessed dark back plinth for grounding shadow depth
    batch.addBox('wood_teak_brown', cW, 0.18, 0.024, {
      pos: [cMidX, 0.09, zBack + 0.012],
      radius: 0.001,
    });
    // Concealed warm sensor toe-kick LED strip under y = 0.174
    batch.addBox('metal_black', cW - 0.04, 0.008, 0.018, {
      pos: [cMidX, 0.177, zFront - 0.105],
      radius: 0.001,
    });
    addLedBar(root, kickLedMat, cW - 0.06, 0.006, 0.012, [cMidX, 0.174, zFront - 0.105], 'foyer_kick_led_strip');

    // 2 neat pairs of Japanese oat-linen slippers in bottom recess
    addSlipper(batch, cIn0 + 0.072, zBack + 0.175, 0.05);
    addSlipper(batch, cIn0 + 0.172, zBack + 0.170, -0.04);
    addSlipper(batch, cIn0 + 0.284, zBack + 0.182, 0.03);
    addSlipper(batch, cIn0 + 0.384, zBack + 0.175, -0.05);

    // 1 woven rattan storage basket neatly tucked under right side
    {
      const rbx = cIn1 - 0.108; // 2.870
      const rbz = zBack + 0.155; // 4.515
      const rbW = 0.175;
      const rbD = 0.21;
      const rbH = 0.14;
      batch.addBox('rattan_weave', rbW, rbH, rbD, {
        pos: [rbx, rbH * 0.5, rbz],
        radius: 0.011,
        grain: 'x',
      });
      batch.addBox('wood_teak_brown', rbW - 0.026, 0.016, rbD - 0.026, {
        pos: [rbx, rbH - 0.006, rbz],
        radius: 0.004,
      });
      batch.addBox('wood_golden_teak', rbW + 0.008, 0.014, rbD + 0.008, {
        pos: [rbx, rbH - 0.004, rbz],
        radius: 0.004,
        grain: 'x',
      });
      batch.addBox('wood_teak_brown', 0.046, 0.016, 0.012, {
        pos: [rbx, rbH * 0.65, rbz + rbD * 0.5 + 0.004],
        radius: 0.003,
      });
      batch.addBox('fabric_linen_oat', 0.135, 0.024, 0.125, {
        pos: [rbx - 0.008, rbH + 0.004, rbz],
        rot: [0, 0.14, 0],
        radius: 0.010,
      });
    }

    // Lower Cabinet (y: 0.18..0.90)
    const lowY0 = 0.18;
    const lowTop = 0.90;
    const lowDeckT = 0.024;
    // Bottom deck panel
    batch.addBox('wood_golden_teak', cW, 0.022, depth, {
      pos: [cMidX, lowY0 + 0.011, zMid],
      radius: 0.002,
      grain: 'x',
    });
    // Dark recessed interior backing plane behind breathable rattan doors
    batch.addBox('wood_teak_brown', cW - 0.008, lowTop - lowY0 - 0.044, depth - 0.046, {
      pos: [cMidX, (lowY0 + lowTop - lowDeckT) * 0.5 + 0.011, zBack + (depth - 0.046) * 0.5],
      radius: 0.002,
    });
    // Beveled warm golden-teak grocery countertop slab (y: 0.876..0.900)
    batch.addBox('wood_golden_teak', cW + 0.004, lowDeckT, depth + 0.008, {
      pos: [cMidX, lowTop - lowDeckT * 0.5, zMid + 0.004],
      radius: 0.006,
      grain: 'x',
    });
    // 2 framed golden-teak + breathable rattan_weave doors (lower)
    const cabDoorGap = 0.006;
    const cabDoorW = (cW - cabDoorGap - 0.008) * 0.5; // ~0.3885
    const lowDoorY0 = lowY0 + 0.020;
    const lowDoorY1 = lowTop - lowDeckT - 0.004;
    const lowDoorH = lowDoorY1 - lowDoorY0;
    const lowDoorMidY = (lowDoorY0 + lowDoorY1) * 0.5;
    for (let i = 0; i < 2; i++) {
      const dcx = cIn0 + 0.004 + cabDoorW * 0.5 + i * (cabDoorW + cabDoorGap);
      addRattanFrameDoor(batch, dcx, lowDoorMidY, zFront - 0.011, cabDoorW, lowDoorH, {
        rail: 0.036,
        thick: 0.022,
        pullSide: i === 0 ? 1 : -1,
        pullY: lowDoorY1 - 0.095,
        pullH: 0.068,
      });
    }

    // Waist-High Recessed Open Grocery & Parcel Drop-Off Countertop (y: 0.90..1.48)
    const nicheY0 = lowTop; // 0.90
    const nicheY1 = 1.48;
    const nicheH = nicheY1 - nicheY0; // 0.58
    const nicheMidY = (nicheY0 + nicheY1) * 0.5;
    // Warm golden-teak back lining inside open niche
    batch.addBox('wood_golden_teak', cW, nicheH, 0.016, {
      pos: [cMidX, nicheMidY, zBack + 0.008],
      radius: 0.002,
      grain: 'x',
    });
    // Concealed warm shadow-slot LED strip tucked under y = 1.472
    batch.addBox('metal_black', cW - 0.04, 0.008, 0.018, {
      pos: [cMidX, 1.476, zFront - 0.085],
      radius: 0.001,
    });
    addLedBar(root, counterLedMat, cW - 0.06, 0.006, 0.012, [cMidX, 1.472, zFront - 0.085], 'foyer_counter_led_strip');

    // --- Countertop Prop A: Kraft-Paper Grocery Bag w/ Leafy Greens & 2 Bright Oranges at (2.803, 0.90, 4.530) ---
    {
      const gx = cIn1 - 0.175; // 2.803
      const gy = nicheY0; // 0.90
      const gz = zMid + 0.010; // 4.530
      const bw = 0.165;
      const bd = 0.120;
      const bh = 0.235;

      const kraftMat = new THREE.MeshStandardMaterial({
        color: 0xb89164,
        roughness: 0.91,
        metalness: 0.0,
      });
      const orangeMat = new THREE.MeshStandardMaterial({
        color: 0xd97828,
        roughness: 0.62,
        metalness: 0.0,
      });
      const bagYaw = -0.14;
      const bagGroup = new THREE.Group();
      bagGroup.position.set(gx, gy, gz);
      bagGroup.rotation.y = bagYaw;
      bagGroup.name = 'foyer_grocery_bag';
      root.add(bagGroup);

      const addBagWall = (w, h, d, lx, ly, lz, rx = 0, ry = 0, rz = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), kraftMat);
        m.position.set(lx, ly, lz);
        m.rotation.set(rx, ry, rz);
        m.castShadow = true;
        m.receiveShadow = true;
        bagGroup.add(m);
      };

      // Solid bottom + hollow open-top 4 walls slightly flared outward
      addBagWall(bw, 0.008, bd, 0, 0.004, 0);
      addBagWall(bw, bh, 0.006, 0, bh * 0.5, bd * 0.5, 0.04, 0, 0); // front
      addBagWall(bw, bh, 0.006, 0, bh * 0.5, -bd * 0.5, -0.04, 0, 0); // back
      addBagWall(0.006, bh, bd, -bw * 0.5, bh * 0.5, 0, 0, 0, 0.03); // left
      addBagWall(0.006, bh, bd, bw * 0.5, bh * 0.5, 0, 0, 0, -0.03); // right
      // Subtle crinkled folded collar rim panels along top edge
      addBagWall(bw * 0.48, 0.022, 0.005, -bw * 0.25, bh - 0.004, bd * 0.5 + 0.006, 0.35, 0.08, -0.04);
      addBagWall(bw * 0.52, 0.024, 0.005, bw * 0.24, bh - 0.002, bd * 0.5 + 0.008, 0.28, -0.06, 0.05);
      addBagWall(bw * 0.50, 0.022, 0.005, -bw * 0.22, bh - 0.002, -bd * 0.5 - 0.007, -0.30, -0.05, 0.04);
      addBagWall(bw * 0.50, 0.022, 0.005, bw * 0.22, bh - 0.004, -bd * 0.5 - 0.006, -0.25, 0.08, -0.03);
      // Dark interior kraft fill bottom below produce
      const innerShadow = new THREE.Mesh(
        new THREE.BoxGeometry(bw - 0.016, bh * 0.65, bd - 0.016),
        ctx.mat('wood_teak_brown')
      );
      innerShadow.position.set(0, bh * 0.33, 0);
      bagGroup.add(innerShadow);

      // 2 Bright Oranges peeking cheerfully out the front-right rim
      const orangeSpecs = [
        [0.034, bh - 0.012, 0.020, 0.032],
        [-0.022, bh - 0.022, 0.024, 0.030],
      ];
      orangeSpecs.forEach(([ox, oy, oz, r], idx) => {
        const om = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), orangeMat);
        om.position.set(ox, oy, oz);
        om.scale.set(1.03, 0.96, 1.0);
        om.castShadow = true;
        om.receiveShadow = true;
        om.name = `foyer_orange_${idx}`;
        bagGroup.add(om);
        // Tiny dark-green calyx stem dot on top
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.006, 6), ctx.mat('plant_leaf'));
        stem.position.set(ox, oy + r * 0.94, oz);
        bagGroup.add(stem);
      });

      // Lush green leafy vegetables rising organically out the bag mouth
      const vegStems = [
        [[-0.035, bh - 0.08, -0.01], [-0.042, bh + 0.03, -0.02], [-0.072, bh + 0.09, -0.025]],
        [[-0.012, bh - 0.08, -0.01], [-0.018, bh + 0.05, -0.005], [-0.034, bh + 0.125, 0.012]],
        [[0.012, bh - 0.08, -0.015], [0.026, bh + 0.045, -0.022], [0.058, bh + 0.115, -0.028]],
        [[0.036, bh - 0.08, -0.01], [0.055, bh + 0.03, 0.005], [0.088, bh + 0.085, 0.015]],
        [[0.002, bh - 0.08, 0.002], [0.005, bh + 0.04, 0.016], [0.016, bh + 0.10, 0.034]],
      ];
      vegStems.forEach((pts, i) => {
        const vecs = pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
        const stGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vecs), 10, 0.0042, 6, false);
        const stMesh = new THREE.Mesh(stGeo, ctx.mat('plant_leaf'));
        stMesh.castShadow = true;
        stMesh.receiveShadow = true;
        bagGroup.add(stMesh);

        // Broad leafy fans crowning each stalk
        const tip = pts[2];
        const mid = pts[1];
        for (let l = 0; l < 3; l++) {
          const lfGeo = new THREE.SphereGeometry(1, 10, 8);
          const lf = new THREE.Mesh(lfGeo, ctx.mat('plant_leaf'));
          const t = 0.55 + l * 0.25;
          lf.position.set(
            THREE.MathUtils.lerp(mid[0], tip[0], t) + (l - 1) * 0.016,
            THREE.MathUtils.lerp(mid[1], tip[1], t) + 0.008 * l,
            THREE.MathUtils.lerp(mid[2], tip[2], t) + (l === 1 ? 0.012 : -0.008)
          );
          lf.rotation.set(-0.35 + l * 0.28, i * 0.6 + l * 0.7, (i - 2) * 0.22);
          lf.scale.set(0.034 + (l % 2) * 0.010, 0.005, 0.022 + (l % 2) * 0.008);
          lf.castShadow = true;
          lf.receiveShadow = true;
          bagGroup.add(lf);
        }
      });
    }

    // --- Countertop Prop B: Turned Dark-Wood Key & Eyeglasses Catchall Tray at (2.507, 0.90, 4.540) ---
    {
      const kx = cIn0 + 0.175; // 2.507
      const ky = nicheY0; // 0.90
      const kz = zMid + 0.020; // 4.540
      // Sculpted oval turned dark-wood valet tray
      const trayMesh = makeLatheMesh(
        ctx,
        'wood_teak_brown',
        [
          [0.001, 0.0],
          [0.068, 0.0],
          [0.076, 0.006],
          [0.088, 0.022],
          [0.088, 0.028],
          [0.081, 0.028],
          [0.074, 0.014],
          [0.060, 0.009],
          [0.001, 0.009],
        ],
        28,
        { pos: [kx, ky, kz], scale: [1.35, 1.0, 0.92], name: 'foyer_catchall_tray' }
      );
      root.add(trayMesh);

      // Brass keys (split keyring + 2 cut keys)
      const ringGeo = new THREE.TorusGeometry(0.013, 0.0022, 8, 18);
      const ringMesh = new THREE.Mesh(ringGeo, ctx.mat('metal_brass'));
      ringMesh.position.set(kx - 0.048, ky + 0.012, kz + 0.008);
      ringMesh.rotation.set(Math.PI / 2, 0.08, 0);
      ringMesh.castShadow = true;
      root.add(ringMesh);
      batch.addBox('metal_brass', 0.040, 0.003, 0.007, {
        pos: [kx - 0.026, ky + 0.012, kz + 0.016],
        rot: [0, -0.32, 0],
        radius: 0.001,
      });
      batch.addBox('metal_brass', 0.036, 0.003, 0.007, {
        pos: [kx - 0.028, ky + 0.013, kz + 0.000],
        rot: [0, 0.25, 0],
        radius: 0.001,
      });

      // Slim black eyeglasses frame resting cleanly inside tray
      const glassGroup = new THREE.Group();
      glassGroup.position.set(kx + 0.018, ky + 0.017, kz - 0.006);
      glassGroup.rotation.set(0.08, -0.32, 0);
      glassGroup.name = 'foyer_eyeglasses';
      root.add(glassGroup);
      for (const sx of [-0.024, 0.024]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0024, 8, 20), ctx.mat('metal_black'));
        rim.position.set(sx, 0, 0.018);
        rim.castShadow = true;
        glassGroup.add(rim);
        // Folded slim temple arm
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.004, 0.078), ctx.mat('metal_black'));
        arm.position.set(sx + (sx > 0 ? 0.016 : -0.016), 0.003, -0.020);
        arm.rotation.y = sx > 0 ? -0.18 : 0.18;
        arm.castShadow = true;
        glassGroup.add(arm);
      }
      // Nose bridge
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.0026, 0.0026), ctx.mat('metal_black'));
      bridge.position.set(0, 0.003, 0.018);
      glassGroup.add(bridge);

      // Tiny box-cutter (matte black body + brass slider + steel blade sliver)
      batch.addBox('metal_black', 0.088, 0.011, 0.018, {
        pos: [kx + 0.008, ky + 0.014, kz + 0.036],
        rot: [0, 0.14, 0],
        radius: 0.003,
      });
      batch.addBox('metal_terracotta', 0.016, 0.005, 0.010, {
        pos: [kx + 0.024, ky + 0.021, kz + 0.034],
        rot: [0, 0.14, 0],
        radius: 0.001,
      });
      batch.addBox('metal_chrome', 0.016, 0.002, 0.011, {
        pos: [kx + 0.056, ky + 0.014, kz + 0.029],
        rot: [0, 0.14, 0],
        radius: 0.0005,
      });
    }

    // Upper Cabinet (y: 1.48..2.58)
    const cUpY0 = nicheY1; // 1.48
    const cUpY1 = totalH - panelT; // 2.558
    // Bottom soffit deck panel of upper cabinet
    batch.addBox('wood_golden_teak', cW, 0.022, depth, {
      pos: [cMidX, cUpY0 + 0.011, zMid],
      radius: 0.002,
      grain: 'x',
    });
    // Dark recessed interior backing plane behind breathable rattan doors
    batch.addBox('wood_teak_brown', cW - 0.008, cUpY1 - cUpY0 - 0.022, depth - 0.046, {
      pos: [cMidX, (cUpY0 + cUpY1) * 0.5 + 0.011, zBack + (depth - 0.046) * 0.5],
      radius: 0.002,
    });
    // 2 matching framed golden-teak + breathable rattan_weave doors (upper)
    const upCDoorY0 = cUpY0 + 0.018;
    const upCDoorY1 = cUpY1 - 0.004;
    const upCDoorH = upCDoorY1 - upCDoorY0;
    const upCDoorMidY = (upCDoorY0 + upCDoorY1) * 0.5;
    for (let i = 0; i < 2; i++) {
      const dcx = cIn0 + 0.004 + cabDoorW * 0.5 + i * (cabDoorW + cabDoorGap);
      addRattanFrameDoor(batch, dcx, upCDoorMidY, zFront - 0.011, cabDoorW, upCDoorH, {
        rail: 0.036,
        thick: 0.022,
        pullSide: i === 0 ? 1 : -1,
        pullY: upCDoorY0 + 0.095,
        pullH: 0.068,
      });
    }
  }

  // ==========================================================
  // 3. KITCHEN NORTH WALL WOODEN-GRID GLASS SLIDING DOOR (PRESERVED!)
  //    x: 2.53..3.77, z: 6.15..6.26, y: 0..2.12
  // ==========================================================
  {
    const kx0 = 2.53;
    const kx1 = 3.77;
    const kW = kx1 - kx0; // 1.24
    const kMidX = (kx0 + kx1) * 0.5; // 3.15
    const kzMid = 6.205;
    const kH = 2.12;

    batch.addBox('wood_golden_teak', 0.032, kH, 0.110, {
      pos: [kx0 + 0.016, kH * 0.5, kzMid],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', 0.032, kH, 0.110, {
      pos: [kx1 - 0.016, kH * 0.5, kzMid],
      radius: 0.003,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', kW + 0.04, 0.034, 0.118, {
      pos: [kMidX, kH - 0.017, kzMid],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('metal_black', kW - 0.064, 0.008, 0.068, {
      pos: [kMidX, 0.004, kzMid],
      radius: 0.002,
      grain: 'x',
    });
    batch.addBox('metal_black', kW + 0.02, 0.036, 0.082, {
      pos: [kMidX, kH - 0.046, kzMid],
      radius: 0.002,
      grain: 'x',
    });
    batch.addBox('wood_golden_teak', kW + 0.04, 0.068, 0.018, {
      pos: [kMidX, kH - 0.044, 6.148],
      radius: 0.003,
      grain: 'x',
    });

    const buildShojiPanel = (xLeft, width, zCenter, namePrefix) => {
      const pBot = 0.012;
      const pTop = 2.048;
      const pH = pTop - pBot;
      const pMidY = (pBot + pTop) * 0.5;
      const pMidX = xLeft + width * 0.5;
      const pThick = 0.030;
      const stile = 0.042;
      const topRail = 0.046;
      const botRail = 0.095;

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

      for (const rx of [xLeft + 0.09, xLeft + width - 0.09]) {
        batch.addCylinder('metal_black', 0.012, 0.012, 0.014, 10, {
          pos: [rx, pTop + 0.014, zCenter],
          rot: [Math.PI / 2, 0, 0],
        });
      }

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

    buildShojiPanel(3.12, 0.62, 6.224, 'kitchen_door_east');
    buildShojiPanel(2.56, 0.62, 6.186, 'kitchen_door_west');
  }

  // ==========================================================
  // 4. CORRIDOR GALLERY END-WALL VISTA (Scheme C2!)
  //    x = 6.66, z: 6.15..7.05, facing West toward Foyer
  // ==========================================================
  {
    const wallH = 2.65;
    const ewZ0 = 6.15;
    const ewZ1 = 7.05;
    const ewMidZ = (ewZ0 + ewZ1) * 0.5; // 6.60
    const ewW = ewZ1 - ewZ0; // 0.90

    // Freestanding West End-Wall structural core (x: 6.66..6.77, z: 6.15..7.05)
    batch.addBox('wall_paint', 0.11, wallH, ewW, {
      pos: [6.715, wallH * 0.5, ewMidZ],
      radius: 0.003,
      grain: 'y',
    });

    // Crisp low teak skirting baseboard along bottom of end-wall panel (y: 0..0.08)
    batch.addBox('wood_golden_teak', 0.014, 0.080, ewW, {
      pos: [6.653, 0.040, ewMidZ],
      radius: 0.002,
      grain: 'z',
    });

    // Full-Height Golden-Teak Architectural Perimeter Wall Frame
    // (32mm x 22mm border outlining warm off-white panel z: 6.16..7.04, y: 0.08..2.58)
    const pfZ0 = 6.16;
    const pfZ1 = 7.04;
    const pfY0 = 0.08;
    const pfY1 = 2.58;
    const pfW = 0.032;
    const pfD = 0.022;
    const pfX = 6.66 - pfD * 0.5; // 6.649 (flush against x=6.66 west wall face)

    // Left (north) & Right (south) vertical frame stiles
    batch.addBox('wood_golden_teak', pfD, pfY1 - pfY0, pfW, {
      pos: [pfX, (pfY0 + pfY1) * 0.5, pfZ0 + pfW * 0.5],
      radius: 0.0025,
      grain: 'y',
    });
    batch.addBox('wood_golden_teak', pfD, pfY1 - pfY0, pfW, {
      pos: [pfX, (pfY0 + pfY1) * 0.5, pfZ1 - pfW * 0.5],
      radius: 0.0025,
      grain: 'y',
    });
    // Top & Bottom horizontal frame rails
    batch.addBox('wood_golden_teak', pfD, pfW, pfZ1 - pfZ0 - pfW * 2, {
      pos: [pfX, pfY1 - pfW * 0.5, ewMidZ],
      radius: 0.0025,
      grain: 'z',
    });
    batch.addBox('wood_golden_teak', pfD, pfW, pfZ1 - pfZ0 - pfW * 2, {
      pos: [pfX, pfY0 + pfW * 0.5, ewMidZ],
      radius: 0.0025,
      grain: 'z',
    });

    // ONE Refined Vertical Japandi-Nordic Abstract Canvas
    // w = 0.54m, h = 0.72m, center at (x = 6.645, y = 1.72, z = 6.60)
    {
      const artW = 0.54;
      const artH = 0.72;
      const artX = 6.645;
      const artY = 1.72;
      const artZ = 6.60;
      const bdr = 0.018;
      const frameD = 0.026;

      // Golden-teak mitered frame
      batch.addBox('wood_golden_teak', frameD, bdr, artW, {
        pos: [artX, artY + artH * 0.5 - bdr * 0.5, artZ],
        radius: 0.0025,
        grain: 'z',
      });
      batch.addBox('wood_golden_teak', frameD, bdr, artW, {
        pos: [artX, artY - artH * 0.5 + bdr * 0.5, artZ],
        radius: 0.0025,
        grain: 'z',
      });
      batch.addBox('wood_golden_teak', frameD, artH - bdr * 2, bdr, {
        pos: [artX, artY, artZ - artW * 0.5 + bdr * 0.5],
        radius: 0.0025,
        grain: 'y',
      });
      batch.addBox('wood_golden_teak', frameD, artH - bdr * 2, bdr, {
        pos: [artX, artY, artZ + artW * 0.5 - bdr * 0.5],
        radius: 0.0025,
        grain: 'y',
      });
      // Backboard
      batch.addBox('wood_teak_brown', 0.008, artH - bdr * 1.4, artW - bdr * 1.4, {
        pos: [artX + 0.008, artY, artZ],
        radius: 0.001,
      });

      // High-res procedural Scheme C2 abstract canvas plane facing West (-X)
      const c2Tex = createSchemeC2AbstractTexture();
      const c2Mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: c2Tex || undefined,
        roughness: 0.90,
        metalness: 0.0,
      });
      if (!c2Tex) c2Mat.color.setHex(0xe8dfd0);
      const artPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(artW - bdr * 2 + 0.004, artH - bdr * 2 + 0.004),
        c2Mat
      );
      artPlane.position.set(artX - 0.006, artY, artZ);
      artPlane.rotation.y = -Math.PI / 2;
      artPlane.castShadow = false;
      artPlane.receiveShadow = true;
      artPlane.name = 'corridor_c2_abstract_canvas';
      root.add(artPlane);
    }

    // Slim Floating Warm-Oak Wall-Mounted Console Shelf
    // x: 6.44..6.655 (only 21.5cm deep!), z: 6.26..6.94, y: 0.84..0.94
    {
      const sx0 = 6.44;
      const sx1 = 6.655;
      const sD = sx1 - sx0; // 0.215
      const sMidX = (sx0 + sx1) * 0.5;
      const sz0 = 6.26;
      const sz1 = 6.94;
      const sW = sz1 - sz0; // 0.68
      const sMidZ = (sz0 + sz1) * 0.5; // 6.60
      const sy0 = 0.84;
      const sy1 = 0.94;
      const sH = sy1 - sy0; // 0.10

      // Main floating carcass recessed 1.8cm behind drawer faces
      batch.addBox('wood_golden_teak', sD - 0.018, sH, sW, {
        pos: [sMidX + 0.009, (sy0 + sy1) * 0.5, sMidZ],
        radius: 0.003,
        grain: 'z',
      });
      // Top crisp overhanging lip
      batch.addBox('wood_golden_teak', sD, 0.016, sW, {
        pos: [sMidX, sy1 - 0.008, sMidZ],
        radius: 0.003,
        grain: 'z',
      });
      // Dark shadow reveal channel for finger pull & center drawer divider
      batch.addBox('wood_teak_brown', 0.018, 0.016, sW - 0.012, {
        pos: [sx0 + 0.022, sy1 - 0.022, sMidZ],
        radius: 0.001,
      });
      batch.addBox('wood_teak_brown', 0.018, 0.068, 0.008, {
        pos: [sx0 + 0.022, sy0 + 0.036, sMidZ],
        radius: 0.001,
      });
      // 2 sleek handleless golden-teak drawer fronts facing West (-X)
      const drW = (sW - 0.012) * 0.5; // 0.284
      for (let i = 0; i < 2; i++) {
        const dz = i === 0 ? sz0 + 0.002 + drW * 0.5 : sz1 - 0.002 - drW * 0.5;
        batch.addBox('wood_golden_teak', 0.018, 0.066, drW, {
          pos: [sx0 + 0.009, sy0 + 0.035, dz],
          radius: 0.003,
          grain: 'z',
        });
      }

      // Shelf Curated Props (resting at y = 0.94):
      const shelfTopY = sy1;

      // 1) Turned stoneware vase + delicate dried twigs (north side, z = 6.40)
      const vx = 6.55;
      const vz = 6.40;
      root.add(
        makeLatheMesh(
          ctx,
          'stone_misty_gray',
          [
            [0.001, 0.0],
            [0.032, 0.0],
            [0.044, 0.016],
            [0.050, 0.042],
            [0.042, 0.072],
            [0.024, 0.098],
            [0.018, 0.116],
            [0.020, 0.128],
            [0.015, 0.128],
            [0.013, 0.105],
          ],
          24,
          { pos: [vx, shelfTopY, vz], name: 'corridor_shelf_vase' }
        )
      );
      const twigs = [
        [[vx, shelfTopY + 0.10, vz], [vx - 0.01, shelfTopY + 0.18, vz - 0.02], [vx - 0.03, shelfTopY + 0.25, vz - 0.055]],
        [[vx + 0.003, shelfTopY + 0.10, vz + 0.002], [vx + 0.01, shelfTopY + 0.20, vz + 0.01], [vx - 0.01, shelfTopY + 0.295, vz + 0.028]],
        [[vx - 0.002, shelfTopY + 0.10, vz - 0.002], [vx + 0.018, shelfTopY + 0.16, vz + 0.032], [vx + 0.032, shelfTopY + 0.22, vz + 0.064]],
        [[vx, shelfTopY + 0.10, vz], [vx - 0.022, shelfTopY + 0.19, vz - 0.008], [vx - 0.045, shelfTopY + 0.26, vz - 0.015]],
      ];
      twigs.forEach((pts, idx) => {
        root.add(makeTubeMesh(ctx, 'wood_teak_brown', pts, 0.0024, 14, 6, { name: `corridor_dried_twig_${idx}` }));
        // Subtle tiny dried seed buds near tips
        const tip = pts[2];
        batch.addSphere('wood_birch_light', 0.0065, 8, 6, {
          pos: [tip[0], tip[1], tip[2]],
          scale: [1.0, 1.35, 0.9],
        });
      });

      // 2) Tiny turned wooden catchall dish (center, z = 6.58)
      root.add(
        makeLatheMesh(
          ctx,
          'wood_teak_brown',
          [
            [0.001, 0.0],
            [0.026, 0.0],
            [0.036, 0.008],
            [0.042, 0.019],
            [0.038, 0.019],
            [0.030, 0.008],
            [0.001, 0.006],
          ],
          22,
          { pos: [6.54, shelfTopY, 6.58], name: 'corridor_catchall_dish' }
        )
      );

      // 3) Standing oak-framed family photo (south side, z = 6.79, facing West with slight natural angle!)
      const photoGroup = new THREE.Group();
      photoGroup.position.set(6.555, shelfTopY, 6.79);
      photoGroup.rotation.set(0, 0.18, -0.17); // tilted slightly back toward East wall & angled gently toward corridor
      photoGroup.name = 'corridor_family_photo';
      root.add(photoGroup);

      const pFrameW = 0.105; // along z
      const pFrameH = 0.132;
      const pFrameT = 0.014;
      const pRim = 0.010;
      const oakMat = ctx.mat('wood_golden_teak');
      const addPhotoPart = (w, h, d, lx, ly, lz) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), oakMat);
        m.position.set(lx, ly, lz);
        m.castShadow = true;
        m.receiveShadow = true;
        photoGroup.add(m);
      };
      addPhotoPart(pFrameT, pRim, pFrameW, 0, pFrameH - pRim * 0.5, 0);
      addPhotoPart(pFrameT, pRim, pFrameW, 0, pRim * 0.5, 0);
      addPhotoPart(pFrameT, pFrameH - pRim * 2, pRim, 0, pFrameH * 0.5, -pFrameW * 0.5 + pRim * 0.5);
      addPhotoPart(pFrameT, pFrameH - pRim * 2, pRim, 0, pFrameH * 0.5, pFrameW * 0.5 - pRim * 0.5);
      // Backing & rear kickstand
      const backBoard = new THREE.Mesh(new THREE.BoxGeometry(0.005, pFrameH - 0.012, pFrameW - 0.012), ctx.mat('wood_teak_brown'));
      backBoard.position.set(0.005, pFrameH * 0.5, 0);
      photoGroup.add(backBoard);
      const kick = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.082, 0.022), ctx.mat('wood_teak_brown'));
      kick.position.set(0.025, 0.036, 0);
      kick.rotation.z = 0.36;
      photoGroup.add(kick);
      // Procedural family portrait plane facing West (-X)
      const famTex = createFamilyPhotoTexture();
      const famMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: famTex || undefined,
        roughness: 0.78,
        metalness: 0.0,
      });
      if (!famTex) famMat.color.setHex(0xe8dcc8);
      const famPlane = new THREE.Mesh(new THREE.PlaneGeometry(pFrameW - pRim * 2 + 0.002, pFrameH - pRim * 2 + 0.002), famMat);
      famPlane.position.set(-0.003, pFrameH * 0.5, 0);
      famPlane.rotation.y = -Math.PI / 2;
      famPlane.receiveShadow = true;
      photoGroup.add(famPlane);
    }

    // Concealed Flush Ceiling-Slot Art Wash (NO protruding brass picture light bar!)
    const picWashMat = makeConcealedLedMat(ctx, 'corridor_gallery_slot', 0xffd28d, {
      day: 0.22,
      dusk: 0.95,
      night: 1.75,
    });
    batch.addBox('metal_black', 0.024, 0.012, 0.44, {
      pos: [6.58, 2.716, 6.60],
      radius: 0.001,
    });
    addLedBar(root, picWashMat, 0.012, 0.006, 0.40, [6.58, 2.711, 6.60], 'corridor_gallery_wash_slot');

    // ==========================================================
    // 5. OPEN NORTH-FACING DRY VANITY ALCOVE (PRESERVED!)
    //    x: 6.78..8.22, z: 6.22..6.92
    // ==========================================================
    batch.addBox('wall_paint', 1.50, wallH, 0.036, {
      pos: [7.52, wallH * 0.5, 6.938],
      radius: 0.003,
      grain: 'x',
    });
    batch.addBox('wall_paint', 0.032, wallH, 0.72, {
      pos: [8.254, wallH * 0.5, 6.58],
      radius: 0.003,
      grain: 'z',
    });

    // Deep lake-blue handmade tile cladding (tile_lake_blue)
    batch.addBox('tile_lake_blue', 1.47, wallH, 0.018, {
      pos: [7.505, wallH * 0.5, 6.911],
      radius: 0.002,
      grain: 'x',
      uvScale: 1.25,
    });
    batch.addBox('tile_lake_blue', 0.018, wallH, 0.70, {
      pos: [8.229, wallH * 0.5, 6.57],
      radius: 0.002,
      grain: 'z',
      uvScale: 1.25,
    });
    batch.addBox('tile_lake_blue', 0.014, wallH, 0.70, {
      pos: [6.777, wallH * 0.5, 6.57],
      radius: 0.002,
      grain: 'z',
      uvScale: 1.25,
    });
    batch.addBox('wood_golden_teak', 0.052, wallH, 0.018, {
      pos: [8.244, wallH * 0.5, 6.220],
      radius: 0.003,
      grain: 'y',
    });

    // Floating wood_golden_teak double-drawer vanity cabinet
    const vx0 = 6.80;
    const vx1 = 8.20;
    const vW = vx1 - vx0; // 1.40
    const vMidX = (vx0 + vx1) * 0.5; // 7.50
    const vz0 = 6.34;
    const vz1 = 6.90;
    const vD = vz1 - vz0; // 0.56
    const vMidZ = (vz0 + vz1) * 0.5; // 6.62
    const vy0 = 0.52;
    const vy1 = 0.76;
    const vH = vy1 - vy0; // 0.24
    const vMidY = (vy0 + vy1) * 0.5; // 0.64

    batch.addBox('wood_golden_teak', vW, vH, vD - 0.022, {
      pos: [vMidX, vMidY, vMidZ + 0.011],
      radius: 0.005,
      grain: 'x',
    });
    batch.addBox('wood_teak_brown', vW - 0.020, 0.028, 0.020, {
      pos: [vMidX, 0.744, vz0 + 0.024],
      radius: 0.002,
      grain: 'x',
    });
    batch.addBox('wood_teak_brown', 0.012, 0.206, 0.018, {
      pos: [vMidX, 0.632, vz0 + 0.022],
      radius: 0.002,
    });
    const drW = (vW - 0.022) * 0.5; // 0.689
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
    // Brushed chrome P-trap siphon tucked underneath
    batch.addCylinder('metal_chrome', 0.018, 0.018, 0.14, 14, {
      pos: [vMidX, 0.455, 6.67],
    });
    batch.addCylinder('metal_chrome', 0.020, 0.020, 0.06, 14, {
      pos: [vMidX, 0.390, 6.69],
    });
    batch.addCylinder('metal_chrome', 0.017, 0.017, 0.21, 14, {
      pos: [vMidX, 0.425, 6.79],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addCylinder('metal_chrome', 0.032, 0.032, 0.012, 16, {
      pos: [vMidX, 0.425, 6.898],
      rot: [Math.PI / 2, 0, 0],
    });

    // Cantilevered Misty Blue-Gray Stone Block Washbasin (stone_misty_gray, y: 0.76..0.90)
    const sx0 = 6.79;
    const sx1 = 8.21;
    const sz0 = 6.33;
    const sz1 = 6.902;
    const stoneMidX = (sx0 + sx1) * 0.5; // 7.50
    const stoneMidZ = (sz0 + sz1) * 0.5; // 6.616
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.030, sz1 - sz0, {
      pos: [stoneMidX, 0.775, stoneMidZ],
      radius: 0.005,
      grain: 'x',
    });
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.110, 0.090, {
      pos: [stoneMidX, 0.845, sz0 + 0.045],
      radius: 0.005,
      grain: 'x',
    });
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.110, 0.130, {
      pos: [stoneMidX, 0.845, sz1 - 0.065],
      radius: 0.005,
      grain: 'x',
    });
    batch.addBox('stone_misty_gray', 0.380, 0.110, 0.352, {
      pos: [sx0 + 0.190, 0.845, 6.596],
      radius: 0.005,
      grain: 'x',
    });
    batch.addBox('stone_misty_gray', 0.380, 0.110, 0.352, {
      pos: [sx1 - 0.190, 0.845, 6.596],
      radius: 0.005,
      grain: 'x',
    });
    batch.addBox('stone_misty_gray', sx1 - sx0, 0.090, 0.022, {
      pos: [stoneMidX, 0.945, sz1 - 0.011],
      radius: 0.004,
      grain: 'x',
    });
    batch.addCylinder('metal_terracotta', 0.026, 0.026, 0.008, 18, {
      pos: [stoneMidX, 0.794, 6.596],
    });
    batch.addCylinder('metal_black', 0.016, 0.016, 0.009, 14, {
      pos: [stoneMidX, 0.794, 6.596],
    });

    // Matte Terracotta Wall-Mounted Faucet projecting North (-z)
    const fY = 1.045;
    batch.addCylinder('metal_terracotta', 0.027, 0.027, 0.016, 20, {
      pos: [stoneMidX, fY, 6.896],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addCylinder('metal_terracotta', 0.0115, 0.0115, 0.23, 18, {
      pos: [stoneMidX, fY, 6.777],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addSphere('metal_terracotta', 0.012, 12, 10, {
      pos: [stoneMidX, fY, 6.662],
    });
    batch.addCylinder('metal_terracotta', 0.0105, 0.0105, 0.036, 16, {
      pos: [stoneMidX, fY - 0.018, 6.662],
    });
    batch.addCylinder('metal_terracotta', 0.024, 0.024, 0.016, 18, {
      pos: [stoneMidX + 0.125, fY, 6.896],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addCylinder('metal_terracotta', 0.012, 0.012, 0.044, 14, {
      pos: [stoneMidX + 0.125, fY, 6.868],
      rot: [Math.PI / 2, 0, 0],
    });
    batch.addBox('metal_terracotta', 0.011, 0.068, 0.011, {
      pos: [stoneMidX + 0.125, fY + 0.032, 6.848],
      radius: 0.004,
      grain: 'y',
    });

    // Soap dispenser, tumbler, toothbrushes & folded linen hand towel
    batch.addBox('ceramic_white', 0.135, 0.014, 0.095, {
      pos: [6.99, 0.907, 6.58],
      radius: 0.005,
      grain: 'x',
    });
    batch.addCylinder('ceramic_amber', 0.030, 0.032, 0.105, 20, {
      pos: [6.99, 0.966, 6.58],
    });
    batch.addCylinder('ceramic_amber', 0.014, 0.028, 0.024, 18, {
      pos: [6.99, 1.030, 6.58],
    });
    batch.addCylinder('metal_black', 0.011, 0.012, 0.024, 14, {
      pos: [6.99, 1.052, 6.58],
    });
    batch.addBox('metal_black', 0.010, 0.008, 0.034, {
      pos: [6.99, 1.064, 6.565],
      radius: 0.002,
    });
    batch.addCylinder('ceramic_white', 0.026, 0.024, 0.088, 18, {
      pos: [6.90, 0.944, 6.69],
    });
    batch.addCylinder('wood_birch_light', 0.004, 0.0035, 0.145, 10, {
      pos: [6.893, 1.005, 6.685],
      rot: [0.14, 0, -0.18],
    });
    batch.addCylinder('wood_birch_light', 0.004, 0.0035, 0.135, 10, {
      pos: [6.909, 1.000, 6.697],
      rot: [-0.10, 0, 0.16],
    });
    batch.addBox('fabric_linen_oat', 0.19, 0.024, 0.16, {
      pos: [8.02, 0.912, 6.58],
      rot: [0, 0.08, 0],
      radius: 0.010,
      grain: 'x',
    });
    batch.addBox('fabric_linen_oat', 0.18, 0.022, 0.15, {
      pos: [8.02, 0.935, 6.577],
      rot: [0, 0.04, 0],
      radius: 0.010,
      grain: 'x',
    });
    batch.addCylinder('metal_terracotta', 0.016, 0.018, 0.040, 14, {
      pos: [8.191, 1.12, 6.46],
      rot: [0, 0, Math.PI / 2],
    });
    batch.addCylinder('metal_terracotta', 0.022, 0.022, 0.012, 16, {
      pos: [8.214, 1.12, 6.46],
      rot: [0, 0, Math.PI / 2],
    });

    // Floating Backlit Teak-Framed Mirror (x: 6.92..8.08, y: 1.12..2.02, z: 6.88)
    const mx0 = 6.92;
    const mx1 = 8.08;
    const mW = mx1 - mx0; // 1.16
    const my0 = 1.12;
    const my1 = 2.02;
    const mH = my1 - my0; // 0.90
    const mMidX = (mx0 + mx1) * 0.5; // 7.50
    const mMidY = (my0 + my1) * 0.5; // 1.57
    const mz = 6.880;
    const mBdr = 0.026;
    const mDepth = 0.030;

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
    batch.addBox('metal_chrome', mW - mBdr * 2 + 0.004, mH - mBdr * 2 + 0.004, 0.008, {
      pos: [mMidX, mMidY, mz - 0.008],
      radius: 0.001,
    });
    batch.addBox('wood_teak_brown', mW - 0.04, mH - 0.04, 0.012, {
      pos: [mMidX, mMidY, mz + 0.016],
      radius: 0.002,
    });

    const vanityLedMat = makeConcealedLedMat(ctx, 'vanity_mirror_led', 0xffcf86, {
      day: 0.2,
      dusk: 1.0,
      night: 2.0,
    });
    addLedBar(root, vanityLedMat, mW - 0.06, 0.016, 0.018, [mMidX, my1 + 0.008, 6.892], 'vanity_mirror_led_top');
    addLedBar(root, vanityLedMat, mW - 0.06, 0.016, 0.018, [mMidX, my0 - 0.008, 6.892], 'vanity_mirror_led_bottom');
  }

  // Commit all batched static geometry cleanly
  batch.commit(root, 'foyerCorridor');

  ctx.scene.add(root);
  return root;
}
