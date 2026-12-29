import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

export function buildBathrooms(ctx) {
  const group = new THREE.Group();
  group.name = 'bathrooms';

  // ============================================================
  // 1. PUBLIC BATHROOM WALL TILING (tile_subway_white)
  // ============================================================
  const tileBatch = new GeometryBatcher(ctx);
  const T = 0.012; // tile thickness

  // North wall (z = 4.50) interior face at z = 4.51
  tileBatch.addBox('tile_subway_white', 3.36, 2.65, T, { pos: [8.58, 1.325, 4.51], grain: 'x' });
  // South wall (z = 6.25) interior face at z = 6.24
  tileBatch.addBox('tile_subway_white', 3.36, 2.65, T, { pos: [8.58, 1.325, 6.24], grain: 'x' });
  // East wall (x = 10.27) interior face at x = 10.26
  tileBatch.addBox('tile_subway_white', T, 2.65, 1.74, { pos: [10.26, 1.325, 5.375], grain: 'z' });
  // West wall segments (x = 6.90) leaving entrance z 4.55..6.20 open
  tileBatch.addBox('tile_subway_white', T, 2.65, 0.05, { pos: [6.91, 1.325, 4.525], grain: 'z' });
  tileBatch.addBox('tile_subway_white', T, 2.65, 0.05, { pos: [6.91, 1.325, 6.225], grain: 'z' });
  // Dry/wet partition wall (x = 8.22) with doorway z 5.15..5.95 open
  tileBatch.addBox('tile_subway_white', T, 2.65, 0.65, { pos: [8.22, 1.325, 4.825], grain: 'z' });
  tileBatch.addBox('tile_subway_white', T, 2.65, 0.30, { pos: [8.22, 1.325, 6.10], grain: 'z' });
  tileBatch.commit(group, 'publicBathTiling');

  // ============================================================
  // 2. PUBLIC BATH DRY VANITY ZONE
  // ============================================================
  const dryBatch = new GeometryBatcher(ctx);

  // Floating Golden Teak Vanity Drawer Unit (x 7.00..8.12, z 4.53..5.05, y 0.50..0.74)
  dryBatch.addBox('wood_golden_teak', 1.12, 0.24, 0.52, { pos: [7.56, 0.62, 4.79], radius: 0.008, grain: 'x' });
  // Two handleless drawer fronts (slight reveal)
  dryBatch.addBox('wood_golden_teak', 1.10, 0.105, 0.02, { pos: [7.56, 0.675, 5.055], radius: 0.004, grain: 'x' });
  dryBatch.addBox('wood_golden_teak', 1.10, 0.105, 0.02, { pos: [7.56, 0.565, 5.055], radius: 0.004, grain: 'x' });

  // Hero Cantilevered Misty Blue-Gray Stone Block Washbasin
  // Outer block x 7.04..8.06, z 4.53..5.03, y 0.74..0.92
  // Build as 4 walls + bottom around recessed basin interior x 7.18..7.92, z 4.62..4.94, y 0.78
  // Bottom slab
  dryBatch.addBox('stone_misty_gray', 1.02, 0.04, 0.50, { pos: [7.55, 0.76, 4.78], radius: 0.006, grain: 'x' });
  // North rim (z 4.53..4.62)
  dryBatch.addBox('stone_misty_gray', 1.02, 0.18, 0.09, { pos: [7.55, 0.83, 4.575], radius: 0.006, grain: 'x' });
  // South rim (z 4.94..5.03)
  dryBatch.addBox('stone_misty_gray', 1.02, 0.18, 0.09, { pos: [7.55, 0.83, 4.985], radius: 0.006, grain: 'x' });
  // West rim (x 7.04..7.18)
  dryBatch.addBox('stone_misty_gray', 0.14, 0.18, 0.32, { pos: [7.11, 0.83, 4.78], radius: 0.006, grain: 'z' });
  // East rim (x 7.92..8.06)
  dryBatch.addBox('stone_misty_gray', 0.14, 0.18, 0.32, { pos: [7.99, 0.83, 4.78], radius: 0.006, grain: 'z' });
  // Basin interior floor (slightly recessed)
  dryBatch.addBox('stone_misty_gray', 0.74, 0.02, 0.32, { pos: [7.55, 0.79, 4.78], radius: 0.004, grain: 'x' });
  // Stone backsplash (z 4.53..4.56, y 0.92..1.10)
  dryBatch.addBox('stone_misty_gray', 1.02, 0.18, 0.03, { pos: [7.55, 1.01, 4.545], radius: 0.004, grain: 'x' });

  // Matte Terracotta Wall-Mounted Faucet at x=7.55, y=1.01, z 4.56..4.76
  dryBatch.addCylinder('metal_terracotta', 0.018, 0.018, 0.06, 16, { pos: [7.55, 1.01, 4.59], rot: [Math.PI / 2, 0, 0] });
  dryBatch.addCylinder('metal_terracotta', 0.014, 0.014, 0.16, 16, { pos: [7.55, 1.01, 4.68], rot: [Math.PI / 2, 0, 0] });
  // Curved spout tip
  dryBatch.addCylinder('metal_terracotta', 0.012, 0.012, 0.05, 16, { pos: [7.55, 0.985, 4.76], rot: [0, 0, 0] });
  // Two minimalist lever handles
  dryBatch.addCylinder('metal_terracotta', 0.010, 0.010, 0.05, 12, { pos: [7.42, 1.01, 4.60], rot: [Math.PI / 2, 0, 0] });
  dryBatch.addBox('metal_terracotta', 0.06, 0.012, 0.012, { pos: [7.42, 1.01, 4.63], radius: 0.003, grain: 'x' });
  dryBatch.addCylinder('metal_terracotta', 0.010, 0.010, 0.05, 12, { pos: [7.68, 1.01, 4.60], rot: [Math.PI / 2, 0, 0] });
  dryBatch.addBox('metal_terracotta', 0.06, 0.012, 0.012, { pos: [7.68, 1.01, 4.63], radius: 0.003, grain: 'x' });

  // Dark amber soap dispenser & ceramic tray on counter
  dryBatch.addCylinder('ceramic_amber', 0.028, 0.032, 0.10, 16, { pos: [7.88, 0.97, 4.70] });
  dryBatch.addCylinder('ceramic_amber', 0.008, 0.008, 0.03, 12, { pos: [7.88, 1.03, 4.70] });
  dryBatch.addBox('ceramic_white', 0.16, 0.015, 0.10, { pos: [7.88, 0.925, 4.70], radius: 0.004, grain: 'x' });

  // Tall Slim Teak-Framed Vertical Mirror (x 7.28..7.82, y 1.16..2.06, z 4.54)
  dryBatch.addBox('wood_teak_brown', 0.56, 0.92, 0.03, { pos: [7.55, 1.61, 4.545], radius: 0.004, grain: 'y' });
  dryBatch.addBox('metal_chrome', 0.50, 0.86, 0.01, { pos: [7.55, 1.61, 4.565], radius: 0.002, grain: 'y' });

  // Easy-Reach Wall Towel Bar on east partition (x=8.15, z 4.70..5.05, y=1.05)
  dryBatch.addCylinder('metal_terracotta', 0.012, 0.012, 0.36, 12, { pos: [8.15, 1.05, 4.875], rot: [Math.PI / 2, 0, 0] });
  dryBatch.addCylinder('metal_terracotta', 0.010, 0.010, 0.04, 12, { pos: [8.15, 1.05, 4.70], rot: [0, 0, Math.PI / 2] });
  dryBatch.addCylinder('metal_terracotta', 0.010, 0.010, 0.04, 12, { pos: [8.15, 1.05, 5.05], rot: [0, 0, Math.PI / 2] });
  // Folded linen hand towel
  dryBatch.addBox('fabric_linen_oat', 0.04, 0.22, 0.18, { pos: [8.15, 0.94, 4.875], radius: 0.008, grain: 'y' });

  // Sculptural Concrete Pot + Slender Indoor Tree at (7.20, 5.95)
  dryBatch.addCylinder('stone_misty_gray', 0.14, 0.12, 0.34, 24, { pos: [7.20, 0.17, 5.95] });
  dryBatch.addCylinder('soil', 0.12, 0.12, 0.02, 20, { pos: [7.20, 0.34, 5.95] });
  // Slender branching stems
  dryBatch.addCylinder('wood_teak_brown', 0.012, 0.016, 0.90, 10, { pos: [7.20, 0.80, 5.95] });
  dryBatch.addCylinder('wood_teak_brown', 0.008, 0.010, 0.55, 8, { pos: [7.28, 1.15, 5.98], rot: [0, 0, -0.35] });
  dryBatch.addCylinder('wood_teak_brown', 0.008, 0.010, 0.50, 8, { pos: [7.12, 1.10, 5.92], rot: [0, 0, 0.30] });
  dryBatch.addCylinder('wood_teak_brown', 0.006, 0.008, 0.40, 8, { pos: [7.22, 1.35, 5.90], rot: [0.25, 0, 0] });
  // Airy foliage clusters
  dryBatch.addSphere('plant_leaf', 0.14, 12, 10, { pos: [7.30, 1.42, 5.98] });
  dryBatch.addSphere('plant_leaf', 0.12, 12, 10, { pos: [7.10, 1.38, 5.92] });
  dryBatch.addSphere('plant_leaf', 0.13, 12, 10, { pos: [7.22, 1.58, 5.90] });
  dryBatch.addSphere('plant_leaf', 0.10, 10, 8, { pos: [7.26, 1.25, 6.02] });
  dryBatch.addSphere('plant_leaf', 0.09, 10, 8, { pos: [7.14, 1.20, 5.88] });

  dryBatch.commit(group, 'publicBathDry');

  // Vanity glow bar (emissive)
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.4
  });
  glowMat.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('vanity_glow', glowMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  const glowBar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.03, 0.04), glowMat);
  glowBar.position.set(7.55, 2.10, 4.56);
  group.add(glowBar);

  // ============================================================
  // 3. PUBLIC BATH WET ZONE (x 8.26..10.27, z 4.50..6.25)
  // ============================================================
  const wetBatch = new GeometryBatcher(ctx);

  // Frosted Glass Partition Door at x=8.22, z 5.15..5.95, y 0..2.08 (slightly ajar)
  wetBatch.addBox('wood_teak_brown', 0.04, 2.08, 0.04, { pos: [8.22, 1.04, 5.15], radius: 0.004, grain: 'y' });
  wetBatch.addBox('wood_teak_brown', 0.04, 2.08, 0.04, { pos: [8.22, 1.04, 5.95], radius: 0.004, grain: 'y' });
  wetBatch.addBox('wood_teak_brown', 0.04, 0.04, 0.80, { pos: [8.22, 2.06, 5.55], radius: 0.004, grain: 'z' });
  wetBatch.addBox('wood_teak_brown', 0.04, 0.04, 0.80, { pos: [8.22, 0.02, 5.55], radius: 0.004, grain: 'z' });
  // Door panel (slightly ajar - rotated)
  wetBatch.addBox('wood_teak_brown', 0.03, 2.00, 0.76, { pos: [8.26, 1.04, 5.55], rot: [0, 0.18, 0], radius: 0.004, grain: 'y' });
  wetBatch.addBox('glass_fluted', 0.015, 1.90, 0.68, { pos: [8.26, 1.04, 5.55], rot: [0, 0.18, 0], radius: 0.002, grain: 'y' });
  // Door handle
  wetBatch.addCylinder('metal_black', 0.010, 0.010, 0.14, 12, { pos: [8.30, 1.05, 5.90], rot: [0, 0, 0] });

  // Modern One-Piece Ceramic Toilet (x 9.52..10.22, z 4.68..5.16)
  // Tank
  wetBatch.addBox('ceramic_white', 0.30, 0.42, 0.18, { pos: [10.07, 0.62, 4.77], radius: 0.02, grain: 'x' });
  // Bowl base
  wetBatch.addBox('ceramic_white', 0.36, 0.36, 0.44, { pos: [9.87, 0.20, 4.92], radius: 0.04, grain: 'z' });
  // Bowl upper
  wetBatch.addBox('ceramic_white', 0.34, 0.10, 0.42, { pos: [9.87, 0.40, 4.92], radius: 0.03, grain: 'z' });
  // Closed seat lid at y=0.43
  wetBatch.addBox('ceramic_white', 0.34, 0.03, 0.42, { pos: [9.87, 0.445, 4.92], radius: 0.015, grain: 'z' });

  // L-Shaped Senior Safety Grab Bar beside Toilet (metal_brass)
  // Horizontal on North wall (z=4.56, y=0.72, x 9.48..10.10)
  wetBatch.addCylinder('metal_brass', 0.016, 0.016, 0.62, 16, { pos: [9.79, 0.72, 4.56], rot: [0, 0, Math.PI / 2] });
  wetBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [9.48, 0.72, 4.58], rot: [Math.PI / 2, 0, 0] });
  wetBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [10.10, 0.72, 4.58], rot: [Math.PI / 2, 0, 0] });
  // Vertical grip (y 0.72..1.08) at x=10.10
  wetBatch.addCylinder('metal_brass', 0.016, 0.016, 0.36, 16, { pos: [10.10, 0.90, 4.56] });
  wetBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [10.10, 1.08, 4.58], rot: [Math.PI / 2, 0, 0] });

  // Glass Shower Enclosure (x 8.85..10.24, z 5.26..6.23)
  // Clear tempered glass screens (castShadow=false handled via material)
  // North screen along z=5.26 (x 8.85..10.24)
  wetBatch.addBox('glass_clear', 1.39, 2.00, 0.012, { pos: [9.545, 1.00, 5.26], radius: 0.002, grain: 'x' });
  // West screen along x=8.85 (z 5.26..5.32 and 5.96..6.23, entry opening 5.32..5.96)
  wetBatch.addBox('glass_clear', 0.012, 2.00, 0.06, { pos: [8.85, 1.00, 5.29], radius: 0.002, grain: 'z' });
  wetBatch.addBox('glass_clear', 0.012, 2.00, 0.27, { pos: [8.85, 1.00, 6.095], radius: 0.002, grain: 'z' });
  // Slim metal_black top stabilizer bar
  wetBatch.addBox('metal_black', 1.39, 0.03, 0.03, { pos: [9.545, 2.02, 5.26], radius: 0.004, grain: 'x' });
  wetBatch.addBox('metal_black', 0.03, 0.03, 0.97, { pos: [8.85, 2.02, 5.745], radius: 0.004, grain: 'z' });
  // Vertical channels
  wetBatch.addBox('metal_black', 0.03, 2.00, 0.03, { pos: [8.85, 1.00, 5.26], radius: 0.004, grain: 'y' });
  wetBatch.addBox('metal_black', 0.03, 2.00, 0.03, { pos: [10.24, 1.00, 5.26], radius: 0.004, grain: 'y' });
  wetBatch.addBox('metal_black', 0.03, 2.00, 0.03, { pos: [8.85, 1.00, 6.23], radius: 0.004, grain: 'y' });

  // Recessed shower floor pan (stone_misty_gray, flush zero-step)
  wetBatch.addBox('stone_misty_gray', 1.39, 0.02, 0.97, { pos: [9.545, 0.01, 5.745], radius: 0.004, grain: 'x' });
  // Stainless linear drain
  wetBatch.addBox('metal_stainless', 0.60, 0.015, 0.06, { pos: [9.545, 0.022, 6.18], radius: 0.003, grain: 'x' });

  // Wall-Mounted Folding Solid-Teak Shower Bench (South wall, x 9.45..10.10, z 5.88..6.20, y 0.44..0.48)
  // Slatted seat
  for (let i = 0; i < 5; i++) {
    wetBatch.addBox('wood_golden_teak', 0.65, 0.04, 0.055, { pos: [9.775, 0.46, 5.90 + i * 0.065], radius: 0.006, grain: 'x' });
  }
  // Folding brackets (metal_black)
  wetBatch.addBox('metal_black', 0.04, 0.04, 0.30, { pos: [9.50, 0.42, 6.04], radius: 0.004, grain: 'z' });
  wetBatch.addBox('metal_black', 0.04, 0.04, 0.30, { pos: [10.05, 0.42, 6.04], radius: 0.004, grain: 'z' });
  wetBatch.addBox('metal_black', 0.04, 0.20, 0.04, { pos: [9.50, 0.34, 6.18], radius: 0.004, grain: 'y' });
  wetBatch.addBox('metal_black', 0.04, 0.20, 0.04, { pos: [10.05, 0.34, 6.18], radius: 0.004, grain: 'y' });

  // Brushed Brass Shower Grab Bar (East wall, x=10.20, z 5.42..6.04, y=0.88)
  wetBatch.addCylinder('metal_brass', 0.016, 0.016, 0.62, 16, { pos: [10.20, 0.88, 5.73], rot: [Math.PI / 2, 0, 0] });
  wetBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [10.22, 0.88, 5.42], rot: [0, 0, Math.PI / 2] });
  wetBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [10.22, 0.88, 6.04], rot: [0, 0, Math.PI / 2] });

  // Rain Shower Column + Recessed Wall Niche
  // Overhead rain shower (y=2.12) on East wall
  wetBatch.addCylinder('metal_black', 0.012, 0.012, 0.30, 12, { pos: [10.18, 2.12, 5.72], rot: [0, 0, Math.PI / 2] });
  wetBatch.addCylinder('metal_black', 0.14, 0.14, 0.02, 24, { pos: [10.02, 2.12, 5.72] });
  // Handheld wand
  wetBatch.addCylinder('metal_black', 0.010, 0.010, 0.20, 12, { pos: [10.18, 1.55, 5.72] });
  wetBatch.addCylinder('metal_black', 0.020, 0.020, 0.08, 12, { pos: [10.18, 1.42, 5.72], rot: [0.3, 0, 0] });
  // Mixer valve
  wetBatch.addCylinder('metal_black', 0.030, 0.030, 0.04, 16, { pos: [10.18, 1.15, 5.72], rot: [0, 0, Math.PI / 2] });

  // Illuminated stone wall niche (y 1.08..1.38) on East wall
  wetBatch.addBox('stone_misty_gray', 0.06, 0.30, 0.50, { pos: [10.22, 1.23, 5.72], radius: 0.004, grain: 'z' });
  // Shampoo bottles
  wetBatch.addCylinder('ceramic_amber', 0.030, 0.030, 0.14, 16, { pos: [10.18, 1.15, 5.60] });
  wetBatch.addCylinder('ceramic_white', 0.028, 0.028, 0.12, 16, { pos: [10.18, 1.14, 5.72] });
  wetBatch.addCylinder('ceramic_amber', 0.026, 0.026, 0.10, 16, { pos: [10.18, 1.13, 5.84] });

  wetBatch.commit(group, 'publicBathWet');

  // ============================================================
  // 4. MASTER EN-SUITE BATHROOM (x 6.02..7.55, z 6.49..7.65)
  // ============================================================
  const masterBatch = new GeometryBatcher(ctx);

  // Wall tiling (tile_subway_white) along North (z=6.50), West (x=6.03), South (z=7.54)
  masterBatch.addBox('tile_subway_white', 1.53, 2.65, T, { pos: [6.785, 1.325, 6.50], grain: 'x' });
  masterBatch.addBox('tile_subway_white', T, 2.65, 1.16, { pos: [6.03, 1.325, 7.07], grain: 'z' });
  masterBatch.addBox('tile_subway_white', 1.53, 2.65, T, { pos: [6.785, 1.325, 7.54], grain: 'x' });

  // Compact Floating Misty-Gray Stone Vanity (x 6.72..7.44, z 6.51..6.94)
  // Lower drawer (wood_golden_teak, y 0.52..0.74)
  masterBatch.addBox('wood_golden_teak', 0.72, 0.22, 0.43, { pos: [7.08, 0.63, 6.725], radius: 0.008, grain: 'x' });
  masterBatch.addBox('wood_golden_teak', 0.70, 0.10, 0.02, { pos: [7.08, 0.68, 6.945], radius: 0.004, grain: 'x' });
  masterBatch.addBox('wood_golden_teak', 0.70, 0.10, 0.02, { pos: [7.08, 0.57, 6.945], radius: 0.004, grain: 'x' });
  // Stone basin (y 0.74..0.88)
  masterBatch.addBox('stone_misty_gray', 0.72, 0.14, 0.43, { pos: [7.08, 0.81, 6.725], radius: 0.008, grain: 'x' });
  // Recessed basin interior
  masterBatch.addBox('stone_misty_gray', 0.50, 0.02, 0.28, { pos: [7.08, 0.76, 6.725], radius: 0.004, grain: 'x' });
  // Sleek terracotta faucet
  masterBatch.addCylinder('metal_terracotta', 0.014, 0.014, 0.05, 12, { pos: [7.08, 0.90, 6.55], rot: [Math.PI / 2, 0, 0] });
  masterBatch.addCylinder('metal_terracotta', 0.012, 0.012, 0.14, 12, { pos: [7.08, 0.90, 6.62], rot: [Math.PI / 2, 0, 0] });
  masterBatch.addCylinder('metal_terracotta', 0.010, 0.010, 0.04, 12, { pos: [7.08, 0.88, 6.69] });

  // Round Brass-Framed Mirror (x=7.08, y=1.48, z=6.53, r=0.28)
  masterBatch.addCylinder('metal_brass', 0.28, 0.28, 0.03, 32, { pos: [7.08, 1.48, 6.53], rot: [Math.PI / 2, 0, 0] });
  masterBatch.addCylinder('metal_chrome', 0.25, 0.25, 0.01, 32, { pos: [7.08, 1.48, 6.545], rot: [Math.PI / 2, 0, 0] });

  // Compact Ceramic Toilet (x 6.06..6.72, z 6.86..7.34) facing East
  // Tank on West side
  masterBatch.addBox('ceramic_white', 0.18, 0.42, 0.30, { pos: [6.15, 0.62, 7.10], radius: 0.02, grain: 'z' });
  // Bowl base
  masterBatch.addBox('ceramic_white', 0.44, 0.36, 0.36, { pos: [6.42, 0.20, 7.10], radius: 0.04, grain: 'x' });
  // Bowl upper
  masterBatch.addBox('ceramic_white', 0.42, 0.10, 0.34, { pos: [6.42, 0.40, 7.10], radius: 0.03, grain: 'x' });
  // Closed seat lid
  masterBatch.addBox('ceramic_white', 0.42, 0.03, 0.34, { pos: [6.42, 0.445, 7.10], radius: 0.015, grain: 'x' });

  // Subtle brass toilet-paper holder & grab bar on South wall (z=7.52, y=0.72)
  masterBatch.addCylinder('metal_brass', 0.016, 0.016, 0.50, 16, { pos: [6.40, 0.72, 7.52], rot: [0, 0, Math.PI / 2] });
  masterBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [6.15, 0.72, 7.50], rot: [Math.PI / 2, 0, 0] });
  masterBatch.addCylinder('metal_brass', 0.014, 0.014, 0.04, 12, { pos: [6.65, 0.72, 7.50], rot: [Math.PI / 2, 0, 0] });
  // Toilet paper roll
  masterBatch.addCylinder('ceramic_white', 0.055, 0.055, 0.10, 16, { pos: [6.40, 0.62, 7.48], rot: [0, 0, Math.PI / 2] });

  masterBatch.commit(group, 'masterBath');

  return group;
}
