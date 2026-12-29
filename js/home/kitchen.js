import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

export function buildKitchen(ctx) {
  const group = new THREE.Group();
  group.name = 'Kitchen';

  // ============================================================
  // MATERIALS & EMISSIVES
  // ============================================================
  const matHoodLight = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  matHoodLight.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('kitchen_hood_light', matHoodLight, { day: 0.15, dusk: 0.85, night: 1.8 });

  const matUnderCabLED = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  matUnderCabLED.castShadow = false;
  if (ctx.addEmissive) ctx.addEmissive('kitchen_undercab_led', matUnderCabLED, { day: 0.15, dusk: 0.85, night: 1.8 });

  // ============================================================
  // 1. NORTH-WEST BUILT-IN REFRIGERATOR (RE)
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // Fridge body
    b.addBox('plastic_white', 0.76, 1.92, 0.80, { pos: [0.96, 0.96, 6.58], radius: 0.01 });
    // Door seam lines (vertical center + horizontal split)
    b.addBox('metal_black', 0.004, 1.90, 0.004, { pos: [0.96, 0.96, 6.985] });
    b.addBox('metal_black', 0.76, 0.004, 0.004, { pos: [0.96, 1.18, 6.985] });
    // Brushed stainless handles (French door vertical + freezer horizontal)
    b.addCylinder('metal_stainless', 0.012, 0.012, 0.55, 12, { pos: [0.90, 1.55, 7.00], rot: [0, 0, 0] });
    b.addCylinder('metal_stainless', 0.012, 0.012, 0.55, 12, { pos: [1.02, 1.55, 7.00], rot: [0, 0, 0] });
    b.addCylinder('metal_stainless', 0.012, 0.012, 0.55, 12, { pos: [0.96, 0.55, 7.00], rot: [0, 0, Math.PI / 2] });
    // Overhead cabinet above fridge
    b.addBox('wood_golden_teak', 0.76, 0.54, 0.80, { pos: [0.96, 2.21, 6.58], radius: 0.008 });
    // Cabinet door seam
    b.addBox('metal_black', 0.004, 0.52, 0.004, { pos: [0.96, 2.21, 6.985] });
    b.commit(group, 'kitchen_fridge');
  }

  // ============================================================
  // 2. L-SHAPED BASE CABINETS
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // --- WEST RUN (x: 0.56..1.18, z: 7.04..10.13) ---
    // Toe-kick
    b.addBox('wood_teak_brown', 0.62, 0.08, 3.09, { pos: [0.87, 0.04, 8.585] });
    // Base cabinet body
    b.addBox('wood_golden_teak', 0.62, 0.74, 3.09, { pos: [0.87, 0.45, 8.585], radius: 0.006 });

    // Drawer fronts (2-tier pot/pan drawers) — segmented along z
    const drawerZ = [7.30, 7.85, 8.10, 9.45, 9.80];
    drawerZ.forEach((z) => {
      // Upper drawer
      b.addBox('wood_golden_teak', 0.60, 0.30, 0.50, { pos: [0.87, 0.66, z], radius: 0.005 });
      // Lower drawer
      b.addBox('wood_golden_teak', 0.60, 0.34, 0.50, { pos: [0.87, 0.30, z], radius: 0.005 });
      // Horizontal black bar handles
      b.addCylinder('metal_black', 0.008, 0.008, 0.42, 10, { pos: [1.18, 0.66, z], rot: [0, 0, Math.PI / 2] });
      b.addCylinder('metal_black', 0.008, 0.008, 0.42, 10, { pos: [1.18, 0.30, z], rot: [0, 0, Math.PI / 2] });
    });

    // Slim vertical spice pull-out rack beside stove (z: 8.30..8.55)
    b.addBox('wood_golden_teak', 0.60, 0.72, 0.24, { pos: [0.87, 0.45, 8.42], radius: 0.005 });
    b.addCylinder('metal_black', 0.008, 0.008, 0.20, 10, { pos: [1.18, 0.45, 8.42], rot: [0, 0, Math.PI / 2] });

    // Continuous countertop (overhang 0.02)
    b.addBox('wood_golden_teak', 0.66, 0.04, 3.11, { pos: [0.87, 0.84, 8.585], radius: 0.004 });

    // --- SOUTH RUN (x: 1.18..2.87, z: 9.50..10.13) ---
    // Toe-kick
    b.addBox('wood_teak_brown', 1.69, 0.08, 0.63, { pos: [2.025, 0.04, 9.815] });
    // Base cabinet body
    b.addBox('wood_golden_teak', 1.69, 0.74, 0.63, { pos: [2.025, 0.45, 9.815], radius: 0.006 });

    // Drawer fronts along x
    const drawerX = [1.45, 1.95, 2.45, 2.75];
    drawerX.forEach((x) => {
      b.addBox('wood_golden_teak', 0.46, 0.30, 0.61, { pos: [x, 0.66, 9.815], radius: 0.005 });
      b.addBox('wood_golden_teak', 0.46, 0.34, 0.61, { pos: [x, 0.30, 9.815], radius: 0.005 });
      // Recessed pulls (small black bars)
      b.addCylinder('metal_black', 0.007, 0.007, 0.30, 10, { pos: [x, 0.66, 9.50], rot: [Math.PI / 2, 0, 0] });
      b.addCylinder('metal_black', 0.007, 0.007, 0.30, 10, { pos: [x, 0.30, 9.50], rot: [Math.PI / 2, 0, 0] });
    });

    // Continuous countertop
    b.addBox('wood_golden_teak', 1.71, 0.04, 0.67, { pos: [2.025, 0.84, 9.815], radius: 0.004 });

    b.commit(group, 'kitchen_base_cabinets');
  }

  // ============================================================
  // 3. DOUBLE SINK + FAUCET + DRYING RACK (South Window)
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // Stainless sink rim
    b.addBox('metal_stainless', 0.77, 0.02, 0.44, { pos: [2.035, 0.865, 9.82], radius: 0.004 });
    // Dark basins (two)
    b.addBox('metal_black', 0.34, 0.16, 0.38, { pos: [1.86, 0.78, 9.82] });
    b.addBox('metal_black', 0.34, 0.16, 0.38, { pos: [2.21, 0.78, 9.82] });
    // Goose-neck faucet
    b.addCylinder('metal_stainless', 0.018, 0.018, 0.38, 12, { pos: [2.035, 1.05, 9.98] });
    b.addCylinder('metal_stainless', 0.016, 0.016, 0.22, 12, { pos: [2.035, 1.24, 9.90], rot: [Math.PI / 2, 0, 0] });
    b.addCylinder('metal_stainless', 0.014, 0.014, 0.10, 12, { pos: [2.035, 1.20, 9.80], rot: [0, 0, 0] });
    // Drying rack (east side)
    b.addBox('metal_stainless', 0.30, 0.02, 0.40, { pos: [2.65, 0.87, 9.82] });
    for (let i = 0; i < 5; i++) {
      b.addCylinder('metal_stainless', 0.004, 0.004, 0.38, 8, { pos: [2.52 + i * 0.06, 0.90, 9.82], rot: [Math.PI / 2, 0, 0] });
    }
    b.commit(group, 'kitchen_sink');
  }

  // ============================================================
  // 4. COOKING ZONE (West Wall)
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // Black glass cooktop
    b.addBox('screen_black', 0.48, 0.015, 0.76, { pos: [0.88, 0.868, 8.80], radius: 0.004 });
    // Two cast-iron grates
    b.addBox('metal_black', 0.36, 0.02, 0.30, { pos: [0.88, 0.885, 8.60] });
    b.addBox('metal_black', 0.36, 0.02, 0.30, { pos: [0.88, 0.885, 9.00] });
    // Brass burner rings
    b.addCylinder('metal_brass', 0.06, 0.06, 0.01, 16, { pos: [0.88, 0.895, 8.60] });
    b.addCylinder('metal_brass', 0.06, 0.06, 0.01, 16, { pos: [0.88, 0.895, 9.00] });
    // Stainless wok/pot on south burner
    b.addCylinder('metal_stainless', 0.14, 0.11, 0.10, 20, { pos: [0.88, 0.95, 9.00] });
    b.addCylinder('metal_stainless', 0.14, 0.14, 0.01, 20, { pos: [0.88, 1.00, 9.00] });
    // Pot handle
    b.addCylinder('metal_black', 0.012, 0.012, 0.14, 10, { pos: [1.05, 0.98, 9.00], rot: [0, 0, Math.PI / 2] });

    // Range hood — chimney
    b.addBox('metal_stainless', 0.28, 0.98, 0.28, { pos: [0.82, 2.03, 8.80] });
    // Canopy
    b.addBox('metal_black', 0.52, 0.10, 0.90, { pos: [0.82, 1.54, 8.80], radius: 0.006 });
    // Light strip underneath (emissive)
    const lightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.02, 0.80),
      matHoodLight
    );
    lightStrip.position.set(0.82, 1.48, 8.80);
    lightStrip.castShadow = false;
    group.add(lightStrip);

    b.commit(group, 'kitchen_cooking');
  }

  // ============================================================
  // 5. TILE BACKSPLASH + WALL STORAGE
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // West wall tile backsplash
    b.addBox('tile_lake_blue', 0.02, 0.66, 3.09, { pos: [0.555, 1.19, 8.585] });
    // South wall low splash
    b.addBox('tile_lake_blue', 2.31, 0.10, 0.02, { pos: [1.715, 0.91, 10.135] });

    // Hanging rail (y = 1.28)
    b.addCylinder('metal_black', 0.012, 0.012, 1.10, 12, { pos: [0.59, 1.28, 7.75], rot: [Math.PI / 2, 0, 0] });
    // Hanging utensils (ladle, spatula, skimmer)
    const utensilZ = [7.35, 7.55, 7.75];
    utensilZ.forEach((z) => {
      b.addCylinder('metal_stainless', 0.006, 0.006, 0.28, 8, { pos: [0.59, 1.14, z] });
      b.addSphere('metal_stainless', 0.035, 10, 8, { pos: [0.59, 1.00, z] });
    });

    // Magnetic knife strip (y = 1.12, z: 7.25..7.65)
    b.addBox('metal_black', 0.02, 0.04, 0.40, { pos: [0.59, 1.12, 7.45] });
    // 3 knives
    [7.32, 7.45, 7.58].forEach((z) => {
      b.addBox('metal_stainless', 0.008, 0.18, 0.03, { pos: [0.60, 1.12, z] });
      b.addBox('metal_black', 0.010, 0.08, 0.025, { pos: [0.60, 1.24, z] });
    });

    // Slim teak spice ledge (y = 1.06, z: 7.75..8.25)
    b.addBox('wood_golden_teak', 0.10, 0.02, 0.50, { pos: [0.62, 1.06, 8.00] });
    // Oil/soy bottles
    b.addCylinder('ceramic_amber', 0.035, 0.035, 0.16, 12, { pos: [0.62, 1.15, 7.85] });
    b.addCylinder('glass_clear', 0.030, 0.030, 0.14, 12, { pos: [0.62, 1.14, 8.05] });
    b.addCylinder('ceramic_amber', 0.028, 0.028, 0.12, 12, { pos: [0.62, 1.13, 8.20] });

    b.commit(group, 'kitchen_backsplash');
  }

  // ============================================================
  // 6. HERO COUNTERTOP STILL LIFE (tribute to ca4775a4)
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // Leaning teak cutting board
    b.addBox('wood_teak_brown', 0.02, 0.34, 0.26, { pos: [0.60, 1.03, 7.70], rot: [0, 0, -0.15] });
    // Terracotta clay teapot
    b.addSphere('metal_terracotta', 0.09, 16, 12, { pos: [0.80, 0.95, 7.55] });
    b.addCylinder('metal_terracotta', 0.03, 0.04, 0.06, 12, { pos: [0.80, 1.05, 7.55] });
    b.addCylinder('metal_terracotta', 0.015, 0.015, 0.10, 10, { pos: [0.90, 0.98, 7.55], rot: [0, 0, -0.6] });
    // Cream ceramic cup
    b.addCylinder('ceramic_white', 0.045, 0.038, 0.09, 14, { pos: [0.95, 0.905, 7.85] });
    // Folded oat linen dishcloth
    b.addBox('fabric_linen_oat', 0.22, 0.02, 0.16, { pos: [0.85, 0.87, 7.95], radius: 0.004 });
    b.commit(group, 'kitchen_still_life');
  }

  // ============================================================
  // 7. LOWERED UPPER WALL CABINETS + UNDER-CABINET LED
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // North of hood (z: 7.04..8.32)
    b.addBox('wood_golden_teak', 0.38, 0.94, 1.28, { pos: [0.75, 1.95, 7.68], radius: 0.006 });
    // Door seams
    b.addBox('metal_black', 0.004, 0.92, 0.004, { pos: [0.94, 1.95, 7.68] });
    // South of hood (z: 9.28..10.13)
    b.addBox('wood_golden_teak', 0.38, 0.94, 0.85, { pos: [0.75, 1.95, 9.705], radius: 0.006 });
    b.addBox('metal_black', 0.004, 0.92, 0.004, { pos: [0.94, 1.95, 9.705] });

    // Under-cabinet LED strips (emissive)
    const ledNorth = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.015, 1.20),
      matUnderCabLED
    );
    ledNorth.position.set(0.75, 1.475, 7.68);
    ledNorth.castShadow = false;
    group.add(ledNorth);

    const ledSouth = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.015, 0.80),
      matUnderCabLED
    );
    ledSouth.position.set(0.75, 1.475, 9.705);
    ledSouth.castShadow = false;
    group.add(ledSouth);

    b.commit(group, 'kitchen_upper_cabinets');
  }

  // ============================================================
  // 8. EAST WALL APPLIANCE & PLATING COUNTER
  // ============================================================
  {
    const b = new GeometryBatcher(ctx);
    // Counter body
    b.addBox('wood_golden_teak', 0.47, 0.85, 1.70, { pos: [2.635, 0.425, 8.40], radius: 0.006 });
    // Terracotta vertical tile side panel accent (tribute to 1cdb3fae)
    b.addBox('tile_terracotta', 0.02, 0.85, 1.70, { pos: [2.40, 0.425, 8.40] });
    // Countertop
    b.addBox('wood_golden_teak', 0.49, 0.04, 1.72, { pos: [2.635, 0.87, 8.40], radius: 0.004 });

    // White rice cooker
    b.addCylinder('plastic_white', 0.14, 0.14, 0.22, 20, { pos: [2.65, 1.00, 7.85] });
    b.addCylinder('plastic_white', 0.15, 0.15, 0.03, 20, { pos: [2.65, 1.12, 7.85] });
    // Toaster/kettle
    b.addBox('metal_stainless', 0.18, 0.16, 0.14, { pos: [2.65, 0.97, 8.30], radius: 0.01 });
    b.addCylinder('metal_stainless', 0.06, 0.07, 0.18, 16, { pos: [2.65, 0.98, 8.65] });
    // Stacked everyday bowls
    b.addCylinder('ceramic_white', 0.10, 0.08, 0.06, 16, { pos: [2.65, 0.92, 9.00] });
    b.addCylinder('ceramic_white', 0.10, 0.08, 0.06, 16, { pos: [2.65, 0.98, 9.00] });
    b.addCylinder('ceramic_white', 0.10, 0.08, 0.06, 16, { pos: [2.65, 1.04, 9.00] });

    // Open wooden wall shelf above (y = 1.42)
    b.addBox('wood_golden_teak', 0.22, 0.03, 1.50, { pos: [2.76, 1.42, 8.40] });
    // Jars & bowls on shelf
    b.addCylinder('glass_clear', 0.05, 0.05, 0.14, 12, { pos: [2.76, 1.51, 7.80] });
    b.addCylinder('glass_clear', 0.05, 0.05, 0.14, 12, { pos: [2.76, 1.51, 8.05] });
    b.addCylinder('ceramic_white', 0.07, 0.06, 0.08, 14, { pos: [2.76, 1.48, 8.50] });
    b.addCylinder('ceramic_white', 0.07, 0.06, 0.08, 14, { pos: [2.76, 1.48, 8.75] });
    b.addCylinder('ceramic_amber', 0.05, 0.05, 0.12, 12, { pos: [2.76, 1.50, 9.05] });

    b.commit(group, 'kitchen_east_counter');
  }

  return group;
}
