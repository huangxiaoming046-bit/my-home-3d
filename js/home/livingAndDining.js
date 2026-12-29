import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

export function buildLivingAndDining(ctx) {
  const group = new THREE.Group();
  group.name = 'LivingAndDining';
  ctx.scene.add(group);

  const batch = new GeometryBatcher(ctx);

  // ============================================================
  // 1. LIVING ROOM
  // ============================================================

  // --- North Window Built-In Teak Planter Bench ---
  // Trough x:3.70..6.00, z:0.12..0.52, y:0..0.46
  // 4 legs y:0..0.24
  const legPositions = [
    [3.78, 0.12, 0.20], [5.92, 0.12, 0.20],
    [3.78, 0.12, 0.44], [5.92, 0.12, 0.44]
  ];
  for (const [lx, ly, lz] of legPositions) {
    batch.addBox('wood_golden_teak', 0.06, 0.24, 0.06, { pos: [lx, ly, lz], radius: 0.008 });
  }
  // Planter box y:0.24..0.46
  batch.addBox('wood_golden_teak', 2.30, 0.22, 0.40, { pos: [4.85, 0.35, 0.32], radius: 0.01 });
  // Soil fill
  batch.addBox('soil', 2.20, 0.04, 0.32, { pos: [4.85, 0.44, 0.32], radius: 0.005 });
  // 6 clusters of upright sword/broad leaves
  const leafClusters = [3.90, 4.28, 4.66, 5.04, 5.42, 5.80];
  for (let i = 0; i < leafClusters.length; i++) {
    const cx = leafClusters[i];
    const h = 0.60 + (i % 3) * 0.15;
    // central upright leaf
    batch.addBox('plant_leaf', 0.05, h, 0.02, { pos: [cx, 0.46 + h / 2, 0.32], radius: 0.008 });
    // angled side leaves
    batch.addBox('plant_leaf', 0.04, h * 0.85, 0.02, { pos: [cx - 0.06, 0.46 + h * 0.42, 0.32], rot: [0, 0, 0.35], radius: 0.008 });
    batch.addBox('plant_leaf', 0.04, h * 0.85, 0.02, { pos: [cx + 0.06, 0.46 + h * 0.42, 0.32], rot: [0, 0, -0.35], radius: 0.008 });
    batch.addBox('plant_leaf', 0.04, h * 0.75, 0.02, { pos: [cx, 0.46 + h * 0.37, 0.38], rot: [0.3, 0, 0], radius: 0.008 });
  }

  // --- NW Built-in Storage Cabinets ---
  // x:3.03..3.46, z:0.14..1.80, y:0..2.45
  // Main carcass
  batch.addBox('wood_golden_teak', 0.43, 2.45, 1.66, { pos: [3.245, 1.225, 0.97], radius: 0.01 });
  // Lower doors (2 vertical)
  batch.addBox('wood_golden_teak', 0.02, 0.88, 0.80, { pos: [3.46, 0.46, 0.56], radius: 0.006 });
  batch.addBox('wood_golden_teak', 0.02, 0.88, 0.80, { pos: [3.46, 0.46, 1.38], radius: 0.006 });
  // Upper doors
  batch.addBox('wood_golden_teak', 0.02, 0.88, 0.80, { pos: [3.46, 2.00, 0.56], radius: 0.006 });
  batch.addBox('wood_golden_teak', 0.02, 0.88, 0.80, { pos: [3.46, 2.00, 1.38], radius: 0.006 });
  // Middle open display niche y:0.90..1.55
  batch.addBox('wood_golden_teak', 0.40, 0.02, 1.60, { pos: [3.245, 0.90, 0.97], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.40, 0.02, 1.60, { pos: [3.245, 1.55, 0.97], radius: 0.004 });
  // Black recessed pulls
  batch.addBox('metal_black', 0.015, 0.12, 0.02, { pos: [3.47, 0.46, 0.94], radius: 0.003 });
  batch.addBox('metal_black', 0.015, 0.12, 0.02, { pos: [3.47, 0.46, 1.00], radius: 0.003 });
  batch.addBox('metal_black', 0.015, 0.12, 0.02, { pos: [3.47, 2.00, 0.94], radius: 0.003 });
  batch.addBox('metal_black', 0.015, 0.12, 0.02, { pos: [3.47, 2.00, 1.00], radius: 0.003 });
  // Books in niche
  batch.addBox('fabric_aalto_blue', 0.03, 0.24, 0.16, { pos: [3.30, 1.04, 0.35], radius: 0.004 });
  batch.addBox('ceramic_amber', 0.03, 0.22, 0.15, { pos: [3.30, 1.03, 0.53], radius: 0.004 });
  batch.addBox('fabric_linen_oat', 0.03, 0.26, 0.17, { pos: [3.30, 1.05, 0.72], radius: 0.004 });
  batch.addBox('fabric_aalto_blue', 0.03, 0.20, 0.14, { pos: [3.30, 1.02, 0.90], radius: 0.004 });
  // Ceramic vases
  batch.addCylinder('ceramic_white', 0.05, 0.06, 0.18, 16, { pos: [3.30, 1.01, 1.20] });
  batch.addCylinder('ceramic_white', 0.04, 0.05, 0.14, 16, { pos: [3.30, 0.99, 1.42] });

  // --- West Wall 3-Seat Modern Sofa ---
  // x:3.08..3.98, z:2.00..4.15, facing EAST
  // Legs h=0.14
  const sofaLegs = [
    [3.14, 0.07, 2.08], [3.14, 0.07, 4.07],
    [3.92, 0.07, 2.08], [3.92, 0.07, 4.07]
  ];
  for (const [lx, ly, lz] of sofaLegs) {
    batch.addCylinder('wood_teak_brown', 0.025, 0.03, 0.14, 12, { pos: [lx, ly, lz] });
  }
  // Base frame
  batch.addBox('fabric_misty_blue', 0.90, 0.14, 2.15, { pos: [3.53, 0.21, 3.075], radius: 0.02 });
  // 3 seat cushions (firm y=0.44 top)
  const seatZ = [2.42, 3.075, 3.73];
  for (const sz of seatZ) {
    batch.addBox('fabric_misty_blue', 0.78, 0.16, 0.62, { pos: [3.53, 0.36, sz], radius: 0.03 });
  }
  // 3 backrest cushions
  for (const sz of seatZ) {
    batch.addBox('fabric_misty_blue', 0.16, 0.42, 0.62, { pos: [3.16, 0.65, sz], radius: 0.03 });
  }
  // Thick boxed arms y:0.16..0.64
  batch.addBox('fabric_misty_blue', 0.90, 0.48, 0.14, { pos: [3.53, 0.40, 2.07], radius: 0.02 });
  batch.addBox('fabric_misty_blue', 0.90, 0.48, 0.14, { pos: [3.53, 0.40, 4.08], radius: 0.02 });
  // 3 throw pillows
  batch.addBox('fabric_aalto_blue', 0.10, 0.30, 0.30, { pos: [3.30, 0.62, 2.35], rot: [0, 0, 0.15], radius: 0.04 });
  batch.addBox('fabric_linen_oat', 0.10, 0.28, 0.28, { pos: [3.30, 0.60, 3.10], rot: [0, 0, -0.10], radius: 0.04 });
  batch.addBox('fabric_honey', 0.10, 0.30, 0.30, { pos: [3.30, 0.62, 3.80], rot: [0, 0, 0.12], radius: 0.04 });

  // --- Oatmeal Geometric Wool Rug ---
  // x:3.90..5.95, z:1.75..4.35, y:0.006
  batch.addBox('fabric_linen_oat', 2.05, 0.012, 2.60, { pos: [4.925, 0.006, 3.05], radius: 0.004 });
  // Subtle dark geometric line inlays
  batch.addBox('wood_teak_brown', 1.80, 0.004, 0.02, { pos: [4.925, 0.013, 2.40], radius: 0.002 });
  batch.addBox('wood_teak_brown', 1.80, 0.004, 0.02, { pos: [4.925, 0.013, 3.70], radius: 0.002 });
  batch.addBox('wood_teak_brown', 0.02, 0.004, 1.30, { pos: [4.30, 0.013, 3.05], radius: 0.002 });
  batch.addBox('wood_teak_brown', 0.02, 0.004, 1.30, { pos: [5.55, 0.013, 3.05], radius: 0.002 });

  // --- Aalto Clover / Rounded Nesting Coffee Table ---
  // Main table centered (4.72, 3.05), radius 0.39, y=0.44..0.465
  batch.addCylinder('wood_golden_teak', 0.39, 0.39, 0.025, 32, { pos: [4.72, 0.4525, 3.05] });
  // 4 curved L-legs (birch)
  const mainLegs = [
    [4.42, 0.22, 2.75], [5.02, 0.22, 2.75],
    [4.42, 0.22, 3.35], [5.02, 0.22, 3.35]
  ];
  for (const [lx, ly, lz] of mainLegs) {
    batch.addCylinder('wood_birch_light', 0.02, 0.02, 0.44, 12, { pos: [lx, ly, lz] });
  }
  // Nesting smaller table (4.96, 3.34), radius 0.26, y=0.37..0.39
  batch.addCylinder('wood_birch_light', 0.26, 0.26, 0.02, 32, { pos: [4.96, 0.38, 3.34] });
  const nestLegs = [
    [4.76, 0.185, 3.14], [5.16, 0.185, 3.14],
    [4.76, 0.185, 3.54], [5.16, 0.185, 3.54]
  ];
  for (const [lx, ly, lz] of nestLegs) {
    batch.addCylinder('wood_birch_light', 0.018, 0.018, 0.37, 12, { pos: [lx, ly, lz] });
  }
  // Tabletop props
  batch.addBox('fabric_navy', 0.22, 0.03, 0.28, { pos: [4.62, 0.48, 2.95], rot: [0, 0.2, 0], radius: 0.004 });
  batch.addCylinder('glass_clear', 0.035, 0.03, 0.10, 16, { pos: [4.85, 0.515, 3.15] });
  batch.addCylinder('glass_clear', 0.035, 0.03, 0.10, 16, { pos: [4.78, 0.515, 3.25] });
  batch.addCylinder('ceramic_white', 0.14, 0.14, 0.02, 24, { pos: [4.55, 0.475, 3.20] });

  // --- Aalto 400 Zebra-Stripe Bentwood Tank Armchair ---
  // Centered (5.22, 1.92), rotY=-2.35
  const zebraGroup = new THREE.Group();
  zebraGroup.position.set(5.22, 0, 1.92);
  zebraGroup.rotation.y = -2.35;
  // Seat cushion
  batch.addBox('fabric_zebra', 0.62, 0.14, 0.60, { pos: [5.22, 0.42, 1.92], rot: [0, -2.35, 0], radius: 0.04 });
  // Backrest
  batch.addBox('fabric_zebra', 0.60, 0.42, 0.14, { pos: [5.22, 0.68, 1.92], rot: [0, -2.35, 0], radius: 0.04 });
  // Bentwood loop armrests (left & right)
  batch.addBox('wood_birch_light', 0.06, 0.04, 0.70, { pos: [5.22, 0.62, 1.92], rot: [0, -2.35, 0], radius: 0.015 });
  // Armrest side loops
  batch.addBox('wood_birch_light', 0.04, 0.30, 0.04, { pos: [5.22, 0.48, 1.92], rot: [0, -2.35, 0], radius: 0.012 });
  // Legs
  batch.addCylinder('wood_birch_light', 0.02, 0.02, 0.35, 12, { pos: [5.22, 0.175, 1.92] });

  // --- Deep Sea Blue Lounge Chair ---
  // Centered (5.26, 4.05), rotY=-0.82
  batch.addBox('fabric_navy', 0.62, 0.14, 0.60, { pos: [5.26, 0.42, 4.05], rot: [0, -0.82, 0], radius: 0.03 });
  batch.addBox('fabric_navy', 0.60, 0.42, 0.14, { pos: [5.26, 0.68, 4.05], rot: [0, -0.82, 0], radius: 0.03 });
  batch.addBox('fabric_navy', 0.14, 0.30, 0.60, { pos: [5.26, 0.55, 4.05], rot: [0, -0.82, 0], radius: 0.02 });
  // Low teak legs
  batch.addCylinder('wood_teak_brown', 0.02, 0.025, 0.14, 12, { pos: [5.26, 0.07, 4.05] });

  // --- East Wall TV & Art Focal Wall ---
  // Floating media console x:6.26..6.64, z:1.45..4.25, y:0.20..0.52
  batch.addBox('wood_golden_teak', 0.38, 0.32, 2.80, { pos: [6.45, 0.36, 2.85], radius: 0.01 });
  // 4 handleless drawer fronts
  for (let i = 0; i < 4; i++) {
    const dz = 1.80 + i * 0.70;
    batch.addBox('wood_golden_teak', 0.02, 0.28, 0.66, { pos: [6.64, 0.36, dz], radius: 0.005 });
  }
  // Under-cabinet LED strip (emissive)
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  ledMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('media_led', ledMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const ledMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 2.70), ledMat);
  ledMesh.position.set(6.63, 0.19, 2.85);
  group.add(ledMesh);

  // 65" TV x=6.61, z:2.38..3.82, y:0.84..1.66
  batch.addBox('metal_black', 0.03, 0.82, 1.44, { pos: [6.61, 1.25, 3.10], radius: 0.005 });
  batch.addBox('screen_black', 0.01, 0.76, 1.38, { pos: [6.60, 1.25, 3.10], radius: 0.003 });

  // Large Minimalist Abstract Ink Canvas Painting
  // x=6.63, z:0.86..2.02, y:0.72..2.22
  batch.addBox('wood_teak_brown', 0.03, 1.50, 1.16, { pos: [6.63, 1.47, 1.44], radius: 0.005 });
  // Procedural canvas texture
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 640;
  const c2d = canvas.getContext('2d');
  c2d.fillStyle = '#f2ead8';
  c2d.fillRect(0, 0, 512, 640);
  c2d.strokeStyle = '#1a1a1a';
  c2d.lineWidth = 14;
  c2d.beginPath();
  c2d.moveTo(80, 120); c2d.lineTo(430, 180);
  c2d.stroke();
  c2d.lineWidth = 10;
  c2d.beginPath();
  c2d.moveTo(120, 320); c2d.lineTo(400, 300);
  c2d.stroke();
  c2d.lineWidth = 18;
  c2d.beginPath();
  c2d.moveTo(160, 480); c2d.lineTo(380, 520);
  c2d.stroke();
  c2d.fillStyle = '#1a1a1a';
  c2d.beginPath();
  c2d.arc(260, 400, 40, 0, Math.PI * 2);
  c2d.fill();
  const canvasTex = new THREE.CanvasTexture(canvas);
  const canvasMat = new THREE.MeshStandardMaterial({ map: canvasTex, roughness: 0.9 });
  const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 1.44), canvasMat);
  canvasMesh.position.set(6.615, 1.47, 1.44);
  canvasMesh.rotation.y = -Math.PI / 2;
  group.add(canvasMesh);

  // --- Living Room Signature Pendant Lamps ---
  // White Opal Glass Globe Pendant at (4.65, 2.08, 2.95)
  batch.addCylinder('metal_black', 0.008, 0.008, 0.58, 8, { pos: [4.65, 2.37, 2.95] });
  const globeMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  globeMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('globe_pendant', globeMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const globeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), globeMat);
  globeMesh.position.set(4.65, 2.08, 2.95);
  group.add(globeMesh);

  // Aalto Beehive Layered Pendant at (4.95, 2.15, 2.05)
  batch.addCylinder('metal_black', 0.008, 0.008, 0.51, 8, { pos: [4.95, 2.405, 2.05] });
  // 4 stacked tapered rings
  for (let i = 0; i < 4; i++) {
    const ry = 2.15 + i * 0.06;
    const r = 0.16 - i * 0.02;
    batch.addCylinder('ceramic_white', r, r * 0.9, 0.04, 24, { pos: [4.95, ry, 2.05] });
    batch.addCylinder('metal_brass', r * 0.85, r * 0.85, 0.015, 24, { pos: [4.95, ry + 0.03, 2.05] });
  }
  const beehiveMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  beehiveMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('beehive_pendant', beehiveMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const beehiveCore = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), beehiveMat);
  beehiveCore.position.set(4.95, 2.15, 2.05);
  group.add(beehiveCore);

  // ============================================================
  // 2. ENTRANCE FOYER
  // ============================================================

  // North Wall Shoe & Coat Cabinet x:1.15..2.95, z:4.61..4.99, y:0..2.50
  // Main carcass
  batch.addBox('wood_golden_teak', 1.80, 2.50, 0.38, { pos: [2.05, 1.25, 4.80], radius: 0.01 });
  // Bottom 0.18m open recess for slippers
  batch.addBox('wood_golden_teak', 1.80, 0.02, 0.36, { pos: [2.05, 0.18, 4.80], radius: 0.004 });
  // Middle recessed sitting bench x:1.85..2.42, y:0.44
  batch.addBox('wood_golden_teak', 0.57, 0.02, 0.36, { pos: [2.135, 0.44, 4.80], radius: 0.004 });
  // Padded seat cushion
  batch.addBox('fabric_linen_oat', 0.55, 0.06, 0.34, { pos: [2.135, 0.47, 4.80], radius: 0.02 });
  // Sturdy vertical teak grab-support divider
  batch.addBox('wood_golden_teak', 0.04, 0.90, 0.36, { pos: [1.83, 0.90, 4.80], radius: 0.008 });
  batch.addBox('wood_golden_teak', 0.04, 0.90, 0.36, { pos: [2.44, 0.90, 4.80], radius: 0.008 });
  // Warm LED niche y:0.95..1.65
  const foyerLedMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  foyerLedMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('foyer_led', foyerLedMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const foyerLed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.015, 0.02), foyerLedMat);
  foyerLed.position.set(2.135, 1.65, 4.62);
  group.add(foyerLed);
  // Small ceramic bowl for keys
  batch.addCylinder('ceramic_white', 0.08, 0.06, 0.05, 16, { pos: [2.00, 1.00, 4.80] });
  // Potted greenery
  batch.addCylinder('ceramic_amber', 0.06, 0.05, 0.10, 16, { pos: [2.30, 1.03, 4.80] });
  batch.addBox('plant_leaf', 0.10, 0.18, 0.10, { pos: [2.30, 1.17, 4.80], radius: 0.02 });

  // ============================================================
  // 3. DINING ROOM
  // ============================================================

  // Solid Golden Teak Dining Table x:3.96..4.92, z:6.35..7.85, y:0..0.75
  // Top y=0.72..0.75
  batch.addBox('wood_golden_teak', 0.96, 0.03, 1.50, { pos: [4.44, 0.735, 7.10], radius: 0.015 });
  // 4 tapered round legs
  const tableLegs = [
    [4.06, 0.36, 6.45], [4.82, 0.36, 6.45],
    [4.06, 0.36, 7.75], [4.82, 0.36, 7.75]
  ];
  for (const [lx, ly, lz] of tableLegs) {
    batch.addCylinder('wood_golden_teak', 0.03, 0.04, 0.72, 12, { pos: [lx, ly, lz] });
  }
  // Props: terracotta teapot, 2 ceramic cups, fruit bowl
  batch.addCylinder('metal_terracotta', 0.08, 0.10, 0.14, 16, { pos: [4.44, 0.82, 7.10] });
  batch.addCylinder('ceramic_white', 0.04, 0.035, 0.08, 16, { pos: [4.30, 0.79, 7.00] });
  batch.addCylinder('ceramic_white', 0.04, 0.035, 0.08, 16, { pos: [4.58, 0.79, 7.20] });
  batch.addCylinder('ceramic_amber', 0.14, 0.10, 0.08, 24, { pos: [4.44, 0.79, 7.40] });

  // 4 Modern Curved-Back Teak Dining Chairs
  const chairPositions = [
    [3.74, 6.78, Math.PI / 2], [3.74, 7.42, Math.PI / 2],
    [5.14, 6.78, -Math.PI / 2], [5.14, 7.42, -Math.PI / 2]
  ];
  for (const [cx, cz, ry] of chairPositions) {
    // Seat cushion y=0.45
    batch.addBox('fabric_linen_oat', 0.42, 0.06, 0.42, { pos: [cx, 0.45, cz], rot: [0, ry, 0], radius: 0.02 });
    // Seat frame
    batch.addBox('wood_golden_teak', 0.44, 0.04, 0.44, { pos: [cx, 0.41, cz], rot: [0, ry, 0], radius: 0.01 });
    // Curved backrest
    batch.addBox('wood_golden_teak', 0.42, 0.40, 0.04, { pos: [cx, 0.68, cz], rot: [0, ry, 0], radius: 0.015 });
    // 4 legs
    const legOffsets = [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]];
    for (const [ox, oz] of legOffsets) {
      const lx = cx + ox * Math.cos(ry) - oz * Math.sin(ry);
      const lz = cz + ox * Math.sin(ry) + oz * Math.cos(ry);
      batch.addCylinder('wood_golden_teak', 0.018, 0.022, 0.40, 12, { pos: [lx, 0.20, lz] });
    }
  }

  // Dining Aalto Beehive Pendant centered (4.44, 1.72, 7.10)
  batch.addCylinder('metal_black', 0.008, 0.008, 0.99, 8, { pos: [4.44, 2.215, 7.10] });
  for (let i = 0; i < 4; i++) {
    const ry = 1.72 + i * 0.06;
    const r = 0.18 - i * 0.022;
    batch.addCylinder('ceramic_white', r, r * 0.9, 0.04, 24, { pos: [4.44, ry, 7.10] });
    batch.addCylinder('metal_brass', r * 0.85, r * 0.85, 0.015, 24, { pos: [4.44, ry + 0.03, 7.10] });
  }
  const diningBeehiveMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc, emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.35, roughness: 0.4
  });
  diningBeehiveMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('dining_beehive', diningBeehiveMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const diningCore = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), diningBeehiveMat);
  diningCore.position.set(4.44, 1.72, 7.10);
  group.add(diningCore);

  // West Wall Easy-Reach Sideboard x:3.15..3.52, z:6.18..7.96
  // Base cabinet y:0..0.85
  batch.addBox('wood_golden_teak', 0.37, 0.85, 1.78, { pos: [3.335, 0.425, 7.07], radius: 0.01 });
  // Drawer fronts & easy-grip pulls
  for (let i = 0; i < 3; i++) {
    const dz = 6.48 + i * 0.59;
    batch.addBox('wood_golden_teak', 0.02, 0.34, 0.56, { pos: [3.52, 0.24, dz], radius: 0.005 });
    batch.addBox('wood_golden_teak', 0.02, 0.34, 0.56, { pos: [3.52, 0.62, dz], radius: 0.005 });
    batch.addBox('metal_black', 0.015, 0.018, 0.14, { pos: [3.54, 0.72, dz], radius: 0.003 });
  }
  // Backsplash niche (y 0.85..1.48) in lake-blue square tiles + warm LED strip
  batch.addBox('tile_lake_blue', 0.02, 0.63, 1.76, { pos: [3.16, 1.165, 7.07], radius: 0.002 });
  const sbLedMat = new THREE.MeshStandardMaterial({
    color: 0xfff3dc, emissive: new THREE.Color(0xffd088), emissiveIntensity: 0.45, roughness: 0.4,
  });
  if (ctx.addEmissive) ctx.addEmissive('sideboard_led', sbLedMat, { day: 0.2, dusk: 0.9, night: 1.7 });
  const sbLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 1.66), sbLedMat);
  sbLed.position.set(3.30, 1.47, 7.07);
  sbLed.castShadow = false;
  group.add(sbLed);

  // Sideboard countertop easy-reach props (kettle, mug tray, senior medicine/tea box)
  batch.addCylinder('plastic_white', 0.075, 0.085, 0.22, 16, { pos: [3.34, 0.96, 6.52] });
  batch.addBox('wood_birch_light', 0.22, 0.10, 0.28, { pos: [3.34, 0.90, 7.05], radius: 0.008 });
  batch.addBox('wood_teak_brown', 0.22, 0.018, 0.32, { pos: [3.34, 0.86, 7.58], radius: 0.004 });
  batch.addCylinder('ceramic_white', 0.038, 0.034, 0.09, 14, { pos: [3.34, 0.91, 7.48] });
  batch.addCylinder('ceramic_amber', 0.038, 0.034, 0.09, 14, { pos: [3.34, 0.91, 7.66] });

  // Upper open shelves (y 1.48..2.15)
  batch.addBox('wood_golden_teak', 0.28, 0.026, 1.78, { pos: [3.29, 1.49, 7.07], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.28, 0.026, 1.78, { pos: [3.29, 1.82, 7.07], radius: 0.004 });
  batch.addBox('wood_golden_teak', 0.28, 0.026, 1.78, { pos: [3.29, 2.15, 7.07], radius: 0.004 });
  batch.addCylinder('ceramic_white', 0.065, 0.055, 0.12, 14, { pos: [3.29, 1.56, 6.55] });
  batch.addCylinder('ceramic_amber', 0.055, 0.065, 0.16, 14, { pos: [3.29, 1.58, 7.30] });
  batch.addBox('rattan_weave', 0.22, 0.18, 0.32, { pos: [3.29, 1.92, 6.75], radius: 0.01 });

  // ============================================================
  // 4. SOUTH SERVICE BALCONY (x 3.13..5.78, z 8.75..10.15)
  // ============================================================
  // West Laundry Unit (x 3.15..3.85, z 8.92..10.10): front-load washer under teak counter
  batch.addBox('plastic_white', 0.60, 0.84, 0.60, { pos: [3.46, 0.42, 9.25], radius: 0.015 });
  batch.addCylinder('metal_black', 0.22, 0.22, 0.04, 24, { pos: [3.76, 0.46, 9.25], rot: [0, 0, Math.PI / 2] });
  batch.addCylinder('glass_clear', 0.17, 0.17, 0.05, 20, { pos: [3.77, 0.46, 9.25], rot: [0, 0, Math.PI / 2] });
  // Continuous teak laundry counter + side storage + upper wall cabinet
  batch.addBox('wood_golden_teak', 0.68, 0.04, 1.18, { pos: [3.50, 0.87, 9.51], radius: 0.006 });
  batch.addBox('wood_golden_teak', 0.64, 0.85, 0.46, { pos: [3.48, 0.425, 9.84], radius: 0.008 });
  batch.addBox('wood_golden_teak', 0.36, 0.80, 1.14, { pos: [3.33, 1.95, 9.51], radius: 0.008 });

  // East Utility & Gas Water Heater (x 5.22..5.76, z 8.95..9.62)
  batch.addBox('plastic_white', 0.20, 0.60, 0.38, { pos: [5.65, 1.68, 9.28], radius: 0.015 });
  batch.addCylinder('metal_stainless', 0.03, 0.03, 0.42, 12, { pos: [5.65, 2.18, 9.28] });
  batch.addBox('wood_golden_teak', 0.50, 0.85, 0.66, { pos: [5.50, 0.425, 9.28], radius: 0.008 });

  // Sunny Plant Corner + Terracotta Folding Chair (x 4.10..5.05, z 9.65..10.06)
  const balconyPlants = [
    { x: 4.18, z: 9.88, pot: 'ceramic_amber', r: 0.11, h: 0.24, foliageH: 0.52 },
    { x: 4.52, z: 9.94, pot: 'ceramic_white', r: 0.09, h: 0.20, foliageH: 0.36 },
    { x: 4.86, z: 9.88, pot: 'ceramic_amber', r: 0.10, h: 0.22, foliageH: 0.44 },
  ];
  for (const bp of balconyPlants) {
    batch.addCylinder(bp.pot, bp.r, bp.r * 0.8, bp.h, 16, { pos: [bp.x, bp.h / 2, bp.z] });
    batch.addSphere('plant_leaf', bp.r * 1.45, 10, 8, { pos: [bp.x, bp.h + bp.foliageH * 0.45, bp.z] });
  }
  // Cheerful terracotta folding balcony chair (tribute to dcfd5618)
  batch.addBox('metal_terracotta', 0.40, 0.025, 0.38, { pos: [4.45, 0.44, 9.35], rot: [0, 0.25, 0], radius: 0.006 });
  batch.addBox('metal_terracotta', 0.40, 0.34, 0.025, { pos: [4.40, 0.68, 9.54], rot: [-0.15, 0.25, 0], radius: 0.006 });
  for (const sx of [-0.17, 0.17]) {
    batch.addCylinder('metal_terracotta', 0.01, 0.01, 0.52, 8, { pos: [4.45 + sx, 0.24, 9.35], rot: [0.35, 0.25, 0] });
    batch.addCylinder('metal_terracotta', 0.01, 0.01, 0.52, 8, { pos: [4.45 + sx, 0.24, 9.35], rot: [-0.35, 0.25, 0] });
  }

  batch.commit(group, 'livingAndDining');
  return group;
}
