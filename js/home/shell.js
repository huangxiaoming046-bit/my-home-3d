import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

/**
 * 爱博三村 21 号 402 · V7 精确建筑骨架（方案 C3+C2 · 双柱垛阳光阳台 + 原木回字吊顶）
 * Coordinate system:
 *   Origin (0, 0, 0) = NW interior corner of My Room
 *   +x East (0..10.27m), +z South (0..10.15m), +y Up (0..2.75m)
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
        // Subtle recessed decorative trim frame on both faces
        const hDist = leafW - 0.11;
        const hx = hingeX + Math.sin(rad) * hDist;
        const hz = hingeZ + 0.018 + Math.cos(rad) * hDist;
        // Satin brass lever handle on both sides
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
  // 1. FLUSH ZERO-STEP FLOORS (y: -0.04..0.00, non-overlapping!)
  // =========================================================================
  // --- Teak Floors (`floor_teak`) ---
  addFloor('floor_teak', 0.00, 0.00, 2.77, 4.35);   // My Room
  addFloor('floor_teak', 2.77, 2.13, 3.01, 2.95);   // My Room doorway threshold
  addFloor('floor_teak', 1.45, 4.40, 2.85, 4.72);   // Under expanded foyer rattan shoe cabinet (1.40m!)
  addFloor('floor_teak', 3.01, -0.35, 6.66, 4.88);  // Continuous Living Room + Sunlit Balcony
  addFloor('floor_teak', 3.01, 4.88, 6.66, 4.95);   // Living south transition strip
  addFloor('floor_teak', 3.05, 4.95, 6.02, 6.00);   // Foyer-to-Living & west corridor
  addFloor('floor_teak', 6.02, 4.95, 8.35, 5.64);   // East Corridor wide approach (1.22m open mouth!)
  addFloor('floor_teak', 6.66, 4.42, 8.35, 4.95);   // Corridor in front of Elder & Wet Bath
  addFloor('floor_teak', 6.90, 4.26, 7.72, 4.50);   // Elder Room door threshold
  addFloor('floor_teak', 6.02, 5.64, 7.55, 6.33);   // Open Dry Vanity floor
  addFloor('floor_teak', 7.55, 5.64, 8.35, 6.45);   // Corridor south + Master entry threshold
  addFloor('floor_teak', 3.05, 6.00, 3.13, 6.11);   // Kitchen/Foyer NE corner strip
  addFloor('floor_teak', 3.13, 6.00, 5.78, 8.75);   // Dining Room
  addFloor('floor_teak', 2.89, 7.05, 3.13, 8.45);   // Kitchen East sliding doorway threshold
  addFloor('floor_teak', 5.78, 6.00, 6.02, 6.33);   // Beside dry vanity end-wall
  addFloor('floor_teak', 6.90, 0.66, 10.27, 4.26);  // Elder Room
  addFloor('floor_teak', 6.02, 7.65, 7.55, 9.65);   // Master West Alcove
  addFloor('floor_teak', 7.55, 6.45, 10.27, 10.15); // Master Main Suite
  addFloor('floor_teak', 7.45, 6.48, 7.55, 7.12);   // Master Toilet doorway threshold

  // --- Foyer Expanded 1.60m × 1.52m Flush Dust Zone (`tile_slate_gray`, exact PDF scale!) ---
  addFloor('tile_slate_gray', 1.45, 4.72, 3.05, 6.00);
  addFloor('tile_slate_gray', 1.25, 4.92, 1.45, 5.96); // Entry door threshold stone
  addFloor('tile_slate_gray', 1.45, 6.00, 3.05, 6.11); // Kitchen threshold apron
  // Brushed brass flush transition strip at x = 3.05 (15mm wide, 1mm proud)
  addBoxBounds('metal_brass', 3.0425, -0.001, 4.72, 3.0575, 0.002, 6.00, { radius: 0.0005, segments: 1 });
  // Slim brass edge at foyer-to-kitchen north opening
  addBoxBounds('metal_brass', 1.98, -0.001, 6.098, 2.92, 0.002, 6.112, { radius: 0.0005, segments: 1 });

  // --- Terrazzo Wet & Utility Floors (`tile_terrazzo`) ---
  addFloor('tile_terrazzo', 1.35, 6.11, 2.89, 8.55);  // Kitchen North
  addFloor('tile_terrazzo', 0.54, 8.55, 2.89, 10.15); // Kitchen South stepped
  addFloor('tile_terrazzo', 3.13, 8.75, 5.78, 10.15); // Service Balcony
  addFloor('tile_terrazzo', 8.35, 4.50, 10.27, 6.25); // Public Wet Bath
  addFloor('tile_terrazzo', 6.02, 6.48, 7.45, 7.65);  // Master Toilet

  // =========================================================================
  // 2. MY ROOM (0..2.77, 0..4.35) & SHARED WALL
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

  // My Room South wall & Expanded Foyer shoe cabinet alcove (exact PDF width 1.40m!)
  addWall(0.00, 4.35, 1.45, 4.59);                    // South solid wall
  addWall(1.45, 4.28, 2.85, 4.40);                    // Shoe-cabinet back wall (1.40m wide)
  addWall(2.85, 4.35, 3.01, 4.78);                    // Shoe-cabinet east end-pier

  // My Room / Living shared wall (x: 2.77..3.01, z: -0.55..4.35)
  addWall(2.77, -0.55, 3.01, 2.13);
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
  // 3. FOYER WEST ENTRY WALL (expanded x: 1.25..1.45, z: 4.59..6.11)
  // =========================================================================
  addWall(1.25, 4.59, 1.45, 4.92);                    // West short pier
  addWall(1.25, 5.96, 1.45, 6.11);                    // South short jamb
  addWall(1.25, 4.92, 1.45, 5.96, 2.12, H);           // Entry door lintel (1.04m generous entry!)
  // Entry door leaf, frosted sidelight, white casing & smart lock are built in foyerAndCorridor.js

  // =========================================================================
  // 4. LIVING ROOM NORTH ENCLOSED BALCONY (1.27m–1.37m deep) & PORTAL ARCHWAY
  // =========================================================================
  addWall(2.77, -0.55, 3.35, -0.35);                  // North west outer pier
  addWall(6.30, -0.55, 6.90, -0.35);                  // North east outer pier
  addWall(3.35, -0.55, 6.30, -0.35, 2.52, H);         // Top window header
  addWall(3.35, -0.55, 6.30, -0.35, 0.0, 0.08);       // Low window sill curb
  // Subtle misty stone window sill cap
  addBoxBounds('stone_misty_gray', 3.35, 0.075, -0.53, 6.30, 0.095, -0.33, { radius: 0.003 });

  // Wide floor-to-ceiling black-framed 3-pane picture window (x: 3.35..6.30, y: 0.08..2.52, z: -0.45)
  addWindow({
    axis: 'x',
    p1: 3.35,
    p2: 6.30,
    fixed: -0.45,
    y0: 0.08,
    y1: 2.52,
    mullions: 3,
    frameMat: 'metal_black',
    glassMat: 'glass_clear',
    depth: 0.062,
    frameW: 0.044,
  });

  // Hero Horizontal Dark-Walnut/Teak Venetians (38 tilted slats at z = -0.37!)
  // Recessed black headrail
  addBoxBounds('metal_black', 3.36, 2.485, -0.405, 6.29, 2.535, -0.335, { radius: 0.002 });
  // Slim bottom weighted wood rail
  addBoxBounds('wood_teak_brown', 3.38, 0.39, -0.396, 6.27, 0.415, -0.344, { radius: 0.003 });
  // 38 individual thin slats tilted 28° to cast daylight stripes
  const slatCount = 38;
  const slatY0 = 0.44;
  const slatY1 = 2.46;
  const slatPitch = (slatY1 - slatY0) / (slatCount - 1);
  const slatTilt = (28 * Math.PI) / 180;
  for (let i = 0; i < slatCount; i++) {
    const sy = slatY0 + i * slatPitch;
    batch.addBox('wood_teak_brown', 2.89, 0.0035, 0.052, {
      pos: [4.825, sy, -0.37],
      rot: [slatTilt, 0, 0],
      radius: 0.0008,
      segments: 1,
    });
  }
  // 4 slender vertical ladder cord pairs aligned cleanly with window rhythm
  for (const cx of [3.55, 4.333, 5.317, 6.10]) {
    addBoxBounds('fabric_linen_oat', cx - 0.003, 0.41, -0.396, cx + 0.003, 2.49, -0.392, { radius: 0.0005, segments: 1 });
    addBoxBounds('fabric_linen_oat', cx - 0.003, 0.41, -0.348, cx + 0.003, 2.49, -0.344, { radius: 0.0005, segments: 1 });
  }
  // Slim pull cord + walnut tassel + tilt wand on east end
  batch.addCylinder('fabric_linen_oat', 0.0022, 0.0022, 1.38, 8, { pos: [6.22, 1.80, -0.335] });
  batch.addCylinder('wood_teak_brown', 0.008, 0.011, 0.038, 10, { pos: [6.22, 1.10, -0.335] });
  batch.addCylinder('metal_black', 0.003, 0.003, 1.15, 8, { pos: [3.43, 1.91, -0.335] });

  // Concealed top pelmet warm LED strip along z = -0.30, y = 2.53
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
  pelmetLed.position.set(4.825, 2.53, -0.30);
  pelmetLed.castShadow = false;
  pelmetLed.receiveShadow = false;
  root.add(pelmetLed);

  // Twin Symmetrical Balcony Structural Column Piers (260mm thick, z: 0.92..1.18)
  addWall(3.01, 0.92, 3.47, 1.18, 0.0, H, 'wall_paint'); // West pier (460mm wide)
  addWall(6.20, 0.92, 6.66, 1.18, 0.0, H, 'wall_paint'); // East pier (460mm wide)
  // Overhead Balcony Portal Archway Beam (2.73m wide × 2.38m tall portal!)
  addWall(3.47, 0.92, 6.20, 1.18, 2.38, H, 'wall_paint');
  // Crisp 12mm wood/plaster reveal lip framing the portal inner archway
  addBoxBounds('trim_teak', 3.47, 0.0, 0.92, 3.482, 2.368, 1.18, { radius: 0.002 });
  addBoxBounds('trim_teak', 6.188, 0.0, 0.92, 6.20, 2.368, 1.18, { radius: 0.002 });
  addBoxBounds('trim_teak', 3.47, 2.368, 0.92, 6.20, 2.38, 1.18, { radius: 0.002 });

  // Outside Courtyard Green Backdrop (calm sunlit courtyard nature outside the north window)
  addBoxBounds('wall_microcement', 2.40, -0.05, -1.75, 7.20, 2.95, -1.62, { radius: 0.004, segments: 1 });
  addBoxBounds('tile_slate_gray', 2.60, -0.05, -1.62, 7.00, 0.02, -0.55, { radius: 0.002, segments: 1 });
  // Low stone planter trough & soil strip
  addBoxBounds('stone_misty_gray', 2.85, 0.02, -1.42, 6.80, 0.34, -0.96, { radius: 0.008 });
  addBoxBounds('soil', 2.92, 0.30, -1.36, 6.73, 0.35, -1.02, { radius: 0.003 });
  // 2 minimalist Japanese maple / bamboo foliage silhouettes
  const addCourtyardTree = (tx, tz, scaleH = 1.0, seed = 0) => {
    // 3 slender bamboo/maple stems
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
      // Delicate layered leaf tufts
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
  addCourtyardTree(3.92, -1.20, 1.05, 10);
  addCourtyardTree(5.68, -1.18, 0.96, 42);
  // Soft low ornamental grasses along courtyard trough
  for (let gx = 3.15; gx <= 6.50; gx += 0.34) {
    batch.addSphere('plant_leaf', 0.14, 8, 6, {
      pos: [gx, 0.48 + ((Math.round(gx * 10) % 3) * 0.05), -1.18],
      scale: [1.2, 0.85, 0.75],
    });
  }

  // =========================================================================
  // 5. LIVING ROOM EAST TV WALL — CLEAN PLASTER BEHIND FULL-WALL BOOKSHELF UNIT
  //    (ends at z = 4.42 for generous 1.22m corridor mouth!)
  // =========================================================================
  addWall(6.66, -0.55, 6.90, 4.42);                   // Solid East wall (balcony + living)
  // Concealed top shadowline trim lip & continuous warm LED wash strip (z: 1.24..4.36)
  addBoxBounds('metal_black', 6.592, 2.565, 1.18, 6.612, 2.585, 4.42, { radius: 0.001, segments: 1 });
  const tvWashMat = new THREE.MeshStandardMaterial({
    color: 0xfff3df,
    emissive: new THREE.Color(0xffd28d),
    emissiveIntensity: 0.65,
    roughness: 0.35,
  });
  if (typeof ctx.addEmissive === 'function') {
    ctx.addEmissive('tv_wall_wash', tvWashMat, { day: 0.65, dusk: 1.5, night: 2.4 });
  }
  const tvWashMesh = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 3.12), tvWashMat);
  tvWashMesh.position.set(6.615, 2.572, 2.80); // spans z: 1.24..4.36
  tvWashMesh.castShadow = false;
  tvWashMesh.receiveShadow = false;
  root.add(tvWashMesh);

  // =========================================================================
  // 6. ELDER ROOM, CORRIDOR DRY VANITY & EXACT V3 TWIN BATHS
  // =========================================================================
  // Elder Room (6.90..10.27, 0.66..4.26)
  addWall(6.90, 0.42, 7.55, 0.66);
  addWall(9.60, 0.42, 10.27, 0.66);
  addWall(7.55, 0.42, 9.60, 0.66, 2.35, H);
  addWall(7.55, 0.42, 9.60, 0.66, 0.0, 0.48);
  // North bay alcove
  addWall(7.43, -0.10, 7.55, 0.66);
  addWall(9.60, -0.10, 9.72, 0.66);
  addWall(7.43, -0.10, 9.72, 0.02, 0.0, 0.48);
  addWall(7.43, -0.10, 9.72, 0.02, 2.35, H);
  addBoxBounds('wood_golden_teak', 7.55, 0.46, 0.02, 9.60, 0.50, 0.66, { radius: 0.004 });
  addWindow({ axis: 'x', p1: 7.55, p2: 9.60, fixed: -0.02, y0: 0.48, y1: 2.35, mullions: 2 });

  // East outer wall (10.27..10.51, 0.42..10.39) with Public Wet Bath high frosted window
  addWall(10.27, 0.42, 10.51, 5.45);
  addWall(10.27, 6.05, 10.51, 10.39);
  addWall(10.27, 5.45, 10.51, 6.05, 0.0, 1.55);
  addWall(10.27, 5.45, 10.51, 6.05, 2.25, H);
  addWindow({ axis: 'z', p1: 5.45, p2: 6.05, fixed: 10.39, y0: 1.55, y1: 2.25, mullions: 1, glassMat: 'glass_fluted' });

  // Elder Room South wall: SOLID ONLY x: 7.72..10.27, leaving SW doorway x: 6.90..7.72!
  addWall(7.72, 4.26, 10.27, 4.50);
  addWall(6.90, 4.26, 7.72, 4.50, 2.10, H);           // Door lintel
  addSwingDoor({
    hingeX: 6.90,
    hingeZ: 4.38,
    axis: 'x',
    width: 0.82,
    height: 2.10,
    wallThick: 0.24,
    angleDeg: 45, // swung 45° north (-z) into Elder Room
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
  });

  // Public Wet Bath (8.35..10.27, 4.50..6.25)
  addWall(8.35, 5.28, 8.50, 6.25);                    // West solid wall
  addWall(8.35, 4.50, 8.50, 5.28, 2.10, H);           // Door lintel
  addSwingDoor({
    hingeX: 8.425,
    hingeZ: 4.50,
    axis: 'z',
    width: 0.78,
    height: 2.10,
    wallThick: 0.15,
    angleDeg: 18, // slightly open teak-framed frosted glass door
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
    glassLeaf: true,
  });
  addWall(8.35, 6.25, 10.27, 6.45);                   // South wall
  // Interior subway tile liners in Public Wet Bath
  addBoxBounds('tile_subway_white', 8.50, 0.0, 4.50, 10.27, 2.55, 4.515, { radius: 0.001, segments: 1 });
  addBoxBounds('tile_subway_white', 8.50, 0.0, 6.235, 10.27, 2.55, 6.25, { radius: 0.001, segments: 1 });
  addBoxBounds('tile_subway_white', 10.255, 0.0, 4.50, 10.27, 2.55, 5.45, { radius: 0.001, segments: 1 });
  addBoxBounds('tile_subway_white', 10.255, 0.0, 6.05, 10.27, 2.55, 6.25, { radius: 0.001, segments: 1 });

  // Corridor Open Dry Vanity End-Wall & Shared Back Wall (shifted to z: 5.64..6.38 so corridor mouth is a wide 1.22m!)
  addWall(6.02, 5.64, 6.12, 6.38, 0.0, 2.65, 'wall_paint');
  // Crisp teak trim cap framing the gallery end-wall edge
  addBoxBounds('trim_teak', 6.018, 0.0, 5.628, 6.122, 2.662, 5.644, { radius: 0.002 });
  addBoxBounds('trim_teak', 6.018, 2.648, 5.64, 6.122, 2.664, 6.382, { radius: 0.002 });
  // Shared back wall between Dry Vanity and Master Toilet
  addWall(6.02, 6.33, 7.55, 6.48);

  // Master Toilet (6.02..7.45, 6.48..7.65)
  addWall(5.78, 6.33, 6.02, 9.85);                    // West wall (shared Dining / Master)
  addWall(6.02, 7.53, 7.55, 7.68);                    // South wall
  addWall(7.42, 7.12, 7.55, 7.68);                    // East solid pier
  addWall(7.42, 6.48, 7.55, 7.12, 2.10, H);           // East doorway lintel into Master
  // Door casing for Master Toilet opening
  addBoxBounds('trim_teak', 7.405, 0.0, 6.48, 7.565, 2.11, 6.525, { radius: 0.002 });
  addBoxBounds('trim_teak', 7.405, 0.0, 7.08, 7.565, 2.11, 7.125, { radius: 0.002 });
  addBoxBounds('trim_teak', 7.405, 2.08, 6.48, 7.565, 2.125, 7.125, { radius: 0.002 });

  // Master Bedroom Entry Doorway (x: 7.55..8.35, z: 6.25..6.45, y: 0..2.10)
  addWall(7.55, 6.25, 8.35, 6.45, 2.10, H);
  addSwingDoor({
    hingeX: 8.35 - 0.80,
    hingeZ: 6.35,
    axis: 'x',
    width: 0.80,
    height: 2.10,
    wallThick: 0.20,
    angleDeg: -36, // swung 36° south (+z) into Master Suite
    mat: 'wood_golden_teak',
    casingMat: 'trim_teak',
  });

  // Master Bedroom South Bay & West Alcove Step
  addWall(6.02, 9.65, 7.25, 9.83, 0.0, 0.88);
  addWall(6.02, 9.65, 7.25, 9.83, 2.25, H);
  addWindow({ axis: 'x', p1: 6.02, p2: 7.25, fixed: 9.74, y0: 0.88, y1: 2.25, mullions: 2 });
  addWall(7.25, 9.65, 7.67, 10.39);                   // Corner step pier
  addWall(10.15, 10.15, 10.27, 10.39);                // SE return pier
  addWall(7.67, 10.15, 10.15, 10.39, 0.0, 0.48);
  addWall(7.67, 10.15, 10.15, 10.39, 2.35, H);
  // South bay alcove
  addWall(7.55, 10.15, 7.67, 10.91);
  addWall(10.15, 10.15, 10.27, 10.91);
  addWall(7.55, 10.79, 10.27, 10.91, 0.0, 0.48);
  addWall(7.55, 10.79, 10.27, 10.91, 2.35, H);
  addBoxBounds('wood_golden_teak', 7.67, 0.46, 10.15, 10.15, 0.50, 10.79, { radius: 0.004 });
  addWindow({ axis: 'x', p1: 7.67, p2: 10.15, fixed: 10.83, y0: 0.48, y1: 2.35, mullions: 2 });

  // =========================================================================
  // 7. KITCHEN (stepped west wall) & SERVICE BALCONY
  // =========================================================================
  addWall(1.15, 5.95, 1.35, 8.55);                    // Upper west wall
  addWall(0.30, 8.55, 1.35, 8.75);                    // Stepped jog wall
  addWall(0.30, 8.55, 0.54, 10.39);                   // Lower west exterior wall
  addWall(1.15, 5.95, 2.00, 6.11);                    // Kitchen north wall west segment
  // Kitchen North Opening (x: 2.00..2.92, z: 5.95..6.11, y: 0..2.12 — sliding glass door built in foyerAndCorridor.js)
  addWall(2.00, 5.95, 2.92, 6.11, 2.12, H);
  addBoxBounds('trim_teak', 1.98, 0.0, 5.94, 2.015, 2.13, 6.12, { radius: 0.002 });
  addBoxBounds('trim_teak', 2.905, 0.0, 5.94, 2.94, 2.13, 6.12, { radius: 0.002 });
  addBoxBounds('trim_teak', 1.98, 2.105, 5.94, 2.94, 2.14, 6.12, { radius: 0.002 });

  // Kitchen / Dining East wall — FULL-HEIGHT 1.40m SECOND DOORWAY (y: 0..2.12, zero sill!)
  addWall(2.89, 5.95, 3.13, 7.05);
  addWall(2.89, 8.45, 3.13, 10.39);
  addWall(2.89, 7.05, 3.13, 8.45, 2.12, H);           // Top doorway lintel only!
  // Crisp teak doorway casing + black overhead sliding track + 2-panel open wood-grid glass sliding doors
  addBoxBounds('trim_teak', 2.88, 0.0, 7.02, 3.14, 2.13, 7.065, { radius: 0.002 });
  addBoxBounds('trim_teak', 2.88, 0.0, 8.435, 3.14, 2.13, 8.48, { radius: 0.002 });
  addBoxBounds('trim_teak', 2.88, 2.105, 7.02, 3.14, 2.145, 8.48, { radius: 0.002 });
  addBoxBounds('metal_black', 2.97, 2.085, 7.06, 3.05, 2.115, 8.44, { radius: 0.001 });
  // One wood-grid sliding door leaf parked on north half (z: 7.07..7.78), south half wide open walk-through!
  batch.addBox('wood_golden_teak', 0.036, 2.08, 0.055, { pos: [3.01, 1.04, 7.10], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.036, 2.08, 0.055, { pos: [3.01, 1.04, 7.75], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.036, 0.065, 0.70, { pos: [3.01, 2.045, 7.425], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.036, 0.090, 0.70, { pos: [3.01, 0.050, 7.425], radius: 0.002 });
  for (const my of [0.55, 1.05, 1.55]) {
    batch.addBox('wood_golden_teak', 0.024, 0.020, 0.64, { pos: [3.01, my, 7.425], radius: 0.001 });
  }
  addFrostedPane('glass_clear', 0.008, 1.90, 0.60, [3.01, 1.06, 7.425]);

  // Kitchen South window wall
  addWall(0.30, 10.15, 1.30, 10.39);
  addWall(2.55, 10.15, 3.13, 10.39);
  addWall(1.30, 10.15, 2.55, 10.39, 0.0, 0.95);
  addWall(1.30, 10.15, 2.55, 10.39, 2.25, H);
  addWindow({ axis: 'x', p1: 1.30, p2: 2.55, fixed: 10.27, y0: 0.95, y1: 2.25, mullions: 1 });

  // Dining / Service Balcony header + 3-track slim sliding glass partition
  addWall(3.13, 8.69, 5.78, 8.81, 2.08, H);
  addBoxBounds('metal_black', 3.13, 2.04, 8.70, 5.78, 2.08, 8.80, { radius: 0.002 });
  addBoxBounds('metal_black', 3.13, 0.0, 8.70, 5.78, 0.025, 8.80, { radius: 0.001 });
  addWindow({ axis: 'x', p1: 3.13, p2: 4.02, fixed: 8.73, y0: 0.025, y1: 2.04, mullions: 1, frameMat: 'metal_black' });
  addWindow({ axis: 'x', p1: 4.89, p2: 5.78, fixed: 8.73, y0: 0.025, y1: 2.04, mullions: 1, frameMat: 'metal_black' });
  // Service Balcony South window wall
  addWall(3.13, 10.15, 3.30, 10.39);
  addWall(5.60, 10.15, 5.78, 10.39);
  addWall(3.30, 10.15, 5.60, 10.39, 0.0, 0.95);
  addWall(3.30, 10.15, 5.60, 10.39, 2.45, H);
  addWindow({ axis: 'x', p1: 3.30, p2: 5.60, fixed: 10.27, y0: 0.95, y1: 2.45, mullions: 2 });

  // =========================================================================
  // 8. CLEAN WOOD BASEBOARDS (trim_teak, h = 65mm)
  // =========================================================================
  // Living Room & Balcony shared west wall
  addBaseboard(3.01, -0.35, 3.01 + 0.015, 0.92);
  addBaseboard(3.01, 1.18, 3.01 + 0.015, 2.13);
  addBaseboard(3.01, 2.95, 3.01 + 0.015, 4.78);
  // Living Balcony north piers
  addBaseboard(3.01, -0.35, 3.35, -0.335);
  addBaseboard(6.30, -0.35, 6.66, -0.335);
  // Twin Balcony Structural Column Pier wraps (z: 0.92..1.18)
  addBaseboard(3.01, 0.906, 3.47, 0.92);
  addBaseboard(3.01, 1.18, 3.47, 1.194);
  addBaseboard(6.20, 0.906, 6.66, 0.92);
  addBaseboard(6.20, 1.18, 6.66, 1.194);
  // Living Room & Balcony east wall (flush plaster)
  addBaseboard(6.645, -0.35, 6.66, 0.92);
  addBaseboard(6.645, 1.18, 6.66, 4.42);
  // Living / East corridor baseboards
  addBaseboard(6.90, 4.50, 8.35, 4.515);
  addBaseboard(8.336, 4.50, 8.35, 5.28); // Public bath exterior face stop
  addBaseboard(8.336, 5.28, 8.35, 6.25);
  addBaseboard(6.006, 5.64, 6.02, 6.38);  // Dry vanity end-wall outer west face
  addBaseboard(6.02, 6.316, 7.55, 6.33);  // Under dry vanity wall edge
  // Dining baseboards
  addBaseboard(3.13, 6.11, 3.145, 7.10);
  addBaseboard(3.13, 8.35, 3.145, 8.70);
  addBaseboard(5.765, 6.33, 5.78, 8.70);
  // Elder & Master key edge baseboards
  addBaseboard(6.90, 0.66, 7.55, 0.675);
  addBaseboard(9.60, 0.66, 10.27, 0.675);
  addBaseboard(7.72, 4.245, 10.27, 4.26);
  addBaseboard(6.02, 7.68, 7.55, 7.695);
  addBaseboard(6.02, 10.135, 7.25, 10.15);

  // Subtle recessed senior corridor night-light strip along base of Elder south wall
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
  nightStrip.position.set(8.02, 0.20, 4.508);
  nightStrip.castShadow = false;
  root.add(nightStrip);

  // =========================================================================
  // 9. HERO TOGGLEABLE CEILING (ctx.ceiling = ceilingGroup)
  //    Hidden cleanly in overview (camera.y >= 3.05), shown inside rooms!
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

  // --- Main Living Room Perimeter Wood-Plank Drop Soffit (ceiling_teak, y: 2.58..2.75, south of portal z: 1.18..4.88) ---
  addCeilBox('ceiling_teak', 3.01, 2.58, 1.18, 3.50, 2.75, 4.88);  // West band
  addCeilBox('ceiling_teak', 6.16, 2.58, 1.18, 6.66, 2.75, 4.88);  // East band
  addCeilBox('ceiling_teak', 3.50, 2.58, 4.48, 6.16, 2.75, 4.88);  // South band (living/dining beam)
  addCeilBox('ceiling_teak', 3.50, 2.58, 1.18, 6.16, 2.75, 1.38);  // North soffit edge band flush with portal beam

  // Crisp inner cove lip (wood_golden_teak, h = 0.04m, y: 2.58..2.62) forming recessed trough
  const lipT = 0.025;
  addCeilBox('wood_golden_teak', 3.50 - lipT, 2.58, 1.38 - lipT, 6.16 + lipT, 2.62, 1.38, 0.001);
  addCeilBox('wood_golden_teak', 3.50 - lipT, 2.58, 4.48, 6.16 + lipT, 2.62, 4.48 + lipT, 0.001);
  addCeilBox('wood_golden_teak', 3.50 - lipT, 2.58, 1.38, 3.50, 2.62, 4.48, 0.001);
  addCeilBox('wood_golden_teak', 6.16, 2.58, 1.38, 6.16 + lipT, 2.62, 4.48, 0.001);

  // Upper White Recessed Center Ceiling (ceiling, y: 2.73..2.77, x: 3.48..6.18, z: 1.36..4.50)
  addCeilBox('ceiling', 3.48, 2.73, 1.36, 6.18, 2.77, 4.50, 0.001);

  // 4 Continuous Glowing 3000K Indirect Cove LED Strips deeply tucked behind golden-teak lip (见光不见灯)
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
  addCoveStrip(4.83, 2.642, 1.375, 2.64, 0.018); // North (deeply tucked behind wood lip)
  addCoveStrip(4.83, 2.642, 4.485, 2.64, 0.018); // South
  addCoveStrip(3.495, 2.642, 2.93, 0.018, 3.10); // West
  addCoveStrip(6.165, 2.642, 2.93, 0.018, 3.10); // East

  // Slim recessed linear AC diffuser slot inside living north soffit band
  addCeilBox('metal_black', 3.78, 2.576, 1.24, 5.88, 2.586, 1.30, 0.001);

  // --- Balcony Clean White Ceiling (z: -0.35..0.92, x: 3.01..6.66, y: 2.58..2.75) ---
  addCeilBox('ceiling', 3.01, 2.58, -0.35, 6.66, 2.75, 0.92, 0.001);
  // Concealed blind-box linear wash slot & LED strip along z = -0.28, y = 2.56
  addCeilBox('metal_black', 3.35, 2.574, -0.35, 6.30, 2.584, -0.26, 0.001);
  addCoveStrip(4.825, 2.56, -0.28, 2.90, 0.016);

  // Ultra-Slim Trimless Deep Anti-Glare Micro-Pinhole Downlights (r=20..22mm, completely flush, zero protruding trim!)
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
    // Deep matte-black recessed anti-glare cup flush with ceiling plane (no protruding bezel)
    ceilBatch.addCylinder('metal_black', r, r, 0.024, 16, { pos: [dx, dy + 0.011, dz], openEnded: true });
    // Tiny warm lens deeply recessed 16mm up inside baffle (invisible from side viewing angles!)
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.005, 14), downlightLensMat);
    lens.position.set(dx, dy + 0.017, dz);
    lens.castShadow = false;
    ceilingGroup.add(lens);
  };
  // 2 ultra-slim trimless black micro-pinholes in balcony ceiling
  for (const [bx, bz] of [
    [4.15, 0.36],
    [5.52, 0.36],
  ]) {
    addMicroPinhole(bx, 2.578, bz, 0.020);
  }
  // Subtle micro-pinholes in living recessed center ceiling
  for (const [lx, lz] of [
    [4.18, 1.92],
    [5.48, 1.92],
    [4.18, 3.68],
    [5.48, 3.68],
  ]) {
    addMicroPinhole(lx, 2.726, lz, 0.022);
  }
  // Subtle trimless micro-pinholes over living-dining transition & east corridor (replaces hanging PH5!)
  for (const [tx, tz] of [
    [4.55, 5.26],
    [5.65, 5.26],
    [7.12, 5.05],
    [7.92, 5.05],
  ]) {
    addMicroPinhole(tx, 2.718, tz, 0.020);
  }
  // Concealed east corridor ceiling shadowline wash strip (along Elder south wall edge)
  addCoveStrip(7.50, 2.716, 4.535, 1.56, 0.014);

  // --- Foyer Warm Wood-Plank Ceiling (expanded x: 1.45..3.52, z: 4.55..6.05) ---
  addCeilBox('ceiling_teak', 1.45, 2.60, 4.55, 3.52, 2.75, 6.05);
  // 2 ultra-slim trimless flush micro-pinholes + concealed south edge cove strip (no round drum light!)
  for (const [fx, fz] of [
    [2.05, 5.34],
    [2.95, 5.34],
  ]) {
    addMicroPinhole(fx, 2.598, fz, 0.020);
  }
  addCoveStrip(2.48, 2.604, 6.025, 1.92, 0.014);

  // --- Clean Off-White Ceilings over rest of apartment (non-overlapping) ---
  addWhiteCeil(0.00, 0.00, 2.77, 4.35);    // My Room
  addWhiteCeil(0.68, -0.80, 2.09, 0.00);   // My Room north bay
  addWhiteCeil(3.52, 4.88, 6.66, 6.05);    // South Living / Corridor transition
  addWhiteCeil(6.66, 4.50, 8.35, 5.55);    // East Corridor North
  addWhiteCeil(6.02, 5.55, 8.35, 6.33);    // Corridor Dry Vanity + East approach
  addWhiteCeil(3.13, 6.05, 5.78, 8.75);    // Dining Room
  addWhiteCeil(1.35, 6.11, 2.89, 8.55);    // Kitchen North
  addWhiteCeil(0.54, 8.55, 2.89, 10.15);   // Kitchen South
  addWhiteCeil(3.13, 8.75, 5.78, 10.15);   // Service Balcony
  addWhiteCeil(6.90, 0.66, 10.27, 4.26);   // Elder Room
  addWhiteCeil(8.35, 4.50, 10.27, 6.25);   // Public Wet Bath
  addWhiteCeil(6.02, 6.48, 7.45, 7.65);    // Master Toilet
  addWhiteCeil(6.02, 7.65, 7.55, 9.65);    // Master West Alcove
  addWhiteCeil(7.55, 6.45, 10.27, 10.15);  // Master Main Suite

  ceilBatch.commit(ceilingGroup, 'homeCeiling');
  ctx.ceiling = ceilingGroup;

  // Commit main shell static batched geometry
  batch.commit(root, 'homeShell');

  // Register crisp 3D labels
  if (typeof ctx.addLabel === 'function') {
    const labels = [
      { id: 'living', text: '客厅 · 燕麦实木沙发与原木吊顶', position: [4.82, 2.08, 2.90] },
      { id: 'foyer', text: '玄关 · 原木藤编换鞋与放菜驿站', position: [2.44, 1.98, 5.36] },
      { id: 'tvWall', text: '通顶原木满墙书架电视墙', position: [6.42, 1.85, 2.85] },
      { id: 'windowNook', text: '双柱垛阳光阳台 · 养花与阅读角', position: [4.82, 1.95, 0.35] },
      { id: 'corridorVanity', text: '走廊端景 · 灰湖蓝干区洗手台', position: [6.76, 1.92, 5.92] },
      { id: 'myroom', text: '我的房间 · 已定稿 V3.4', position: [1.38, 2.02, 2.15] },
    ];
    for (const lb of labels) ctx.addLabel(lb);
  }

  return root;
}
