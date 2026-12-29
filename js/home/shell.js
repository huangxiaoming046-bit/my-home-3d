import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

/**
 * 爱博三村 21 号 402 · V8 AutoCAD 精确建筑骨架（方案 C3+C2 · 双柱垛阳光阳台 + 原木回字吊顶）
 * Coordinate system (extracted directly from AutoCAD vector PDF 爱博三村21号402-模型.pdf):
 *   Origin (0, 0, 0) = NW interior corner of My Room
 *   +x East (0..11.15m interior, east exterior wall 11.15..11.39m)
 *   +z South (-0.55..10.39m, balcony outer wall -0.63..-0.39m)
 *   +y Up (0..2.75m)
 */
export function buildHomeShell(ctx) {
  const root = new THREE.Group();
  root.name = 'HomeShell';
  ctx.scene.add(root);

  const H = 2.75;
  const batch = new GeometryBatcher(ctx);
  // Dedicated non-shadow-casting batch for translucent frosted glass / outer glazing details
  const glassNoShadow = new THREE.Group();
  glassNoShadow.name = 'ShellTranslucentGlass';
  root.add(glassNoShadow);

  // ---------- EXACT AXIS-ALIGNED HELPERS ----------
  const addBoxBounds = (mat, x1, y1, z1, x2, y2, z2, opts = {}) => {
    const w = x2 - x1;
    const h = y2 - y1;
    const d = z2 - z1;
    if (w < 1e-4 || h < 1e-4 || d < 1e-4) return;
    batch.addBox(mat, w, h, d, {
      pos: [(x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5],
      radius: opts.radius !== undefined ? opts.radius : 0.0025,
      ...opts,
    });
  };

  const addWall = (x1, z1, x2, z2, y0 = 0, y1 = H, mat = 'wall_paint') => {
    addBoxBounds(mat, x1, y0, z1, x2, y1, z2, { radius: 0.0025 });
  };

  // Flush zero-step floor slab (top surface strictly at y = 0.00)
  const addFloor = (mat, x1, z1, x2, z2) => {
    addBoxBounds(mat, x1, -0.04, z1, x2, 0.0, z2, { radius: 0.001, segments: 1 });
  };

  // Slim crisp teak baseboard (h = 65mm, t = 14mm)
  const addBaseboard = (x1, z1, x2, z2, h = 0.065) => {
    addBoxBounds('trim_teak', x1, 0, z1, x2, h, z2, { radius: 0.0015, segments: 1 });
  };

  // Translucent glass pane that never casts harsh opaque shadows
  const addFrostedPane = (matKey, w, h, d, pos, rot = [0, 0, 0]) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, ctx.mat(matKey));
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    glassNoShadow.add(mesh);
    return mesh;
  };

  // Standard framed window (axis: 'x' spans along X, 'z' spans along Z)
  const addWindow = ({
    axis = 'x',
    p1,
    p2,
    fixed,
    y0,
    y1,
    mullions = 2,
    frameMat = 'wood_golden_teak',
    glassMat = 'glass_clear',
    depth = 0.055,
    frameW = 0.042,
  }) => {
    const len = p2 - p1;
    const h = y1 - y0;
    const mid = (p1 + p2) * 0.5;
    const cy = (y0 + y1) * 0.5;

    if (axis === 'x') {
      // top & bottom frame
      batch.addBox(frameMat, len, frameW, depth, { pos: [mid, y0 + frameW * 0.5, fixed], radius: 0.002 });
      batch.addBox(frameMat, len, frameW, depth, { pos: [mid, y1 - frameW * 0.5, fixed], radius: 0.002 });
      // mullions
      for (let i = 0; i <= mullions; i++) {
        const px = p1 + (len * i) / mullions;
        batch.addBox(frameMat, frameW * 0.9, h, depth * 0.96, { pos: [px, cy, fixed], radius: 0.002 });
      }
      if (glassMat === 'glass_fluted') {
        addFrostedPane(glassMat, len - frameW, h - frameW, 0.012, [mid, cy, fixed]);
      } else {
        batch.addBox(glassMat, len - frameW, h - frameW, 0.010, { pos: [mid, cy, fixed], radius: 0.001, segments: 1 });
      }
    } else {
      batch.addBox(frameMat, depth, frameW, len, { pos: [fixed, y0 + frameW * 0.5, mid], radius: 0.002 });
      batch.addBox(frameMat, depth, frameW, len, { pos: [fixed, y1 - frameW * 0.5, mid], radius: 0.002 });
      for (let i = 0; i <= mullions; i++) {
        const pz = p1 + (len * i) / mullions;
        batch.addBox(frameMat, depth * 0.96, h, frameW * 0.9, { pos: [fixed, cy, pz], radius: 0.002 });
      }
      if (glassMat === 'glass_fluted') {
        addFrostedPane(glassMat, 0.012, h - frameW, len - frameW, [fixed, cy, mid]);
      } else {
        batch.addBox(glassMat, 0.010, h - frameW, len - frameW, { pos: [fixed, cy, mid], radius: 0.001, segments: 1 });
      }
    }
  };

  // Architectural wood panel door with recessed shadowline frame, casing, and brass lever handle
  const addSwingDoor = ({
    hingeX,
    hingeZ,
    axis,      // 'x' = closed leaf runs along +X; 'z' = closed leaf runs along +Z
    width,
    height = 2.08,
    wallThick = 0.24,
    angleDeg = 0, // Three.js Y rotation around hinge
    mat = 'wood_golden_teak',
    casingMat = 'trim_teak',
    glassLeaf = false,
  }) => {
    const rad = (angleDeg * Math.PI) / 180;
    const leafThick = 0.042;
    const frameD = wallThick + 0.022;
    const casingW = 0.048;

    // Casing jambs & lintel
    if (axis === 'z') {
      // Opening runs along Z (door in X-normal wall)
      batch.addBox(casingMat, frameD, height + 0.02, casingW, { pos: [hingeX, height * 0.5, hingeZ], radius: 0.002 });
      batch.addBox(casingMat, frameD, height + 0.02, casingW, { pos: [hingeX, height * 0.5, hingeZ + width], radius: 0.002 });
      batch.addBox(casingMat, frameD, casingW, width + casingW * 1.4, { pos: [hingeX, height + casingW * 0.35, hingeZ + width * 0.5], radius: 0.002 });

      const leafW = width - 0.036;
      const leafH = height - 0.025;
      const midDist = leafW * 0.5;
      const cx = hingeX + Math.sin(rad) * midDist;
      const cz = hingeZ + 0.018 + Math.cos(rad) * midDist;

      if (glassLeaf) {
        // Slim teak perimeter frame + frosted fluted glass core
        const stile = 0.068;
        batch.addBox(mat, leafThick, leafH, stile, { pos: [hingeX + Math.sin(rad) * (stile * 0.5), leafH * 0.5 + 0.01, hingeZ + 0.018 + Math.cos(rad) * (stile * 0.5)], rot: [0, rad, 0], radius: 0.003 });
        batch.addBox(mat, leafThick, leafH, stile, { pos: [hingeX + Math.sin(rad) * (leafW - stile * 0.5), leafH * 0.5 + 0.01, hingeZ + 0.018 + Math.cos(rad) * (leafW - stile * 0.5)], rot: [0, rad, 0], radius: 0.003 });
        batch.addBox(mat, leafThick, stile + 0.04, leafW, { pos: [cx, (stile + 0.04) * 0.5 + 0.01, cz], rot: [0, rad, 0], radius: 0.003 });
        batch.addBox(mat, leafThick, stile, leafW, { pos: [cx, leafH - stile * 0.5 + 0.01, cz], rot: [0, rad, 0], radius: 0.003 });
        addFrostedPane('glass_fluted', 0.014, leafH - stile * 2 - 0.03, leafW - stile * 2 + 0.01, [cx, leafH * 0.5 + 0.03, cz], [0, rad, 0]);
      } else {
        batch.addBox(mat, leafThick, leafH, leafW, { pos: [cx, leafH * 0.5 + 0.01, cz], rot: [0, rad, 0], radius: 0.003 });
        // Satin brass lever handle on both sides
        const hDist = leafW - 0.11;
        const hx = hingeX + Math.sin(rad) * hDist;
        const hz = hingeZ + 0.018 + Math.cos(rad) * hDist;
        const nx = Math.cos(rad);
        const nz = -Math.sin(rad);
        for (const side of [-1, 1]) {
          batch.addCylinder('metal_brass', 0.016, 0.016, 0.012, 12, {
            pos: [hx + nx * side * (leafThick * 0.5 + 0.006), 0.98, hz + nz * side * (leafThick * 0.5 + 0.006)],
            rot: [0, rad, Math.PI * 0.5],
          });
          batch.addBox('metal_brass', 0.014, 0.014, 0.105, {
            pos: [hx + nx * side * (leafThick * 0.5 + 0.032) - Math.sin(rad) * 0.04, 0.98, hz + nz * side * (leafThick * 0.5 + 0.032) - Math.cos(rad) * 0.04],
            rot: [0, rad, 0],
            radius: 0.003,
          });
        }
      }
    } else {
      // Opening runs along X (door in Z-normal wall)
      batch.addBox(casingMat, casingW, height + 0.02, frameD, { pos: [hingeX, height * 0.5, hingeZ], radius: 0.002 });
      batch.addBox(casingMat, casingW, height + 0.02, frameD, { pos: [hingeX + width, height * 0.5, hingeZ], radius: 0.002 });
      batch.addBox(casingMat, width + casingW * 1.4, casingW, frameD, { pos: [hingeX + width * 0.5, height + casingW * 0.35, hingeZ], radius: 0.002 });

      const leafW = width - 0.036;
      const leafH = height - 0.025;
      const midDist = leafW * 0.5;
      // Rotate (+1,0,0) around Y by rad -> (cos(rad), 0, -sin(rad))
      const cx = hingeX + 0.018 + Math.cos(rad) * midDist;
      const cz = hingeZ - Math.sin(rad) * midDist;

      batch.addBox(mat, leafW, leafH, leafThick, { pos: [cx, leafH * 0.5 + 0.01, cz], rot: [0, rad, 0], radius: 0.003 });

      const hDist = leafW - 0.11;
      const hx = hingeX + 0.018 + Math.cos(rad) * hDist;
      const hz = hingeZ - Math.sin(rad) * hDist;
      const nx = Math.sin(rad);
      const nz = Math.cos(rad);
      for (const side of [-1, 1]) {
        batch.addBox('metal_brass', 0.032, 0.032, 0.012, {
          pos: [hx + nx * side * (leafThick * 0.5 + 0.006), 0.98, hz + nz * side * (leafThick * 0.5 + 0.006)],
          rot: [0, rad, 0],
          radius: 0.005,
        });
        batch.addBox('metal_brass', 0.105, 0.014, 0.014, {
          pos: [hx + nx * side * (leafThick * 0.5 + 0.032) - Math.cos(rad) * 0.04, 0.98, hz + nz * side * (leafThick * 0.5 + 0.032) + Math.sin(rad) * 0.04],
          rot: [0, rad, 0],
          radius: 0.003,
        });
      }
    }
  };

  // =========================================================================
  // 1. FLUSH ZERO-STEP FLOORS (y: -0.04..0.00, 100% NON-OVERLAPPING!)
  // =========================================================================
  // --- Teak Floors (`floor_teak`) ---
  addFloor('floor_teak', 0.00, 0.00, 2.77, 4.35);    // My Room (UNTOUCHED)
  addFloor('floor_teak', 2.77, 2.13, 3.01, 2.95);    // My Room doorway threshold
  addFloor('floor_teak', 1.83, 4.36, 3.01, 4.68);    // Foyer under-cabinet teak strip (1.18m alcove)
  addFloor('floor_teak', 3.01, -0.39, 6.66, 4.68);   // Continuous Sunlit Balcony + Living Room (stops at z=4.68)
  addFloor('floor_teak', 3.77, 4.68, 4.01, 6.11);    // Transition strip east of foyer slate zone
  addFloor('floor_teak', 4.01, 4.68, 6.66, 6.11);    // Living south / Dining-north transition
  addFloor('floor_teak', 4.01, 6.11, 6.66, 8.91);    // Dining Room (TRUE 2650mm wide!)
  addFloor('floor_teak', 3.77, 7.41, 4.01, 8.91);    // Kitchen East 1.50m sliding doorway threshold
  addFloor('floor_teak', 6.66, 4.42, 6.90, 6.15);    // Corridor west mouth (1.73m wide opening!)
  addFloor('floor_teak', 6.90, 4.40, 9.32, 6.15);    // Corridor main (in front of Elder & Wet Bath)
  addFloor('floor_teak', 6.90, 4.16, 7.80, 4.40);    // Elder Room SW door threshold
  addFloor('floor_teak', 6.90, 0.56, 10.27, 4.16);   // Elder Room (3370 × 3600)
  addFloor('floor_teak', 6.76, 6.15, 8.43, 6.92);    // Open Dry Vanity floor (1670mm wide!)
  addFloor('floor_teak', 8.43, 6.15, 9.32, 6.39);    // Master Entry doorway threshold
  addFloor('floor_teak', 8.35, 7.08, 8.43, 7.68);    // Master Toilet doorway threshold
  addFloor('floor_teak', 6.90, 8.30, 8.43, 9.65);    // Master West Alcove
  addFloor('floor_teak', 8.43, 6.39, 11.15, 10.15);  // Master Main Suite (x: 8.43..11.15)

  // --- Foyer TRUE 1.94m × 1.43m Clear Flush Dust Zone (`tile_slate_gray`, 1.94m × 1.52m room!) ---
  addFloor('tile_slate_gray', 1.83, 4.68, 3.77, 6.11); // Main foyer dust zone
  addFloor('tile_slate_gray', 1.59, 5.10, 1.83, 6.10); // Entry doorway threshold stone (1.00m wide)
  addFloor('tile_slate_gray', 2.53, 6.11, 3.77, 6.31); // Kitchen north doorway apron (1.24m wide)
  // Brushed brass flush transition strip at x = 3.77 (z: 4.68..6.11)
  addBoxBounds('metal_brass', 3.7625, -0.001, 4.68, 3.7775, 0.002, 6.11, { radius: 0.0005, segments: 1 });
  // Slim brass flush strip at foyer-to-kitchen north threshold z = 6.11 (x: 2.53..3.77)
  addBoxBounds('metal_brass', 2.53, -0.001, 6.098, 3.77, 0.002, 6.112, { radius: 0.0005, segments: 1 });

  // --- Terrazzo Wet & Utility Floors (`tile_terrazzo`) ---
  addFloor('tile_terrazzo', 2.12, 6.31, 3.77, 8.75);   // Kitchen North (upper stepped)
  addFloor('tile_terrazzo', 1.42, 8.75, 3.77, 10.15);  // Kitchen South (TRUE 2350mm wide!)
  addFloor('tile_terrazzo', 4.01, 8.91, 6.66, 10.15);  // Service Balcony (2650 × 1240)
  addFloor('tile_terrazzo', 9.32, 4.40, 11.15, 6.15);  // Public Wet Bath (x: 9.32..11.15)
  addFloor('tile_terrazzo', 6.90, 7.08, 8.35, 8.15);   // Master Toilet (x: 6.90..8.35)

  // =========================================================================
  // 2. MY ROOM (0..2.77, 0..4.35) — UNTOUCHED & SHARED WALL
  // =========================================================================
  addWall(-0.24, -0.24, 0.00, 4.59);                  // West exterior wall
  addWall(0.00, -0.24, 0.68, 0.00);                   // North wall left
  addWall(2.09, -0.24, 2.77, 0.00);                   // North wall right
  addWall(0.68, -0.24, 2.09, 0.00, 2.35, H);          // Bay opening lintel
  addWall(0.68, -0.24, 2.09, 0.00, 0.0, 0.50);        // Bay opening apron
  // North bay alcove
  addWall(0.56, -0.86, 0.68, 0.00);
  addWall(2.09, -0.86, 2.21, 0.00);
  addWall(0.56, -0.86, 2.21, -0.74, 0.0, 0.50);
  addWall(0.56, -0.86, 2.21, -0.74, 2.35, H);
  // Bay teak sill cap + window frame
  addBoxBounds('wood_golden_teak', 0.68, 0.48, -0.74, 2.09, 0.52, 0.00, { radius: 0.004 });
  addWindow({ axis: 'x', p1: 0.68, p2: 2.09, fixed: -0.78, y0: 0.50, y1: 2.35, mullions: 2 });

  // My Room South wall & Recessed Foyer Shoe Cabinet Alcove (full AutoCAD 1.17m x: 1.83..3.00!)
  addWall(0.00, 4.35, 1.83, 4.59);                    // Solid wall below My Room west
  addWall(1.83, 4.28, 2.77, 4.36);                    // Recessed cabinet back wall west (stops flush at shared wall x=2.77)
  addWall(2.77, 4.35, 3.00, 4.36);                    // Flush 10mm back liner under shared wall
  addWall(3.00, 4.35, 3.03, 4.68);                    // Neat 30mm east end cheek (no thick pier!)

  // My Room / Living shared wall (x: 2.77..3.01, z: -0.63..4.35)
  addWall(2.77, -0.63, 3.01, 2.13);
  addWall(2.77, 2.95, 3.01, 4.35);
  addWall(2.77, 2.13, 3.01, 2.95, 2.10, H);           // Door lintel
  // Door swung nearly closed (-8°) into My Room (-x, +z) for clean living room sightline
  addSwingDoor({
    hingeX: 2.89,
    hingeZ: 2.13,
    axis: 'z',
    width: 0.82,
    height: 2.10,
    wallThick: 0.24,
    angleDeg: -8,
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
  });

  // =========================================================================
  // 3. FOYER WEST ENTRY WALL (TRUE AutoCAD x: 1.59..1.83, z: 4.59..6.31)
  // =========================================================================
  addWall(1.59, 4.59, 1.83, 5.10);                    // North solid pier
  addWall(1.59, 6.10, 1.83, 6.31);                    // South solid pier
  addWall(1.59, 5.10, 1.83, 6.10, 2.12, H);           // Entry doorway lintel (1.00m wide, interior face x = 1.83)
  // Entry door leaf, frosted sidelight, white casing & smart lock are built in foyerAndCorridor.js

  // =========================================================================
  // 4. LIVING ROOM NORTH ENCLOSED BALCONY (1.20m deep z: -0.39..0.81) & PORTAL
  // =========================================================================
  addWall(3.01, -0.63, 3.34, -0.39);                  // North west outer pier
  addWall(6.26, -0.63, 6.66, -0.39);                  // North east outer pier
  addWall(3.34, -0.63, 6.26, -0.39, 2.52, H);         // Top window header
  addWall(3.34, -0.63, 6.26, -0.39, 0.0, 0.08);       // Low window sill curb
  // Subtle misty stone window sill cap
  addBoxBounds('stone_misty_gray', 3.34, 0.075, -0.61, 6.26, 0.095, -0.37, { radius: 0.003 });

  // Wide floor-to-ceiling black-framed 3-pane picture window (x: 3.34..6.26, y: 0.08..2.52, z: -0.47)
  addWindow({
    axis: 'x',
    p1: 3.34,
    p2: 6.26,
    fixed: -0.47,
    y0: 0.08,
    y1: 2.52,
    mullions: 3,
    frameMat: 'metal_black',
    glassMat: 'glass_clear',
    depth: 0.062,
    frameW: 0.044,
  });

  // Hero Horizontal Dark-Walnut/Teak Venetians (38 tilted slats at z = -0.39!)
  addBoxBounds('metal_black', 3.35, 2.485, -0.425, 6.25, 2.535, -0.355, { radius: 0.002 });
  addBoxBounds('wood_teak_brown', 3.37, 0.39, -0.416, 6.23, 0.415, -0.364, { radius: 0.003 });
  const slatCount = 38;
  const slatY0 = 0.44;
  const slatY1 = 2.46;
  const slatPitch = (slatY1 - slatY0) / (slatCount - 1);
  const slatTilt = (28 * Math.PI) / 180;
  for (let i = 0; i < slatCount; i++) {
    const sy = slatY0 + i * slatPitch;
    batch.addBox('wood_teak_brown', 2.86, 0.0035, 0.052, {
      pos: [4.80, sy, -0.39],
      rot: [slatTilt, 0, 0],
      radius: 0.0008,
      segments: 1,
    });
  }
  for (const cx of [3.54, 4.32, 5.28, 6.06]) {
    addBoxBounds('fabric_linen_oat', cx - 0.003, 0.41, -0.416, cx + 0.003, 2.49, -0.412, { radius: 0.0005, segments: 1 });
    addBoxBounds('fabric_linen_oat', cx - 0.003, 0.41, -0.368, cx + 0.003, 2.49, -0.364, { radius: 0.0005, segments: 1 });
  }
  batch.addCylinder('fabric_linen_oat', 0.0022, 0.0022, 1.38, 8, { pos: [6.18, 1.80, -0.355] });
  batch.addCylinder('wood_teak_brown', 0.008, 0.011, 0.038, 10, { pos: [6.18, 1.10, -0.355] });
  batch.addCylinder('metal_black', 0.003, 0.003, 1.15, 8, { pos: [3.42, 1.91, -0.355] });

  // Concealed top pelmet warm LED strip along z = -0.32, y = 2.53
  const pelmetLedMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e4,
    emissive: new THREE.Color(0xffd490),
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive('balcony_pelmet_led', pelmetLedMat, { day: 0.42, dusk: 1.30, night: 2.20 });
  }
  const pelmetLed = new THREE.Mesh(new THREE.BoxGeometry(2.90, 0.012, 0.016), pelmetLedMat);
  pelmetLed.position.set(4.80, 2.53, -0.32);
  pelmetLed.castShadow = false;
  pelmetLed.receiveShadow = false;
  root.add(pelmetLed);

  // Twin Symmetrical AutoCAD Balcony Structural Column Piers (550mm × 240mm, z: 0.81..1.05!)
  addWall(3.01, 0.81, 3.56, 1.05, 0.0, H, 'wall_paint'); // West pier (550mm wide)
  addWall(6.11, 0.81, 6.66, 1.05, 0.0, H, 'wall_paint'); // East pier (550mm wide)
  // Overhead Balcony Portal Archway Beam (2.55m wide × 2.38m tall portal!)
  addWall(3.56, 0.81, 6.11, 1.05, 2.38, H, 'wall_paint');
  // Crisp 12mm wood reveal lip framing the portal inner archway
  addBoxBounds('trim_teak', 3.56, 0.0, 0.81, 3.572, 2.368, 1.05, { radius: 0.002 });
  addBoxBounds('trim_teak', 6.098, 0.0, 0.81, 6.11, 2.368, 1.05, { radius: 0.002 });
  addBoxBounds('trim_teak', 3.56, 2.368, 0.81, 6.11, 2.38, 1.05, { radius: 0.002 });

  // Outside Courtyard Green Backdrop (calm sunlit courtyard nature outside the north window)
  addBoxBounds('wall_microcement', 2.40, -0.05, -1.83, 7.20, 2.95, -1.70, { radius: 0.004, segments: 1 });
  addBoxBounds('tile_slate_gray', 2.60, -0.05, -1.70, 7.00, 0.02, -0.63, { radius: 0.002, segments: 1 });
  addBoxBounds('stone_misty_gray', 2.85, 0.02, -1.50, 6.80, 0.34, -1.04, { radius: 0.008 });
  addBoxBounds('soil', 2.92, 0.30, -1.44, 6.73, 0.35, -1.10, { radius: 0.003 });
  const addCourtyardTree = (tx, tz, scaleH = 1.0, seed = 0) => {
    const stems = [
      { ox: 0.0, oz: 0.0, h: 1.95 * scaleH, rx: 0.04, rz: -0.06 },
      { ox: -0.14, oz: 0.05, h: 1.65 * scaleH, rx: -0.05, rz: 0.12 },
      { ox: 0.13, oz: -0.04, h: 1.78 * scaleH, rx: 0.06, rz: -0.10 },
    ];
    for (let s = 0; s < stems.length; s++) {
      const st = stems[s];
      const baseX = tx + st.ox;
      const baseZ = tz + st.oz;
      batch.addCylinder('wood_teak_brown', 0.011, 0.022, st.h, 8, {
        pos: [baseX, 0.33 + st.h * 0.5, baseZ],
        rot: [st.rx, 0, st.rz],
      });
      const tipX = baseX - Math.sin(st.rz) * st.h * 0.92;
      const tipY = 0.33 + st.h * 0.88;
      const tipZ = baseZ + Math.sin(st.rx) * st.h * 0.92;
      for (let l = 0; l < 6; l++) {
        const a = ((l * 60 + s * 25 + seed) * Math.PI) / 180;
        const rOff = 0.08 + (l % 2) * 0.09;
        const ly = tipY - (l % 3) * 0.16;
        batch.addSphere('plant_leaf', 0.12 + (l % 2) * 0.04, 10, 8, {
          pos: [tipX + Math.cos(a) * rOff, ly, tipZ + Math.sin(a) * rOff * 0.6],
          scale: [1.35, 0.42, 0.95],
          rot: [(l % 2 ? 0.18 : -0.14), a, (l % 3 - 1) * 0.18],
        });
      }
    }
  };
  addCourtyardTree(3.92, -1.28, 1.05, 10);
  addCourtyardTree(5.68, -1.26, 0.96, 42);
  for (let gx = 3.15; gx <= 6.50; gx += 0.34) {
    batch.addSphere('plant_leaf', 0.14, 8, 6, {
      pos: [gx, 0.48 + ((Math.round(gx * 10) % 3) * 0.05), -1.26],
      scale: [1.2, 0.85, 0.75],
    });
  }

  // =========================================================================
  // 5. LIVING ROOM EAST TV WALL — ENDS AT z = 4.42 (1.73m CORRIDOR OPENING!)
  // =========================================================================
  addWall(6.66, -0.63, 6.90, 4.42);                   // Solid East wall (100% flush with Dining East Wall!)
  // Concealed top shadowline trim lip & continuous warm LED wash strip (z: 1.12..4.36)
  addBoxBounds('metal_black', 6.592, 2.565, 1.05, 6.612, 2.585, 4.42, { radius: 0.001, segments: 1 });
  const tvWashMat = new THREE.MeshStandardMaterial({
    color: 0xfff3df,
    emissive: new THREE.Color(0xffd28d),
    emissiveIntensity: 0.65,
    roughness: 0.35,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive('tv_wall_wash', tvWashMat, { day: 0.65, dusk: 1.5, night: 2.4 });
  }
  const tvWashMesh = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 3.24), tvWashMat);
  tvWashMesh.position.set(6.615, 2.572, 2.74); // spans z: 1.12..4.36
  tvWashMesh.castShadow = false;
  tvWashMesh.receiveShadow = false;
  root.add(tvWashMesh);

  // =========================================================================
  // 6. ELDER ROOM, CORRIDOR DRY VANITY, WET BATH, MASTER TOILET & MASTER SUITE
  //    (TRUE AutoCAD x: 6.66..11.15)
  // =========================================================================
  // Elder Room (x: 6.90..10.27, z: 0.56..4.16)
  addWall(6.90, 0.32, 7.55, 0.56);
  addWall(9.60, 0.32, 10.27, 0.56);
  addWall(7.55, 0.32, 9.60, 0.56, 2.35, H);
  addWall(7.55, 0.32, 9.60, 0.56, 0.0, 0.48);
  // North bay alcove
  addWall(7.43, -0.20, 7.55, 0.56);
  addWall(9.60, -0.20, 9.72, 0.56);
  addWall(7.43, -0.20, 9.72, -0.08, 0.0, 0.48);
  addWall(7.43, -0.20, 9.72, -0.08, 2.35, H);
  addBoxBounds('wood_golden_teak', 7.55, 0.46, -0.08, 9.60, 0.50, 0.56, { radius: 0.004 });
  addWindow({ axis: 'x', p1: 7.55, p2: 9.60, fixed: -0.12, y0: 0.48, y1: 2.35, mullions: 2 });

  // Elder Room east exterior wall (x: 10.27..10.51, z: 0.32..4.26)
  addWall(10.27, 0.32, 10.51, 4.26);

  // Elder Room South wall: solid x: 7.80..10.27, SW doorway x: 6.90..7.80 (swings north!)
  addWall(7.80, 4.16, 10.27, 4.40);
  addWall(6.90, 4.16, 7.80, 4.40, 2.10, H);           // Door lintel
  addSwingDoor({
    hingeX: 6.90,
    hingeZ: 4.28,
    axis: 'x',
    width: 0.90,
    height: 2.10,
    wallThick: 0.24,
    angleDeg: 45, // swung 45° north (-z) into Elder Room
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
  });

  // East Exterior Wall for Public Wet Bath & Master Suite (x: 11.15..11.39, z: 4.26..10.39)
  addWall(11.15, 4.26, 11.39, 5.30);
  addWall(11.15, 5.90, 11.39, 10.39);
  addWall(11.15, 5.30, 11.39, 5.90, 0.0, 1.55);       // High bath window apron
  addWall(11.15, 5.30, 11.39, 5.90, 2.25, H);         // High bath window header
  addWindow({ axis: 'z', p1: 5.30, p2: 5.90, fixed: 11.27, y0: 1.55, y1: 2.25, mullions: 1, glassMat: 'glass_fluted' });

  // Public Wet Bath (x: 9.32..11.15, z: 4.40..6.15)
  addWall(10.27, 4.26, 11.15, 4.40);                  // North wall extension east of Elder
  addWall(9.32, 5.20, 9.46, 6.15);                    // West solid wall
  addWall(9.32, 4.40, 9.46, 5.20, 2.10, H);           // Door lintel (z: 4.40..5.20)
  addSwingDoor({
    hingeX: 9.39,
    hingeZ: 4.40,
    axis: 'z',
    width: 0.80,
    height: 2.10,
    wallThick: 0.14,
    angleDeg: 18, // slightly open teak-framed frosted glass door
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
    glassLeaf: true,
  });
  addWall(9.32, 6.15, 11.15, 6.39);                   // South wall
  // Interior subway tile liners in Public Wet Bath
  addBoxBounds('tile_subway_white', 9.46, 0.0, 4.40, 11.15, 2.55, 4.415, { radius: 0.001, segments: 1 });
  addBoxBounds('tile_subway_white', 9.46, 0.0, 6.135, 11.15, 2.55, 6.15, { radius: 0.001, segments: 1 });
  addBoxBounds('tile_subway_white', 11.135, 0.0, 4.40, 11.15, 2.55, 5.30, { radius: 0.001, segments: 1 });
  addBoxBounds('tile_subway_white', 11.135, 0.0, 5.90, 11.15, 2.55, 6.15, { radius: 0.001, segments: 1 });

  // Corridor End-Wall Gallery facing West (x: 6.66..6.76, z: 6.15..7.05) — FLUSH with Living/Dining x = 6.66!
  addWall(6.66, 6.15, 6.76, 6.92, 0.0, 2.65, 'wall_paint');
  // Crisp teak trim cap framing the gallery end-wall edge
  addBoxBounds('trim_teak', 6.658, 0.0, 6.138, 6.762, 2.662, 6.154, { radius: 0.002 });
  addBoxBounds('trim_teak', 6.658, 2.648, 6.15, 6.762, 2.664, 6.92, { radius: 0.002 });
  // Shared back wall between Dry Vanity and Master Toilet (x: 6.66..8.43, z: 6.92..7.08)
  addWall(6.66, 6.92, 8.43, 7.08);

  // Dining East Shared Wall (x: 6.66..6.90, z: 7.08..10.39) — 100% FLUSH with Living Room East Wall (x = 6.66)!
  addWall(6.66, 7.08, 6.90, 10.39);

  // Master Toilet (x: 6.90..8.35, z: 7.08..8.15)
  addWall(6.90, 8.15, 8.35, 8.30);                    // South wall (meets east pier at x=8.35)
  addWall(8.35, 7.68, 8.48, 8.30);                    // East solid pier
  addWall(8.35, 7.08, 8.48, 7.68, 2.10, H);           // East doorway lintel into Master (z: 7.08..7.68)
  addBoxBounds('trim_teak', 8.335, 0.0, 7.08, 8.495, 2.11, 7.125, { radius: 0.002 });
  addBoxBounds('trim_teak', 8.335, 0.0, 7.64, 8.495, 2.11, 7.685, { radius: 0.002 });
  addBoxBounds('trim_teak', 8.335, 2.08, 7.08, 8.495, 2.125, 7.685, { radius: 0.002 });

  // Master Bedroom Entry Doorway (x: 8.43..9.32, z: 6.15..6.39, y: 0..2.10)
  addWall(8.43, 6.15, 9.32, 6.39, 2.10, H);
  addSwingDoor({
    hingeX: 8.43,
    hingeZ: 6.27,
    axis: 'x',
    width: 0.89,
    height: 2.10,
    wallThick: 0.24,
    angleDeg: -36, // swung 36° south (+z) into Master Suite
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
  });

  // Master Bedroom South Bay & West Alcove Step (TRUE AutoCAD +880mm shift)
  addWall(6.90, 9.65, 8.13, 9.83, 0.0, 0.88);
  addWall(6.90, 9.65, 8.13, 9.83, 2.25, H);
  addWindow({ axis: 'x', p1: 6.90, p2: 8.13, fixed: 9.74, y0: 0.88, y1: 2.25, mullions: 2 });
  addWall(8.13, 9.65, 8.55, 10.39);                   // Corner step pier
  addWall(11.03, 10.15, 11.15, 10.39);                // SE return pier
  addWall(8.55, 10.15, 11.03, 10.39, 0.0, 0.48);
  addWall(8.55, 10.15, 11.03, 10.39, 2.35, H);
  // South bay alcove
  addWall(8.43, 10.15, 8.55, 10.91);
  addWall(11.03, 10.15, 11.15, 10.91);
  addWall(8.43, 10.79, 11.15, 10.91, 0.0, 0.48);
  addWall(8.43, 10.79, 11.15, 10.91, 2.35, H);
  addBoxBounds('wood_golden_teak', 8.55, 0.46, 10.15, 11.03, 0.50, 10.79, { radius: 0.004 });
  addWindow({ axis: 'x', p1: 8.55, p2: 11.03, fixed: 10.83, y0: 0.48, y1: 2.35, mullions: 2 });

  // =========================================================================
  // 7. KITCHEN (TRUE 2350mm wide: x: 1.42..3.77, z: 6.31..10.15) & SERVICE BALCONY
  // =========================================================================
  // North wall (z: 6.11..6.31): solid west x: 1.83..2.53 (entry wall covers 1.59..1.83)
  addWall(1.83, 6.11, 2.53, 6.31);
  // North Doorway (x: 2.53..3.77, z: 6.11..6.31, y: 0..2.12 — 1.24m wide into Foyer!)
  addWall(2.53, 6.11, 3.77, 6.31, 2.12, H);
  addBoxBounds('trim_teak', 2.51, 0.0, 6.10, 2.545, 2.13, 6.32, { radius: 0.002 });
  addBoxBounds('trim_teak', 3.755, 0.0, 6.10, 3.79, 2.13, 6.32, { radius: 0.002 });
  addBoxBounds('trim_teak', 2.51, 2.105, 6.10, 3.79, 2.14, 6.32, { radius: 0.002 });

  // Stepped West Walls
  addWall(1.88, 6.31, 2.12, 8.51);                    // Upper west stepped wall
  addWall(1.18, 8.51, 2.12, 8.75);                    // Stepped jog wall
  addWall(1.18, 8.75, 1.42, 10.39);                   // Lower west exterior wall

  // Kitchen / Dining East Shared Wall (x: 3.77..4.01) — FULL-HEIGHT 1.50m SLIDING DOORWAY (z: 7.41..8.91!)
  addWall(3.77, 6.11, 4.01, 7.41);
  addWall(3.77, 8.91, 4.01, 10.39);
  addWall(3.77, 7.41, 4.01, 8.91, 2.12, H);           // Top doorway lintel only (zero sill!)
  // Teak casing + black overhead sliding track + parked open wood-grid glass sliding leaf on north half (z: 7.43..8.18)
  addBoxBounds('trim_teak', 3.76, 0.0, 7.38, 4.02, 2.13, 7.425, { radius: 0.002 });
  addBoxBounds('trim_teak', 3.76, 0.0, 8.895, 4.02, 2.13, 8.94, { radius: 0.002 });
  addBoxBounds('trim_teak', 3.76, 2.105, 7.38, 4.02, 2.145, 8.94, { radius: 0.002 });
  addBoxBounds('metal_black', 3.85, 2.085, 7.42, 3.93, 2.115, 8.90, { radius: 0.001 });
  // One wood-grid sliding door leaf parked on north half (z: 7.43..8.18), south half wide open walk-through!
  batch.addBox('wood_golden_teak', 0.036, 2.08, 0.055, { pos: [3.89, 1.04, 7.458], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.036, 2.08, 0.055, { pos: [3.89, 1.04, 8.152], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.036, 0.065, 0.75, { pos: [3.89, 2.045, 7.805], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.036, 0.090, 0.75, { pos: [3.89, 0.050, 7.805], radius: 0.002 });
  for (const my of [0.55, 1.05, 1.55]) {
    batch.addBox('wood_golden_teak', 0.024, 0.020, 0.69, { pos: [3.89, my, 7.805], radius: 0.001 });
  }
  addFrostedPane('glass_clear', 0.008, 1.90, 0.64, [3.89, 1.06, 7.805]);

  // Kitchen South exterior wall (z: 10.15..10.39, window x: 2.00..3.10, y: 0.95..2.25)
  addWall(1.42, 10.15, 2.00, 10.39);
  addWall(3.10, 10.15, 3.77, 10.39);
  addWall(2.00, 10.15, 3.10, 10.39, 0.0, 0.95);
  addWall(2.00, 10.15, 3.10, 10.39, 2.25, H);
  addWindow({ axis: 'x', p1: 2.00, p2: 3.10, fixed: 10.27, y0: 0.95, y1: 2.25, mullions: 1 });

  // Dining / Service Balcony header + 3-track slim sliding glass partition at z = 8.91
  addWall(4.01, 8.85, 6.66, 8.97, 2.08, H);
  addBoxBounds('metal_black', 4.01, 2.04, 8.86, 6.66, 2.08, 8.96, { radius: 0.002 });
  addBoxBounds('metal_black', 4.01, 0.0, 8.86, 6.66, 0.025, 8.96, { radius: 0.001 });
  addWindow({ axis: 'x', p1: 4.01, p2: 4.90, fixed: 8.89, y0: 0.025, y1: 2.04, mullions: 1, frameMat: 'metal_black' });
  addWindow({ axis: 'x', p1: 5.77, p2: 6.66, fixed: 8.89, y0: 0.025, y1: 2.04, mullions: 1, frameMat: 'metal_black' });

  // Service Balcony South window wall (window x: 4.15..6.31, z = 10.27)
  addWall(4.01, 10.15, 4.15, 10.39);
  addWall(6.31, 10.15, 6.66, 10.39);
  addWall(4.15, 10.15, 6.31, 10.39, 0.0, 0.95);
  addWall(4.15, 10.15, 6.31, 10.39, 2.45, H);
  addWindow({ axis: 'x', p1: 4.15, p2: 6.31, fixed: 10.27, y0: 0.95, y1: 2.45, mullions: 2 });

  // =========================================================================
  // 8. CLEAN WOOD BASEBOARDS (trim_teak, h = 65mm)
  // =========================================================================
  // Living Room & Balcony shared west wall
  addBaseboard(3.01, -0.39, 3.01 + 0.015, 0.81);
  addBaseboard(3.01, 1.05, 3.01 + 0.015, 2.13);
  addBaseboard(3.01, 2.95, 3.01 + 0.015, 4.35);
  // Living Balcony north piers
  addBaseboard(3.01, -0.39, 3.34, -0.375);
  addBaseboard(6.26, -0.39, 6.66, -0.375);
  // Twin Balcony Structural Column Pier wraps (550×240, z: 0.81..1.05)
  addBaseboard(3.01, 0.796, 3.56, 0.81);
  addBaseboard(3.01, 1.05, 3.56, 1.064);
  addBaseboard(6.11, 0.796, 6.66, 0.81);
  addBaseboard(6.11, 1.05, 6.66, 1.064);
  // Living Room & Balcony east wall (flush plaster)
  addBaseboard(6.645, -0.39, 6.66, 0.81);
  addBaseboard(6.645, 1.05, 6.66, 4.42);
  // East corridor & wet bath baseboards
  addBaseboard(7.80, 4.40, 9.32, 4.415);
  addBaseboard(9.306, 4.40, 9.32, 5.20);
  addBaseboard(9.306, 5.20, 9.32, 6.15);
  addBaseboard(6.646, 6.15, 6.66, 6.92);    // Dry vanity end-wall outer west face
  addBaseboard(6.76, 6.906, 8.43, 6.92);    // Under dry vanity wall edge
  // Dining baseboards
  addBaseboard(4.01, 6.11, 4.025, 7.41);
  addBaseboard(6.645, 6.92, 6.66, 8.85);
  // Elder & Master key edge baseboards
  addBaseboard(6.90, 0.56, 7.55, 0.575);
  addBaseboard(9.60, 0.56, 10.27, 0.575);
  addBaseboard(7.80, 4.145, 10.27, 4.16);
  addBaseboard(6.90, 8.30, 8.43, 8.315);
  addBaseboard(6.90, 10.135, 8.13, 10.15);

  // Subtle recessed senior corridor night-light strip at (8.60, 0.20, 4.408)
  const nightMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcc82),
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive('senior_nightlight', nightMat, { day: 0.12, dusk: 0.9, night: 1.9 });
  }
  const nightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.022, 0.014), nightMat);
  nightStrip.position.set(8.60, 0.20, 4.408);
  nightStrip.castShadow = false;
  root.add(nightStrip);

  // =========================================================================
  // 9. HERO TOGGLEABLE CEILING (ctx.ceiling = ceilingGroup, non-overlapping!)
  // =========================================================================
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'CeilingGroup';
  root.add(ceilingGroup);

  const ceilBatch = new GeometryBatcher(ctx, { segments: 1 });
  const addCeilBox = (mat, x1, y1, z1, x2, y2, z2, radius = 0.002) => {
    ceilBatch.addBox(mat, x2 - x1, y2 - y1, z2 - z1, {
      pos: [(x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5],
      radius,
      segments: 1,
    });
  };
  const addWhiteCeil = (x1, z1, x2, z2) => addCeilBox('ceiling', x1, 2.72, z1, x2, 2.76, z2, 0.001);

  // --- Main Living Room Perimeter Wood-Plank Drop Soffit (z: 1.05..4.88, notched cleanly at Foyer x: 1.83..3.77, z: 4.55..6.11) ---
  addCeilBox('ceiling_teak', 3.01, 2.58, 1.05, 3.50, 2.75, 4.55);  // West band (meets foyer ceiling at z=4.55)
  addCeilBox('ceiling_teak', 6.16, 2.58, 1.05, 6.66, 2.75, 4.88);  // East band
  addCeilBox('ceiling_teak', 3.50, 2.58, 4.48, 3.77, 2.75, 4.55);  // South band west shoulder
  addCeilBox('ceiling_teak', 3.77, 2.58, 4.48, 6.16, 2.75, 4.88);  // South band main
  addCeilBox('ceiling_teak', 3.50, 2.58, 1.05, 6.16, 2.75, 1.25);  // North band flush with portal beam

  // Crisp inner cove lip (wood_golden_teak, h = 0.04m, y: 2.58..2.62) forming recessed trough
  const lipT = 0.025;
  addCeilBox('wood_golden_teak', 3.50 - lipT, 2.58, 1.25 - lipT, 6.16 + lipT, 2.62, 1.25, 0.001);
  addCeilBox('wood_golden_teak', 3.50 - lipT, 2.58, 4.48, 6.16 + lipT, 2.62, 4.48 + lipT, 0.001);
  addCeilBox('wood_golden_teak', 3.50 - lipT, 2.58, 1.25, 3.50, 2.62, 4.48, 0.001);
  addCeilBox('wood_golden_teak', 6.16, 2.58, 1.25, 6.16 + lipT, 2.62, 4.48, 0.001);

  // Upper White Recessed Center Ceiling (y: 2.73..2.77, x: 3.48..6.18, z: 1.23..4.50)
  addCeilBox('ceiling', 3.48, 2.73, 1.23, 6.18, 2.77, 4.50, 0.001);

  // 4 Continuous Glowing 3000K Indirect Cove LED Strips deeply tucked behind golden-teak lip
  const livingCoveMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e8,
    emissive: new THREE.Color(0xffd99e),
    emissiveIntensity: 0.40,
    roughness: 0.3,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive('living_cove', livingCoveMat, { day: 0.38, dusk: 1.25, night: 2.15 });
  }
  const addCoveStrip = (cx, cy, cz, w, d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), livingCoveMat);
    m.position.set(cx, cy, cz);
    m.castShadow = false;
    m.receiveShadow = false;
    ceilingGroup.add(m);
  };
  addCoveStrip(4.83, 2.642, 1.245, 2.64, 0.018); // North
  addCoveStrip(4.83, 2.642, 4.485, 2.64, 0.018); // South
  addCoveStrip(3.495, 2.642, 2.865, 0.018, 3.22); // West
  addCoveStrip(6.165, 2.642, 2.865, 0.018, 3.22); // East

  // Slim recessed linear AC diffuser slot inside living north soffit band
  addCeilBox('metal_black', 3.78, 2.576, 1.12, 5.88, 2.586, 1.18, 0.001);

  // --- Balcony Clean White Ceiling (z: -0.39..0.81, x: 3.01..6.66, y: 2.58..2.75) ---
  addCeilBox('ceiling', 3.01, 2.58, -0.39, 6.66, 2.75, 0.81, 0.001);
  // Concealed blind-box linear wash slot & LED strip along z = -0.32, y = 2.56
  addCeilBox('metal_black', 3.34, 2.574, -0.39, 6.26, 2.584, -0.30, 0.001);
  addCoveStrip(4.80, 2.56, -0.32, 2.90, 0.016);

  // Ultra-Slim Trimless Deep Anti-Glare Micro-Pinhole Downlights (r=20..22mm, completely flush)
  const downlightLensMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e3,
    emissive: new THREE.Color(0xffd79c),
    emissiveIntensity: 0.35,
    roughness: 0.28,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive('living_downlights', downlightLensMat, { day: 0.18, dusk: 0.95, night: 1.65 });
  }
  const addMicroPinhole = (dx, dy, dz, r = 0.022) => {
    ceilBatch.addCylinder('metal_black', r, r, 0.024, 16, { pos: [dx, dy + 0.011, dz], openEnded: true });
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.005, 14), downlightLensMat);
    lens.position.set(dx, dy + 0.017, dz);
    lens.castShadow = false;
    ceilingGroup.add(lens);
  };
  // 2 ultra-slim trimless black micro-pinholes in balcony ceiling
  for (const [bx, bz] of [
    [4.15, 0.25],
    [5.52, 0.25],
  ]) {
    addMicroPinhole(bx, 2.578, bz, 0.020);
  }
  // Subtle micro-pinholes in living recessed center ceiling
  for (const [lx, lz] of [
    [4.18, 1.85],
    [5.48, 1.85],
    [4.18, 3.65],
    [5.48, 3.65],
  ]) {
    addMicroPinhole(lx, 2.726, lz, 0.022);
  }
  // Trimless micro-pinholes over living-dining transition & east corridor
  for (const [tx, tz] of [
    [4.75, 5.38],
    [5.85, 5.38],
    [7.55, 5.18],
    [8.55, 5.18],
  ]) {
    addMicroPinhole(tx, 2.718, tz, 0.020);
  }
  // Concealed east corridor ceiling shadowline wash strip (along Elder south wall edge)
  addCoveStrip(7.98, 2.716, 4.435, 2.20, 0.014);

  // --- Foyer Wood-Plank Ceiling (TRUE x: 1.83..3.77, z: 4.55..6.11, y: 2.60..2.75) ---
  addCeilBox('ceiling_teak', 1.83, 2.60, 4.55, 3.77, 2.75, 6.11);
  // 2 flush trimless micro-pinholes ([2.42, 5.40], [3.22, 5.40], r = 0.020m) + concealed south edge cove strip
  for (const [fx, fz] of [
    [2.42, 5.40],
    [3.22, 5.40],
  ]) {
    addMicroPinhole(fx, 2.598, fz, 0.020);
  }
  addCoveStrip(2.80, 2.604, 6.08, 1.84, 0.014);

  // --- Clean Off-White Ceilings over rest of apartment (non-overlapping!) ---
  addWhiteCeil(0.00, 0.00, 2.77, 4.35);    // My Room
  addWhiteCeil(0.68, -0.80, 2.09, 0.00);   // My Room north bay
  addWhiteCeil(3.77, 4.88, 6.66, 6.11);    // South Living / Corridor transition
  addWhiteCeil(6.66, 4.42, 9.32, 6.15);    // East Corridor (1.73m wide mouth!)
  addWhiteCeil(6.76, 6.15, 8.43, 6.92);    // Open Dry Vanity
  addWhiteCeil(4.01, 6.11, 6.66, 8.91);    // Dining Room (2650mm wide!)
  addWhiteCeil(2.12, 6.31, 3.77, 8.75);    // Kitchen North
  addWhiteCeil(1.42, 8.75, 3.77, 10.15);   // Kitchen South (2350mm wide!)
  addWhiteCeil(4.01, 8.91, 6.66, 10.15);   // Service Balcony
  addWhiteCeil(6.90, 0.56, 10.27, 4.16);   // Elder Room
  addWhiteCeil(7.55, -0.02, 9.60, 0.56);   // Elder Room north bay
  addWhiteCeil(9.32, 4.40, 11.15, 6.15);   // Public Wet Bath
  addWhiteCeil(6.90, 7.08, 8.35, 8.15);    // Master Toilet
  addWhiteCeil(6.90, 8.30, 8.43, 9.65);    // Master West Alcove
  addWhiteCeil(8.43, 6.39, 11.15, 10.15);  // Master Main Suite
  addWhiteCeil(8.55, 10.15, 11.03, 10.83); // Master South bay

  ceilBatch.commit(ceilingGroup, 'homeCeiling');
  ctx.ceiling = ceilingGroup;

  // Commit main shell static batched geometry
  batch.commit(root, 'homeShell');

  // Register crisp 3D labels
  if (typeof ctx.addLabel === 'function') {
    const labels = [
      { id: 'living', text: '客厅 · 燕麦实木沙发与原木吊顶', position: [4.82, 2.08, 2.85] },
      { id: 'foyer', text: '玄关 1940×1520 · 齐平石砖与藤编鞋柜', position: [2.80, 1.98, 5.38] },
      { id: 'tvWall', text: '通顶原木满墙书架电视墙', position: [6.42, 1.85, 2.74] },
      { id: 'windowNook', text: '双柱垛阳光阳台 · 养花与阅读角', position: [4.82, 1.95, 0.22] },
      { id: 'corridorVanity', text: '走廊端景 · 灰湖蓝干区洗手台', position: [7.60, 1.92, 6.45] },
      { id: 'myroom', text: '我的房间 · 已定稿 V3.4', position: [1.38, 2.02, 2.15] },
    ];
    for (const lb of labels) ctx.addLabel(lb);
  }

  return root;
}
