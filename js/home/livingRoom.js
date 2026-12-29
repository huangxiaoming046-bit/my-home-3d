// =========================================================================
// Living Room Hero Module — Aalto Japandi Museum-Grade Furnishings
// Aligned 100% to V3 Plan & User's 30 Japandi Reference Photos
// Coordinate system: Origin (0,0,0) = NW corner of My Room; +x East, +z South, +y Up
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
  // Rotate XY extrusion (+Z depth) flat onto XZ plane (+Y height)
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, -coreH * 0.5, 0);
  return geo;
}

/**
 * Hollow rounded perimeter welt / frame ring lying flat on XZ plane.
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
 * Genuinely pleated conical/drum fabric lampshade with crisp vertical accordion folds.
 */
function createPleatedShadeGeo(rTop, rBot, height, pleats = 28, amplitude = 0.011, heightSegs = 6) {
  const segsPerPleat = 4;
  const cols = pleats * segsPerPleat;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 = bottom, 1 = top
    const y = (v - 0.5) * height;
    const baseR = THREE.MathUtils.lerp(rBot, rTop, v);
    const amp = amplitude * THREE.MathUtils.lerp(1.0, rTop / Math.max(0.01, rBot), v * 0.65);

    for (let ix = 0; ix <= cols; ix++) {
      const u = ix / cols;
      const theta = u * Math.PI * 2;
      // Crisp triangular accordion wave with slight rounding
      const phase = ((ix % segsPerPleat) / segsPerPleat);
      const tri = phase < 0.5 ? phase * 4 - 1 : 3 - phase * 4;
      const r = baseR + tri * amp * 0.5;

      positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
      uvs.push(u * pleats * 0.25, v);
    }
  }

  const stride = cols + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Adds a cylinder connecting any two 3D points cleanly.
 */
function addStrut(batch, matKey, p0, p1, rTop, rBot = rTop, segs = 10) {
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
 * Serene sunlit Scandinavian ocean horizon & billowing sheer curtain texture for 65" TV.
 */
function createTvArtTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const g = c.getContext('2d');

  // Calm morning sky gradient
  const sky = g.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#c7d5dd');
  sky.addColorStop(0.52, '#dde5e8');
  sky.addColorStop(1, '#edeae2');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 340);

  // Soft sunlit glow from upper left window
  const sun = g.createRadialGradient(260, 145, 18, 280, 180, 420);
  sun.addColorStop(0, 'rgba(255, 250, 238, 0.88)');
  sun.addColorStop(0.45, 'rgba(255, 245, 224, 0.35)');
  sun.addColorStop(1, 'rgba(255, 245, 224, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, 1024, 576);

  // Distant soft cloud wisps
  g.fillStyle = 'rgba(255, 253, 248, 0.36)';
  for (let i = 0; i < 14; i++) {
    const cx = 140 + i * 68 + Math.sin(i * 2.1) * 28;
    const cy = 120 + Math.cos(i * 1.7) * 42;
    g.beginPath();
    g.ellipse(cx, cy, 90 + (i % 3) * 32, 18 + (i % 4) * 6, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Serene pale Nordic sea
  const sea = g.createLinearGradient(0, 332, 0, 576);
  sea.addColorStop(0, '#7ea0af');
  sea.addColorStop(0.28, '#5f8394');
  sea.addColorStop(0.75, '#466778');
  sea.addColorStop(1, '#3b5767');
  g.fillStyle = sea;
  g.fillRect(0, 332, 1024, 244);

  // Shimmering horizon highlights
  for (let i = 0; i < 120; i++) {
    const y = 336 + Math.pow(i / 120, 1.35) * 225;
    const x = 180 + Math.sin(i * 5.7) * 320 + (i % 5) * 42;
    const w = 22 + (y - 332) * 0.45;
    g.fillStyle = i % 3 === 0
      ? 'rgba(246, 244, 234, 0.24)'
      : 'rgba(186, 212, 222, 0.14)';
    g.fillRect(x, y, w, 1.5 + (y - 332) * 0.012);
  }

  // Soft distant sandy headland on right horizon
  g.fillStyle = 'rgba(116, 128, 132, 0.35)';
  g.beginPath();
  g.moveTo(640, 335);
  g.quadraticCurveTo(790, 316, 940, 326);
  g.lineTo(1024, 320);
  g.lineTo(1024, 336);
  g.closePath();
  g.fill();

  // Billowing sheer cream linen curtain framing the left edge (calm photo-8 aesthetic)
  const folds = 6;
  for (let f = 0; f < folds; f++) {
    const baseW = 195 + Math.sin(f * 0.9) * 35;
    const xOff = f * 32 - 18;
    const cg = g.createLinearGradient(xOff, 0, xOff + 95, 0);
    cg.addColorStop(0, 'rgba(232, 226, 214, 0.58)');
    cg.addColorStop(0.45, 'rgba(252, 249, 242, 0.42)');
    cg.addColorStop(1, 'rgba(210, 204, 192, 0.10)');
    g.fillStyle = cg;
    g.beginPath();
    g.moveTo(xOff, 0);
    g.bezierCurveTo(xOff + 75, 160, xOff + baseW * 0.48, 360, xOff + 42, 576);
    g.lineTo(0, 576);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
  }

  // Subtle architectural window mullion line behind sheer curtain
  g.strokeStyle = 'rgba(180, 174, 162, 0.18)';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(310, 0);
  g.lineTo(310, 576);
  g.stroke();

  // Quiet bottom subtle film vignette
  const vig = g.createRadialGradient(512, 288, 220, 512, 288, 660);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(20,28,34,0.22)');
  g.fillStyle = vig;
  g.fillRect(0, 0, 1024, 576);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Minimalist editorial magazine / art book cover texture (Kinfolk / Japandi aesthetic).
 */
function createBookCoverTexture(bgHex, accentHex, textHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = bgHex;
  g.fillRect(0, 0, 256, 320);

  // Subtle linen paper grain
  for (let i = 0; i < 420; i++) {
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)';
    g.fillRect((i * 73) % 256, (i * 137) % 320, 3, 1);
  }

  // Minimal editorial title bars
  g.fillStyle = textHex;
  g.fillRect(28, 36, 128, 10);
  g.fillRect(28, 56, 76, 6);

  // Centered calm photo frame block
  g.fillStyle = accentHex;
  g.fillRect(28, 96, 200, 152);
  g.fillStyle = 'rgba(255,252,244,0.24)';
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
    // Slight soft side belly bulge
    const midY = 1 - ny * ny;
    x += Math.sign(x) * midY * 0.0035 * Math.abs(nx);
    z += Math.sign(z) * midY * 0.0035 * Math.abs(nz);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Draped knit throw blanket sweeping smoothly over the sofa south cushion & wide shelf armrest.
 */
function createSofaThrowBlanketGeo() {
  const cols = 22; // along x (front-to-back of sofa seat/armrest)
  const rows = 44; // along drape arc: seat -> armrest up -> across armrest -> hang outer south
  const grid = new Array(cols * rows);
  const uvsGrid = new Array(cols * rows);

  for (let j = 0; j < rows; j++) {
    const v = j / (rows - 1);
    for (let i = 0; i < cols; i++) {
      const u = i / (cols - 1); // 0..1 across x width
      // Casual slight diagonal drape
      const xCenter = 4.44 + (v - 0.35) * 0.055;
      const halfSpan = 0.23 - 0.025 * Math.sin(v * Math.PI);
      const x = xCenter + (u - 0.5) * halfSpan * 2;

      let z;
      let y;
      // Piecewise smooth rounded path over south seat cushion -> armrest top -> hang south side
      if (v < 0.36) {
        // Resting casually on south seat cushion (z: 3.63..4.01, y ~ 0.448)
        const t = v / 0.36;
        z = THREE.MathUtils.lerp(3.64, 4.005, t);
        y = 0.448 + 0.012 * Math.sin(t * Math.PI * 0.85) * (0.6 + 0.4 * Math.sin(u * Math.PI * 3.0));
      } else if (v < 0.56) {
        // Climbing softly up inner side of armrest (z: 4.005..4.035, y: 0.448..0.608)
        const t = (v - 0.36) / 0.20;
        z = THREE.MathUtils.lerp(4.005, 4.035, Math.sin(t * Math.PI * 0.5));
        y = THREE.MathUtils.lerp(0.452, 0.606, t * t * (3 - 2 * t));
      } else if (v < 0.74) {
        // Resting cleanly over top of wide south shelf armrest (z: 4.035..4.205, y ~ 0.608)
        const t = (v - 0.56) / 0.18;
        z = THREE.MathUtils.lerp(4.035, 4.202, t);
        y = 0.608 + 0.008 * Math.sin(t * Math.PI);
      } else {
        // Hanging gracefully down outer south edge of armrest (z ~ 4.218, y: 0.608..0.285)
        const t = (v - 0.74) / 0.26;
        const flare = Math.sin(u * Math.PI * 4.2 + 0.8) * 0.009 * t;
        z = 4.202 + Math.min(0.022, t * 0.06) + flare;
        y = THREE.MathUtils.lerp(0.604, 0.285, t);
      }

      // Soft knit ripple folds
      const fold =
        Math.sin(u * Math.PI * 5.0 + v * 3.2) * 0.0045 +
        fbm2(u * 4.2 + 1.1, v * 4.5 - 0.7, 2) * 0.004;
      if (v < 0.74) y += fold;
      else z += fold;

      const idx = j * cols + i;
      grid[idx] = new THREE.Vector3(x, y, z);
      uvsGrid[idx] = [u * 1.1, v * 1.8];
    }
  }

  return buildThickClothVolume(grid, uvsGrid, cols, rows, () => 0.0065);
}

// =========================================================================
// MAIN EXPORT
// =========================================================================

export function buildLivingRoom(ctx) {
  const root = new THREE.Group();
  root.name = 'LivingRoomHero';
  ctx.scene.add(root);

  const batch = new GeometryBatcher(ctx);
  const rng = createRNG(20261229);

  // Local materials for special emissives, textures, and subtle trims
  const makeEmissiveShadeMat = (colorHex, emissiveHex, roughness = 0.68, doubleSide = true) => {
    const m = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: 0.18,
      roughness,
      metalness: 0.0,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });
    return m;
  };

  // =======================================================================
  // 1. DEEP CHARCOAL WOOL AREA RUG (x: 4.10..6.05, z: 1.50..4.35, y: 0..0.012)
  // =======================================================================
  {
    const rugW = 1.95;
    const rugD = 2.85;
    const rugCX = 5.075;
    const rugCZ = 2.925;
    const rugH = 0.012;

    const rugGeo = createRoundedSlabGeo(rugW, rugH, rugD, 0.06, 0.003, 14);
    batch.addGeo('rug_charcoal', rugGeo, {
      pos: [rugCX, rugH * 0.5, rugCZ],
      grain: 'z',
      uvScale: 0.65,
      uvOffset: false,
    });

    // Subtle darker stitched perimeter border welt
    const weltMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#272c32'),
      roughness: 0.96,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#4a5159'),
    });
    const weltGeo = createRoundedPerimeterRingGeo(rugW - 0.055, rugD - 0.055, 0.014, 0.0025, 0.048, 14);
    const weltMesh = new THREE.Mesh(weltGeo, weltMat);
    weltMesh.name = 'living_rug_welt';
    weltMesh.position.set(rugCX, rugH + 0.0005, rugCZ);
    weltMesh.receiveShadow = true;
    root.add(weltMesh);

    // Outer bound edge serging lip (gives woven carpet thickness from low angles)
    const sergeGeo = createRoundedPerimeterRingGeo(rugW + 0.004, rugD + 0.004, 0.010, rugH * 0.92, 0.061, 14);
    const sergeMesh = new THREE.Mesh(sergeGeo, weltMat);
    sergeMesh.name = 'living_rug_edge';
    sergeMesh.position.set(rugCX, rugH * 0.48, rugCZ);
    sergeMesh.receiveShadow = true;
    root.add(sergeMesh);
  }

  // =======================================================================
  // 2. HERO: SOLID-WOOD SLATTED-BACK 3-SEAT SOFA WITH DOUBLE-TIER ARMRESTS
  //    (x: 3.92..4.80, z: 2.00..4.20, facing EAST, seat height y = 0.44m)
  // =======================================================================
  {
    const sofa = new THREE.Group();
    sofa.name = 'hero_slatted_sofa';
    root.add(sofa);

    const zMin = 2.00;
    const zMax = 4.20;
    const innerZMin = 2.18;
    const innerZMax = 4.02;
    const innerSpan = innerZMax - innerZMin; // 1.84m
    const innerMidZ = (innerZMin + innerZMax) * 0.5; // 3.10m
    const tiltRad = THREE.MathUtils.degToRad(8);

    // --- 2a. Exposed Architectural Back Frame (x: 3.92..4.04) ---
    // Top sculpted rail (y = 0.76) & bottom seat rail (y = 0.22)
    batch.addBox('wood_golden_teak', 0.042, 0.046, innerSpan + 0.04, {
      pos: [3.93, 0.76, innerMidZ],
      rot: [0, 0, tiltRad * 0.5],
      grain: 'z',
      radius: 0.012,
    });
    batch.addBox('wood_golden_teak', 0.044, 0.056, innerSpan + 0.04, {
      pos: [4.00, 0.225, innerMidZ],
      grain: 'z',
      radius: 0.008,
    });

    // Rear angled upright stiles tying floor -> seat rail -> top rail
    for (const sz of [2.17, 4.03]) {
      // Lower rear leg y: 0..0.24
      addStrut(batch, 'wood_golden_teak', [4.02, 0.0, sz], [4.00, 0.24, sz], 0.020, 0.015, 14);
      // Angled backrest stile y: 0.22..0.77
      addStrut(batch, 'wood_golden_teak', [4.00, 0.22, sz], [3.93, 0.77, sz], 0.021, 0.023, 14);
    }
    // Center rear structural support leg
    addStrut(batch, 'wood_golden_teak', [4.02, 0.0, innerMidZ], [4.00, 0.225, innerMidZ], 0.018, 0.014, 12);

    // 18 individual vertical solid-wood backrest slats (0.022 × 0.50 × 0.028m, tilted back 8°)
    const slatCount = 18;
    const slatZ0 = 2.22;
    const slatZ1 = 3.98;
    for (let i = 0; i < slatCount; i++) {
      const sz = THREE.MathUtils.lerp(slatZ0, slatZ1, i / (slatCount - 1));
      batch.addBox('wood_golden_teak', 0.022, 0.525, 0.028, {
        pos: [3.963, 0.493, sz],
        rot: [0, 0, tiltRad],
        grain: 'y',
        radius: 0.004,
      });
    }

    // --- 2b. Platform Seat Base Frame & Slatted Decking ---
    // Front rounded apron rail
    batch.addBox('wood_golden_teak', 0.040, 0.062, innerSpan + 0.04, {
      pos: [4.74, 0.228, innerMidZ],
      grain: 'z',
      radius: 0.009,
    });
    // Mid recessed front support leg
    addStrut(batch, 'wood_golden_teak', [4.72, 0.0, innerMidZ], [4.72, 0.22, innerMidZ], 0.018, 0.014, 12);
    // Underside cross slats supporting seat cushions (y = 0.245)
    for (let i = 0; i < 9; i++) {
      const sz = THREE.MathUtils.lerp(2.26, 3.94, i / 8);
      batch.addBox('wood_teak_brown', 0.72, 0.022, 0.065, {
        pos: [4.37, 0.248, sz],
        grain: 'x',
        radius: 0.004,
      });
    }

    // --- 2c. Wide Flat Double-Tier Shelf Armrests (North & South) ---
    const armConfigs = [
      { zCenter: 2.09, zOuter: 2.018, zInner: 2.162 }, // North z: 2.00..2.18
      { zCenter: 4.11, zOuter: 4.182, zInner: 4.038 }, // South z: 4.02..4.20
    ];
    for (const arm of armConfigs) {
      // Top flat solid-wood armrest shelf (0.84 × 0.032 × 0.18m at y = 0.58)
      batch.addBox('wood_golden_teak', 0.84, 0.032, 0.18, {
        pos: [4.38, 0.58, arm.zCenter],
        grain: 'x',
        radius: 0.008,
      });
      // Lower open storage shelf (0.72 × 0.024 × 0.16m at y = 0.36)
      batch.addBox('wood_golden_teak', 0.72, 0.024, 0.16, {
        pos: [4.38, 0.36, arm.zCenter],
        grain: 'x',
        radius: 0.006,
      });
      // Bottom side apron rail at seat height (y = 0.225)
      batch.addBox('wood_golden_teak', 0.72, 0.046, 0.028, {
        pos: [4.38, 0.225, arm.zInner],
        grain: 'x',
        radius: 0.005,
      });
      // Outer low side stretcher bar tying legs gracefully
      batch.addBox('wood_golden_teak', 0.72, 0.028, 0.024, {
        pos: [4.38, 0.135, arm.zOuter],
        grain: 'x',
        radius: 0.004,
      });
      // 4 sturdy front & rear vertical wood legs (y: 0..0.568)
      for (const lx of [4.025, 4.735]) {
        for (const lz of [arm.zOuter, arm.zInner]) {
          batch.addBox('wood_golden_teak', 0.036, 0.568, 0.034, {
            pos: [lx, 0.284, lz],
            grain: 'y',
            radius: 0.007,
          });
        }
        // Cross rung linking outer & inner legs near bottom
        batch.addBox('wood_golden_teak', 0.028, 0.028, 0.145, {
          pos: [lx, 0.135, arm.zCenter],
          grain: 'z',
          radius: 0.004,
        });
      }
      // Slender front & rear vertical wooden retainer slats flanking the open magazine bay
      for (const lx of [4.18, 4.58]) {
        batch.addBox('wood_golden_teak', 0.016, 0.205, 0.018, {
          pos: [lx, 0.468, arm.zOuter],
          grain: 'y',
          radius: 0.003,
        });
      }
    }

    // --- 2d. South Armrest Props (top y = 0.596, lower shelf y = 0.372) ---
    {
      const topY = 0.596;
      // Dark wooden coaster
      batch.addCylinder('wood_teak_brown', 0.048, 0.048, 0.008, 24, { pos: [4.54, topY + 0.004, 4.11] });
      // Ceramic tea mug (Lathe body + handle + dark tea meniscus)
      const mugPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.030, 0.0),
        new THREE.Vector2(0.035, 0.020),
        new THREE.Vector2(0.037, 0.072),
        new THREE.Vector2(0.035, 0.088),
        new THREE.Vector2(0.031, 0.088),
        new THREE.Vector2(0.029, 0.012),
        new THREE.Vector2(0.001, 0.012),
      ];
      const mugGeo = new THREE.LatheGeometry(mugPts, 24);
      batch.addGeo('ceramic_white', mugGeo, { pos: [4.54, topY + 0.008, 4.11], skipUV: true });
      batch.addTorus('ceramic_white', 0.020, 0.0048, 8, 16, {
        pos: [4.54 + 0.035, topY + 0.052, 4.11],
        arc: Math.PI * 1.15,
        rot: [0, 0, -Math.PI * 0.57],
      });
      batch.addCylinder('ceramic_amber', 0.030, 0.030, 0.003, 18, { pos: [4.54, topY + 0.078, 4.11] });

      // Sleek matte-black TV remote
      batch.addBox('metal_black', 0.155, 0.015, 0.042, {
        pos: [4.32, topY + 0.0075, 4.095],
        rot: [0, 0.12, 0],
        radius: 0.005,
      });
      batch.addCylinder('metal_brass', 0.009, 0.009, 0.004, 12, {
        pos: [4.36, topY + 0.016, 4.090],
      });

      // Folded linen glasses pouch with tiny brass snap
      batch.addBox('fabric_linen_oat', 0.160, 0.024, 0.072, {
        pos: [4.13, topY + 0.012, 4.122],
        rot: [0, -0.09, 0],
        radius: 0.008,
      });
      batch.addCylinder('metal_brass', 0.0045, 0.0045, 0.004, 10, {
        pos: [4.13, topY + 0.025, 4.122],
      });

      // Lower shelf: 2 neat magazines with procedural editorial covers
      const shelfY = 0.372;
      const mag1Mat = new THREE.MeshStandardMaterial({
        map: createBookCoverTexture('#2b3b4e', '#768999', '#e8e2d4'),
        roughness: 0.72,
      });
      const mag1 = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.012, 0.125, 2, 0.002), mag1Mat);
      mag1.position.set(4.36, shelfY + 0.006, 4.105);
      mag1.rotation.y = 0.04;
      mag1.castShadow = true;
      mag1.receiveShadow = true;
      sofa.add(mag1);

      const mag2Mat = new THREE.MeshStandardMaterial({
        map: createBookCoverTexture('#dfd7c8', '#b08962', '#3a342c'),
        roughness: 0.76,
      });
      const mag2 = new THREE.Mesh(new RoundedBoxGeometry(0.25, 0.011, 0.118, 2, 0.002), mag2Mat);
      mag2.position.set(4.38, shelfY + 0.0175, 4.112);
      mag2.rotation.y = -0.06;
      mag2.castShadow = true;
      mag2.receiveShadow = true;
      sofa.add(mag2);
    }

    // --- 2e. Plush Supportive Seat & Backrest Cushions (fabric_sofa_sage) ---
    const seatSpans = [
      [2.20, 2.79],
      [2.81, 3.39],
      [3.41, 4.00],
    ];
    seatSpans.forEach(([z0, z1], idx) => {
      const cw = z1 - z0;
      const cz = (z0 + z1) * 0.5;
      // Generously beveled seat cushion (x: 4.06..4.78, y: 0.26..0.44)
      const seatGeo = createUpholsteredCushionGeo(0.72, 0.18, cw, 0.045, 2.1 + idx * 3.3, 0.012);
      batch.addGeo('fabric_sofa_sage', seatGeo, {
        pos: [4.42, 0.35, cz],
        grain: 'x',
        uvScale: 1.25,
      });
      // Subtle stitched front piping bead
      batch.addBox('fabric_sofa_sage', 0.010, 0.010, cw - 0.04, {
        pos: [4.762, 0.432, cz],
        grain: 'z',
        radius: 0.004,
      });

      // Plump slightly reclined backrest cushion (x: 4.02..4.28, y: 0.42..0.82)
      const backGeo = createUpholsteredCushionGeo(0.185, 0.415, cw - 0.01, 0.052, 8.4 + idx * 2.7, 0.016);
      batch.addGeo('fabric_sofa_sage', backGeo, {
        pos: [4.135, 0.618, cz],
        rot: [0, 0, tiltRad * 1.15],
        grain: 'y',
        uvScale: 1.25,
      });
    });

    // --- 2f. 3 Varied Plush Throw Pillows ---
    const pillowSpecs = [
      { mat: 'fabric_linen_oat', pos: [4.28, 0.585, 2.40], w: 0.34, d: 0.34, h: 0.125, rotY: 0.38, lean: -1.30, seed: 11.2 },
      { mat: 'fabric_houndstooth', pos: [4.27, 0.575, 3.60], w: 0.32, d: 0.32, h: 0.118, rotY: -0.22, lean: -1.32, seed: 22.8 },
      { mat: 'fabric_navy', pos: [4.35, 0.58, 3.84], w: 0.33, d: 0.33, h: 0.120, rotY: -0.62, lean: -1.26, seed: 34.1 },
    ];
    pillowSpecs.forEach((ps, idx) => {
      const pg = createPillowGeometry(ps.w, ps.d, ps.h, {
        segX: 20,
        segZ: 20,
        indent: 0.012,
        wrinkle: 0.008,
        seed: ps.seed,
        bottomRatio: 0.46,
        uvScale: 1.6,
        plush: true,
      });
      const m = new THREE.Mesh(pg, ctx.mat(ps.mat));
      m.name = `sofa_throw_pillow_${idx}`;
      m.rotation.order = 'YXZ';
      m.rotation.y = ps.rotY;
      // Rotate local +Y face toward East (+X) using Z rotation
      m.rotation.z = ps.lean;
      m.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      sofa.add(m);
    });

    // --- 2g. Draped Knit Throw Blanket over South Corner & Armrest ---
    const throwGeo = createSofaThrowBlanketGeo();
    const throwMesh = new THREE.Mesh(throwGeo, ctx.mat('fabric_indigo'));
    throwMesh.name = 'sofa_draped_throw';
    throwMesh.castShadow = true;
    throwMesh.receiveShadow = true;
    sofa.add(throwMesh);

    // Cream oat hem trim along hanging bottom edge & seat edge
    for (let k = 0; k < 10; k++) {
      const fx = 4.24 + k * 0.044;
      batch.addBox('fabric_linen_oat', 0.010, 0.036, 0.006, {
        pos: [fx, 0.268, 4.222 + Math.sin(k * 1.4) * 0.004],
        rot: [0.06, 0, (k % 2 - 0.5) * 0.08],
        radius: 0.002,
      });
    }
  }

  // =======================================================================
  // 3. ROUNDED DOUBLE-TIER SOLID-WOOD & RATTAN COFFEE TABLE + BLANKET BASKET
  //    (x: 5.05..5.65, z: 2.45..3.70, h = 0.42m)
  // =======================================================================
  {
    const ctCX = 5.35;
    const ctCZ = 3.075;
    const ctW = 0.60;
    const ctD = 1.25;
    const ctH = 0.42;

    // Top solid-wood rounded perimeter frame + woven rattan inset
    const topRimGeo = createRoundedPerimeterRingGeo(ctW, ctD, 0.048, 0.032, 0.095, 16);
    batch.addGeo('wood_golden_teak', topRimGeo, {
      pos: [ctCX, ctH - 0.016, ctCZ],
      grain: 'z',
      uvScale: 1.0,
    });
    const topRattanGeo = createRoundedSlabGeo(ctW - 0.088, 0.016, ctD - 0.088, 0.056, 0.002, 14);
    batch.addGeo('rattan_weave', topRattanGeo, {
      pos: [ctCX, ctH - 0.010, ctCZ],
      grain: 'z',
      uvScale: 0.9,
    });
    // Subtle flush protective glass pane over rattan top for crisp daylight sheen
    const topGlassGeo = createRoundedSlabGeo(ctW - 0.090, 0.005, ctD - 0.090, 0.055, 0.001, 14);
    batch.addGeo('glass_clear', topGlassGeo, {
      pos: [ctCX, ctH - 0.0025, ctCZ],
      skipUV: true,
    });

    // Lower open storage shelf (y = 0.17m)
    const shelfY = 0.17;
    const shelfRimGeo = createRoundedPerimeterRingGeo(0.51, 1.13, 0.034, 0.022, 0.075, 14);
    batch.addGeo('wood_golden_teak', shelfRimGeo, {
      pos: [ctCX, shelfY, ctCZ],
      grain: 'z',
      uvScale: 1.0,
    });
    const shelfRattanGeo = createRoundedSlabGeo(0.45, 0.012, 1.07, 0.050, 0.0015, 12);
    batch.addGeo('rattan_weave', shelfRattanGeo, {
      pos: [ctCX, shelfY, ctCZ],
      grain: 'z',
      uvScale: 0.9,
    });

    // 4 tapered round golden-teak legs
    const lxOff = 0.225;
    const lzOff = 0.52;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        batch.addCylinder('wood_golden_teak', 0.022, 0.015, ctH - 0.028, 16, {
          pos: [ctCX + sx * lxOff, (ctH - 0.028) * 0.5, ctCZ + sz * lzOff],
        });
      }
    }

    // Fine criss-cross wood/rattan side lacing (tribute to photo 27!)
    const laceY0 = shelfY + 0.014;
    const laceY1 = ctH - 0.032;
    for (const sx of [-1, 1]) {
      const lx = ctCX + sx * (lxOff + 0.004);
      const bayCount = 5;
      for (let b = 0; b < bayCount; b++) {
        const z0 = THREE.MathUtils.lerp(ctCZ - lzOff + 0.03, ctCZ + lzOff - 0.03, b / bayCount);
        const z1 = THREE.MathUtils.lerp(ctCZ - lzOff + 0.03, ctCZ + lzOff - 0.03, (b + 1) / bayCount);
        addStrut(batch, 'wood_honey', [lx, laceY0, z0], [lx, laceY1, z1], 0.0055, 0.0055, 8);
        addStrut(batch, 'wood_honey', [lx, laceY1, z0], [lx, laceY0, z1], 0.0055, 0.0055, 8);
      }
    }
    // End lacing bars
    for (const sz of [-1, 1]) {
      const lz = ctCZ + sz * (lzOff + 0.004);
      for (let b = 0; b < 2; b++) {
        const x0 = THREE.MathUtils.lerp(ctCX - lxOff + 0.02, ctCX + lxOff - 0.02, b / 2);
        const x1 = THREE.MathUtils.lerp(ctCX - lxOff + 0.02, ctCX + lxOff - 0.02, (b + 1) / 2);
        addStrut(batch, 'wood_honey', [x0, laceY0, lz], [x1, laceY1, lz], 0.0055, 0.0055, 8);
        addStrut(batch, 'wood_honey', [x0, laceY1, lz], [x1, laceY0, lz], 0.0055, 0.0055, 8);
      }
    }

    // Tabletop props (y = 0.422)
    const propY = ctH + 0.001;
    // 2 stacked art books
    const b1Mat = new THREE.MeshStandardMaterial({
      map: createBookCoverTexture('#26384d', '#5c7c99', '#ede7db'),
      roughness: 0.72,
    });
    const b1 = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.026, 0.28, 2, 0.003), b1Mat);
    b1.position.set(5.32, propY + 0.013, 2.74);
    b1.rotation.y = 0.08;
    b1.castShadow = true;
    b1.receiveShadow = true;
    root.add(b1);

    const b2Mat = new THREE.MeshStandardMaterial({
      map: createBookCoverTexture('#e8e1d3', '#9d8267', '#38322b'),
      roughness: 0.78,
    });
    const b2 = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.020, 0.23, 2, 0.003), b2Mat);
    b2.position.set(5.33, propY + 0.036, 2.75);
    b2.rotation.y = -0.05;
    b2.castShadow = true;
    b2.receiveShadow = true;
    root.add(b2);

    // Sculpted clear glass bowl
    const bowlPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.048, 0.0),
      new THREE.Vector2(0.078, 0.018),
      new THREE.Vector2(0.098, 0.048),
      new THREE.Vector2(0.094, 0.055),
      new THREE.Vector2(0.072, 0.022),
      new THREE.Vector2(0.001, 0.008),
    ];
    batch.addGeo('glass_clear', new THREE.LatheGeometry(bowlPts, 28), {
      pos: [5.33, propY, 3.16],
      skipUV: true,
    });
    // Minimal decorative wooden & ceramic orbs inside glass bowl
    batch.addSphere('wood_golden_teak', 0.020, 14, 10, { pos: [5.31, propY + 0.024, 3.14] });
    batch.addSphere('ceramic_white', 0.017, 14, 10, { pos: [5.35, propY + 0.022, 3.17] });

    // Sleek dark-wood tissue box with delicate tissue peak
    batch.addBox('wood_teak_brown', 0.125, 0.088, 0.220, {
      pos: [5.36, propY + 0.044, 3.47],
      rot: [0, -0.06, 0],
      grain: 'z',
      radius: 0.010,
    });
    batch.addBox('metal_black', 0.024, 0.004, 0.115, {
      pos: [5.36, propY + 0.089, 3.47],
      rot: [0, -0.06, 0],
      radius: 0.002,
    });
    batch.addBox('fabric_linen_oat', 0.018, 0.042, 0.062, {
      pos: [5.36, propY + 0.104, 3.47],
      rot: [0.18, 0.25, 0.22],
      radius: 0.006,
    });

    // --- Floor Woven Blanket Basket at (5.35, 0, 4.00) (tribute to photo 30!) ---
    const bx = 5.35;
    const bz = 4.00;
    const basketPts = [
      new THREE.Vector2(0.001, 0.002),
      new THREE.Vector2(0.145, 0.002),
      new THREE.Vector2(0.182, 0.09),
      new THREE.Vector2(0.194, 0.18),
      new THREE.Vector2(0.185, 0.276),
      new THREE.Vector2(0.172, 0.276),
      new THREE.Vector2(0.178, 0.18),
      new THREE.Vector2(0.168, 0.09),
      new THREE.Vector2(0.135, 0.014),
      new THREE.Vector2(0.001, 0.014),
    ];
    batch.addGeo('rattan_weave', new THREE.LatheGeometry(basketPts, 32), {
      pos: [bx, 0, bz],
      grain: 'y',
      uvScale: 1.2,
    });
    // Thick braided upper rim & twin curved loop handles
    batch.addTorus('rattan_weave', 0.180, 0.013, 10, 32, {
      pos: [bx, 0.278, bz],
      rot: [Math.PI * 0.5, 0, 0],
    });
    for (const side of [-1, 1]) {
      batch.addTube(
        'rattan_weave',
        [
          [bx + side * 0.172, 0.272, bz - 0.048],
          [bx + side * 0.196, 0.328, bz - 0.025],
          [bx + side * 0.196, 0.328, bz + 0.025],
          [bx + side * 0.172, 0.272, bz + 0.048],
        ],
        0.0085,
        14,
        8
      );
    }
    // Softly folded sage throw blanket tucked organically inside basket
    const rolledThrow1 = createPillowGeometry(0.24, 0.21, 0.13, {
      segX: 18,
      segZ: 18,
      wrinkle: 0.012,
      seed: 44.3,
      bottomRatio: 0.5,
      plush: true,
    });
    const rtMesh1 = new THREE.Mesh(rolledThrow1, ctx.mat('fabric_sofa_sage'));
    rtMesh1.position.set(bx - 0.018, 0.24, bz + 0.015);
    rtMesh1.rotation.set(0.32, 0.55, 0.24);
    rtMesh1.castShadow = true;
    rtMesh1.receiveShadow = true;
    root.add(rtMesh1);

    const rolledThrow2 = createPillowGeometry(0.19, 0.17, 0.095, {
      segX: 16,
      segZ: 16,
      wrinkle: 0.010,
      seed: 51.7,
      bottomRatio: 0.45,
      plush: true,
    });
    const rtMesh2 = new THREE.Mesh(rolledThrow2, ctx.mat('fabric_sofa_sage'));
    rtMesh2.position.set(bx + 0.042, 0.275, bz - 0.025);
    rtMesh2.rotation.set(-0.28, -0.35, -0.38);
    rtMesh2.castShadow = true;
    rtMesh2.receiveShadow = true;
    root.add(rtMesh2);
  }

  // =======================================================================
  // 4. WINDOW-SIDE READING NOOK (z: 0.68..1.85)
  // =======================================================================
  {
    // --- 4a. Safari-Style Wood-Frame Canvas Lounge Chair (4.90, 0, 1.07, rotY = 0.35) ---
    const chair = new THREE.Group();
    chair.name = 'reading_safari_chair';
    chair.position.set(4.90, 0, 1.07);
    chair.rotation.y = 0.35; // faces SE (+X/+Z)
    root.add(chair);

    const cb = new GeometryBatcher(ctx);
    const frameWood = 'wood_birch_light';
    const xArm = 0.31;
    const zFront = 0.27;
    const zBack = -0.26;
    const zBackTop = -0.34;

    // Tapered front & angled rear legs
    for (const sx of [-1, 1]) {
      const lx = sx * xArm;
      // Front leg y: 0..0.585
      addStrut(cb, frameWood, [lx, 0, zFront], [lx, 0.585, zFront - 0.015], 0.017, 0.013, 14);
      // Rear angled leg y: 0..0.79
      addStrut(cb, frameWood, [lx, 0, zBack], [lx, 0.79, zBackTop], 0.018, 0.014, 14);
      // Side lower stretcher
      addStrut(cb, frameWood, [lx, 0.16, zFront - 0.005], [lx, 0.16, zBack - 0.015], 0.012, 0.012, 10);
      // Side seat rail (angled subtly back for ergonomic lounge sit)
      addStrut(cb, frameWood, [lx, 0.355, zFront - 0.01], [lx, 0.315, zBack - 0.025], 0.018, 0.018, 12);
      // Wide sculpted flat wood + leather-strapped armrest
      cb.addBox(frameWood, 0.056, 0.022, 0.59, {
        pos: [lx, 0.595, -0.02],
        rot: [-0.04, 0, 0],
        grain: 'z',
        radius: 0.008,
      });
      cb.addBox('wood_teak_brown', 0.060, 0.026, 0.085, {
        pos: [lx, 0.595, -0.02],
        rot: [-0.04, 0, 0],
        radius: 0.005,
      });
    }

    // Horizontal crossbars tying frame together
    addStrut(cb, frameWood, [-xArm, 0.355, zFront - 0.01], [xArm, 0.355, zFront - 0.01], 0.017, 0.017, 14);
    addStrut(cb, frameWood, [-xArm, 0.315, zBack - 0.025], [xArm, 0.315, zBack - 0.025], 0.017, 0.017, 14);
    addStrut(cb, frameWood, [-xArm, 0.16, zFront - 0.005], [xArm, 0.16, zFront - 0.005], 0.012, 0.012, 12);
    addStrut(cb, frameWood, [-xArm, 0.77, zBackTop + 0.004], [xArm, 0.77, zBackTop + 0.004], 0.018, 0.018, 14);
    // Tiny brass screw rivets at joints
    for (const sx of [-1, 1]) {
      cb.addSphere('metal_brass', 0.006, 8, 6, { pos: [sx * (xArm + 0.018), 0.355, zFront - 0.01] });
      cb.addSphere('metal_brass', 0.006, 8, 6, { pos: [sx * (xArm + 0.018), 0.77, zBackTop + 0.004] });
    }

    // Slightly reclined sling canvas backrest (fabric_sofa_sage)
    const slingGeo = createUpholsteredCushionGeo(0.585, 0.33, 0.036, 0.014, 6.2, 0.006);
    cb.addGeo('fabric_sofa_sage', slingGeo, {
      pos: [0, 0.605, -0.315],
      rot: [-0.145, 0, 0],
      grain: 'x',
      uvScale: 1.4,
    });
    // Seat canvas deck + plush oatmeal seat cushion (top y = 0.41; -X rot raises front edge)
    cb.addBox('fabric_sofa_sage', 0.585, 0.022, 0.54, {
      pos: [0, 0.335, -0.01],
      rot: [-0.065, 0, 0],
      radius: 0.006,
    });
    const chairSeatGeo = createUpholsteredCushionGeo(0.565, 0.092, 0.545, 0.034, 9.7, 0.014);
    cb.addGeo('fabric_linen_oat', chairSeatGeo, {
      pos: [0, 0.376, 0.01],
      rot: [-0.065, 0, 0],
      grain: 'x',
      uvScale: 1.3,
    });

    cb.commit(chair, 'safari_chair');

    // Deep-indigo patterned accent cushion tucked naturally in safari chair
    const accentGeo = createPillowGeometry(0.32, 0.30, 0.11, {
      segX: 20,
      segZ: 20,
      indent: 0.011,
      wrinkle: 0.008,
      seed: 61.4,
      bottomRatio: 0.46,
      plush: true,
    });
    const accentMesh = new THREE.Mesh(accentGeo, ctx.mat('fabric_indigo'));
    accentMesh.name = 'safari_chair_indigo_pillow';
    accentMesh.position.set(0.05, 0.515, -0.14);
    accentMesh.rotation.order = 'YXZ';
    accentMesh.rotation.x = Math.PI * 0.5 - 0.32;
    accentMesh.rotation.y = -0.22;
    accentMesh.castShadow = true;
    accentMesh.receiveShadow = true;
    chair.add(accentMesh);

    // --- 4b. Slim Hairpin-Wire Round Wood Side Table (5.58, 0, 1.02) ---
    const stX = 5.58;
    const stZ = 1.02;
    const stR = 0.22;
    const stY = 0.48;

    // Beveled circular golden-teak top (Lathe profile for crisp bullnose edge)
    const stPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(stR - 0.008, 0.0),
      new THREE.Vector2(stR, 0.008),
      new THREE.Vector2(stR, 0.020),
      new THREE.Vector2(stR - 0.006, 0.026),
      new THREE.Vector2(0.001, 0.026),
    ];
    batch.addGeo('wood_golden_teak', new THREE.LatheGeometry(stPts, 36), {
      pos: [stX, stY - 0.026, stZ],
      grain: 'x',
      uvScale: 1.5,
    });

    // Bottom & top slender wire mounting rings
    batch.addTorus('metal_black', 0.148, 0.0045, 8, 32, {
      pos: [stX, 0.006, stZ],
      rot: [Math.PI * 0.5, 0, 0],
    });
    batch.addTorus('metal_black', 0.168, 0.0045, 8, 32, {
      pos: [stX, stY - 0.030, stZ],
      rot: [Math.PI * 0.5, 0, 0],
    });
    // 6 crossed slender metal_black wire legs (iconic hyperboloid silhouette!)
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2;
      const twist = (i % 2 === 0 ? 1 : -1) * 1.15;
      const a1 = a0 + twist;
      addStrut(
        batch,
        'metal_black',
        [stX + Math.cos(a0) * 0.148, 0.006, stZ + Math.sin(a0) * 0.148],
        [stX + Math.cos(a1) * 0.168, stY - 0.030, stZ + Math.sin(a1) * 0.168],
        0.0045,
        0.0045,
        8
      );
    }

    // Small dark tray + open art book on side table
    batch.addCylinder('wood_teak_brown', 0.088, 0.082, 0.012, 24, { pos: [stX + 0.055, stY + 0.006, stZ - 0.055] });
    batch.addCylinder('ceramic_amber', 0.026, 0.022, 0.052, 16, { pos: [stX + 0.062, stY + 0.038, stZ - 0.058] });
    // Open art book
    batch.addBox('fabric_linen_oat', 0.17, 0.005, 0.125, {
      pos: [stX - 0.035, stY + 0.003, stZ + 0.055],
      rot: [0, 0.35, 0],
      radius: 0.001,
    });
    batch.addBox('ceramic_white', 0.078, 0.008, 0.116, {
      pos: [stX - 0.070, stY + 0.009, stZ + 0.067],
      rot: [0, 0.35, 0.08],
      radius: 0.002,
    });
    batch.addBox('ceramic_white', 0.078, 0.008, 0.116, {
      pos: [stX - 0.002, stY + 0.009, stZ + 0.043],
      rot: [0, 0.35, -0.08],
      radius: 0.002,
    });

    // --- 4c. Hero Pleated-Shade Arc Fishing Floor Lamp (4.14, 0, 1.72) ---
    const flX = 4.14;
    const flZ = 1.72;
    const basePts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.142, 0.0),
      new THREE.Vector2(0.140, 0.018),
      new THREE.Vector2(0.126, 0.026),
      new THREE.Vector2(0.001, 0.026),
    ];
    batch.addGeo('metal_black', new THREE.LatheGeometry(basePts, 32), {
      pos: [flX, 0, flZ],
      skipUV: true,
    });
    batch.addCylinder('metal_brass', 0.016, 0.018, 0.032, 16, { pos: [flX, 0.042, flZ] });

    // Slender curved matte-black arc pole arching over sofa north corner
    const arcPts = [
      [flX, 0.025, flZ],
      [flX, 0.78, flZ],
      [4.145, 1.38, 1.728],
      [4.185, 1.72, 1.765],
      [4.28, 1.84, 1.825],
      [4.365, 1.78, 1.872],
      [4.38, 1.69, 1.88],
    ];
    batch.addTube('metal_black', arcPts, 0.0085, 42, 10);
    // Brass socket drop stem into pleated shade
    batch.addCylinder('metal_brass', 0.016, 0.018, 0.055, 14, { pos: [4.38, 1.665, 1.88] });

    // Genuinely pleated cream fabric drum shade (28 crisp vertical pleats!)
    const fishingShadeMat = makeEmissiveShadeMat(0xf5eedf, 0xffbe6b, 0.78, true);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('fishing_lamp', fishingShadeMat, { day: 0.18, dusk: 1.05, night: 2.1 });
    }
    const pleatedGeo = createPleatedShadeGeo(0.130, 0.165, 0.24, 28, 0.013, 6);
    const fishingShade = new THREE.Mesh(pleatedGeo, fishingShadeMat);
    fishingShade.name = 'fishing_lamp_pleated_shade';
    fishingShade.position.set(4.38, 1.56, 1.88);
    fishingShade.castShadow = true;
    fishingShade.receiveShadow = true;
    root.add(fishingShade);

    // Subtle brass shade collar rings & warm inner bulb glow disc
    batch.addTorus('metal_brass', 0.130, 0.003, 8, 32, {
      pos: [4.38, 1.68, 1.88],
      rot: [Math.PI * 0.5, 0, 0],
    });
    const fishingBulbMat = makeEmissiveShadeMat(0xfff4dd, 0xffc773, 0.35, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('fishing_lamp_bulb', fishingBulbMat, { day: 0.25, dusk: 1.35, night: 2.5 });
    }
    const fBulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), fishingBulbMat);
    fBulb.position.set(4.38, 1.57, 1.88);
    fBulb.castShadow = false;
    root.add(fBulb);
  }

  // =======================================================================
  // 5. EAST WALL HERO TV CREDENZA + 65" TV + GLASS LAMP + UPLIGHTED TREE
  //    (x: 6.22..6.64, z: 1.75..4.68)
  // =======================================================================
  {
    const tvMinX = 6.22;
    const tvMaxX = 6.64;
    const tvD = tvMaxX - tvMinX; // 0.42
    const tvCX = (tvMinX + tvMaxX) * 0.5; // 6.43
    const tvZ0 = 1.62;
    const tvZ1 = 3.82;
    const tvLen = tvZ1 - tvZ0; // 2.20
    const tvCZ = (tvZ0 + tvZ1) * 0.5; // 2.72
    const legH = 0.11;
    const topY = 0.44;
    const bodyH = topY - legH; // 0.33
    const bodyMidY = legH + bodyH * 0.5; // 0.275

    // 6 slim recessed matte-black legs + cross stretchers + brass leveling tips
    for (const lz of [1.76, 2.72, 3.68]) {
      for (const lx of [6.30, 6.56]) {
        batch.addCylinder('metal_black', 0.011, 0.009, legH - 0.008, 14, {
          pos: [lx, 0.008 + (legH - 0.008) * 0.5, lz],
        });
        batch.addCylinder('metal_brass', 0.010, 0.010, 0.008, 12, {
          pos: [lx, 0.004, lz],
        });
      }
      addStrut(batch, 'metal_black', [6.30, 0.075, lz], [6.56, 0.075, lz], 0.007, 0.007, 8);
    }

    // Crisp beveled outer carcass (top, bottom, ends, recessed dark louver backing)
    const panelT = 0.024;
    batch.addBox('wood_golden_teak', tvD, panelT, tvLen, {
      pos: [tvCX, topY - panelT * 0.5, tvCZ],
      grain: 'z',
      radius: 0.005,
    });
    batch.addBox('wood_golden_teak', tvD, panelT, tvLen, {
      pos: [tvCX, legH + panelT * 0.5, tvCZ],
      grain: 'z',
      radius: 0.005,
    });
    for (const sz of [tvZ0 + panelT * 0.5, tvZ1 - panelT * 0.5]) {
      batch.addBox('wood_golden_teak', tvD, bodyH, panelT, {
        pos: [tvCX, bodyMidY, sz],
        grain: 'y',
        radius: 0.005,
      });
    }
    // Dark recessed interior backing behind slats for sharp shadow-reveal contrast
    batch.addBox('wood_teak_brown', 0.020, bodyH - panelT * 2, tvLen - panelT * 2, {
      pos: [tvMinX + 0.036, bodyMidY, tvCZ],
      grain: 'z',
      radius: 0.002,
    });
    // Back panel
    batch.addBox('wood_teak_brown', 0.014, bodyH - panelT * 2, tvLen - panelT * 2, {
      pos: [tvMaxX - 0.008, bodyMidY, tvCZ],
      grain: 'z',
      radius: 0.002,
    });

    // 4 wide sections with 10 continuous horizontal thin wood slats (0.014m tall, 0.012m reveal!)
    const secCount = 4;
    const innerLen = tvLen - panelT * 2;
    const secGap = 0.010;
    const secW = (innerLen - secGap * (secCount - 1)) / secCount;
    const slatCount = 10;
    const slatH = 0.014;
    const slatGap = 0.012;
    const totalSlatSpan = slatCount * slatH + (slatCount - 1) * slatGap; // 0.248m
    const slatStartY = bodyMidY - totalSlatSpan * 0.5 + slatH * 0.5;

    for (let s = 0; s < secCount; s++) {
      const sz0 = tvZ0 + panelT + s * (secW + secGap);
      const szMid = sz0 + secW * 0.5;

      // Vertical shadow reveal divider strip behind section seam
      if (s > 0) {
        batch.addBox('metal_black', 0.026, bodyH - panelT * 2, 0.008, {
          pos: [tvMinX + 0.020, bodyMidY, sz0 - secGap * 0.5],
          radius: 0.001,
        });
      }
      // 10 crisp horizontal louvers per section
      for (let i = 0; i < slatCount; i++) {
        const sy = slatStartY + i * (slatH + slatGap);
        batch.addBox('wood_golden_teak', 0.016, slatH, secW - 0.006, {
          pos: [tvMinX + 0.012, sy, szMid],
          grain: 'z',
          radius: 0.0025,
        });
      }
      // Slim matte-black recessed finger pull lip at top of door
      batch.addBox('metal_black', 0.012, 0.008, 0.14, {
        pos: [tvMinX + 0.010, topY - panelT - 0.005, szMid],
        radius: 0.0015,
      });
    }

    // --- 5b. 65" Ultra-Slim Wall-Mounted TV (x = 6.61, z: 2.04..3.48, y: 0.80..1.62) ---
    const tvCenterZ = 2.76;
    const tvCenterY = 1.21;
    // Wall bracket shadow box
    batch.addBox('metal_black', 0.024, 0.36, 0.52, {
      pos: [6.638, tvCenterY, tvCenterZ],
      radius: 0.003,
    });
    // Ultra-slim outer chassis
    batch.addBox('metal_black', 0.022, 0.82, 1.44, {
      pos: [6.61, tvCenterY, tvCenterZ],
      radius: 0.004,
    });
    // Crisp dark bezel frame lip
    batch.addFrame('metal_black', 1.44, 0.82, 0.010, 0.014, {
      pos: [6.597, tvCenterY, tvCenterZ],
      faceAxis: 'x',
      radius: 0.002,
    });
    // Procedural CanvasTexture screen (calm sunlit Scandinavian ocean/curtain)
    const tvTex = createTvArtTexture();
    const tvScreenMat = new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: new THREE.Color('#fff9f0'),
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.06,
    });
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('tv_screen', tvScreenMat, { day: 0.16, dusk: 0.42, night: 0.55 });
    }
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.404, 0.784), tvScreenMat);
    tvScreen.name = 'living_tv_screen';
    tvScreen.position.set(6.594, tvCenterY, tvCenterZ);
    tvScreen.rotation.y = -Math.PI * 0.5;
    root.add(tvScreen);

    // --- 5c. Left Credenza Styling (North end z: 1.82..2.18) ---
    // Clear-Glass Cylinder Base + Warm Conical Fabric Shade Table Lamp at (6.42, 0.44, 1.94)
    const tlX = 6.42;
    const tlY = topY;
    const tlZ = 1.94;
    batch.addCylinder('metal_brass', 0.058, 0.060, 0.014, 24, { pos: [tlX, tlY + 0.007, tlZ] });
    batch.addCylinder('glass_clear', 0.055, 0.055, 0.20, 28, { pos: [tlX, tlY + 0.114, tlZ] });
    // Central delicate brass stem visible right through the glass cylinder!
    batch.addCylinder('metal_brass', 0.006, 0.006, 0.255, 12, { pos: [tlX, tlY + 0.135, tlZ] });
    batch.addCylinder('metal_brass', 0.018, 0.024, 0.036, 16, { pos: [tlX, tlY + 0.228, tlZ] });
    // Warm conical fabric shade (rTop=0.07, rBot=0.145, h=0.18)
    const tvShadeMat = makeEmissiveShadeMat(0xf6efe1, 0xffbd68, 0.72, true);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('tv_table_lamp', tvShadeMat, { day: 0.2, dusk: 1.0, night: 2.0 });
    }
    const tvShadeGeo = createPleatedShadeGeo(0.070, 0.145, 0.18, 36, 0.004, 4);
    const tvShade = new THREE.Mesh(tvShadeGeo, tvShadeMat);
    tvShade.name = 'tv_credenza_lamp_shade';
    tvShade.position.set(tlX, tlY + 0.315, tlZ);
    tvShade.castShadow = true;
    root.add(tvShade);
    batch.addTorus('metal_brass', 0.070, 0.0025, 8, 28, {
      pos: [tlX, tlY + 0.405, tlZ],
      rot: [Math.PI * 0.5, 0, 0],
    });

    // Pair of sculpted slender matte-black vintage candlesticks + cream tapers
    const candleSpecs = [
      { x: 6.40, z: 2.12, h: 0.205, taperH: 0.095 },
      { x: 6.46, z: 2.18, h: 0.145, taperH: 0.075 },
    ];
    for (const cs of candleSpecs) {
      const cPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.032, 0.0),
        new THREE.Vector2(0.028, 0.012),
        new THREE.Vector2(0.012, 0.028),
        new THREE.Vector2(0.007, cs.h * 0.52),
        new THREE.Vector2(0.014, cs.h * 0.62),
        new THREE.Vector2(0.007, cs.h * 0.72),
        new THREE.Vector2(0.013, cs.h - 0.016),
        new THREE.Vector2(0.019, cs.h),
        new THREE.Vector2(0.001, cs.h),
      ];
      batch.addGeo('metal_black', new THREE.LatheGeometry(cPts, 18), {
        pos: [cs.x, tlY, cs.z],
        skipUV: true,
      });
      batch.addCylinder('ceramic_white', 0.0065, 0.0075, cs.taperH, 12, {
        pos: [cs.x, tlY + cs.h + cs.taperH * 0.5, cs.z],
      });
    }

    // --- 5d. Right Credenza Corner: Architectural Indoor Tree + Floor Uplight (clear of 1.22m corridor mouth!) ---
    const px = 6.36;
    const pz = 4.12;
    const standH = 0.10;

    // Low 4-legged dark wood plant stand
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      batch.addCylinder('wood_teak_brown', 0.012, 0.010, standH + 0.035, 10, {
        pos: [px + Math.cos(ang) * 0.145, (standH + 0.035) * 0.5, pz + Math.sin(ang) * 0.145],
      });
    }
    batch.addBox('wood_teak_brown', 0.29, 0.020, 0.024, { pos: [px, standH - 0.01, pz], rot: [0, Math.PI * 0.25, 0], radius: 0.004 });
    batch.addBox('wood_teak_brown', 0.29, 0.020, 0.024, { pos: [px, standH - 0.01, pz], rot: [0, -Math.PI * 0.25, 0], radius: 0.004 });

    // Matte charcoal stoneware pot (local mineral stoneware material)
    const potMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#4c5156'),
      roughness: 0.80,
      metalness: 0.02,
      clearcoat: 0.05,
      clearcoatRoughness: 0.72,
    });
    const potPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.118, 0.0),
      new THREE.Vector2(0.146, 0.14),
      new THREE.Vector2(0.152, 0.285),
      new THREE.Vector2(0.148, 0.320),
      new THREE.Vector2(0.132, 0.320),
      new THREE.Vector2(0.130, 0.275),
      new THREE.Vector2(0.001, 0.275),
    ];
    const potMesh = new THREE.Mesh(new THREE.LatheGeometry(potPts, 28), potMat);
    potMesh.name = 'living_tree_stoneware_pot';
    potMesh.position.set(px, standH, pz);
    potMesh.castShadow = true;
    potMesh.receiveShadow = true;
    root.add(potMesh);

    // Mounded potting soil disk
    batch.addSphere('soil', 0.132, 16, 8, {
      pos: [px, standH + 0.285, pz],
      scale: [1, 0.18, 1],
      thetaStart: 0,
      thetaLength: Math.PI * 0.5,
    });

    // Organically forked slender wooden trunk rising to y = 1.68 + delicate airy instanced foliage!
    const stemGeos = [];
    const leafMatrices = [];
    const leafHeightRatios = [];
    const dummy = new THREE.Object3D();

    const mainBranches = [
      {
        pts: [[0, 0.38, 0], [-0.02, 0.72, -0.02], [-0.06, 1.08, -0.03], [-0.11, 1.42, -0.06], [-0.14, 1.66, -0.04]],
        rBase: 0.015,
        rTip: 0.004,
      },
      {
        pts: [[-0.02, 0.76, -0.01], [0.06, 1.02, 0.05], [0.10, 1.28, 0.09], [0.12, 1.50, 0.11]],
        rBase: 0.010,
        rTip: 0.0032,
      },
      {
        pts: [[-0.04, 0.96, -0.02], [-0.14, 1.18, 0.07], [-0.20, 1.38, 0.12]],
        rBase: 0.0085,
        rTip: 0.0028,
      },
      {
        pts: [[-0.08, 1.16, -0.03], [0.02, 1.38, -0.14], [0.07, 1.58, -0.18]],
        rBase: 0.0075,
        rTip: 0.0026,
      },
      {
        pts: [[0.03, 0.92, 0.03], [0.11, 1.12, -0.08], [0.15, 1.26, -0.12]],
        rBase: 0.007,
        rTip: 0.0025,
      },
    ];

    mainBranches.forEach((br, bi) => {
      const worldPts = br.pts.map(([dx, dy, dz]) => new THREE.Vector3(px + dx, dy, pz + dz));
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

      // Secondary airy twigs & delicate small leaf clusters along upper 60% of each branch
      const twigCount = bi === 0 ? 7 : 4;
      for (let t = 0; t < twigCount; t++) {
        const nodeT = 0.35 + (t / Math.max(1, twigCount - 1)) * 0.64;
        const origin = curve.getPoint(nodeT);
        const yaw = (bi * 2.3 + t * 2.39996) % (Math.PI * 2);
        const twigLen = 0.14 + rng() * 0.12;
        const dir = new THREE.Vector3(Math.cos(yaw) * 0.85, 0.32 + rng() * 0.45, Math.sin(yaw) * 0.85).normalize();
        const mid = origin.clone().addScaledVector(dir, twigLen * 0.55);
        const tip = origin.clone().addScaledVector(dir, twigLen).add(new THREE.Vector3(0, -0.025, 0));
        // Keep cleanly west of wall (x <= 6.60)
        tip.x = Math.min(6.60, tip.x);
        mid.x = Math.min(6.60, mid.x);
        const twigCurve = new THREE.CatmullRomCurve3([origin, mid, tip]);
        stemGeos.push(new THREE.TubeGeometry(twigCurve, 6, 0.0022, 5, false));

        // 7-9 delicate individual angled leaves per twig
        const leavesOnTwig = 7 + (t % 3);
        for (let k = 0; k < leavesOnTwig; k++) {
          const lt = 0.25 + (k / Math.max(1, leavesOnTwig - 1)) * 0.75;
          const pt = twigCurve.getPoint(lt);
          const lYaw = yaw + (k % 2 === 0 ? 0.95 : -0.95) + (rng() - 0.5) * 0.65;
          const lDir = new THREE.Vector3(Math.cos(lYaw), 0.15 + (rng() - 0.35) * 0.6, Math.sin(lYaw)).normalize();
          dummy.position.copy(pt);
          dummy.lookAt(pt.clone().add(lDir));
          dummy.rotateZ((rng() - 0.5) * 0.55);
          const sc = 0.68 + rng() * 0.42;
          dummy.scale.set(sc * 0.82, sc, sc * 0.95);
          dummy.updateMatrix();
          leafMatrices.push(dummy.matrix.clone());
          leafHeightRatios.push(Math.min(1, Math.max(0, (pt.y - 0.95) / 0.82)));
        }
      }
    });

    const mergedStems = safeMerge(stemGeos);
    for (const g of stemGeos) g.dispose();
    const stemMesh = new THREE.Mesh(mergedStems, ctx.mat('wood_teak_brown'));
    stemMesh.name = 'living_tree_trunks';
    stemMesh.castShadow = true;
    stemMesh.receiveShadow = true;
    root.add(stemMesh);

    const treeLeafMat = ctx.mat('plant_leaf').clone();
    treeLeafMat.side = THREE.DoubleSide;
    const treeLeafGeo = createLeafGeometry('broad');
    const treeLeaves = new THREE.InstancedMesh(treeLeafGeo, treeLeafMat, leafMatrices.length);
    treeLeaves.name = 'living_tree_leaves';
    const lCol = new THREE.Color();
    for (let i = 0; i < leafMatrices.length; i++) {
      treeLeaves.setMatrixAt(i, leafMatrices[i]);
      const h = leafHeightRatios[i];
      const bright = 0.78 + h * 0.28 + (rng() - 0.5) * 0.12;
      lCol.setRGB(Math.min(1.12, 0.84 * bright), Math.min(1.14, 1.0 * bright), Math.min(1.08, 0.74 * bright));
      treeLeaves.setColorAt(i, lCol);
    }
    treeLeaves.instanceMatrix.needsUpdate = true;
    if (treeLeaves.instanceColor) treeLeaves.instanceColor.needsUpdate = true;
    treeLeaves.castShadow = true;
    treeLeaves.receiveShadow = true;
    root.add(treeLeaves);

    // Tiny matte-black floor uplight canister tucked behind pot at (6.48, 0.05, 4.62)
    batch.addCylinder('metal_black', 0.036, 0.036, 0.095, 16, {
      pos: [6.48, 0.050, 4.62],
      rot: [-0.36, 0, 0.28],
    });
    batch.addCylinder('metal_black', 0.042, 0.042, 0.008, 16, { pos: [6.48, 0.004, 4.62] });
    const uplightMat = makeEmissiveShadeMat(0xfff5de, 0xffc670, 0.25, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('plant_uplight', uplightMat, { day: 0.15, dusk: 1.1, night: 2.3 });
    }
    const uplightLens = new THREE.Mesh(new THREE.CircleGeometry(0.030, 16), uplightMat);
    uplightLens.position.set(6.467, 0.092, 4.602);
    uplightLens.lookAt(px, 1.25, pz);
    root.add(uplightLens);
  }

  // =======================================================================
  // 6. NORTH-WEST TWIN BUILT-IN STORAGE CABINETS (储物柜 1 & 2)
  //    (x: 3.03..3.48, z: -0.25..0.76 & 0.84..1.85, y: 0..2.58)
  // =======================================================================
  {
    const cabX0 = 3.03;
    const cabX1 = 3.48;
    const cabD = cabX1 - cabX0; // 0.45
    const cabCX = (cabX0 + cabX1) * 0.5; // 3.255
    const totalH = 2.58;
    const kickH = 0.06;
    const lowTopY = 0.88;
    const nicheTopY = 1.48;
    const wallT = 0.020;

    const nicheLedMat = makeEmissiveShadeMat(0xfff3dc, 0xffcc80, 0.35, false);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('storage_niche_led', nicheLedMat, { day: 0.18, dusk: 0.95, night: 1.9 });
    }

    const units = [
      { z0: -0.25, z1: 0.76, isTea: true },
      { z0: 0.84, z1: 1.85, isTea: false },
    ];

    // Subtle pilaster shadow trim uniting the twin cabinets in the 8cm gap
    batch.addBox('wood_teak_brown', cabD - 0.04, totalH - kickH, 0.08, {
      pos: [cabCX - 0.02, kickH + (totalH - kickH) * 0.5, 0.80],
      grain: 'y',
      radius: 0.002,
    });

    for (const u of units) {
      const uw = u.z1 - u.z0; // 1.01
      const ucz = (u.z0 + u.z1) * 0.5;
      const doorW = (uw - 0.012) * 0.5;

      // Recessed dark toe-kick plinth
      batch.addBox('wood_teak_brown', cabD - 0.04, kickH, uw - 0.01, {
        pos: [cabCX - 0.02, kickH * 0.5, ucz],
        grain: 'z',
        radius: 0.002,
      });

      // Side panels spanning full cabinet height
      for (const sz of [u.z0 + wallT * 0.5, u.z1 - wallT * 0.5]) {
        batch.addBox('wood_golden_teak', cabD, totalH - kickH, wallT, {
          pos: [cabCX, kickH + (totalH - kickH) * 0.5, sz],
          grain: 'y',
          radius: 0.004,
        });
      }

      // Lower carcass box (y: 0.06..0.88)
      batch.addBox('wood_golden_teak', cabD - 0.02, lowTopY - kickH, uw - wallT * 2, {
        pos: [cabCX - 0.01, (kickH + lowTopY) * 0.5, ucz],
        grain: 'z',
        radius: 0.003,
      });
      // Lower twin flush doors + recessed matte-black pulls
      const lowDoorH = lowTopY - kickH - 0.010;
      const lowDoorY = (kickH + lowTopY) * 0.5;
      for (const side of [-1, 1]) {
        const dz = ucz + side * (doorW * 0.5 + 0.003);
        batch.addBox('wood_golden_teak', 0.020, lowDoorH, doorW, {
          pos: [cabX1 - 0.010, lowDoorY, dz],
          grain: 'y',
          radius: 0.004,
        });
        batch.addBox('metal_black', 0.012, 0.115, 0.016, {
          pos: [cabX1 + 0.002, lowTopY - 0.12, ucz + side * 0.042],
          radius: 0.002,
        });
      }

      // Middle open easy-reach display & tea niche (y: 0.88..1.48)
      batch.addBox('wood_golden_teak', cabD, 0.024, uw, {
        pos: [cabCX, lowTopY - 0.012, ucz],
        grain: 'z',
        radius: 0.004,
      });
      batch.addBox('wood_golden_teak', cabD, 0.024, uw, {
        pos: [cabCX, nicheTopY + 0.012, ucz],
        grain: 'z',
        radius: 0.004,
      });
      batch.addBox('wood_teak_brown', 0.018, nicheTopY - lowTopY, uw - wallT * 2, {
        pos: [cabX0 + 0.012, (lowTopY + nicheTopY) * 0.5, ucz],
        grain: 'z',
        radius: 0.002,
      });

      // Hidden warm LED strip tucked beneath upper cabinet lip
      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, uw - 0.10), nicheLedMat);
      ledStrip.position.set(cabX1 - 0.075, nicheTopY - 0.008, ucz);
      ledStrip.castShadow = false;
      root.add(ledStrip);

      // Upper carcass box (y: 1.48..2.58) + flush minimalist doors
      batch.addBox('wood_golden_teak', cabD - 0.02, totalH - nicheTopY, uw - wallT * 2, {
        pos: [cabCX - 0.01, (nicheTopY + totalH) * 0.5, ucz],
        grain: 'z',
        radius: 0.003,
      });
      const upDoorH = totalH - nicheTopY - 0.012;
      const upDoorY = (nicheTopY + totalH) * 0.5;
      for (const side of [-1, 1]) {
        const dz = ucz + side * (doorW * 0.5 + 0.003);
        batch.addBox('wood_golden_teak', 0.020, upDoorH, doorW, {
          pos: [cabX1 - 0.010, upDoorY, dz],
          grain: 'y',
          radius: 0.004,
        });
        batch.addBox('metal_black', 0.012, 0.115, 0.016, {
          pos: [cabX1 + 0.002, nicheTopY + 0.125, ucz + side * 0.042],
          radius: 0.002,
        });
      }

      // Niche Styling Props (y = lowTopY = 0.88)
      const ny = lowTopY;
      if (u.isTea) {
        // Woven tea tray
        batch.addBox('rattan_weave', 0.24, 0.018, 0.36, {
          pos: [cabCX + 0.02, ny + 0.009, ucz - 0.18],
          radius: 0.006,
        });
        // Stacked ceramic bowls
        for (let b = 0; b < 3; b++) {
          const by = ny + 0.018 + b * 0.032;
          const bowlPts = [
            new THREE.Vector2(0.001, 0.0),
            new THREE.Vector2(0.038, 0.0),
            new THREE.Vector2(0.056, 0.022),
            new THREE.Vector2(0.060, 0.042),
            new THREE.Vector2(0.054, 0.042),
            new THREE.Vector2(0.042, 0.010),
            new THREE.Vector2(0.001, 0.010),
          ];
          batch.addGeo('ceramic_white', new THREE.LatheGeometry(bowlPts, 20), {
            pos: [cabCX + 0.02, by, ucz - 0.26],
            skipUV: true,
          });
        }
        // Amber carafe + two small tea cups
        const carafePts = [
          new THREE.Vector2(0.001, 0.0),
          new THREE.Vector2(0.048, 0.0),
          new THREE.Vector2(0.058, 0.075),
          new THREE.Vector2(0.042, 0.145),
          new THREE.Vector2(0.022, 0.195),
          new THREE.Vector2(0.028, 0.228),
          new THREE.Vector2(0.022, 0.228),
          new THREE.Vector2(0.018, 0.190),
        ];
        batch.addGeo('ceramic_amber', new THREE.LatheGeometry(carafePts, 24), {
          pos: [cabCX + 0.01, ny, ucz + 0.08],
          skipUV: true,
        });
        batch.addCylinder('ceramic_white', 0.030, 0.026, 0.062, 16, { pos: [cabCX + 0.06, ny + 0.049, ucz - 0.09] });
        batch.addCylinder('ceramic_white', 0.030, 0.026, 0.062, 16, { pos: [cabCX - 0.01, ny + 0.049, ucz - 0.04] });
        // Flat small art book stack
        batch.addBox('fabric_linen_oat', 0.19, 0.022, 0.24, { pos: [cabCX + 0.02, ny + 0.011, ucz + 0.29], radius: 0.003 });
        batch.addBox('fabric_navy', 0.16, 0.020, 0.20, { pos: [cabCX + 0.02, ny + 0.032, ucz + 0.29], rot: [0, 0.08, 0], radius: 0.003 });
      } else {
        // Upright art books row
        const bookMats = ['fabric_navy', 'fabric_linen_oat', 'fabric_honey', 'fabric_indigo', 'wood_teak_brown', 'fabric_linen_oat'];
        const bookHs = [0.27, 0.24, 0.29, 0.25, 0.28, 0.22];
        let bz = u.z0 + 0.14;
        for (let i = 0; i < bookMats.length; i++) {
          const bt = 0.026 + (i % 2) * 0.008;
          const bh = bookHs[i];
          const tilt = i === bookMats.length - 1 ? 0.16 : 0;
          batch.addBox(bookMats[i], 0.18, bh, bt, {
            pos: [cabCX + 0.01, ny + bh * 0.5 * Math.cos(tilt), bz + tilt * 0.06],
            rot: [tilt, 0, 0],
            radius: 0.0025,
          });
          bz += bt + 0.005;
        }
        // Sculpted white ceramic vase & amber diffuser
        const vasePts = [
          new THREE.Vector2(0.001, 0.0),
          new THREE.Vector2(0.046, 0.0),
          new THREE.Vector2(0.068, 0.095),
          new THREE.Vector2(0.056, 0.185),
          new THREE.Vector2(0.028, 0.245),
          new THREE.Vector2(0.032, 0.268),
          new THREE.Vector2(0.026, 0.268),
        ];
        batch.addGeo('ceramic_white', new THREE.LatheGeometry(vasePts, 24), {
          pos: [cabCX + 0.02, ny, ucz + 0.10],
          skipUV: true,
        });
        batch.addCylinder('ceramic_amber', 0.034, 0.038, 0.115, 18, { pos: [cabCX + 0.04, ny + 0.0575, ucz + 0.28] });
        batch.addCylinder('wood_teak_brown', 0.016, 0.016, 0.022, 12, { pos: [cabCX + 0.04, ny + 0.125, ucz + 0.28] });
        // Stacked bowls on far south side of niche 2
        batch.addCylinder('ceramic_white', 0.068, 0.048, 0.042, 20, { pos: [cabCX + 0.02, ny + 0.021, u.z1 - 0.13] });
      }
    }
  }

  // =======================================================================
  // 7. LIVING-DINING TRANSITION ICONIC LOUIS POULSEN PH5 PENDANT LAMP
  //    ((4.55, 1.82, 5.20), white cord dropping y: 2.73 -> 2.04)
  // =======================================================================
  {
    const px = 4.55;
    const py = 1.82;
    const pz = 5.20;

    // White ceiling canopy + thin braided cord (y = 2.73 -> 2.04)
    batch.addCylinder('ceramic_white', 0.052, 0.046, 0.032, 20, { pos: [px, 2.714, pz] });
    batch.addCylinder('ceramic_white', 0.0045, 0.0045, 0.69, 8, { pos: [px, 2.385, pz] });

    // Authentic 5-tier sculpted matte-white spun-metal shade assembly
    const ph5WhiteMat = ctx.mat('ceramic_white').clone();
    ph5WhiteMat.roughness = 0.34;
    ph5WhiteMat.side = THREE.DoubleSide;

    const addLatheTier = (pts, name, mat = ph5WhiteMat) => {
      const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat);
      mesh.name = name;
      mesh.position.set(px, py, pz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };

    // Tier 1: Upper trumpet neck (yOff: +0.095 -> +0.22)
    addLatheTier([
      new THREE.Vector2(0.020, 0.220),
      new THREE.Vector2(0.028, 0.195),
      new THREE.Vector2(0.044, 0.155),
      new THREE.Vector2(0.072, 0.118),
      new THREE.Vector2(0.112, 0.092),
    ], 'ph5_tier_trumpet');

    // Tier 2: Upper inverted dish collar (yOff: +0.040 -> +0.105)
    addLatheTier([
      new THREE.Vector2(0.092, 0.104),
      new THREE.Vector2(0.148, 0.078),
      new THREE.Vector2(0.184, 0.048),
      new THREE.Vector2(0.180, 0.040),
    ], 'ph5_tier_upper_bowl');

    // Tier 3: Iconic wide flared main outer dome (r = 0.25m, yOff: -0.024 -> +0.068)
    addLatheTier([
      new THREE.Vector2(0.130, 0.068),
      new THREE.Vector2(0.195, 0.046),
      new THREE.Vector2(0.242, 0.012),
      new THREE.Vector2(0.250, -0.010),
      new THREE.Vector2(0.245, -0.024),
    ], 'ph5_tier_main_shade');

    // Tier 4: Mid anti-glare stepped reflector ring (yOff: -0.064 -> -0.018)
    addLatheTier([
      new THREE.Vector2(0.085, -0.018),
      new THREE.Vector2(0.132, -0.036),
      new THREE.Vector2(0.146, -0.060),
      new THREE.Vector2(0.140, -0.066),
    ], 'ph5_tier_mid_reflector');

    // Tier 5: Lower circular anti-glare bottom disc (yOff: -0.088 -> -0.068)
    addLatheTier([
      new THREE.Vector2(0.001, -0.090),
      new THREE.Vector2(0.062, -0.088),
      new THREE.Vector2(0.088, -0.076),
      new THREE.Vector2(0.084, -0.066),
      new THREE.Vector2(0.001, -0.066),
    ], 'ph5_tier_bottom_disc');

    // 3 slender brushed-brass spacer struts holding the iconic tiers at 120° spacing
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      addStrut(
        batch,
        'metal_brass',
        [px + dx * 0.072, py - 0.072, pz + dz * 0.072],
        [px + dx * 0.138, py + 0.065, pz + dz * 0.138],
        0.0028,
        0.0028,
        8
      );
    }

    // Warm peach / brass glowing inner core (signature PH5 warm internal light bounce!)
    const ph5GlowMat = makeEmissiveShadeMat(0xf7c39c, 0xffad60, 0.45, true);
    if (typeof ctx.addEmissive === 'function') {
      ctx.addEmissive('ph5_pendant', ph5GlowMat, { day: 0.18, dusk: 1.0, night: 2.1 });
    }
    const innerCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.090, 0.056, 32, 1, true),
      ph5GlowMat
    );
    innerCore.name = 'ph5_warm_inner_core';
    innerCore.position.set(px, py - 0.022, pz);
    innerCore.castShadow = false;
    root.add(innerCore);

    const innerGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.012, 8, 32),
      ph5GlowMat
    );
    innerGlowRing.position.set(px, py - 0.048, pz);
    innerGlowRing.rotation.x = Math.PI * 0.5;
    innerGlowRing.castShadow = false;
    root.add(innerGlowRing);
  }

  batch.commit(root, 'livingRoom');
  return root;
}
