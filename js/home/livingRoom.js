// =========================================================================
// Living Room & Sunlit Balcony Hero Module — V7 Scheme C3 (原木客厅 · 含阳台双柱垛)
// Palette: 70% Warm Golden Teak & Oak + 20% Oatmeal/Caramel/Greenery + ~8% Deep Sea Blue
// Lighting: STRICTLY ZERO prominent light fixtures (only concealed LED strips)
// Coordinate system: Origin (0,0,0) = NW corner of My Room; +x East, +z South, +y Up
// Living Room x: 3.01..6.66 | Balcony z: -0.39..0.81 | Twin Piers z: 0.81..1.05 (550mm wide)
// =========================================================================

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GeometryBatcher, createRNG } from '../furniture/casework/helpers.js';
import {
  createPillowGeometry,
  buildThickClothVolume,
  createLeafGeometry,
  fbm2,
  safeMerge,
} from '../furniture/soft/cloth.js';

// -------------------------------------------------------------------------
// Local geometry & procedural canvas texture helpers
// -------------------------------------------------------------------------

/**
 * Rounded rectangular slab lying flat on XZ plane (centered at origin).
 */
function createRoundedSlabGeo(widthX, heightY, depthZ, cornerR = 0.06, bevel = 0.003, curveSegs = 12) {
  const hw = widthX * 0.5;
  const hd = depthZ * 0.5;
  const r = Math.min(cornerR, hw * 0.48, hd * 0.48);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.absarc(hw - r, -hd + r, r, -Math.PI * 0.5, 0, false);
  shape.lineTo(hw, hd - r);
  shape.absarc(hw - r, hd - r, r, 0, Math.PI * 0.5, false);
  shape.lineTo(-hw + r, hd);
  shape.absarc(-hw + r, hd - r, r, Math.PI * 0.5, Math.PI, false);
  shape.lineTo(-hw, -hd + r);
  shape.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
  shape.closePath();

  const b = Math.min(bevel, heightY * 0.42);
  const coreH = Math.max(0.001, heightY - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreH,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: curveSegs,
  });
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, -coreH * 0.5, 0);
  return geo;
}

/**
 * Hollow rounded perimeter welt / binding ring lying flat on XZ plane.
 */
function createRoundedPerimeterRingGeo(widthX, depthZ, borderW, heightY, cornerR = 0.06, curveSegs = 12) {
  const buildPath = (hw, hd, r) => {
    const s = new THREE.Shape();
    const rc = Math.min(r, hw * 0.48, hd * 0.48);
    s.moveTo(-hw + rc, -hd);
    s.lineTo(hw - rc, -hd);
    s.absarc(hw - rc, -hd + rc, rc, -Math.PI * 0.5, 0, false);
    s.lineTo(hw, hd - rc);
    s.absarc(hw - rc, hd - rc, rc, 0, Math.PI * 0.5, false);
    s.lineTo(-hw + rc, hd);
    s.absarc(-hw + rc, hd - rc, rc, Math.PI * 0.5, Math.PI, false);
    s.lineTo(-hw, -hd + rc);
    s.absarc(-hw + rc, -hd + rc, rc, Math.PI, Math.PI * 1.5, false);
    s.closePath();
    return s;
  };
  const outer = buildPath(widthX * 0.5, depthZ * 0.5, cornerR);
  const ihw = Math.max(0.02, widthX * 0.5 - borderW);
  const ihd = Math.max(0.02, depthZ * 0.5 - borderW);
  const holeShape = buildPath(ihw, ihd, Math.max(0.01, cornerR - borderW));
  outer.holes.push(new THREE.Path(holeShape.getPoints(curveSegs * 4)));

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: heightY,
    bevelEnabled: true,
    bevelThickness: Math.min(0.0012, heightY * 0.35),
    bevelSize: 0.001,
    bevelSegments: 1,
    curveSegments: curveSegs,
  });
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, -heightY * 0.5, 0);
  return geo;
}

/**
 * Adds a tapered or straight cylinder connecting any two 3D points cleanly.
 */
function addStrut(batch, matKey, p0, p1, rTop, rBot = rTop, segs = 12) {
  const a = p0.isVector3 ? p0 : new THREE.Vector3(p0[0], p0[1], p0[2]);
  const b = p1.isVector3 ? p1 : new THREE.Vector3(p1[0], p1[1], p1[2]);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-4) return;
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize()
  );
  const mat4 = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  const geo = new THREE.CylinderGeometry(rTop, rBot, len, segs);
  batch.addGeo(matKey, geo, { matrix: mat4, grain: 'y' });
}

/**
 * Extruded curved bentwood ribbon along an array of [x, y] points (in XY plane, extruded along Z).
 */
function createBentRibbonGeo(pts2D, thickness, widthZ, bevel = 0.003) {
  const curve = new THREE.CatmullRomCurve3(
    pts2D.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    'catmullrom',
    0.5
  );
  const segs = 28;
  const sampled = curve.getPoints(segs);
  const top = [];
  const bot = [];
  const halfT = thickness * 0.5;
  for (let i = 0; i <= segs; i++) {
    const p = sampled[i];
    const t = curve.getTangent(i / segs);
    const nx = -t.y;
    const ny = t.x;
    top.push(new THREE.Vector2(p.x + nx * halfT, p.y + ny * halfT));
    bot.push(new THREE.Vector2(p.x - nx * halfT, p.y - ny * halfT));
  }
  const shape = new THREE.Shape();
  shape.moveTo(top[0].x, top[0].y);
  for (let i = 1; i < top.length; i++) shape.lineTo(top[i].x, top[i].y);
  for (let i = bot.length - 1; i >= 0; i--) shape.lineTo(bot[i].x, bot[i].y);
  shape.closePath();

  const b = Math.min(bevel, widthZ * 0.25, thickness * 0.3);
  const coreZ = Math.max(0.002, widthZ - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreZ,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -coreZ * 0.5);
  return geo;
}

/**
 * Serene sunlit Scandinavian nature & architectural horizon texture for 65" TV.
 */
function createTvArtTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const g = c.getContext('2d');

  // Calm morning sky
  const sky = g.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#c6d6df');
  sky.addColorStop(0.55, '#dfe6e8');
  sky.addColorStop(1, '#eee9df');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 320);

  // Soft golden sunlight glow
  const sun = g.createRadialGradient(290, 150, 20, 300, 175, 430);
  sun.addColorStop(0, 'rgba(255, 249, 232, 0.90)');
  sun.addColorStop(0.45, 'rgba(255, 242, 214, 0.34)');
  sun.addColorStop(1, 'rgba(255, 242, 214, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, 1024, 576);

  // Soft misty Nordic mountain ridge
  g.fillStyle = 'rgba(138, 154, 160, 0.36)';
  g.beginPath();
  g.moveTo(0, 322);
  g.quadraticCurveTo(210, 248, 430, 286);
  g.quadraticCurveTo(680, 212, 920, 274);
  g.lineTo(1024, 260);
  g.lineTo(1024, 326);
  g.lineTo(0, 326);
  g.closePath();
  g.fill();

  // Serene deep fjord / Nordic sea
  const sea = g.createLinearGradient(0, 322, 0, 576);
  sea.addColorStop(0, '#7c9eab');
  sea.addColorStop(0.32, '#5a7e90');
  sea.addColorStop(0.76, '#416274');
  sea.addColorStop(1, '#324e5d');
  g.fillStyle = sea;
  g.fillRect(0, 322, 1024, 254);

  // Gentle water ripples catching sunlight
  for (let i = 0; i < 120; i++) {
    const y = 326 + Math.pow(i / 120, 1.35) * 235;
    const x = 140 + Math.sin(i * 5.7) * 340 + (i % 5) * 44;
    const w = 24 + (y - 322) * 0.45;
    g.fillStyle = i % 3 === 0
      ? 'rgba(248, 244, 232, 0.22)'
      : 'rgba(182, 208, 218, 0.14)';
    g.fillRect(x, y, w, 1.4 + (y - 322) * 0.012);
  }

  // Warm timber architectural pavilion silhouette on right shoreline
  g.fillStyle = 'rgba(110, 82, 54, 0.55)';
  g.fillRect(720, 294, 154, 30);
  g.fillStyle = 'rgba(255, 224, 168, 0.45)';
  g.fillRect(740, 304, 52, 16);
  g.fillRect(808, 304, 48, 16);

  // Subtle film vignette
  const vig = g.createRadialGradient(512, 288, 240, 512, 288, 660);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(22,28,32,0.22)');
  g.fillStyle = vig;
  g.fillRect(0, 0, 1024, 576);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Minimalist editorial magazine / art book cover texture.
 */
function createBookCoverTexture(bgHex, accentHex, textHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = bgHex;
  g.fillRect(0, 0, 256, 320);

  for (let i = 0; i < 420; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)';
    g.fillRect((i * 73) % 256, (i * 137) % 320, 3, 1);
  }

  g.fillStyle = textHex;
  g.fillRect(28, 36, 134, 10);
  g.fillRect(28, 56, 76, 6);

  g.fillStyle = accentHex;
  g.fillRect(28, 96, 200, 152);
  g.fillStyle = 'rgba(255,252,244,0.26)';
  g.beginPath();
  g.arc(128, 168, 42, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = textHex;
  g.fillRect(28, 272, 92, 4);
  g.fillRect(28, 284, 62, 3);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Calm Japandi woodblock botanical / horizon art print texture.
 */
function createWoodblockPrintTexture(variant = 'horizon') {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const g = c.getContext('2d');

  // Warm washi paper mat
  g.fillStyle = '#efe9dc';
  g.fillRect(0, 0, 384, 512);
  for (let i = 0; i < 650; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(165,146,118,0.04)' : 'rgba(255,252,245,0.08)';
    g.fillRect((i * 97) % 384, (i * 151) % 512, 4, 1);
  }

  if (variant === 'horizon') {
    // Inner composition frame
    g.fillStyle = '#e5dccb';
    g.fillRect(46, 56, 292, 400);
    // Warm sun disc
    g.fillStyle = '#c58052';
    g.beginPath();
    g.arc(192, 184, 54, 0, Math.PI * 2);
    g.fill();
    // Layered misty deep-sea & sage hills
    g.fillStyle = '#536e82';
    g.beginPath();
    g.moveTo(46, 304);
    g.quadraticCurveTo(140, 232, 238, 286);
    g.quadraticCurveTo(298, 260, 338, 288);
    g.lineTo(338, 456);
    g.lineTo(46, 456);
    g.closePath();
    g.fill();

    g.fillStyle = '#2d475d';
    g.beginPath();
    g.moveTo(46, 368);
    g.quadraticCurveTo(155, 326, 250, 366);
    g.quadraticCurveTo(300, 352, 338, 378);
    g.lineTo(338, 456);
    g.lineTo(46, 456);
    g.closePath();
    g.fill();

    // Subtle pine branch foreground stroke
    g.strokeStyle = '#332920';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(46, 132);
    g.quadraticCurveTo(122, 152, 162, 118);
    g.stroke();
  } else {
    // Minimalist botanical branch print (shelf leaning frame)
    g.fillStyle = '#e8e0d0';
    g.fillRect(42, 48, 300, 416);
    g.strokeStyle = '#5f4b37';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(110, 430);
    g.quadraticCurveTo(175, 290, 248, 128);
    g.stroke();
    g.fillStyle = '#607a60';
    const leaves = [
      [152, 332, -0.7], [190, 294, 0.6], [166, 256, -0.8],
      [212, 224, 0.5], [196, 182, -0.6], [238, 160, 0.7],
    ];
    for (const [lx, ly, rot] of leaves) {
      g.save();
      g.translate(lx, ly);
      g.rotate(rot);
      g.beginPath();
      g.ellipse(0, 0, 28, 11, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#c27b4b';
    g.beginPath();
    g.arc(282, 376, 16, 0, Math.PI * 2);
    g.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Crisp folded morning newspaper graphic texture.
 */
function createNewspaperTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#ece6d9';
  g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#2d2a26';
  g.fillRect(16, 14, 224, 14);
  g.fillStyle = '#605a52';
  g.fillRect(16, 36, 98, 44);
  g.fillStyle = '#8b8276';
  for (let col = 0; col < 3; col++) {
    const x = 16 + col * 78;
    const yStart = col === 0 ? 88 : 38;
    for (let y = yStart; y < 176; y += 7) {
      g.fillRect(x, y, 66 - (y % 5) * 4, 2.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Softly deformed plush upholstery cushion (beveled seat / back cushion).
 */
function createUpholsteredCushionGeo(w, h, d, radius = 0.045, seed = 1.0, crown = 0.012) {
  const geo = new RoundedBoxGeometry(w, h, d, 5, Math.min(radius, Math.min(w, h, d) * 0.45));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / (w * 0.5);
    const ny = y / (h * 0.5);
    const nz = z / (d * 0.5);
    const dome = Math.max(0, (1 - nx * nx * 0.72) * (1 - nz * nz * 0.72));
    const ripple = fbm2(x * 4.5 + seed, z * 4.5 - seed * 0.8, 3) * 0.0038;
    if (ny > 0.1) y += dome * crown + ripple * ny;
    if (ny < -0.1) y -= dome * crown * 0.25;
    const midY = 1 - ny * ny;
    x += Math.sign(x) * midY * 0.0035 * Math.abs(nx);
    z += Math.sign(z) * midY * 0.0035 * Math.abs(nz);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Softly folded oatmeal-cream knit throw blanket draped over the NORTH armrest & front seat edge!
 * Sofa occupies x: 3.96..4.82, z: 1.88..3.98; north armrest z: 1.88..2.04, top y = 0.62;
 * seat cushion top y = 0.44, front edge x = 4.78.
 */
function createSofaThrowBlanketGeo() {
  const cols = 22; // along x (front-to-back across armrest & seat)
  const rows = 44; // along drape path: seat -> climb inner armrest -> across top -> drape down north outer edge
  const grid = new Array(cols * rows);
  const uvsGrid = new Array(cols * rows);

  for (let j = 0; j < rows; j++) {
    const v = j / (rows - 1);
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1);
      // Positioned toward the front-middle of the north armrest & curling gracefully near front seat edge
      const xCenter = 4.54 + (1 - v) * 0.045;
      const halfSpan = 0.22 - 0.022 * Math.sin(v * Math.PI);
      const x = xCenter + (u - 0.5) * halfSpan * 2;

      let z;
      let y;
      if (v < 0.34) {
        // Resting casually on north seat cushion (z: 2.38..2.055, y ~ 0.448)
        const t = v / 0.34;
        z = THREE.MathUtils.lerp(2.38, 2.055, t);
        y = 0.448 + 0.012 * Math.sin(t * Math.PI * 0.85) * (0.65 + 0.35 * Math.sin(u * Math.PI * 3.0));
      } else if (v < 0.55) {
        // Climbing smoothly up inner face of north armrest (z: 2.055..2.035, y: 0.448..0.630)
        const t = (v - 0.34) / 0.21;
        z = THREE.MathUtils.lerp(2.055, 2.032, Math.sin(t * Math.PI * 0.5));
        y = THREE.MathUtils.lerp(0.452, 0.628, t * t * (3 - 2 * t));
      } else if (v < 0.74) {
        // Draped flat across north armrest top (z: 2.032..1.878, y ~ 0.628)
        const t = (v - 0.55) / 0.19;
        z = THREE.MathUtils.lerp(2.032, 1.878, t);
        y = 0.628 + 0.008 * Math.sin(t * Math.PI);
      } else {
        // Hanging softly down outer north face of armrest (z ~ 1.862, y: 0.624..0.285)
        const t = (v - 0.74) / 0.26;
        const flare = Math.sin(u * Math.PI * 4.2 + 0.7) * 0.009 * t;
        z = 1.878 - Math.min(0.022, t * 0.06) + flare;
        y = THREE.MathUtils.lerp(0.624, 0.285, t);
      }

      const fold =
        Math.sin(u * Math.PI * 5.0 + v * 3.1) * 0.0045 +
        fbm2(u * 4.2 + 1.4, v * 4.4 - 0.5, 2) * 0.004;
      if (v < 0.74) y += fold;
      else z -= fold;

      const idx = j * cols + i;
      grid[idx] = new THREE.Vector3(x, y, z);
      uvsGrid[idx] = [u * 1.1, v * 1.8];
    }
  }

  return buildThickClothVolume(grid, uvsGrid, cols, rows, () => 0.0068);
}

// =========================================================================
// MAIN EXPORT
// =========================================================================

export function buildLivingRoom(ctx) {
  const root = new THREE.Group();
  root.name = 'LivingRoomHero';
  ctx.scene.add(root);

  const batch = new GeometryBatcher(ctx);
  const rng = createRNG(20261230);

  // Subtle local custom materials (terracotta pots, pastel figurines, tangerine, muted book covers)
  const makeEmissiveMat = (colorHex, emissiveHex, roughness = 0.35, doubleSide = false) =>
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: 0.22,
      roughness,
      metalness: 0.0,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });

  const makeMatteMat = (hex, roughness = 0.78, metalness = 0.0) =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness, metalness });

  const terracottaMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b66a45'),
    roughness: 0.84,
    metalness: 0.0,
    clearcoat: 0.04,
  });
  const terracottaDarkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8e5339'),
    roughness: 0.86,
    metalness: 0.0,
  });
  const tangerineMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e07b26'),
    roughness: 0.56,
    metalness: 0.0,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
  });
  const calyxMat = makeMatteMat('#355233', 0.82);
  const vinylSleeveMats = [
    makeMatteMat('#2c4860', 0.74), // deep sea blue
    makeMatteMat('#c78d4e', 0.76), // warm honey
    makeMatteMat('#dfd5c3', 0.78), // oatmeal
    makeMatteMat('#8a4e36', 0.75), // muted terracotta
    makeMatteMat('#4e5d52', 0.76), // sage
    makeMatteMat('#b8a384', 0.77), // sand
    makeMatteMat('#363b40', 0.72), // charcoal
    makeMatteMat('#6e8699', 0.74), // misty blue
  ];

  // Shared non-shadow-casting glass/acrylic group (for figurine case & kettle clarity)
  const clearGroup = new THREE.Group();
  clearGroup.name = 'LivingRoomClearGlass';
  root.add(clearGroup);

  const leafGeoHeart = createLeafGeometry('heart');
  const leafGeoBroad = createLeafGeometry('broad');
  const leafGeoPinnate = createLeafGeometry('pinnate');

  // Helper: Add a lively upright row of hardcover books along Z (spine facing -X room)
  const addBookRow = ({ x, y, z0, count, maxH = 0.25, depth = 0.175, leanLast = true, seed = 1 }) => {
    const palette = [
      'fabric_linen_oat',
      'fabric_navy',
      'fabric_honey',
      'wood_teak_brown',
      'ceramic_white',
      'fabric_misty_blue',
      'leather_honey_caramel',
    ];
    let z = z0;
    for (let i = 0; i < count; i++) {
      const idx = (i * 3 + seed) % palette.length;
      const mat = palette[idx];
      const thick = 0.020 + ((i + seed) % 3) * 0.008;
      const bh = maxH - ((i * 7 + seed * 3) % 5) * 0.015;
      const bd = depth - ((i + seed) % 2) * 0.018;
      const isLean = leanLast && i === count - 1;
      const tilt = isLean ? 0.20 : 0;
      const zCenter = z + thick * 0.5 + (isLean ? 0.022 : 0);
      batch.addBox(mat, bd, bh, thick, {
        pos: [x + (isLean ? 0.0 : ((i % 2) - 0.5) * 0.012), y + bh * 0.5 * Math.cos(tilt), zCenter],
        rot: [tilt, 0, 0],
        radius: 0.0022,
      });
      z += thick + 0.004;
    }
    return z;
  };

  // Helper: Woven rattan storage basket with crisp teak rim & pull tab
  const addRattanBasket = (cx, yBottom, cz, wx, h, dz, frontAxis = '-x') => {
    batch.addBox('rattan_weave', wx, h - 0.012, dz, {
      pos: [cx, yBottom + (h - 0.012) * 0.5, cz],
      grain: 'z',
      radius: 0.014,
    });
    // Slightly hollowed recessed dark rim look + crisp golden-teak top collar
    batch.addBox('wood_golden_teak', wx + 0.008, 0.016, dz + 0.008, {
      pos: [cx, yBottom + h - 0.008, cz],
      grain: 'z',
      radius: 0.004,
    });
    batch.addBox('wood_teak_brown', wx - 0.036, 0.012, dz - 0.036, {
      pos: [cx, yBottom + h - 0.003, cz],
      radius: 0.003,
    });
    // Small honey-caramel leather tab pull on front face
    if (frontAxis === '-x') {
      batch.addBox('leather_honey_caramel', 0.008, 0.034, 0.056, {
        pos: [cx - wx * 0.5 - 0.003, yBottom + h * 0.62, cz],
        radius: 0.003,
      });
      batch.addCylinder('metal_brass', 0.004, 0.004, 0.010, 8, {
        pos: [cx - wx * 0.5 - 0.004, yBottom + h * 0.62, cz],
        rot: [0, 0, Math.PI * 0.5],
      });
    } else if (frontAxis === '+z') {
      batch.addBox('leather_honey_caramel', 0.056, 0.034, 0.008, {
        pos: [cx, yBottom + h * 0.62, cz + dz * 0.5 + 0.003],
        radius: 0.003,
      });
    }
  };

  // Helper: Vibrant tangerine/orange with tiny calyx dot
  const addTangerine = (tx, ty, tz, r = 0.029) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), tangerineMat);
    m.scale.set(1.06, 0.88, 1.06);
    m.position.set(tx, ty + r * 0.86, tz);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.004, 6), calyxMat);
    dot.position.set(tx, ty + r * 1.70, tz);
    root.add(dot);
  };

  // Helper: Trailing pothos/ivy plant spilling organically down off a shelf or bench edge
  const addTrailingPothos = (cx, yBottom, cz, spillDirX = -1, spillLen = 0.56, seedOffset = 0, name = 'pothos', opts = {}) => {
    const { spillDirZ = 0, potMatKey = 'ceramic_white', rimMatKey = 'stone_misty_gray' } = opts;
    const potH = 0.125;
    const potPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.052, 0.0),
      new THREE.Vector2(0.068, 0.055),
      new THREE.Vector2(0.072, potH),
      new THREE.Vector2(0.062, potH),
      new THREE.Vector2(0.058, potH - 0.024),
      new THREE.Vector2(0.001, potH - 0.024),
    ];
    batch.addGeo(potMatKey, new THREE.LatheGeometry(potPts, 24), {
      pos: [cx, yBottom, cz],
      skipUV: true,
    });
    // Subtle decorative horizontal ribbing groove
    batch.addTorus(rimMatKey, 0.069, 0.0025, 8, 24, {
      pos: [cx, yBottom + potH * 0.52, cz],
      rot: [Math.PI * 0.5, 0, 0],
    });
    batch.addSphere('soil', 0.058, 12, 6, {
      pos: [cx, yBottom + potH - 0.018, cz],
      scale: [1, 0.24, 1],
    });

    const vineGeos = [];
    const matrices = [];
    const colors = [];
    const dummy = new THREE.Object3D();
    const cTemp = new THREE.Color();
    const sMag = Math.hypot(spillDirX, spillDirZ) || 1;
    const sX = spillDirX / sMag;
    const sZ = spillDirZ / sMag;
    // Perpendicular axis for natural lateral vine sway
    const perpX = -sZ;
    const perpZ = sX;

    // 5 cascading vines draping forward along (sX, sZ)
    const vineSpecs = [
      { off: -0.028, len: spillLen * 0.96, drop: 0.44, swing: -0.08 },
      { off: 0.005, len: spillLen * 1.08, drop: 0.56, swing: 0.03 },
      { off: 0.034, len: spillLen * 0.88, drop: 0.36, swing: 0.09 },
      { off: -0.012, len: spillLen * 0.72, drop: 0.28, swing: -0.05 },
      { off: 0.020, len: spillLen * 0.62, drop: 0.22, swing: 0.07 },
    ];
    const dropScale = Math.min(1, spillLen / 0.56);
    vineSpecs.forEach((vs, vi) => {
      const drop = vs.drop * dropScale;
      const p0 = new THREE.Vector3(cx + sX * 0.01 + perpX * vs.off, yBottom + potH - 0.012, cz + sZ * 0.01 + perpZ * vs.off);
      const p1 = new THREE.Vector3(cx + sX * 0.09 + perpX * (vs.off + vs.swing * 0.25), yBottom + potH + 0.045, cz + sZ * 0.09 + perpZ * (vs.off + vs.swing * 0.25));
      const p2 = new THREE.Vector3(cx + sX * 0.165 + perpX * (vs.off + vs.swing * 0.55), yBottom + potH - 0.06, cz + sZ * 0.165 + perpZ * (vs.off + vs.swing * 0.55));
      const p3 = new THREE.Vector3(
        cx + sX * (0.175 + 0.02 * Math.sin(vi + seedOffset)) + perpX * (vs.off + vs.swing * 0.85),
        yBottom + potH - drop * 0.68,
        cz + sZ * (0.175 + 0.02 * Math.sin(vi + seedOffset)) + perpZ * (vs.off + vs.swing * 0.85)
      );
      const p4 = new THREE.Vector3(
        cx + sX * (0.162 + 0.025 * Math.cos(vi + seedOffset)) + perpX * (vs.off + vs.swing * 1.15),
        yBottom + potH - drop,
        cz + sZ * (0.162 + 0.025 * Math.cos(vi + seedOffset)) + perpZ * (vs.off + vs.swing * 1.15)
      );
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4]);
      vineGeos.push(new THREE.TubeGeometry(curve, 14, 0.0022, 5, false));

      const leafCount = 9;
      for (let k = 0; k < leafCount; k++) {
        const t = 0.08 + (k / (leafCount - 1)) * 0.90;
        const pt = curve.getPoint(t);
        const side = k % 2 === 0 ? 1 : -1;
        dummy.position.copy(pt);
        dummy.lookAt(
          pt.x + sX * 0.22 + perpX * (side * 0.26 + Math.sin(k + seedOffset) * 0.06),
          pt.y - 0.16 - t * 0.12,
          pt.z + sZ * 0.22 + perpZ * (side * 0.26 + Math.sin(k + seedOffset) * 0.06)
        );
        dummy.rotateZ((rng() - 0.5) * 0.5);
        const sc = 0.72 + rng() * 0.42 - t * 0.16;
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
        const b = 0.78 + rng() * 0.34;
        cTemp.setRGB(Math.min(1.1, 0.76 * b), Math.min(1.15, 1.0 * b), Math.min(1.05, 0.68 * b));
        colors.push(cTemp.clone());
      }
    });

    // Crown leaves inside the pot so top isn't bare
    for (let cIdx = 0; cIdx < 8; cIdx++) {
      const ang = (cIdx / 8) * Math.PI * 2 + seedOffset;
      const pt = new THREE.Vector3(
        cx + Math.cos(ang) * 0.024,
        yBottom + potH + 0.015 + rng() * 0.025,
        cz + Math.sin(ang) * 0.024
      );
      dummy.position.copy(pt);
      dummy.lookAt(pt.x + Math.cos(ang) * 0.2, pt.y + 0.06, pt.z + Math.sin(ang) * 0.2);
      const sc = 0.76 + rng() * 0.28;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
      const b = 0.85 + rng() * 0.26;
      cTemp.setRGB(0.78 * b, 1.0 * b, 0.72 * b);
      colors.push(cTemp.clone());
    }

    const mergedVines = safeMerge(vineGeos);
    for (const g of vineGeos) g.dispose();
    const vineMesh = new THREE.Mesh(mergedVines, ctx.mat('plant_leaf'));
    vineMesh.name = `${name}_vines`;
    vineMesh.castShadow = true;
    root.add(vineMesh);

    const lMat = ctx.mat('plant_leaf').clone();
    lMat.side = THREE.DoubleSide;
    const inst = new THREE.InstancedMesh(leafGeoHeart, lMat, matrices.length);
    inst.name = `${name}_leaves`;
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
      inst.setColorAt(i, colors[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = true;
    root.add(inst);
  };

  // =======================================================================
  // 1. JAPANESE VERTICAL GOLDEN-TEAK SLATTED HALF-SCREEN
  //    (x: 3.01..3.55, z = 4.62, y: 0..2.58)
  // =======================================================================
  {
    const x0 = 3.01;
    const x1 = 3.55;
    const zC = 4.62;
    const h = 2.58;
    const stileW = 0.036;
    const frameD = 0.042;
    const railH = 0.036;
    const innerSpan = x1 - x0 - stileW * 2; // 0.468m
    const innerMidX = (x0 + x1) * 0.5; // 3.28m

    // Outer perimeter stiles & rails
    batch.addBox('wood_golden_teak', stileW, h, frameD, {
      pos: [x0 + stileW * 0.5, h * 0.5, zC],
      grain: 'y',
      radius: 0.004,
    });
    batch.addBox('wood_golden_teak', stileW, h, frameD, {
      pos: [x1 - stileW * 0.5, h * 0.5, zC],
      grain: 'y',
      radius: 0.004,
    });
    batch.addBox('wood_golden_teak', innerSpan, railH, frameD, {
      pos: [innerMidX, railH * 0.5, zC],
      grain: 'x',
      radius: 0.004,
    });
    batch.addBox('wood_golden_teak', innerSpan, railH, frameD, {
      pos: [innerMidX, h - railH * 0.5, zC],
      grain: 'x',
      radius: 0.004,
    });
    // Tiny recessed dark shadow shoe at base for grounded architectural finish
    batch.addBox('metal_black', x1 - x0 + 0.004, 0.004, frameD + 0.004, {
      pos: [innerMidX, 0.002, zC],
      radius: 0.001,
      segments: 1,
    });

    // 2 subtle horizontal transom tie rails (y = 0.72 and y = 1.92)
    for (const ty of [0.72, 1.92]) {
      batch.addBox('wood_golden_teak', innerSpan, 0.022, 0.030, {
        pos: [innerMidX, ty, zC],
        grain: 'x',
        radius: 0.003,
      });
    }

    // 6 evenly spaced crisp vertical golden-teak slats (22mm x 36mm, y: 0.03..2.55)
    const slatCount = 6;
    const slatW = 0.022;
    const slatD = 0.036;
    const slatGap = (innerSpan - slatCount * slatW) / (slatCount + 1); // 0.04514m
    const innerStartX = x0 + stileW;
    for (let i = 0; i < slatCount; i++) {
      const sx = innerStartX + slatGap + slatW * 0.5 + i * (slatW + slatGap);
      batch.addBox('wood_golden_teak', slatW, 2.52, slatD, {
        pos: [sx, 1.29, zC], // spans y: 0.03..2.55
        grain: 'y',
        radius: 0.003,
      });
    }
  }

  // =======================================================================
  // 2. EAST WALL FULL-HEIGHT ARCHITECTURAL WARM-WOOD BOOKSHELF TV WALL
  //    (x: 6.26..6.66, z: 1.22..4.38, y: 0.14..2.58)
  // =======================================================================
  {
    const xFrontBase = 6.26;
    const xFrontShelf = 6.32;
    const xBack = 6.66;
    const baseD = xBack - xFrontBase; // 0.40m
    const baseCX = (xFrontBase + xBack) * 0.5; // 6.46
    const shelfD = xBack - xFrontShelf; // 0.34m
    const shelfCX = (xFrontShelf + xBack) * 0.5; // 6.49
    const z0 = 1.22;
    const z1 = 4.38;
    const totalLen = z1 - z0; // 3.16m
    const midZ = (z0 + z1) * 0.5; // 2.80

    // --- 2a. Floating Lower Base Cabinet (y: 0.14..0.52, x: 6.26..6.66) ---
    // Recessed dark shadow plinth tucked behind
    batch.addBox('wood_teak_brown', 0.24, 0.14, totalLen - 0.12, {
      pos: [xBack - 0.12, 0.07, midZ],
      grain: 'z',
      radius: 0.002,
    });
    // Concealed continuous warm 3000K toe-kick LED strip
    const kickLedMat = makeEmissiveMat(0xfff4e0, 0xffcf87, 0.35, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('tv_bookshelf_kick_led', kickLedMat, { day: 0.28, dusk: 1.15, night: 1.95 });
    }
    const kickLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 3.04), kickLedMat);
    kickLed.name = 'tv_bookshelf_kick_led';
    kickLed.position.set(6.38, 0.132, 2.80); // z: 1.28..4.32
    kickLed.castShadow = false;
    root.add(kickLed);

    // Base carcass box recessed slightly behind flush front doors
    batch.addBox('wood_golden_teak', baseD - 0.022, 0.356, totalLen, {
      pos: [baseCX + 0.011, 0.318, midZ],
      grain: 'z',
      radius: 0.003,
    });
    // Crisp continuous countertop slab (y: 0.496..0.520 -> top = 0.520!)
    batch.addBox('wood_golden_teak', baseD + 0.006, 0.024, totalLen + 0.004, {
      pos: [baseCX - 0.003, 0.508, midZ],
      grain: 'z',
      radius: 0.004,
    });
    // Recessed dark shadow-reveal strip directly under door modules
    batch.addBox('metal_black', 0.018, 0.008, totalLen - 0.008, {
      pos: [xFrontBase + 0.018, 0.144, midZ],
      radius: 0.001,
      segments: 1,
    });

    // Left / middle warm wood_golden_teak flush drawer sections (z: 1.22..3.74)
    const teakSpan = 3.74 - 1.22; // 2.52m
    const teakCols = 4;
    const colGap = 0.004;
    const colW = (teakSpan - colGap * (teakCols + 1)) / teakCols;
    const rowY0 = [0.148, 0.324];
    const rowH = [0.172, 0.168];
    for (let c = 0; c < teakCols; c++) {
      const cz = 1.22 + colGap + colW * 0.5 + c * (colW + colGap);
      for (let r = 0; r < 2; r++) {
        const ry = rowY0[r] + rowH[r] * 0.5;
        batch.addBox('wood_golden_teak', 0.020, rowH[r], colW, {
          pos: [xFrontBase + 0.010, ry, cz],
          grain: 'y',
          radius: 0.0035,
        });
        // Tiny slim brushed brass lip pull centered near top edge of each drawer
        batch.addBox('metal_brass', 0.014, 0.006, 0.068, {
          pos: [xFrontBase - 0.003, rowY0[r] + rowH[r] - 0.016, cz],
          radius: 0.002,
        });
      }
    }

    // Vertical dark shadow reveal seam separating teak module & blue accent module
    batch.addBox('wood_teak_brown', 0.020, 0.352, 0.006, {
      pos: [xFrontBase + 0.014, 0.322, 3.74],
      radius: 0.001,
      segments: 1,
    });

    // South End SINGLE Deep Sea Blue 2-Drawer Accent Module (z: 3.74..4.38)
    const blueZ0 = 3.744;
    const blueZ1 = 4.374;
    const blueW = blueZ1 - blueZ0; // 0.630m
    const blueCZ = (blueZ0 + blueZ1) * 0.5; // 4.059
    for (let r = 0; r < 2; r++) {
      const ry = rowY0[r] + rowH[r] * 0.5;
      batch.addBox('cabinet_deep_blue', 0.022, rowH[r], blueW, {
        pos: [xFrontBase + 0.009, ry, blueCZ],
        grain: 'z',
        radius: 0.004,
      });
      // Tiny brushed-brass round knobs (classic C3 accent detail)
      batch.addCylinder('metal_brass', 0.006, 0.005, 0.012, 12, {
        pos: [xFrontBase - 0.006, ry, blueCZ],
        rot: [0, 0, Math.PI * 0.5],
      });
      batch.addCylinder('metal_brass', 0.012, 0.011, 0.007, 16, {
        pos: [xFrontBase - 0.013, ry, blueCZ],
        rot: [0, 0, Math.PI * 0.5],
      });
    }

    // --- 2b. Full-Height Upper Open Bookshelf Grid (y: 0.52..2.58, x: 6.32..6.66) ---
    const panelT = 0.024;
    // Recessed clean warm-oak back panel across full grid
    batch.addBox('wood_golden_teak', 0.014, 2.06, totalLen, {
      pos: [xBack - 0.007, 1.55, midZ],
      grain: 'y',
      radius: 0.001,
      segments: 1,
    });
    // Subtle vertical teak plank shadow grooves on TV bay back panel (x = 6.643)
    for (let g = 0; g < 11; g++) {
      const gz = 2.09 + g * 0.136;
      batch.addBox('wood_teak_brown', 0.004, 1.24, 0.006, {
        pos: [xBack - 0.015, 1.14, gz],
        radius: 0.0005,
        segments: 1,
      });
    }

    // Vertical dividers at z = 1.22, 1.62, 2.02, 3.52, 3.95, 4.38
    const divZs = [1.22, 1.62, 2.02, 3.52, 3.95, 4.38];
    for (const dz of divZs) {
      batch.addBox('wood_golden_teak', shelfD, 2.06, panelT, {
        pos: [shelfCX, 1.55, dz],
        grain: 'y',
        radius: 0.003,
      });
    }

    // Horizontal shelves (tops strictly at 0.98, 1.40, 1.78, 2.18, 2.58!)
    // Continuous top tiers (above TV bay):
    const fullShelfCentersY = [1.768, 2.168, 2.568];
    for (const sy of fullShelfCentersY) {
      batch.addBox('wood_golden_teak', shelfD, panelT, totalLen + panelT, {
        pos: [shelfCX, sy, midZ],
        grain: 'z',
        radius: 0.003,
      });
    }
    // Side-bay-only lower shelves (omitted across central TV bay z: 2.02..3.52)
    const sideBays = [
      [1.232, 1.608],
      [1.632, 2.008],
      [3.532, 3.938],
      [3.962, 4.368],
    ];
    for (const sy of [0.968, 1.388]) {
      for (const [bz0, bz1] of sideBays) {
        batch.addBox('wood_golden_teak', shelfD, panelT, bz1 - bz0, {
          pos: [shelfCX, sy, (bz0 + bz1) * 0.5],
          grain: 'z',
          radius: 0.003,
        });
      }
    }

    // Concealed warm linear LED strips under shelf front lips (gallery glow, invisible from eye level!)
    const shelfLedMat = makeEmissiveMat(0xfff4e0, 0xffd188, 0.35, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('bookshelf_niche_led', shelfLedMat, { day: 0.22, dusk: 0.92, night: 1.65 });
    }
    const addShelfLed = (zA, zB, yBottom) => {
      const len = zB - zA - 0.04;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.006, len), shelfLedMat);
      strip.position.set(xFrontShelf + 0.036, yBottom - 0.003, (zA + zB) * 0.5);
      strip.castShadow = false;
      root.add(strip);
    };
    for (const [bz0, bz1] of sideBays) {
      addShelfLed(bz0, bz1, 0.956);
      addShelfLed(bz0, bz1, 1.376);
      addShelfLed(bz0, bz1, 1.756);
      addShelfLed(bz0, bz1, 2.156);
    }
    addShelfLed(2.04, 3.50, 1.756); // Warm wash above TV bay

    // --- 2c. 65" Ultra-Slim Wall-Mounted TV (x = 6.60, z: 2.06..3.48, y: 0.72..1.52) ---
    const tvCenterZ = 2.77;
    const tvCenterY = 1.12;
    batch.addBox('metal_black', 0.022, 0.34, 0.48, {
      pos: [6.630, tvCenterY, tvCenterZ],
      radius: 0.003,
    });
    batch.addBox('metal_black', 0.020, 0.80, 1.42, {
      pos: [6.602, tvCenterY, tvCenterZ],
      radius: 0.004,
    });
    batch.addFrame('metal_black', 1.42, 0.80, 0.010, 0.014, {
      pos: [6.590, tvCenterY, tvCenterZ],
      faceAxis: 'x',
      radius: 0.002,
    });
    const tvTex = createTvArtTexture();
    const tvScreenMat = new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: new THREE.Color('#fff9f0'),
      emissiveIntensity: 0.18,
      roughness: 0.22,
      metalness: 0.05,
    });
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('tv_screen', tvScreenMat, { day: 0.18, dusk: 0.42, night: 0.56 });
    }
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.384, 0.764), tvScreenMat);
    tvScreen.name = 'living_tv_screen';
    tvScreen.position.set(6.588, tvCenterY, tvCenterZ);
    tvScreen.rotation.y = -Math.PI * 0.5;
    root.add(tvScreen);

    // Concealed warm bias backlight behind TV chassis
    const tvBiasMat = makeEmissiveMat(0xfff4e2, 0xffd28c, 0.35, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('tv_bias_backlight', tvBiasMat, { day: 0.22, dusk: 0.90, night: 1.65 });
    }
    const tvBias = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.64, 1.24), tvBiasMat);
    tvBias.name = 'tv_bias_backlight';
    tvBias.position.set(6.622, tvCenterY, tvCenterZ);
    tvBias.castShadow = false;
    root.add(tvBias);

    // Compact matte-black soundbar resting cleanly on y = 0.52 (z: 2.40..3.14)
    batch.addBox('metal_black', 0.088, 0.056, 0.74, {
      pos: [6.51, 0.548, 2.77],
      radius: 0.012,
    });
    batch.addBox('stone_misty_gray', 0.004, 0.036, 0.68, {
      pos: [6.465, 0.548, 2.77],
      radius: 0.001,
      segments: 1,
    });
    batch.addCylinder('metal_brass', 0.004, 0.004, 0.004, 8, {
      pos: [6.462, 0.548, 2.45],
      rot: [0, 0, Math.PI * 0.5],
    });

    // --- 2d. Rich Lived-In Shelf Contents (NO empty cubbies!) ---

    // === BAY 0 (z: 1.232..1.608, center = 1.42) ===
    // y = 0.52: Vinyl Record Stack (z: 1.26..1.60, y: 0.52..0.84)
    let vz = 1.265;
    for (let i = 0; i < 12; i++) {
      const vt = 0.014 + (i % 3) * 0.004;
      const lean = i === 11 ? 0.14 : 0;
      const sleeve = new THREE.Mesh(
        new RoundedBoxGeometry(0.31, 0.315, vt, 1, 0.0015),
        vinylSleeveMats[i % vinylSleeveMats.length]
      );
      sleeve.position.set(6.48 + (i % 2) * 0.006, 0.52 + 0.1575 * Math.cos(lean), vz + vt * 0.5 + lean * 0.02);
      sleeve.rotation.x = lean;
      sleeve.castShadow = true;
      sleeve.receiveShadow = true;
      root.add(sleeve);
      vz += vt + 0.007;
    }
    // Tiny brass vinyl stabilizer puck beside stack
    batch.addCylinder('metal_brass', 0.028, 0.032, 0.032, 20, { pos: [6.41, 0.536, 1.56] });

    // y = 0.98: Hardcover book row + flat art book & white bowl
    addBookRow({ x: 6.46, y: 0.98, z0: 1.26, count: 6, maxH: 0.25, seed: 2 });
    batch.addBox('fabric_linen_oat', 0.19, 0.024, 0.14, { pos: [6.47, 0.992, 1.52], radius: 0.003 });
    batch.addCylinder('ceramic_white', 0.044, 0.028, 0.042, 18, { pos: [6.47, 1.025, 1.52] });

    // y = 1.40: Stoneware vase + amber bottle + 3 leaning books
    const b0VasePts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.040, 0.0),
      new THREE.Vector2(0.058, 0.075),
      new THREE.Vector2(0.046, 0.148),
      new THREE.Vector2(0.024, 0.195),
      new THREE.Vector2(0.029, 0.215),
      new THREE.Vector2(0.023, 0.215),
    ];
    batch.addGeo('ceramic_white', new THREE.LatheGeometry(b0VasePts, 22), { pos: [6.46, 1.40, 1.34], skipUV: true });
    addStrut(batch, 'wood_teak_brown', [6.46, 1.58, 1.34], [6.42, 1.72, 1.39], 0.003, 0.002, 6);
    addStrut(batch, 'wood_teak_brown', [6.46, 1.58, 1.34], [6.50, 1.70, 1.30], 0.0028, 0.0018, 6);
    batch.addCylinder('ceramic_amber', 0.032, 0.036, 0.11, 18, { pos: [6.45, 1.455, 1.44] });
    addBookRow({ x: 6.47, y: 1.40, z0: 1.49, count: 3, maxH: 0.21, seed: 5 });

    // y = 1.78: Lush Trailing Pothos Plant #1 (z = 1.42, y = 1.78)
    addTrailingPothos(6.44, 1.78, 1.42, -1, 0.56, 0.4, 'shelf_pothos_north');

    // y = 2.18: Upright book row + ceramic keepsake dish
    addBookRow({ x: 6.47, y: 2.18, z0: 1.26, count: 7, maxH: 0.24, seed: 8 });
    batch.addCylinder('stone_misty_gray', 0.048, 0.038, 0.056, 18, { pos: [6.46, 2.208, 1.54] });

    // === BAY 1 (z: 1.632..2.008, center = 1.82) ===
    // y = 0.52: Oversized stacked architecture monographs + misty-gray pitcher
    batch.addBox('fabric_navy', 0.22, 0.032, 0.27, { pos: [6.47, 0.536, 1.80], radius: 0.003 });
    batch.addBox('fabric_linen_oat', 0.19, 0.026, 0.23, { pos: [6.46, 0.565, 1.81], rot: [0, 0.06, 0], radius: 0.003 });
    batch.addBox('fabric_honey', 0.17, 0.022, 0.19, { pos: [6.46, 0.589, 1.80], rot: [0, -0.05, 0], radius: 0.003 });
    const pitchPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.048, 0.0),
      new THREE.Vector2(0.062, 0.068),
      new THREE.Vector2(0.046, 0.145),
      new THREE.Vector2(0.036, 0.192),
      new THREE.Vector2(0.042, 0.205),
      new THREE.Vector2(0.036, 0.205),
    ];
    batch.addGeo('stone_misty_gray', new THREE.LatheGeometry(pitchPts, 22), { pos: [6.46, 0.60, 1.80], skipUV: true });

    // y = 0.98: Ceramic vase trio
    batch.addCylinder('ceramic_white', 0.028, 0.042, 0.22, 20, { pos: [6.48, 1.09, 1.72] });
    batch.addSphere('ceramic_amber', 0.054, 18, 14, { pos: [6.43, 1.028, 1.82], scale: [1, 0.9, 1] });
    batch.addCylinder('ceramic_amber', 0.018, 0.024, 0.048, 14, { pos: [6.43, 1.088, 1.82] });
    batch.addCylinder('stone_misty_gray', 0.046, 0.032, 0.072, 18, { pos: [6.46, 1.016, 1.93] });

    // y = 1.40: Hardcover books + brass orb paperweight
    addBookRow({ x: 6.47, y: 1.40, z0: 1.66, count: 6, maxH: 0.24, seed: 11 });
    batch.addSphere('metal_brass', 0.026, 16, 12, { pos: [6.43, 1.426, 1.93] });

    // y = 1.78: Wooden keepsake box + leaning books
    batch.addBox('wood_teak_brown', 0.16, 0.095, 0.14, { pos: [6.46, 1.827, 1.74], radius: 0.005 });
    batch.addBox('metal_brass', 0.006, 0.018, 0.024, { pos: [6.378, 1.842, 1.74], radius: 0.001 });
    addBookRow({ x: 6.47, y: 1.78, z0: 1.84, count: 4, maxH: 0.23, seed: 14 });

    // y = 2.18: Shallow woven basket tray + white stoneware amphora
    addRattanBasket(6.47, 2.18, 1.77, 0.22, 0.10, 0.24, '-x');
    const amphPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.038, 0.0),
      new THREE.Vector2(0.056, 0.09),
      new THREE.Vector2(0.040, 0.16),
      new THREE.Vector2(0.024, 0.21),
      new THREE.Vector2(0.032, 0.23),
      new THREE.Vector2(0.026, 0.23),
    ];
    batch.addGeo('ceramic_white', new THREE.LatheGeometry(amphPts, 20), { pos: [6.48, 2.18, 1.95], skipUV: true });

    // === BAY 2 UPPER SHELVES (z: 2.032..3.508, spanning over TV bay) ===
    // y = 1.78: Left book cluster + center leaning woodblock frame + right ceramics
    addBookRow({ x: 6.47, y: 1.78, z0: 2.12, count: 8, maxH: 0.25, seed: 3 });
    batch.addBox('metal_brass', 0.12, 0.14, 0.008, { pos: [6.47, 1.85, 2.40], radius: 0.002 });
    // Center leaning minimalist print frame
    const shelfPrintTex = createWoodblockPrintTexture('botanical');
    const shelfPrintMat = new THREE.MeshStandardMaterial({ map: shelfPrintTex, roughness: 0.72 });
    const shelfArtGrp = new THREE.Group();
    shelfArtGrp.position.set(6.54, 1.925, 2.77);
    shelfArtGrp.rotation.z = -0.10; // lean gently against back panel
    root.add(shelfArtGrp);
    const spFrame = new THREE.Mesh(new RoundedBoxGeometry(0.022, 0.29, 0.42, 2, 0.003), ctx.mat('wood_golden_teak'));
    spFrame.castShadow = true;
    shelfArtGrp.add(spFrame);
    const spCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.24), shelfPrintMat);
    spCanvas.position.set(-0.012, 0, 0);
    spCanvas.rotation.y = -Math.PI * 0.5;
    shelfArtGrp.add(spCanvas);
    // Right cluster: ceramic vessels + horizontal book stack
    batch.addBox('fabric_linen_oat', 0.19, 0.024, 0.24, { pos: [6.47, 1.792, 3.22], radius: 0.003 });
    batch.addBox('fabric_misty_blue', 0.16, 0.020, 0.20, { pos: [6.46, 1.814, 3.22], rot: [0, 0.05, 0], radius: 0.003 });
    batch.addCylinder('ceramic_white', 0.042, 0.032, 0.115, 20, { pos: [6.46, 1.882, 3.22] });
    batch.addCylinder('ceramic_amber', 0.028, 0.032, 0.145, 18, { pos: [6.45, 1.852, 3.41] });

    // y = 2.18: Balanced upper gallery shelf
    batch.addBox('wood_teak_brown', 0.19, 0.028, 0.25, { pos: [6.47, 2.194, 2.24], radius: 0.003 });
    batch.addBox('fabric_linen_oat', 0.16, 0.024, 0.21, { pos: [6.47, 2.220, 2.24], radius: 0.003 });
    batch.addCylinder('ceramic_white', 0.046, 0.052, 0.165, 20, { pos: [6.47, 2.315, 2.24] });
    batch.addSphere('stone_misty_gray', 0.044, 16, 12, { pos: [6.46, 2.216, 2.66], scale: [1.1, 0.8, 1.1] });
    batch.addCylinder('ceramic_amber', 0.038, 0.048, 0.18, 18, { pos: [6.48, 2.27, 2.86] });
    addBookRow({ x: 6.47, y: 2.18, z0: 3.06, count: 9, maxH: 0.25, seed: 17 });
    batch.addBox('fabric_navy', 0.17, 0.026, 0.18, { pos: [6.47, 2.193, 3.40], radius: 0.003 });

    // === BAY 3 (z: 3.532..3.938, center = 3.735) ===
    // y = 0.52: Hardcover art book row + dark stoneware bowl
    addBookRow({ x: 6.47, y: 0.52, z0: 3.56, count: 7, maxH: 0.27, seed: 6 });
    batch.addCylinder('stone_misty_gray', 0.056, 0.036, 0.068, 20, { pos: [6.45, 0.554, 3.86] });

    // y = 0.98: CLEAR ACRYLIC COLLECTIBLE FIGURINE DISPLAY CASE (手办防尘展示盒, w=0.34, h=0.32, d=0.24)
    {
      const caseX = 6.47;
      const caseY = 0.98;
      const caseZ = 3.735;
      const cD = 0.24; // X
      const cH = 0.32; // Y
      const cW = 0.34; // Z

      // Matte-black beveled acrylic base plinth
      batch.addBox('metal_black', cD, 0.014, cW, {
        pos: [caseX, caseY + 0.007, caseZ],
        radius: 0.002,
      });
      // Subtle top & corner edge frame rails (ultra-slim acrylic/black trim)
      batch.addBox('metal_black', cD, 0.005, cW, {
        pos: [caseX, caseY + cH - 0.0025, caseZ],
        radius: 0.001,
        segments: 1,
      });
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          batch.addBox('metal_black', 0.004, cH - 0.014, 0.004, {
            pos: [caseX + sx * (cD * 0.5 - 0.002), caseY + 0.014 + (cH - 0.014) * 0.5, caseZ + sz * (cW * 0.5 - 0.002)],
            radius: 0.0008,
            segments: 1,
          });
        }
      }

      // Translucent acrylic walls (non-shadow-casting so figurines stay crystal clear!)
      const acrylicMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#f4f8fb'),
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        metalness: 0.04,
        transmission: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const wallPanels = [
        { s: [0.004, cH - 0.018, cW - 0.006], p: [caseX - cD * 0.5 + 0.002, caseY + 0.014 + (cH - 0.018) * 0.5, caseZ] }, // front (-X)
        { s: [0.004, cH - 0.018, cW - 0.006], p: [caseX + cD * 0.5 - 0.002, caseY + 0.014 + (cH - 0.018) * 0.5, caseZ] }, // back (+X)
        { s: [cD - 0.006, cH - 0.018, 0.004], p: [caseX, caseY + 0.014 + (cH - 0.018) * 0.5, caseZ - cW * 0.5 + 0.002] }, // north
        { s: [cD - 0.006, cH - 0.018, 0.004], p: [caseX, caseY + 0.014 + (cH - 0.018) * 0.5, caseZ + cW * 0.5 - 0.002] }, // south
      ];
      for (const wp of wallPanels) {
        const pm = new THREE.Mesh(new THREE.BoxGeometry(wp.s[0], wp.s[1], wp.s[2]), acrylicMat);
        pm.position.set(wp.p[0], wp.p[1], wp.p[2]);
        pm.castShadow = false;
        pm.receiveShadow = false;
        clearGroup.add(pm);
      }

      // 2-tier clear riser step inside
      const riserMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#eef3f7'),
        transparent: true,
        opacity: 0.42,
        roughness: 0.14,
        depthWrite: false,
      });
      const riserStep = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.072, cW - 0.036), riserMat);
      riserStep.position.set(caseX + 0.052, caseY + 0.014 + 0.036, caseZ);
      riserStep.castShadow = false;
      clearGroup.add(riserStep);

      // 4 charming stylized pastel mini figurines (2 on front tier, 2 elevated on rear riser!)
      const figSpecs = [
        { x: caseX - 0.044, y: caseY + 0.014, z: caseZ - 0.078, dress: '#e8a2a8', hair: '#5a4332', style: 'bob', skin: '#f7dfd0' },      // pastel pink bob
        { x: caseX - 0.044, y: caseY + 0.014, z: caseZ + 0.074, dress: '#89b4cf', hair: '#e8cfa0', style: 'twintail', skin: '#f9e4d6' }, // sky blue twintails
        { x: caseX + 0.052, y: caseY + 0.086, z: caseZ - 0.074, dress: '#b8a8d8', hair: '#323846', style: 'bun', skin: '#f6ddd0' },      // lavender bun
        { x: caseX + 0.052, y: caseY + 0.086, z: caseZ + 0.078, dress: '#f2d39c', hair: '#a86442', style: 'pony', skin: '#f8e0d2' },     // cream-honey ponytail
      ];
      figSpecs.forEach((f, idx) => {
        const fg = new THREE.Group();
        fg.name = `collectible_figurine_${idx}`;
        fg.position.set(f.x, f.y, f.z);
        fg.rotation.y = -Math.PI * 0.5 + (idx % 2 === 0 ? 0.14 : -0.14); // facing West (-X)
        root.add(fg);

        const dressMat = makeMatteMat(f.dress, 0.52);
        const hairMat = makeMatteMat(f.hair, 0.58);
        const skinMat = makeMatteMat(f.skin, 0.62);
        const baseMat = makeMatteMat('#f5f3ef', 0.45);

        // Mini display puck base
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.008, 16), baseMat);
        base.position.y = 0.004;
        fg.add(base);
        // Dress/tunic flared cone silhouette
        const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.074, 16), dressMat);
        skirt.position.y = 0.044;
        fg.add(skirt);
        // Little collar accent
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0035, 8, 14), baseMat);
        collar.rotation.x = Math.PI * 0.5;
        collar.position.y = 0.074;
        fg.add(collar);
        // Tiny side arms
        for (const s of [-1, 1]) {
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0038, 0.032, 8), skinMat);
          arm.position.set(s * 0.016, 0.060, 0.005);
          arm.rotation.z = s * 0.38;
          arm.rotation.x = -0.18;
          fg.add(arm);
        }
        // Chibi-proportioned head sphere
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), skinMat);
        head.position.y = 0.100;
        fg.add(head);
        // Cute hair cap + distinctive silhouette
        const hairCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.0258, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
          hairMat
        );
        hairCap.position.set(0, 0.103, -0.003);
        fg.add(hairCap);
        if (f.style === 'bob') {
          const back = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.026, 14), hairMat);
          back.position.set(0, 0.094, -0.008);
          fg.add(back);
        } else if (f.style === 'twintail') {
          for (const s of [-1, 1]) {
            const tail = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.044, 10), hairMat);
            tail.position.set(s * 0.028, 0.094, -0.008);
            tail.rotation.z = s * -0.28;
            fg.add(tail);
          }
        } else if (f.style === 'bun') {
          const bun = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), hairMat);
          bun.position.set(0, 0.128, -0.006);
          fg.add(bun);
        } else {
          const pony = new THREE.Mesh(new THREE.ConeGeometry(0.010, 0.042, 10), hairMat);
          pony.position.set(0, 0.098, -0.026);
          pony.rotation.x = 0.45;
          fg.add(pony);
        }
        // Subtle tiny eye dots facing +Z local (-> West room!)
        const eyeMat = makeMatteMat('#23201e', 0.3);
        for (const s of [-1, 1]) {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 6), eyeMat);
          eye.position.set(s * 0.008, 0.098, 0.022);
          fg.add(eye);
        }
      });
    }

    // y = 1.40: VINTAGE WOODEN BOOKSHELF HI-FI SPEAKER (z = 3.74, y = 1.40, facing -X)
    {
      const spX = 6.46;
      const spY = 1.40;
      const spZ = 3.735;
      const spD = 0.23; // X
      const spH = 0.30; // Y
      const spW = 0.20; // Z
      // Tiny brass isolation feet
      for (const sx of [-0.08, 0.08]) {
        for (const sz of [-0.07, 0.07]) {
          batch.addCylinder('metal_brass', 0.009, 0.007, 0.010, 10, {
            pos: [spX + sx, spY + 0.005, spZ + sz],
          });
        }
      }
      // Beveled golden-teak acoustic enclosure
      batch.addBox('wood_golden_teak', spD, spH, spW, {
        pos: [spX, spY + 0.010 + spH * 0.5, spZ],
        grain: 'y',
        radius: 0.008,
      });
      // Recessed matte-black front baffle plate
      batch.addBox('metal_black', 0.014, spH - 0.026, spW - 0.026, {
        pos: [spX - spD * 0.5 + 0.001, spY + 0.010 + spH * 0.5, spZ],
        radius: 0.004,
      });
      // Lower Woofer cone + brushed brass trim ring + dust dome
      const wY = spY + 0.115;
      batch.addTorus('metal_brass', 0.056, 0.0045, 10, 28, {
        pos: [spX - spD * 0.5 - 0.005, wY, spZ],
        rot: [0, Math.PI * 0.5, 0],
      });
      batch.addCylinder('stone_misty_gray', 0.052, 0.024, 0.014, 24, {
        pos: [spX - spD * 0.5 - 0.001, wY, spZ],
        rot: [0, 0, Math.PI * 0.5],
      });
      batch.addSphere('metal_black', 0.018, 12, 8, {
        pos: [spX - spD * 0.5 - 0.004, wY, spZ],
        scale: [0.5, 1, 1],
      });
      // Upper Tweeter cone + brass ring
      const twY = spY + 0.235;
      batch.addTorus('metal_brass', 0.028, 0.0035, 8, 22, {
        pos: [spX - spD * 0.5 - 0.005, twY, spZ],
        rot: [0, Math.PI * 0.5, 0],
      });
      batch.addSphere('metal_black', 0.016, 12, 8, {
        pos: [spX - spD * 0.5 - 0.004, twY, spZ],
        scale: [0.45, 1, 1],
      });
      // Tiny bass-reflex port
      batch.addCylinder('wood_teak_brown', 0.012, 0.012, 0.012, 12, {
        pos: [spX - spD * 0.5 - 0.002, spY + 0.044, spZ],
        rot: [0, 0, Math.PI * 0.5],
      });
    }

    // y = 1.78: Hardcover books + round brass desk clock
    addBookRow({ x: 6.47, y: 1.78, z0: 3.56, count: 6, maxH: 0.24, seed: 1 });
    batch.addCylinder('metal_brass', 0.040, 0.040, 0.024, 22, {
      pos: [6.44, 1.825, 3.85],
      rot: [0, 0, Math.PI * 0.5],
    });
    batch.addCylinder('ceramic_white', 0.034, 0.034, 0.026, 20, {
      pos: [6.439, 1.825, 3.85],
      rot: [0, 0, Math.PI * 0.5],
    });
    batch.addBox('metal_black', 0.004, 0.018, 0.003, { pos: [6.425, 1.832, 3.85], radius: 0.0005, segments: 1 });
    batch.addBox('metal_black', 0.004, 0.003, 0.016, { pos: [6.425, 1.825, 3.842], radius: 0.0005, segments: 1 });

    // y = 2.18: Woven Rattan Storage Basket #2 (z = 3.74, y = 2.18)
    addRattanBasket(6.47, 2.18, 3.735, 0.27, 0.20, 0.34, '-x');

    // === BAY 4 (z: 3.962..4.368, center = 4.165) ===
    // y = 0.52: Woven Rattan Storage Basket #1 (elderly supplies / throws, z = 4.16, y = 0.52)
    addRattanBasket(6.47, 0.52, 4.165, 0.29, 0.24, 0.35, '-x');
    // Soft folded cream linen peeking neatly above basket rim
    const peekCloth = createPillowGeometry(0.18, 0.16, 0.06, { segX: 12, segZ: 12, wrinkle: 0.008, seed: 8.2, plush: true });
    const peekMesh = new THREE.Mesh(peekCloth, ctx.mat('fabric_linen_oat'));
    peekMesh.position.set(6.45, 0.77, 4.15);
    peekMesh.rotation.set(0.15, 0.35, -0.1);
    peekMesh.castShadow = true;
    root.add(peekMesh);

    // y = 0.98: Hardcover books + small ceramic mug & saucer
    addBookRow({ x: 6.47, y: 0.98, z0: 3.99, count: 6, maxH: 0.23, seed: 12 });
    batch.addCylinder('ceramic_white', 0.048, 0.036, 0.008, 18, { pos: [6.44, 0.984, 4.28] });
    batch.addCylinder('ceramic_white', 0.028, 0.024, 0.068, 16, { pos: [6.44, 1.022, 4.28] });

    // y = 1.40: Stoneware vase + amber jar + 2 flat books
    batch.addCylinder('stone_misty_gray', 0.034, 0.052, 0.20, 20, { pos: [6.48, 1.50, 4.08] });
    batch.addCylinder('ceramic_amber', 0.028, 0.032, 0.105, 16, { pos: [6.44, 1.452, 4.19] });
    batch.addBox('fabric_honey', 0.17, 0.022, 0.18, { pos: [6.48, 1.411, 4.25], radius: 0.003 });
    batch.addBox('fabric_linen_oat', 0.15, 0.020, 0.15, { pos: [6.48, 1.432, 4.25], rot: [0, 0.08, 0], radius: 0.003 });

    // y = 1.78: 2 stacked linen keepsake boxes (oatmeal + navy accent)
    batch.addBox('fabric_linen_oat', 0.22, 0.088, 0.28, { pos: [6.46, 1.824, 4.165], radius: 0.004 });
    batch.addBox('fabric_navy', 0.18, 0.068, 0.22, { pos: [6.46, 1.902, 4.165], rot: [0, -0.04, 0], radius: 0.004 });
    batch.addCylinder('metal_brass', 0.008, 0.008, 0.008, 10, { pos: [6.368, 1.902, 4.165], rot: [0, 0, Math.PI * 0.5] });

    // y = 2.18: Lush Trailing Pothos Plant #2 (z = 4.16, y = 2.18)
    addTrailingPothos(6.44, 2.18, 4.16, -1, 0.64, 2.3, 'shelf_pothos_south');
  }

  // =======================================================================
  // 3. CENTER WARM CREAM WOVEN RUG + OATMEAL SOLID-WOOD 3-SEAT SOFA +
  //    NESTING ROUND WOOD COFFEE TABLES
  // =======================================================================
  {
    // --- 3a. Warm Cream Textured Woven Wool Rug (x: 4.18..6.04, z: 1.66..4.14, y: 0..0.012) ---
    const rugW = 1.86;
    const rugD = 2.48;
    const rugCX = 5.11;
    const rugCZ = 2.90;
    const rugH = 0.012;

    batch.addGeo('rug_cream_woven', createRoundedSlabGeo(rugW, rugH, rugD, 0.055, 0.003, 14), {
      pos: [rugCX, rugH * 0.5, rugCZ],
      grain: 'z',
      uvScale: 0.72,
      uvOffset: false,
    });
    // Fine braided warm-oat edge binding & subtle inner border frame
    const bindMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#cfc2ac'),
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.38,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#eee6d8'),
    });
    const sergeMesh = new THREE.Mesh(
      createRoundedPerimeterRingGeo(rugW + 0.004, rugD + 0.004, 0.014, rugH * 0.92, 0.056, 14),
      bindMat
    );
    sergeMesh.position.set(rugCX, rugH * 0.48, rugCZ);
    sergeMesh.receiveShadow = true;
    root.add(sergeMesh);

    const innerWelt = new THREE.Mesh(
      createRoundedPerimeterRingGeo(rugW - 0.14, rugD - 0.14, 0.018, 0.002, 0.036, 12),
      bindMat
    );
    innerWelt.position.set(rugCX, rugH + 0.0006, rugCZ);
    innerWelt.receiveShadow = true;
    root.add(innerWelt);
  }

  {
    // --- 3b. Solid Warm-Teak-Frame 3-Seat Sofa (x: 3.96..4.82, z: 1.88..3.98, facing East) ---
    const sofa = new THREE.Group();
    sofa.name = 'scheme_c3_oatmeal_sofa';
    root.add(sofa);

    const innerZMin = 2.04;
    const innerZMax = 3.82;
    const innerSpan = innerZMax - innerZMin; // 1.78m
    const innerMidZ = (innerZMin + innerZMax) * 0.5; // 2.93m
    const tiltRad = THREE.MathUtils.degToRad(8);

    // Sculpted rear crest rail & seat rail (exposed beauty back visible from west walkway!)
    batch.addBox('wood_golden_teak', 0.044, 0.048, innerSpan + 0.04, {
      pos: [3.98, 0.77, innerMidZ],
      rot: [0, 0, tiltRad * 0.45],
      grain: 'z',
      radius: 0.012,
    });
    batch.addBox('wood_golden_teak', 0.044, 0.054, innerSpan + 0.04, {
      pos: [4.05, 0.245, innerMidZ],
      grain: 'z',
      radius: 0.008,
    });
    // Rear tapered legs & angled stiles
    for (const sz of [2.025, 3.835]) {
      addStrut(batch, 'wood_golden_teak', [4.07, 0.0, sz], [4.05, 0.255, sz], 0.021, 0.014, 14);
      addStrut(batch, 'wood_golden_teak', [4.05, 0.245, sz], [3.98, 0.78, sz], 0.022, 0.023, 14);
    }
    // Mid recessed support leg
    addStrut(batch, 'wood_golden_teak', [4.07, 0.0, innerMidZ], [4.05, 0.245, innerMidZ], 0.018, 0.014, 12);

    // 16 crisp vertical slatted solid-wood back spindles (实木美背!)
    const spindleCount = 16;
    const spZ0 = 2.095;
    const spZ1 = 3.765;
    for (let i = 0; i < spindleCount; i++) {
      const sz = THREE.MathUtils.lerp(spZ0, spZ1, i / (spindleCount - 1));
      batch.addBox('wood_golden_teak', 0.022, 0.515, 0.028, {
        pos: [4.015, 0.506, sz],
        rot: [0, 0, tiltRad],
        grain: 'y',
        radius: 0.004,
      });
    }

    // Front apron rail, center leg & underside cross slats supporting cushions
    batch.addBox('wood_golden_teak', 0.040, 0.056, innerSpan + 0.04, {
      pos: [4.76, 0.246, innerMidZ],
      grain: 'z',
      radius: 0.009,
    });
    addStrut(batch, 'wood_golden_teak', [4.74, 0.0, innerMidZ], [4.74, 0.24, innerMidZ], 0.018, 0.014, 12);
    for (let i = 0; i < 8; i++) {
      const sz = THREE.MathUtils.lerp(2.14, 3.72, i / 7);
      batch.addBox('wood_teak_brown', 0.70, 0.022, 0.064, {
        pos: [4.40, 0.268, sz],
        grain: 'x',
        radius: 0.004,
      });
    }

    // Wide Flat Architectural Armrests (y = 0.62, senior-friendly standing support!)
    const armConfigs = [
      { zCenter: 1.96, zOuter: 1.898, zInner: 2.022 }, // North z: 1.88..2.04
      { zCenter: 3.90, zOuter: 3.962, zInner: 3.838 }, // South z: 3.82..3.98
    ];
    for (const arm of armConfigs) {
      batch.addBox('wood_golden_teak', 0.84, 0.032, 0.16, {
        pos: [4.40, 0.604, arm.zCenter], // top = 0.620
        grain: 'x',
        radius: 0.009,
      });
      // Side stretcher & lower apron rail
      batch.addBox('wood_golden_teak', 0.72, 0.044, 0.026, {
        pos: [4.40, 0.245, arm.zInner],
        grain: 'x',
        radius: 0.005,
      });
      batch.addBox('wood_golden_teak', 0.72, 0.028, 0.024, {
        pos: [4.40, 0.140, arm.zOuter],
        grain: 'x',
        radius: 0.004,
      });
      // 4 sculpted tapered side legs tying floor -> wide armrest
      for (const lx of [4.065, 4.745]) {
        addStrut(batch, 'wood_golden_teak', [lx, 0.0, arm.zOuter], [lx, 0.592, arm.zOuter], 0.021, 0.014, 14);
        addStrut(batch, 'wood_golden_teak', [lx, 0.0, arm.zInner], [lx, 0.592, arm.zInner], 0.019, 0.014, 14);
        batch.addBox('wood_golden_teak', 0.028, 0.026, 0.125, {
          pos: [lx, 0.140, arm.zCenter],
          grain: 'z',
          radius: 0.004,
        });
      }
      // Subtle vertical accent spindles beneath each armrest
      for (const lx of [4.26, 4.54]) {
        batch.addBox('wood_golden_teak', 0.016, 0.34, 0.018, {
          pos: [lx, 0.42, arm.zOuter],
          grain: 'y',
          radius: 0.003,
        });
      }
    }

    // Plump Warm Oatmeal-Beige Slub Linen Seat & Back Cushions (seat y: 0.28..0.44!)
    const seatSpans = [
      [2.06, 2.63],
      [2.65, 3.21],
      [3.23, 3.80],
    ];
    seatSpans.forEach(([z0, z1], idx) => {
      const cw = z1 - z0;
      const cz = (z0 + z1) * 0.5;
      const seatGeo = createUpholsteredCushionGeo(0.72, 0.16, cw, 0.044, 1.9 + idx * 3.1, 0.011);
      batch.addGeo('fabric_sofa_oatmeal', seatGeo, {
        pos: [4.44, 0.36, cz], // y: 0.28..0.44!
        grain: 'x',
        uvScale: 1.25,
      });
      // Soft front piping seam bead
      batch.addBox('fabric_sofa_oatmeal', 0.010, 0.010, cw - 0.04, {
        pos: [4.782, 0.432, cz],
        grain: 'z',
        radius: 0.004,
      });
      // Reclined plump back cushion
      const backGeo = createUpholsteredCushionGeo(0.18, 0.41, cw - 0.01, 0.050, 7.6 + idx * 2.5, 0.015);
      batch.addGeo('fabric_sofa_oatmeal', backGeo, {
        pos: [4.18, 0.625, cz],
        rot: [0, 0, tiltRad * 1.15],
        grain: 'y',
        uvScale: 1.25,
      });
    });

    // Curated Restrained Pillows (ONLY 2 blue pillows + 1 caramel leather + 1 zebra lumbar!)
    const pillowSpecs = [
      { mat: 'fabric_aalto_blue', pos: [4.32, 0.59, 2.26], w: 0.34, d: 0.34, h: 0.125, rotY: 0.40, lean: -1.28, seed: 11.4 },
      { mat: 'leather_honey_caramel', pos: [4.36, 0.56, 2.54], w: 0.30, d: 0.30, h: 0.112, rotY: 0.18, lean: -1.32, seed: 19.7 },
      { mat: 'fabric_zebra', pos: [4.38, 0.525, 3.24], w: 0.34, d: 0.22, h: 0.105, rotY: -0.10, lean: -1.34, seed: 28.5 },
      { mat: 'fabric_misty_blue', pos: [4.32, 0.585, 3.58], w: 0.33, d: 0.33, h: 0.122, rotY: -0.44, lean: -1.26, seed: 35.9 },
    ];
    pillowSpecs.forEach((ps, idx) => {
      const pg = createPillowGeometry(ps.w, ps.d, ps.h, {
        segX: 20,
        segZ: 20,
        indent: 0.012,
        wrinkle: 0.008,
        seed: ps.seed,
        bottomRatio: 0.46,
        uvScale: ps.mat === 'fabric_zebra' ? 1.0 : 1.5,
        plush: true,
      });
      const m = new THREE.Mesh(pg, ctx.mat(ps.mat));
      m.name = `sofa_pillow_${ps.mat}_${idx}`;
      m.rotation.order = 'YXZ';
      m.rotation.y = ps.rotY;
      m.rotation.z = ps.lean;
      m.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      sofa.add(m);
    });

    // Soft folded oatmeal-cream knit throw blanket draped casually over NORTH armrest
    const throwGeo = createSofaThrowBlanketGeo();
    const throwMesh = new THREE.Mesh(throwGeo, ctx.mat('fabric_linen_oat'));
    throwMesh.name = 'sofa_north_arm_throw';
    throwMesh.castShadow = true;
    throwMesh.receiveShadow = true;
    sofa.add(throwMesh);

    // Subtle fringed tassels along hanging north edge
    for (let k = 0; k < 9; k++) {
      const fx = 4.35 + k * 0.048;
      batch.addBox('fabric_linen_oat', 0.009, 0.036, 0.006, {
        pos: [fx, 0.268, 1.856 + Math.sin(k * 1.5) * 0.004],
        rot: [-0.06, 0, (k % 2 - 0.5) * 0.08],
        radius: 0.002,
      });
    }
  }

  {
    // --- 3c. Nesting Round Solid-Wood Coffee Tables (Senior-Friendly Pair) ---
    const addRoundCoffeeTable = (cx, cz, radius, height) => {
      // Chamfered round bullnose tabletop via LatheGeometry
      const topT = 0.028;
      const pts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(radius - 0.016, 0.0),
        new THREE.Vector2(radius - 0.004, 0.008),
        new THREE.Vector2(radius, 0.018),
        new THREE.Vector2(radius - 0.005, topT),
        new THREE.Vector2(0.001, topT),
      ];
      batch.addGeo('wood_golden_teak', new THREE.LatheGeometry(pts, 44), {
        pos: [cx, height - topT, cz],
        grain: 'x',
        uvScale: 1.4,
      });
      // Recessed underside cross-hub ring
      batch.addCylinder('wood_teak_brown', radius * 0.38, radius * 0.38, 0.016, 20, {
        pos: [cx, height - topT - 0.008, cz],
      });
      // 3 slender splayed tapered golden-teak legs
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + 0.42;
        const rTop = radius * 0.44;
        const rBot = radius * 0.72;
        addStrut(
          batch,
          'wood_golden_teak',
          [cx + Math.cos(ang) * rBot, 0.012, cz + Math.sin(ang) * rBot],
          [cx + Math.cos(ang) * rTop, height - topT, cz + Math.sin(ang) * rTop],
          0.021,
          0.013,
          14
        );
      }
    };

    // Main Round Teak Table: Ø680mm (r=0.34), h=0.44m at (5.42, 0, 2.74)
    const mCX = 5.42;
    const mCZ = 2.74;
    const mH = 0.44;
    addRoundCoffeeTable(mCX, mCZ, 0.34, mH);

    // Japanese tea tray + ceramic teapot (brass handle) + 2 tiny teacups
    batch.addCylinder('wood_teak_brown', 0.145, 0.138, 0.010, 28, { pos: [mCX - 0.075, mH + 0.005, mCZ - 0.06] });
    const potPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.036, 0.0),
      new THREE.Vector2(0.056, 0.028),
      new THREE.Vector2(0.058, 0.060),
      new THREE.Vector2(0.038, 0.088),
      new THREE.Vector2(0.026, 0.092),
      new THREE.Vector2(0.030, 0.098),
      new THREE.Vector2(0.009, 0.106),
      new THREE.Vector2(0.001, 0.112),
    ];
    batch.addGeo('ceramic_white', new THREE.LatheGeometry(potPts, 24), { pos: [mCX - 0.10, mH + 0.010, mCZ - 0.08], skipUV: true });
    // Spout
    addStrut(batch, 'ceramic_white', [mCX - 0.05, mH + 0.055, mCZ - 0.08], [mCX - 0.022, mH + 0.088, mCZ - 0.08], 0.007, 0.012, 10);
    // Arched brass handle
    batch.addTorus('metal_brass', 0.044, 0.0035, 8, 22, {
      pos: [mCX - 0.10, mH + 0.086, mCZ - 0.08],
      arc: Math.PI,
      rot: [0, Math.PI * 0.5, 0],
    });
    // 2 tiny teacups with amber tea meniscus
    for (const [ox, oz] of [[-0.01, -0.14], [-0.01, -0.02]]) {
      batch.addCylinder('ceramic_white', 0.023, 0.016, 0.042, 16, { pos: [mCX + ox, mH + 0.031, mCZ + oz] });
      batch.addCylinder('ceramic_amber', 0.019, 0.019, 0.003, 14, { pos: [mCX + ox, mH + 0.048, mCZ + oz] });
    }

    // Stoneware fruit bowl holding 5 vibrant tangerines!
    const fBX = mCX + 0.115;
    const fBZ = mCZ + 0.085;
    const fBowlPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.056, 0.0),
      new THREE.Vector2(0.095, 0.026),
      new THREE.Vector2(0.114, 0.058),
      new THREE.Vector2(0.108, 0.062),
      new THREE.Vector2(0.086, 0.028),
      new THREE.Vector2(0.001, 0.012),
    ];
    batch.addGeo('stone_misty_gray', new THREE.LatheGeometry(fBowlPts, 28), { pos: [fBX, mH, fBZ], skipUV: true });
    const tangOffsets = [
      [-0.042, 0.014, -0.032],
      [0.038, 0.014, -0.028],
      [-0.010, 0.014, 0.044],
      [0.046, 0.014, 0.032],
      [0.006, 0.048, 0.002],
    ];
    for (const [ox, oy, oz] of tangOffsets) {
      addTangerine(fBX + ox, mH + oy, fBZ + oz, 0.027);
    }

    // Smaller Nesting Pull-Out Round Side Table: Ø440mm (r=0.22), h=0.36m at (5.16, 0, 3.26)
    const sCX = 5.16;
    const sCZ = 3.26;
    const sH = 0.36;
    addRoundCoffeeTable(sCX, sCZ, 0.22, sH);

    // Folded morning newspaper + open editorial magazine on side table
    const newsMat = new THREE.MeshStandardMaterial({ map: createNewspaperTexture(), roughness: 0.85 });
    const newsMesh = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.008, 0.145, 2, 0.002), newsMat);
    newsMesh.position.set(sCX - 0.02, sH + 0.004, sCZ - 0.02);
    newsMesh.rotation.y = 0.28;
    newsMesh.castShadow = true;
    newsMesh.receiveShadow = true;
    root.add(newsMesh);

    const openMagMat = new THREE.MeshStandardMaterial({
      map: createBookCoverTexture('#e8dfd0', '#4a6b82', '#352f29'),
      roughness: 0.72,
    });
    const magCover = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.005, 0.12, 1, 0.001), openMagMat);
    magCover.position.set(sCX + 0.04, sH + 0.012, sCZ + 0.045);
    magCover.rotation.y = -0.35;
    magCover.castShadow = true;
    root.add(magCover);
    batch.addBox('ceramic_white', 0.072, 0.007, 0.112, {
      pos: [sCX + 0.007, sH + 0.017, sCZ + 0.032],
      rot: [0, -0.35, 0.07],
      radius: 0.0015,
    });
    batch.addBox('ceramic_white', 0.072, 0.007, 0.112, {
      pos: [sCX + 0.073, sH + 0.017, sCZ + 0.056],
      rot: [0, -0.35, -0.07],
      radius: 0.0015,
    });
  }

  // =======================================================================
  // 4. WEST WALL COMPACT FAMILY TEA & COFFEE BAR + MINIMALIST WALL PRINT
  //    (x: 3.01..3.39, z: 1.08..2.08, y: 0..0.86)
  // =======================================================================
  {
    const x0 = 3.01;
    const x1 = 3.39;
    const z0 = 1.08;
    const z1 = 2.08;
    const cabD = x1 - x0; // 0.38m
    const cabW = z1 - z0; // 1.00m
    const cabCX = (x0 + x1) * 0.5; // 3.20
    const cabCZ = (z0 + z1) * 0.5; // 1.58
    const kickH = 0.07;
    const topY = 0.86;

    // Recessed dark toe-kick plinth
    batch.addBox('wood_teak_brown', cabD - 0.06, kickH, cabW - 0.02, {
      pos: [cabCX - 0.03, kickH * 0.5, cabCZ],
      grain: 'z',
      radius: 0.002,
    });
    // Cabinet carcass recessed behind flush twin doors
    batch.addBox('wood_golden_teak', cabD - 0.022, topY - kickH - 0.028, cabW, {
      pos: [cabCX - 0.011, kickH + (topY - kickH - 0.028) * 0.5, cabCZ],
      grain: 'z',
      radius: 0.003,
    });
    // Overhanging beveled teak countertop (y: 0.832..0.860)
    batch.addBox('wood_golden_teak', cabD + 0.012, 0.028, cabW + 0.016, {
      pos: [cabCX + 0.006, topY - 0.014, cabCZ],
      grain: 'z',
      radius: 0.004,
    });
    // Twin flush warm-oak doors (4mm center shadow gap) + tiny vertical matte-black/brass pulls
    const doorW = (cabW - 0.012) * 0.5;
    const doorH = topY - kickH - 0.034;
    const doorY = kickH + 0.003 + doorH * 0.5;
    for (const side of [-1, 1]) {
      const dz = cabCZ + side * (doorW * 0.5 + 0.002);
      batch.addBox('wood_golden_teak', 0.020, doorH, doorW, {
        pos: [x1 - 0.010, doorY, dz],
        grain: 'y',
        radius: 0.004,
      });
      batch.addBox('metal_black', 0.012, 0.11, 0.012, {
        pos: [x1 + 0.003, topY - 0.14, cabCZ + side * 0.034],
        radius: 0.002,
      });
      batch.addCylinder('metal_brass', 0.004, 0.004, 0.008, 8, {
        pos: [x1 + 0.004, topY - 0.14, cabCZ + side * 0.034],
        rot: [0, 0, Math.PI * 0.5],
      });
    }

    // --- 4a. Countertop Real-Life Tea & Coffee Gear (y = 0.860) ---
    // Clear glass electric wellness tea kettle (养生壶) at (3.24, 0.86, 1.33)
    const kx = 3.24;
    const kz = 1.33;
    batch.addCylinder('metal_black', 0.074, 0.078, 0.024, 24, { pos: [kx, topY + 0.012, kz] });
    batch.addCylinder('metal_brass', 0.005, 0.005, 0.004, 8, { pos: [kx + 0.068, topY + 0.016, kz + 0.02], rot: [0, 0, Math.PI * 0.5] });
    // Clear glass kettle body (non-shadow-casting!)
    const kettleMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f7fafc'),
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.04,
      depthWrite: false,
    });
    const kettleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.068, 0.145, 24), kettleMat);
    kettleBody.position.set(kx, topY + 0.024 + 0.0725, kz);
    kettleBody.castShadow = false;
    clearGroup.add(kettleBody);
    // Warm amber tea liquid inside
    batch.addCylinder('ceramic_amber', 0.056, 0.062, 0.082, 20, { pos: [kx, topY + 0.026 + 0.041, kz] });
    // Stainless steel lid + trim collar + knob
    batch.addCylinder('metal_stainless', 0.064, 0.064, 0.012, 24, { pos: [kx, topY + 0.168, kz] });
    batch.addCylinder('metal_stainless', 0.060, 0.060, 0.010, 24, { pos: [kx, topY + 0.178, kz] });
    batch.addCylinder('wood_golden_teak', 0.018, 0.012, 0.014, 14, { pos: [kx, topY + 0.190, kz] });
    // Curved C-handle
    batch.addTorus('metal_black', 0.042, 0.007, 8, 18, {
      pos: [kx, topY + 0.105, kz - 0.066],
      arc: Math.PI * 1.15,
      rot: [0, Math.PI * 0.5, Math.PI * 0.42],
    });
    // Tiny pouring spout
    addStrut(batch, 'metal_stainless', [kx, topY + 0.14, kz + 0.060], [kx, topY + 0.165, kz + 0.086], 0.009, 0.013, 10);

    // 2 ceramic tea canisters with turned golden-teak lids
    for (const [cx, cz, h, mat] of [
      [3.20, 1.55, 0.115, 'ceramic_white'],
      [3.26, 1.65, 0.095, 'ceramic_amber'],
    ]) {
      batch.addCylinder(mat, 0.038, 0.038, h, 20, { pos: [cx, topY + h * 0.5, cz] });
      batch.addCylinder('wood_golden_teak', 0.040, 0.040, 0.018, 20, { pos: [cx, topY + h + 0.009, cz] });
      batch.addCylinder('wood_golden_teak', 0.010, 0.008, 0.012, 12, { pos: [cx, topY + h + 0.022, cz] });
    }

    // Glass pour-over coffee carafe + cone dripper (3.22, 0.86, 1.79)
    const px = 3.22;
    const pz = 1.79;
    const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.115, 22), kettleMat);
    carafe.position.set(px, topY + 0.0575, pz);
    carafe.castShadow = false;
    clearGroup.add(carafe);
    batch.addCylinder('wood_teak_brown', 0.046, 0.050, 0.042, 20, { pos: [px, topY + 0.023, pz] }); // dark coffee inside
    batch.addCylinder('ceramic_white', 0.050, 0.022, 0.058, 20, { pos: [px, topY + 0.144, pz] }); // cone dripper
    batch.addTorus('ceramic_white', 0.020, 0.004, 8, 14, {
      pos: [px, topY + 0.146, pz - 0.044],
      arc: Math.PI * 1.1,
      rot: [0, Math.PI * 0.5, Math.PI * 0.45],
    });

    // Small wooden fruit bowl with 3 vibrant oranges
    const sbX = 3.24;
    const sbZ = 1.93;
    const smBowlPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.042, 0.0),
      new THREE.Vector2(0.072, 0.022),
      new THREE.Vector2(0.082, 0.044),
      new THREE.Vector2(0.076, 0.046),
      new THREE.Vector2(0.062, 0.020),
      new THREE.Vector2(0.001, 0.010),
    ];
    batch.addGeo('wood_golden_teak', new THREE.LatheGeometry(smBowlPts, 24), { pos: [sbX, topY, sbZ], skipUV: true });
    addTangerine(sbX - 0.024, topY + 0.010, sbZ - 0.020, 0.024);
    addTangerine(sbX + 0.024, topY + 0.010, sbZ - 0.016, 0.024);
    addTangerine(sbX, topY + 0.010, sbZ + 0.026, 0.024);

    // --- 4b. 2 Staggered Floating Warm-Oak Wall Shelves (y = 1.38 & 1.72, x: 3.01..3.25) ---
    const teaShelfLedMat = makeEmissiveMat(0xfff4e0, 0xffd188, 0.35, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('tea_bar_shelf_led', teaShelfLedMat, { day: 0.28, dusk: 1.05, night: 1.85 });
    }
    const shelves = [
      { z0: 1.12, z1: 1.92, topY: 1.38 },
      { z0: 1.26, z1: 2.02, topY: 1.72 },
    ];
    for (const sh of shelves) {
      const len = sh.z1 - sh.z0;
      const cz = (sh.z0 + sh.z1) * 0.5;
      batch.addBox('wood_golden_teak', 0.24, 0.024, len, {
        pos: [3.13, sh.topY - 0.012, cz],
        grain: 'z',
        radius: 0.004,
      });
      // Concealed warm linear LED strip tucked underneath shelf
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.006, len - 0.08), teaShelfLedMat);
      led.position.set(3.08, sh.topY - 0.027, cz);
      led.castShadow = false;
      root.add(led);
    }

    // Lower shelf styling (y = 1.38)
    for (let m = 0; m < 3; m++) {
      batch.addCylinder('ceramic_white', 0.030, 0.026, 0.072, 16, { pos: [3.13, 1.416, 1.26 + m * 0.095] });
    }
    // Stacked small tea bowls
    for (let b = 0; b < 3; b++) {
      batch.addCylinder('stone_misty_gray', 0.048, 0.034, 0.030, 18, { pos: [3.13, 1.395 + b * 0.026, 1.58] });
    }
    // Small stoneware jug
    batch.addCylinder('ceramic_amber', 0.028, 0.038, 0.135, 18, { pos: [3.14, 1.447, 1.78] });

    // Upper shelf styling (y = 1.72): leaning framed print + tea tins + mug
    const miniTex = createWoodblockPrintTexture('botanical');
    const miniFrameGrp = new THREE.Group();
    miniFrameGrp.position.set(3.055, 1.845, 1.48);
    miniFrameGrp.rotation.z = 0.12;
    root.add(miniFrameGrp);
    const mfBox = new THREE.Mesh(new RoundedBoxGeometry(0.018, 0.24, 0.19, 1, 0.002), ctx.mat('wood_golden_teak'));
    mfBox.castShadow = true;
    miniFrameGrp.add(mfBox);
    const mfArt = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), new THREE.MeshStandardMaterial({ map: miniTex, roughness: 0.72 }));
    mfArt.position.x = 0.010;
    mfArt.rotation.y = Math.PI * 0.5;
    miniFrameGrp.add(mfArt);

    batch.addCylinder('ceramic_white', 0.034, 0.034, 0.115, 18, { pos: [3.14, 1.778, 1.74] });
    batch.addCylinder('wood_golden_teak', 0.036, 0.036, 0.014, 18, { pos: [3.14, 1.842, 1.74] });
    batch.addCylinder('stone_misty_gray', 0.030, 0.028, 0.088, 18, { pos: [3.14, 1.764, 1.87] });

    // --- 4c. South of My Room Door: Slim Warm-Oak Framed Minimalist Woodblock Print ---
    // (x = 3.02, centered z = 3.65, w = 0.48m, h = 0.65m, y: 1.15..1.80)
    const wallPrintTex = createWoodblockPrintTexture('horizon');
    batch.addFrame('wood_golden_teak', 0.48, 0.65, 0.024, 0.022, {
      pos: [3.022, 1.475, 3.65],
      faceAxis: 'x',
      radius: 0.003,
    });
    const wallArt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.436, 0.606),
      new THREE.MeshStandardMaterial({ map: wallPrintTex, roughness: 0.74 })
    );
    wallArt.name = 'living_west_woodblock_print';
    wallArt.position.set(3.031, 1.475, 3.65);
    wallArt.rotation.y = Math.PI * 0.5;
    wallArt.receiveShadow = true;
    root.add(wallArt);
  }

  // =======================================================================
  // 5. SUNLIT ENCLOSED BALCONY BEYOND TWIN STRUCTURAL PIERS
  //    (z: -0.39..0.81, x: 3.01..6.66)
  // =======================================================================
  {
    // --- 5a. West Balcony Built-In Warm-Oak Storage Cabinet (x: 3.01..3.54, z: -0.36..0.80, y: 0..2.58) ---
    const bcX0 = 3.01;
    const bcX1 = 3.54;
    const bcZ0 = -0.36;
    const bcZ1 = 0.80;
    const bcD = bcX1 - bcX0; // 0.53m
    const bcW = bcZ1 - bcZ0; // 1.16m
    const bcCX = (bcX0 + bcX1) * 0.5;
    const bcCZ = (bcZ0 + bcZ1) * 0.5;
    const bcH = 2.58;
    const kickH = 0.06;

    batch.addBox('wood_teak_brown', bcD - 0.05, kickH, bcW - 0.01, {
      pos: [bcCX - 0.025, kickH * 0.5, bcCZ],
      grain: 'z',
      radius: 0.002,
    });
    batch.addBox('wood_golden_teak', bcD - 0.022, bcH - kickH, bcW, {
      pos: [bcCX - 0.011, kickH + (bcH - kickH) * 0.5, bcCZ],
      grain: 'y',
      radius: 0.003,
    });
    // Full-height twin flush golden-teak doors with slim vertical reveal & recessed pulls
    const bDoorW = (bcW - 0.012) * 0.5;
    const bDoorH = bcH - kickH - 0.014;
    for (const side of [-1, 1]) {
      const dz = bcCZ + side * (bDoorW * 0.5 + 0.0025);
      batch.addBox('wood_golden_teak', 0.020, bDoorH, bDoorW, {
        pos: [bcX1 - 0.010, kickH + 0.005 + bDoorH * 0.5, dz],
        grain: 'y',
        radius: 0.004,
      });
      // Slim recessed dark vertical finger channel pull
      batch.addBox('wood_teak_brown', 0.010, 0.28, 0.012, {
        pos: [bcX1 - 0.002, 1.12, bcCZ + side * 0.036],
        radius: 0.002,
      });
    }

    // --- 5b. Window Planter Bench / Low Wooden Plant Shelf (x: 3.64..5.10, z: -0.35..-0.02, y: 0..0.44) ---
    const pbX0 = 3.64;
    const pbX1 = 5.10;
    const pbZ0 = -0.35;
    const pbZ1 = -0.02;
    const pbW = pbX1 - pbX0; // 1.46m
    const pbD = pbZ1 - pbZ0; // 0.33m
    const pbCX = (pbX0 + pbX1) * 0.5; // 4.37
    const pbCZ = (pbZ0 + pbZ1) * 0.5; // -0.185
    const pbH = 0.44;

    // 4 sturdy tapered legs + mid support leg
    for (const lx of [pbX0 + 0.04, pbCX, pbX1 - 0.04]) {
      for (const lz of [pbZ0 + 0.04, pbZ1 - 0.04]) {
        batch.addBox('wood_golden_teak', 0.036, pbH - 0.022, 0.036, {
          pos: [lx, (pbH - 0.022) * 0.5, lz],
          grain: 'y',
          radius: 0.005,
        });
      }
      batch.addBox('wood_golden_teak', 0.028, 0.026, pbD - 0.06, { pos: [lx, 0.11, pbCZ], grain: 'z', radius: 0.004 });
    }
    // 5 crisp longitudinal slatted top planks (top = 0.440)
    const plankCount = 5;
    const plankD = 0.052;
    const plankGap = (pbD - plankCount * plankD) / (plankCount - 1);
    for (let i = 0; i < plankCount; i++) {
      const pz = pbZ0 + plankD * 0.5 + i * (plankD + plankGap);
      batch.addBox('wood_golden_teak', pbW, 0.024, plankD, {
        pos: [pbCX, pbH - 0.012, pz],
        grain: 'x',
        radius: 0.004,
      });
    }
    // Lower storage shelf slats (top = 0.135)
    for (let i = 0; i < 4; i++) {
      const pz = pbZ0 + 0.045 + i * 0.082;
      batch.addBox('wood_golden_teak', pbW - 0.06, 0.018, 0.058, {
        pos: [pbCX, 0.126, pz],
        grain: 'x',
        radius: 0.003,
      });
    }

    // 2 woven rattan gardening baskets on lower shelf
    addRattanBasket(3.96, 0.135, -0.185, 0.34, 0.19, 0.24, '+z');
    addRattanBasket(4.74, 0.135, -0.185, 0.34, 0.19, 0.24, '+z');
    // Cute tiny brass watering-can spout peeking above right gardening basket
    addStrut(batch, 'metal_brass', [4.80, 0.26, -0.195], [4.90, 0.36, -0.105], 0.006, 0.010, 8);
    batch.addCylinder('metal_brass', 0.012, 0.008, 0.010, 10, { pos: [4.905, 0.365, -0.100], rot: [0.6, 0.4, 0] });

    // 6 varied terracotta/ceramic/stoneware pots bursting with lush layered greenery!
    const potTopY = pbH;
    const addPlanterPot = (x, z, rBot, rTop, h, matKeyOrMeshMat, isLocalMat = false) => {
      const pts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(rBot, 0.0),
        new THREE.Vector2(rTop, h - 0.014),
        new THREE.Vector2(rTop + 0.007, h - 0.008),
        new THREE.Vector2(rTop + 0.007, h),
        new THREE.Vector2(rTop - 0.010, h),
        new THREE.Vector2(rTop - 0.012, h - 0.020),
        new THREE.Vector2(0.001, h - 0.020),
      ];
      if (isLocalMat) {
        const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), matKeyOrMeshMat);
        mesh.position.set(x, potTopY, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        root.add(mesh);
      } else {
        batch.addGeo(matKeyOrMeshMat, new THREE.LatheGeometry(pts, 22), { pos: [x, potTopY, z], skipUV: true });
      }
      batch.addSphere('soil', rTop - 0.012, 10, 6, { pos: [x, potTopY + h - 0.016, z], scale: [1, 0.22, 1] });
    };

    const balconyLeafMats = [];
    const balconyLeafBroad = [];
    const balconyLeafPinnate = [];
    const dObj = new THREE.Object3D();

    // Pot 1 (x = 3.77): Terracotta — upright Snake Plant swords
    addPlanterPot(3.77, -0.195, 0.068, 0.088, 0.175, terracottaMat, true);
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2 + 0.3;
      const rad = 0.012 + (i % 3) * 0.018;
      const bh = 0.24 + (i % 4) * 0.075;
      batch.addBox('plant_leaf', 0.036, bh, 0.007, {
        pos: [3.77 + Math.cos(ang) * rad, potTopY + 0.165 + bh * 0.45, -0.195 + Math.sin(ang) * rad],
        rot: [(rng() - 0.5) * 0.20, ang, (rng() - 0.5) * 0.20],
        radius: 0.002,
      });
    }

    // Pot 2 (x = 4.02): White ribbed ceramic — feathery arching fern
    addPlanterPot(4.02, -0.155, 0.062, 0.080, 0.135, 'ceramic_white');
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + rng() * 0.25;
      const elev = 0.35 + rng() * 0.65;
      dObj.position.set(4.02 + Math.cos(ang) * 0.018, potTopY + 0.125, -0.155 + Math.sin(ang) * 0.018);
      dObj.lookAt(dObj.position.x + Math.cos(ang) * 0.25, dObj.position.y + elev * 0.22, dObj.position.z + Math.sin(ang) * 0.25);
      const sc = 1.65 + rng() * 0.95;
      dObj.scale.set(sc * 0.9, sc, sc * 1.1);
      dObj.updateMatrix();
      balconyLeafPinnate.push(dObj.matrix.clone());
    }

    // Pot 3 (x = 4.26): Misty-gray stoneware — trailing ivy cascading south (+Z) over bench lip!
    addTrailingPothos(4.26, potTopY, -0.115, 0, 0.38, 1.5, 'balcony_ivy', {
      spillDirZ: 1,
      potMatKey: 'stone_misty_gray',
      rimMatKey: 'wood_golden_teak',
    });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      dObj.position.set(4.26 + Math.cos(ang) * 0.03, potTopY + 0.14 + rng() * 0.04, -0.115 + Math.sin(ang) * 0.03);
      dObj.lookAt(dObj.position.x + Math.cos(ang) * 0.2, dObj.position.y + 0.08 - rng() * 0.16, dObj.position.z + Math.sin(ang) * 0.2);
      const sc = 0.95 + rng() * 0.45;
      dObj.scale.set(sc, sc, sc);
      dObj.updateMatrix();
      balconyLeafMats.push(dObj.matrix.clone());
    }

    // Pot 4 (x = 4.49): Terracotta dark — lush broad tropical ficus / monstera cluster
    addPlanterPot(4.49, -0.205, 0.078, 0.098, 0.19, terracottaDarkMat, true);
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + rng() * 0.3;
      const stemH = 0.14 + rng() * 0.18;
      const tipX = 4.49 + Math.cos(ang) * (0.06 + rng() * 0.08);
      const tipY = potTopY + 0.175 + stemH;
      const tipZ = -0.205 + Math.sin(ang) * (0.05 + rng() * 0.06);
      addStrut(batch, 'plant_leaf', [4.49, potTopY + 0.17, -0.205], [tipX, tipY, tipZ], 0.0025, 0.004, 6);
      dObj.position.set(tipX, tipY, tipZ);
      dObj.lookAt(tipX + Math.cos(ang) * 0.25, tipY + 0.04, tipZ + Math.sin(ang) * 0.25);
      const sc = 1.45 + rng() * 0.65;
      dObj.scale.set(sc * 1.15, sc, sc * 1.1);
      dObj.updateMatrix();
      balconyLeafBroad.push(dObj.matrix.clone());
    }

    // Pot 5 (x = 4.76): Amber ceramic — compact fern tuft
    addPlanterPot(4.76, -0.155, 0.056, 0.072, 0.125, 'ceramic_amber');
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + 0.15;
      dObj.position.set(4.76 + Math.cos(ang) * 0.015, potTopY + 0.115, -0.155 + Math.sin(ang) * 0.015);
      dObj.lookAt(dObj.position.x + Math.cos(ang) * 0.24, dObj.position.y + 0.12 + rng() * 0.14, dObj.position.z + Math.sin(ang) * 0.24);
      const sc = 1.35 + rng() * 0.65;
      dObj.scale.set(sc, sc, sc);
      dObj.updateMatrix();
      balconyLeafPinnate.push(dObj.matrix.clone());
    }

    // Pot 6 (x = 4.96): Terracotta mini pot — lush heart-leaf pothos cluster
    addPlanterPot(4.96, -0.205, 0.054, 0.070, 0.120, terracottaMat, true);
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const r = 0.02 + rng() * 0.035;
      dObj.position.set(4.96 + Math.cos(ang) * r, potTopY + 0.12 + rng() * 0.06, -0.205 + Math.sin(ang) * r);
      dObj.lookAt(dObj.position.x + Math.cos(ang) * 0.2, dObj.position.y + (rng() - 0.35) * 0.16, dObj.position.z + Math.sin(ang) * 0.2);
      const sc = 1.0 + rng() * 0.55;
      dObj.scale.set(sc, sc, sc);
      dObj.updateMatrix();
      balconyLeafMats.push(dObj.matrix.clone());
    }

    const addInstLeaves = (geo, mats, name, tint = [0.84, 1.0, 0.72]) => {
      if (!mats.length) return;
      const lm = ctx.mat('plant_leaf').clone();
      lm.side = THREE.DoubleSide;
      const inst = new THREE.InstancedMesh(geo, lm, mats.length);
      inst.name = name;
      const col = new THREE.Color();
      for (let i = 0; i < mats.length; i++) {
        inst.setMatrixAt(i, mats[i]);
        const b = 0.80 + rng() * 0.32;
        col.setRGB(Math.min(1.1, tint[0] * b), Math.min(1.15, tint[1] * b), Math.min(1.05, tint[2] * b));
        inst.setColorAt(i, col);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.castShadow = true;
      inst.receiveShadow = true;
      root.add(inst);
    };
    addInstLeaves(leafGeoHeart, balconyLeafMats, 'balcony_planter_heart_leaves', [0.82, 1.02, 0.68]);
    addInstLeaves(leafGeoBroad, balconyLeafBroad, 'balcony_planter_broad_leaves', [0.74, 0.96, 0.66]);
    addInstLeaves(leafGeoPinnate, balconyLeafPinnate, 'balcony_planter_fern_leaves', [0.86, 1.05, 0.70]);

    // --- 5c. Sunlit Reading Corner (x: 5.10..6.05, z: 0.02..0.76) ---
    // Sculptural Bent-Wood Lounge Chair at (5.64, 0, 0.30), local front = +X,
    // rotation.y = -135° (-3π/4) -> faces SW (-0.707, +0.707) into living room & sunlight!
    {
      const bwChair = new THREE.Group();
      bwChair.name = 'balcony_bentwood_chair';
      bwChair.position.set(5.64, 0, 0.30);
      bwChair.rotation.y = -Math.PI * 0.75; // -135° -> SW toward living room!
      root.add(bwChair);

      const cb = new GeometryBatcher(ctx);

      // Sweeping laminated bentwood cantilever sled-leg + armrest side ribbons (compact mid-century Aalto proportions, zero overlap with tea stool!)
      const sledPts = [
        [-0.22, 0.015],  // rear foot
        [0.19, 0.015],   // front foot
        [0.23, 0.06],    // tight front bottom bend
        [0.21, 0.28],    // rising front leg
        [0.16, 0.56],    // front armrest corner
        [-0.08, 0.58],   // gentle dipped armrest run
        [-0.24, 0.54],   // rear armrest bend sweeping down to seat
        [-0.28, 0.32],   // rear spine drop
        [-0.23, 0.08],   // rear return sweep
        [-0.22, 0.015],  // close loop cleanly at rear floor runner
      ];
      for (const sz of [-0.235, 0.235]) {
        const sledGeo = createBentRibbonGeo(sledPts, 0.026, 0.046, 0.004);
        cb.addGeo('wood_birch_light', sledGeo, { pos: [0, 0, sz], grain: 'x', uvScale: 1.5 });
      }
      // Subtle lower cross stretchers tying left & right bentwood sled frames
      addStrut(cb, 'wood_birch_light', [0.17, 0.20, -0.235], [0.17, 0.20, 0.235], 0.013, 0.013, 12);
      addStrut(cb, 'wood_birch_light', [-0.21, 0.16, -0.235], [-0.21, 0.16, 0.235], 0.013, 0.013, 12);

      // Curved laminated bentwood continuous seat + backrest shell!
      const shellPts = [
        [0.24, 0.38],    // waterfall front seat lip
        [0.18, 0.415],   // front thigh arch
        [0.03, 0.365],   // deep ergonomic seat scoop
        [-0.14, 0.34],   // rear pelvis dip
        [-0.22, 0.44],   // lumbar curve transition
        [-0.29, 0.66],   // reclined mid backrest
        [-0.33, 0.85],   // gentle shoulder flare top crest
      ];
      const shellGeo = createBentRibbonGeo(shellPts, 0.022, 0.43, 0.005);
      cb.addGeo('wood_golden_teak', shellGeo, { pos: [0, 0, 0], grain: 'x', uvScale: 1.3 });

      cb.commit(bwChair, 'bentwoodChair');

      // Minimal soft oatmeal linen lumbar cushion nestled on bentwood shell
      const lumGeo = createPillowGeometry(0.11, 0.36, 0.22, { segX: 16, segZ: 16, wrinkle: 0.007, seed: 13.5, plush: true });
      const lumMesh = new THREE.Mesh(lumGeo, ctx.mat('fabric_linen_oat'));
      lumMesh.position.set(-0.16, 0.48, 0);
      lumMesh.rotation.order = 'YXZ';
      lumMesh.rotation.z = -1.25;
      lumMesh.castShadow = true;
      bwChair.add(lumMesh);
    }

    // Tiny Turned Round Wooden Tea Stool (Ø300mm, h=0.36m) at (5.16, 0, 0.34)
    {
      const tsX = 5.16;
      const tsZ = 0.34;
      const tsH = 0.36;
      const seatPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.132, 0.0),
        new THREE.Vector2(0.150, 0.012),
        new THREE.Vector2(0.150, 0.026),
        new THREE.Vector2(0.142, 0.032),
        new THREE.Vector2(0.095, 0.029), // gently dished top seat!
        new THREE.Vector2(0.001, 0.027),
      ];
      batch.addGeo('wood_golden_teak', new THREE.LatheGeometry(seatPts, 32), {
        pos: [tsX, tsH - 0.030, tsZ],
        grain: 'x',
        uvScale: 1.8,
      });
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + 0.5;
        addStrut(
          batch,
          'wood_golden_teak',
          [tsX + Math.cos(ang) * 0.132, 0.0, tsZ + Math.sin(ang) * 0.132],
          [tsX + Math.cos(ang) * 0.088, tsH - 0.026, tsZ + Math.sin(ang) * 0.088],
          0.016,
          0.011,
          12
        );
      }
      // Subtle low stretcher ring connecting the 3 turned legs
      batch.addTorus('wood_teak_brown', 0.114, 0.006, 8, 28, {
        pos: [tsX, 0.12, tsZ],
        rot: [Math.PI * 0.5, 0, 0],
      });
      // Small glazed ceramic teacup resting cleanly on stool
      batch.addCylinder('ceramic_white', 0.026, 0.018, 0.048, 18, { pos: [tsX + 0.02, tsH + 0.022, tsZ - 0.02] });
      batch.addCylinder('ceramic_amber', 0.021, 0.021, 0.003, 14, { pos: [tsX + 0.02, tsH + 0.042, tsZ - 0.02] });
    }

    // --- 5d. East Balcony Tall Potted Indoor Tree (x = 6.36, z = 0.36, reaches y = 1.85m!) ---
    {
      const tx = 6.36;
      const tz = 0.36;
      const standH = 0.10;

      // Low 4-legged dark wood plant stand
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        batch.addCylinder('wood_teak_brown', 0.012, 0.010, standH + 0.036, 10, {
          pos: [tx + Math.cos(ang) * 0.145, (standH + 0.036) * 0.5, tz + Math.sin(ang) * 0.145],
        });
      }
      batch.addBox('wood_teak_brown', 0.29, 0.020, 0.024, { pos: [tx, standH - 0.01, tz], rot: [0, Math.PI * 0.25, 0], radius: 0.004 });
      batch.addBox('wood_teak_brown', 0.29, 0.020, 0.024, { pos: [tx, standH - 0.01, tz], rot: [0, -Math.PI * 0.25, 0], radius: 0.004 });

      // Matte charcoal stoneware pot
      const potMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#53585d'),
        roughness: 0.80,
        metalness: 0.02,
        clearcoat: 0.05,
        clearcoatRoughness: 0.72,
      });
      const potPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.118, 0.0),
        new THREE.Vector2(0.148, 0.15),
        new THREE.Vector2(0.154, 0.29),
        new THREE.Vector2(0.148, 0.325),
        new THREE.Vector2(0.132, 0.325),
        new THREE.Vector2(0.130, 0.28),
        new THREE.Vector2(0.001, 0.28),
      ];
      const potMesh = new THREE.Mesh(new THREE.LatheGeometry(potPts, 28), potMat);
      potMesh.name = 'balcony_tree_stoneware_pot';
      potMesh.position.set(tx, standH, tz);
      potMesh.castShadow = true;
      potMesh.receiveShadow = true;
      root.add(potMesh);

      batch.addSphere('soil', 0.132, 16, 8, {
        pos: [tx, standH + 0.29, tz],
        scale: [1, 0.18, 1],
        thetaStart: 0,
        thetaLength: Math.PI * 0.5,
      });

      // Graceful multi-stemmed indoor tree reaching y = 1.85m (branches strictly x <= 6.60, -0.30 <= z <= 0.76!)
      const stemGeos = [];
      const treeMats = [];
      const heightRatios = [];
      const dummy = new THREE.Object3D();

      const mainBranches = [
        { pts: [[0, 0.38, 0], [-0.03, 0.76, -0.02], [-0.08, 1.15, -0.04], [-0.12, 1.54, -0.07], [-0.15, 1.84, -0.05]], rBase: 0.016, rTip: 0.004 },
        { pts: [[-0.02, 0.78, -0.01], [0.05, 1.08, 0.06], [0.10, 1.38, 0.10], [0.12, 1.66, 0.12]], rBase: 0.011, rTip: 0.0032 },
        { pts: [[-0.05, 1.02, -0.02], [-0.16, 1.28, 0.09], [-0.24, 1.52, 0.14]], rBase: 0.009, rTip: 0.0028 },
        { pts: [[-0.09, 1.26, -0.04], [0.02, 1.50, -0.18], [0.06, 1.72, -0.24]], rBase: 0.008, rTip: 0.0026 },
        { pts: [[0.03, 0.96, 0.03], [0.09, 1.18, -0.12], [0.12, 1.36, -0.18]], rBase: 0.0075, rTip: 0.0025 },
      ];

      mainBranches.forEach((br, bi) => {
        const worldPts = br.pts.map(([dx, dy, dz]) => new THREE.Vector3(Math.min(6.60, tx + dx), dy, THREE.MathUtils.clamp(tz + dz, -0.30, 0.76)));
        const curve = new THREE.CatmullRomCurve3(worldPts);
        const tGeo = new THREE.TubeGeometry(curve, 14, (br.rBase + br.rTip) * 0.5, 7, false);
        const pAttr = tGeo.attributes.position;
        const tmp = new THREE.Vector3();
        const yMin = worldPts[0].y;
        const ySpan = Math.max(0.1, worldPts[worldPts.length - 1].y - yMin);
        for (let i = 0; i < pAttr.count; i++) {
          tmp.fromBufferAttribute(pAttr, i);
          const f = Math.min(1, Math.max(0, (tmp.y - yMin) / ySpan));
          const ctr = curve.getPoint(f);
          tmp.sub(ctr).multiplyScalar(THREE.MathUtils.lerp(1.4, 0.42, f)).add(ctr);
          pAttr.setXYZ(i, tmp.x, tmp.y, tmp.z);
        }
        tGeo.computeVertexNormals();
        stemGeos.push(tGeo);

        const twigCount = bi === 0 ? 8 : 5;
        for (let t = 0; t < twigCount; t++) {
          const nodeT = 0.34 + (t / Math.max(1, twigCount - 1)) * 0.65;
          const origin = curve.getPoint(nodeT);
          const yaw = (bi * 2.3 + t * 2.39996) % (Math.PI * 2);
          const twigLen = 0.14 + rng() * 0.13;
          const dir = new THREE.Vector3(Math.cos(yaw) * 0.85, 0.30 + rng() * 0.45, Math.sin(yaw) * 0.85).normalize();
          const mid = origin.clone().addScaledVector(dir, twigLen * 0.55);
          const tip = origin.clone().addScaledVector(dir, twigLen).add(new THREE.Vector3(0, -0.025, 0));
          // Strictly clamp west of east wall (x <= 6.60), south of north window (z >= -0.30) & behind East Pier (z <= 0.76)
          mid.x = Math.min(6.59, mid.x);
          tip.x = Math.min(6.60, tip.x);
          mid.z = THREE.MathUtils.clamp(mid.z, -0.29, 0.75);
          tip.z = THREE.MathUtils.clamp(tip.z, -0.30, 0.76);
          const twigCurve = new THREE.CatmullRomCurve3([origin, mid, tip]);
          stemGeos.push(new THREE.TubeGeometry(twigCurve, 6, 0.0022, 5, false));

          const leavesOnTwig = 7 + (t % 3);
          for (let k = 0; k < leavesOnTwig; k++) {
            const lt = 0.25 + (k / Math.max(1, leavesOnTwig - 1)) * 0.75;
            const pt = twigCurve.getPoint(lt);
            const lYaw = yaw + (k % 2 === 0 ? 0.95 : -0.95) + (rng() - 0.5) * 0.65;
            const lDir = new THREE.Vector3(Math.cos(lYaw), 0.15 + (rng() - 0.35) * 0.6, Math.sin(lYaw)).normalize();
            dummy.position.copy(pt);
            dummy.lookAt(pt.clone().add(lDir));
            dummy.rotateZ((rng() - 0.5) * 0.55);
            const sc = 0.72 + rng() * 0.44;
            dummy.scale.set(sc * 0.85, sc, sc * 0.98);
            dummy.updateMatrix();
            treeMats.push(dummy.matrix.clone());
            heightRatios.push(Math.min(1, Math.max(0, (pt.y - 1.0) / 0.88)));
          }
        }
      });

      const mergedStems = safeMerge(stemGeos);
      for (const g of stemGeos) g.dispose();
      const stemMesh = new THREE.Mesh(mergedStems, ctx.mat('wood_teak_brown'));
      stemMesh.name = 'balcony_tree_trunks';
      stemMesh.castShadow = true;
      stemMesh.receiveShadow = true;
      root.add(stemMesh);

      const treeLeafMat = ctx.mat('plant_leaf').clone();
      treeLeafMat.side = THREE.DoubleSide;
      const treeLeaves = new THREE.InstancedMesh(leafGeoBroad, treeLeafMat, treeMats.length);
      treeLeaves.name = 'balcony_tree_leaves';
      const lCol = new THREE.Color();
      for (let i = 0; i < treeMats.length; i++) {
        treeLeaves.setMatrixAt(i, treeMats[i]);
        const h = heightRatios[i];
        const bright = 0.78 + h * 0.28 + (rng() - 0.5) * 0.12;
        lCol.setRGB(Math.min(1.12, 0.82 * bright), Math.min(1.15, 1.02 * bright), Math.min(1.08, 0.72 * bright));
        treeLeaves.setColorAt(i, lCol);
      }
      treeLeaves.instanceMatrix.needsUpdate = true;
      if (treeLeaves.instanceColor) treeLeaves.instanceColor.needsUpdate = true;
      treeLeaves.castShadow = true;
      treeLeaves.receiveShadow = true;
      root.add(treeLeaves);
    }
  }

  batch.commit(root, 'livingRoom');
  return root;
}
