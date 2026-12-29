import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

export function buildHomeShell(ctx) {
  const root = new THREE.Group();
  root.name = 'HomeShell';
  ctx.scene.add(root);

  const H = 2.75;
  const batch = new GeometryBatcher(ctx);

  // ---------- helpers ----------
  const addWallSegment = (x1, z1, x2, z2, y0 = 0, y1 = H, mat = 'wall_paint', thick = 0.24) => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1e-4) return;
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, cy = (y0 + y1) / 2;
    const h = y1 - y0;
    const ang = Math.atan2(dx, dz); // rotation around Y so box depth aligns with segment
    // Box: width = thick, height = h, depth = len
    batch.addBox(mat, thick, h, len, {
      pos: [cx, cy, cz],
      rot: [0, ang, 0],
      radius: 0.004
    });
  };

  const addFloor = (mat, x1, z1, x2, z2) => {
    const w = x2 - x1, d = z2 - z1;
    batch.addBox(mat, w, 0.04, d, {
      pos: [(x1 + x2) / 2, -0.02, (z1 + z2) / 2],
      radius: 0.002
    });
  };

  const addBaseboard = (x1, z1, x2, z2) => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1e-4) return;
    const ang = Math.atan2(dx, dz);
    batch.addBox('trim_teak', 0.02, 0.075, len, {
      pos: [(x1 + x2) / 2, 0.0375, (z1 + z2) / 2],
      rot: [0, ang, 0],
      radius: 0.003
    });
  };

  const addWindowFrame = (x1, z1, x2, z2, y0, y1, mullions = 2, glassMat = 'glass_clear') => {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const h = y1 - y0;
    const cy = (y0 + y1) / 2;
    // frame perimeter
    batch.addBox('wood_golden_teak', 0.06, 0.06, len, { pos: [cx, y0 + 0.03, cz], rot: [0, ang, 0], radius: 0.004 });
    batch.addBox('wood_golden_teak', 0.06, 0.06, len, { pos: [cx, y1 - 0.03, cz], rot: [0, ang, 0], radius: 0.004 });
    // vertical mullions
    for (let i = 0; i <= mullions; i++) {
      const t = i / mullions;
      const px = x1 + dx * t, pz = z1 + dz * t;
      batch.addBox('wood_golden_teak', 0.05, h, 0.05, { pos: [px, cy, pz], rot: [0, ang, 0], radius: 0.003 });
    }
    // glass pane
    batch.addBox(glassMat, 0.012, h - 0.12, len - 0.12, { pos: [cx, cy, cz], rot: [0, ang, 0], radius: 0.001 });
  };

  // ---------- FLOORS ----------
  // floor_teak zones
  addFloor('floor_teak', 0.00, 0.00, 2.77, 4.35);       // My Room
  addFloor('floor_teak', 2.77, 0.00, 6.90, 8.75);       // Living + Hall + Foyer + Dining
  addFloor('floor_teak', 0.54, 4.59, 3.13, 6.11);       // Foyer
  addFloor('floor_teak', 6.90, 0.66, 10.27, 4.26);      // Elder Room
  addFloor('floor_teak', 6.02, 7.65, 10.27, 10.15);     // Master Bedroom
  addFloor('floor_teak', 7.55, 6.49, 10.27, 7.65);      // Master Bedroom extension

  // tile_terrazzo zones
  addFloor('tile_terrazzo', 0.54, 6.11, 2.89, 10.15);   // Kitchen
  addFloor('tile_terrazzo', 3.13, 8.75, 5.78, 10.15);   // South Service Balcony
  addFloor('tile_terrazzo', 6.90, 4.50, 10.27, 6.25);   // Public Bath
  addFloor('tile_terrazzo', 6.02, 6.49, 7.55, 7.65);    // Master Bath

  // ---------- EXTERIOR WALLS ----------
  // My Room West
  addWallSegment(-0.24, -0.24, -0.24, 4.59, 0, H, 'wall_paint', 0.24);
  // My Room North (solid parts)
  addWallSegment(0.00, -0.12, 0.68, -0.12, 0, H, 'wall_paint', 0.24);
  addWallSegment(2.09, -0.12, 2.77, -0.12, 0, H, 'wall_paint', 0.24);
  // My Room North bay window opening lintel & sill
  addWallSegment(0.68, -0.12, 2.09, -0.12, 2.35, H, 'wall_paint', 0.24);
  addWallSegment(0.68, -0.12, 2.09, -0.12, 0, 0.50, 'wall_paint', 0.24);
  // Bay alcove My Room
  addWallSegment(0.68, -0.80, 0.68, 0.00, 0, H, 'wall_paint', 0.12);
  addWallSegment(2.09, -0.80, 2.09, 0.00, 0, H, 'wall_paint', 0.12);
  addWallSegment(0.68, -0.80, 2.09, -0.80, 2.35, H, 'wall_paint', 0.12);
  addWallSegment(0.68, -0.80, 2.09, -0.80, 0, 0.50, 'wall_paint', 0.12);
  // teak sill cap
  batch.addBox('wood_golden_teak', 1.41, 0.04, 0.80, { pos: [1.385, 0.52, -0.40], radius: 0.004 });
  // north window glass + mullions
  addWindowFrame(0.68, -0.78, 2.09, -0.78, 0.50, 2.35, 2, 'glass_clear');

  // Living Room North wall
  addWallSegment(2.77, -0.12, 3.55, -0.12, 0, H, 'wall_paint', 0.24);
  addWallSegment(6.15, -0.12, 6.90, -0.12, 0, H, 'wall_paint', 0.24);
  addWallSegment(3.55, -0.12, 6.15, -0.12, 2.45, H, 'wall_paint', 0.24);
  addWallSegment(3.55, -0.12, 6.15, -0.12, 0, 0.15, 'wall_paint', 0.24);
  addWindowFrame(3.55, -0.10, 6.15, -0.10, 0.15, 2.45, 3, 'glass_clear');
  // sheer curtains
  batch.addBox('fabric_linen_oat', 0.35, 2.30, 0.06, { pos: [3.72, 1.30, -0.02], radius: 0.01 });
  batch.addBox('fabric_linen_oat', 0.35, 2.30, 0.06, { pos: [5.98, 1.30, -0.02], radius: 0.01 });
  // rattan valance
  batch.addBox('rattan_weave', 2.60, 0.37, 0.08, { pos: [4.85, 2.265, -0.02], radius: 0.01 });

  // NE Bedroom North wall
  addWallSegment(6.90, 0.54, 7.55, 0.54, 0, H, 'wall_paint', 0.24);
  addWallSegment(9.60, 0.54, 10.27, 0.54, 0, H, 'wall_paint', 0.24);
  addWallSegment(7.55, 0.54, 9.60, 0.54, 2.35, H, 'wall_paint', 0.24);
  addWallSegment(7.55, 0.54, 9.60, 0.54, 0, 0.48, 'wall_paint', 0.24);
  // bay alcove NE
  addWallSegment(7.55, -0.04, 7.55, 0.66, 0, H, 'wall_paint', 0.12);
  addWallSegment(9.60, -0.04, 9.60, 0.66, 0, H, 'wall_paint', 0.12);
  addWallSegment(7.55, -0.04, 9.60, -0.04, 2.35, H, 'wall_paint', 0.12);
  addWallSegment(7.55, -0.04, 9.60, -0.04, 0, 0.48, 'wall_paint', 0.12);
  batch.addBox('wood_golden_teak', 2.05, 0.04, 0.70, { pos: [8.575, 0.50, 0.31], radius: 0.004 });
  addWindowFrame(7.55, -0.02, 9.60, -0.02, 0.48, 2.35, 2, 'glass_clear');

  // East Exterior Wall
  addWallSegment(10.39, 0.42, 10.39, 10.39, 0, H, 'wall_paint', 0.24);
  // small frosted high window in Public Bath
  addWallSegment(10.39, 5.45, 10.39, 6.05, 0, 1.55, 'wall_paint', 0.24);
  addWallSegment(10.39, 5.45, 10.39, 6.05, 2.25, H, 'wall_paint', 0.24);
  addWindowFrame(10.39, 5.45, 10.39, 6.05, 1.55, 2.25, 1, 'glass_fluted');

  // Master Bedroom South wall
  addWallSegment(5.78, 10.27, 7.67, 10.27, 0, H, 'wall_paint', 0.24);
  addWallSegment(10.15, 10.27, 10.27, 10.27, 0, H, 'wall_paint', 0.24);
  addWallSegment(7.67, 10.27, 10.15, 10.27, 2.35, H, 'wall_paint', 0.24);
  addWallSegment(7.67, 10.27, 10.15, 10.27, 0, 0.48, 'wall_paint', 0.24);
  // bay alcove Master
  addWallSegment(7.67, 10.15, 7.67, 10.85, 0, H, 'wall_paint', 0.12);
  addWallSegment(10.15, 10.15, 10.15, 10.85, 0, H, 'wall_paint', 0.12);
  addWallSegment(7.67, 10.85, 10.15, 10.85, 2.35, H, 'wall_paint', 0.12);
  addWallSegment(7.67, 10.85, 10.15, 10.85, 0, 0.48, 'wall_paint', 0.12);
  batch.addBox('wood_golden_teak', 2.48, 0.04, 0.70, { pos: [8.91, 0.50, 10.50], radius: 0.004 });
  addWindowFrame(7.67, 10.83, 10.15, 10.83, 0.48, 2.35, 2, 'glass_clear');

  // South Service Balcony South wall
  addWallSegment(3.13, 10.27, 3.30, 10.27, 0, H, 'wall_paint', 0.24);
  addWallSegment(5.60, 10.27, 5.78, 10.27, 0, H, 'wall_paint', 0.24);
  addWallSegment(3.30, 10.27, 5.60, 10.27, 2.45, H, 'wall_paint', 0.24);
  addWallSegment(3.30, 10.27, 5.60, 10.27, 0, 0.95, 'wall_paint', 0.24);
  addWindowFrame(3.30, 10.25, 5.60, 10.25, 0.95, 2.45, 2, 'glass_clear');

  // Kitchen South wall
  addWallSegment(0.30, 10.27, 1.35, 10.27, 0, H, 'wall_paint', 0.24);
  addWallSegment(2.55, 10.27, 3.13, 10.27, 0, H, 'wall_paint', 0.24);
  addWallSegment(1.35, 10.27, 2.55, 10.27, 2.25, H, 'wall_paint', 0.24);
  addWallSegment(1.35, 10.27, 2.55, 10.27, 0, 0.95, 'wall_paint', 0.24);
  addWindowFrame(1.35, 10.25, 2.55, 10.25, 0.95, 2.25, 1, 'glass_clear');

  // Kitchen West Exterior Wall
  addWallSegment(0.42, 5.87, 0.42, 10.39, 0, H, 'wall_paint', 0.24);

  // Foyer West Entry Wall
  addWallSegment(0.42, 4.35, 0.42, 4.95, 0, H, 'wall_paint', 0.24);
  addWallSegment(0.42, 5.90, 0.42, 6.11, 0, H, 'wall_paint', 0.24);
  addWallSegment(0.42, 4.95, 0.42, 5.90, 2.12, H, 'wall_paint', 0.24);
  // Entry door
  batch.addBox('wood_teak_brown', 0.06, 2.10, 0.93, { pos: [0.42, 1.05, 5.425], radius: 0.006 });
  batch.addCylinder('metal_brass', 0.02, 0.02, 0.14, 12, { pos: [0.48, 1.05, 5.80], rot: [0, 0, Math.PI / 2] });
  batch.addBox('trim_teak', 0.08, 0.02, 0.95, { pos: [0.42, 0.01, 5.425], radius: 0.002 });

  // ---------- INTERIOR WALLS ----------
  // My Room South Wall
  addWallSegment(0.00, 4.47, 3.01, 4.47, 0, H, 'wall_paint', 0.24);
  // My Room / Living Wall
  addWallSegment(2.89, 0.00, 2.89, 2.13, 0, H, 'wall_paint', 0.24);
  addWallSegment(2.89, 2.95, 2.89, 4.35, 0, H, 'wall_paint', 0.24);
  addWallSegment(2.89, 2.13, 2.89, 2.95, 2.08, H, 'wall_paint', 0.24);
  // door casing + leaf opened 40° into My Room
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [2.89, 1.05, 2.13], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [2.89, 1.05, 2.95], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 0.06, 0.82, { pos: [2.89, 2.08, 2.54], radius: 0.004 });
  // door leaf opened 40° into My Room (hinge at z=2.13)
  const leafAng = -Math.PI * 40 / 180;
  batch.addBox('wood_golden_teak', 0.04, 2.04, 0.80, {
    pos: [2.89 - Math.sin(leafAng) * 0.40, 1.02, 2.13 + Math.cos(leafAng) * 0.40],
    rot: [0, leafAng, 0], radius: 0.004
  });

  // Kitchen North Wall
  addWallSegment(0.54, 5.99, 1.95, 5.99, 0, H, 'wall_paint', 0.24);
  addWallSegment(2.80, 5.99, 3.13, 5.99, 0, H, 'wall_paint', 0.24);
  addWallSegment(1.95, 5.99, 2.80, 5.99, 2.08, H, 'wall_paint', 0.24);
  // kitchen door frame + fluted glass door slightly open
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [1.95, 1.05, 5.99], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [2.80, 1.05, 5.99], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 0.06, 0.85, { pos: [2.375, 2.08, 5.99], radius: 0.004 });
  const kAng = Math.PI * 15 / 180;
  batch.addBox('glass_fluted', 0.03, 2.00, 0.78, {
    pos: [1.95 + Math.sin(kAng) * 0.39, 1.02, 5.99 + Math.cos(kAng) * 0.39],
    rot: [0, kAng, 0], radius: 0.002
  });

  // Kitchen / Dining Wall
  addWallSegment(3.01, 6.11, 3.01, 10.15, 0, H, 'wall_paint', 0.24);

  // Dining / South Balcony Partition (3-track sliding glass)
  addWallSegment(3.13, 8.70, 5.78, 8.70, 2.08, H, 'wall_paint', 0.12);
  // track frame
  batch.addBox('wood_golden_teak', 2.65, 0.06, 0.10, { pos: [4.455, 2.05, 8.70], radius: 0.004 });
  batch.addBox('wood_golden_teak', 2.65, 0.04, 0.10, { pos: [4.455, 0.02, 8.70], radius: 0.004 });
  // 3 panels: west closed, center open (slid), east closed
  batch.addBox('glass_clear', 0.86, 1.98, 0.03, { pos: [3.60, 1.04, 8.68], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.86, 0.05, 0.05, { pos: [3.60, 2.02, 8.68], radius: 0.003 });
  batch.addBox('wood_golden_teak', 0.86, 0.05, 0.05, { pos: [3.60, 0.06, 8.68], radius: 0.003 });
  // center panel slid open (stacked behind west)
  batch.addBox('glass_clear', 0.86, 1.98, 0.03, { pos: [3.60, 1.04, 8.72], radius: 0.002 });
  // east panel closed
  batch.addBox('glass_clear', 0.86, 1.98, 0.03, { pos: [5.30, 1.04, 8.68], radius: 0.002 });
  batch.addBox('wood_golden_teak', 0.86, 0.05, 0.05, { pos: [5.30, 2.02, 8.68], radius: 0.003 });
  batch.addBox('wood_golden_teak', 0.86, 0.05, 0.05, { pos: [5.30, 0.06, 8.68], radius: 0.003 });

  // Living / Elder Room Wall
  addWallSegment(6.78, 0.00, 6.78, 3.30, 0, H, 'wall_paint', 0.24);
  addWallSegment(6.78, 4.12, 6.78, 4.50, 0, H, 'wall_paint', 0.24);
  addWallSegment(6.78, 3.30, 6.78, 4.12, 2.08, H, 'wall_paint', 0.24);
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [6.78, 1.05, 3.30], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [6.78, 1.05, 4.12], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 0.06, 0.82, { pos: [6.78, 2.08, 3.71], radius: 0.004 });
  const eAng = Math.PI * 35 / 180;
  batch.addBox('wood_golden_teak', 0.04, 2.04, 0.80, {
    pos: [6.78 + Math.sin(eAng) * 0.40, 1.02, 3.30 + Math.cos(eAng) * 0.40],
    rot: [0, eAng, 0], radius: 0.004
  });

  // Elder Room / Public Bath Wall
  addWallSegment(6.90, 4.38, 10.27, 4.38, 0, H, 'wall_paint', 0.24);

  // Public Bath Dry/Wet Partition
  addWallSegment(8.22, 4.50, 8.22, 5.15, 0, H, 'tile_subway_white', 0.08);
  addWallSegment(8.22, 5.95, 8.22, 6.25, 0, H, 'tile_subway_white', 0.08);
  addWallSegment(8.22, 5.15, 8.22, 5.95, 2.08, H, 'tile_subway_white', 0.08);
  batch.addBox('glass_fluted', 0.03, 2.00, 0.78, { pos: [8.22, 1.02, 5.55], radius: 0.002 });

  // Public Bath South Wall
  addWallSegment(6.90, 6.37, 7.58, 6.37, 0, H, 'wall_paint', 0.24);
  addWallSegment(8.40, 6.37, 10.27, 6.37, 0, H, 'wall_paint', 0.24);
  addWallSegment(7.58, 6.37, 8.40, 6.37, 2.08, H, 'wall_paint', 0.24);
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [7.58, 1.05, 6.37], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 2.10, 0.06, { pos: [8.40, 1.05, 6.37], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.06, 0.06, 0.82, { pos: [7.99, 2.08, 6.37], radius: 0.004 });
  const mAng = -Math.PI * 30 / 180;
  batch.addBox('wood_golden_teak', 0.04, 2.04, 0.80, {
    pos: [7.58 - Math.sin(mAng) * 0.40, 1.02, 6.37 + Math.cos(mAng) * 0.40],
    rot: [0, mAng, 0], radius: 0.004
  });

  // Dining / Master Suite West Wall
  addWallSegment(5.90, 6.49, 5.90, 10.15, 0, H, 'wall_paint', 0.24);

  // Master Bath Walls
  addWallSegment(6.02, 6.37, 7.55, 6.37, 0, H, 'wall_paint', 0.24);
  addWallSegment(7.50, 6.49, 7.50, 6.90, 0, H, 'wall_paint', 0.12);
  addWallSegment(7.50, 7.55, 7.50, 7.65, 0, H, 'wall_paint', 0.12);
  addWallSegment(7.50, 6.90, 7.50, 7.55, 2.05, H, 'wall_paint', 0.12);
  addWallSegment(6.02, 7.60, 7.55, 7.60, 0, H, 'wall_paint', 0.12);

  // ---------- BASEBOARDS ----------
  addBaseboard(2.77, 0.00, 2.77, 2.13);
  addBaseboard(2.77, 2.95, 2.77, 4.35);
  addBaseboard(3.01, 0.00, 6.66, 0.00);
  addBaseboard(6.66, 0.00, 6.66, 3.30);
  addBaseboard(6.66, 4.12, 6.66, 4.50);
  addBaseboard(3.13, 6.11, 3.13, 8.65);
  addBaseboard(3.13, 8.75, 5.78, 8.75);
  addBaseboard(0.54, 4.59, 0.54, 4.95);
  addBaseboard(0.54, 5.90, 0.54, 6.11);
  addBaseboard(0.54, 4.59, 3.13, 4.59);
  addBaseboard(6.90, 0.66, 10.27, 0.66);
  addBaseboard(6.90, 4.26, 10.27, 4.26);
  addBaseboard(6.02, 7.65, 10.27, 7.65);
  addBaseboard(6.02, 10.15, 10.27, 10.15);

  // ---------- SENIOR NIGHT-LIGHT STRIP ----------
  const nightMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  nightMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('senior_nightlight', nightMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const nightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 1.30), nightMat);
  nightStrip.position.set(6.88, 0.22, 4.55);
  nightStrip.castShadow = false;
  root.add(nightStrip);

  // ---------- CEILING GROUP ----------
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'CeilingGroup';
  root.add(ceilingGroup);

  // Aalto teak plank ceiling over Living + Hallway
  const teakCeil = new THREE.Mesh(
    new THREE.BoxGeometry(3.65, 0.09, 5.20),
    ctx.mat('ceiling_teak')
  );
  teakCeil.position.set(4.835, 2.705, 2.60);
  teakCeil.receiveShadow = true;
  ceilingGroup.add(teakCeil);

  // recessed warm cove strips along east & west edges of teak ceiling
  const coveMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  coveMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('cove_strip', coveMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const coveW = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 5.10), coveMat);
  coveW.position.set(3.05, 2.655, 2.60);
  coveW.castShadow = false;
  ceilingGroup.add(coveW);
  const coveE = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 5.10), coveMat);
  coveE.position.set(6.62, 2.655, 2.60);
  coveE.castShadow = false;
  ceilingGroup.add(coveE);

  // Off-white ceilings over other zones
  const addCeil = (x1, z1, x2, z2) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(x2 - x1, 0.05, z2 - z1),
      ctx.mat('ceiling')
    );
    m.position.set((x1 + x2) / 2, 2.735, (z1 + z2) / 2);
    m.receiveShadow = true;
    ceilingGroup.add(m);
  };
  addCeil(0.00, 0.00, 2.77, 4.35);       // My Room
  addCeil(3.01, 5.20, 6.66, 8.75);       // Dining
  addCeil(0.54, 6.11, 2.89, 10.15);      // Kitchen
  addCeil(6.90, 0.66, 10.27, 4.26);      // Elder Room
  addCeil(6.90, 4.50, 10.27, 6.25);      // Public Bath
  addCeil(6.02, 6.49, 7.55, 7.65);       // Master Bath
  addCeil(6.02, 7.65, 10.27, 10.15);     // Master Bedroom
  addCeil(7.55, 6.49, 10.27, 7.65);      // Master Bedroom ext
  addCeil(3.13, 8.75, 5.78, 10.15);      // South Balcony
  addCeil(0.54, 4.59, 3.13, 6.11);       // Entrance Foyer

  // Slim recessed linear AC vents (3685de78 aesthetic)
  const acMat = ctx.mat('metal_black');
  for (const [ax, az, aw, ad] of [
    [4.83, 0.35, 2.20, 0.08],
    [9.10, 6.72, 1.80, 0.08],
    [8.80, 0.88, 1.40, 0.08],
  ]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.025, ad), acMat);
    vent.position.set(ax, 2.68, az);
    ceilingGroup.add(vent);
  }

  ctx.ceiling = ceilingGroup;
  batch.commit(root, 'homeShell');

  // Room 3D labels
  if (typeof ctx.addLabel === 'function') {
    const labels = [
      { id: 'living', text: '客厅 · 柚木吊顶', position: [4.85, 2.05, 2.65] },
      { id: 'dining', text: '餐厅 · 餐边柜', position: [4.44, 2.05, 7.10] },
      { id: 'foyer', text: '入户玄关 · 换鞋凳', position: [2.05, 2.05, 5.35] },
      { id: 'kitchen', text: '灰湖蓝厨房', position: [1.72, 2.05, 8.20] },
      { id: 'balcony', text: '生活阳台', position: [4.45, 2.05, 9.45] },
      { id: 'master', text: '主卧套房', position: [8.65, 2.05, 8.35] },
      { id: 'elder', text: '老人房 · 50cm护膝床', position: [8.55, 2.05, 2.35] },
      { id: 'bath', text: '公卫 · 干湿分离', position: [8.35, 2.05, 5.35] },
    ];
    for (const lb of labels) ctx.addLabel(lb);
  }

  return root;
}
