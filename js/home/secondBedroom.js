import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

export function buildSecondBedroom(ctx) {
  const group = new THREE.Group();
  group.name = 'SecondBedroom';

  const batch = new GeometryBatcher(ctx);

  // ============================================================
  // 1. 1.5m SENIOR-FRIENDLY SOLID-WOOD BED (x: 8.20..10.23, z: 1.50..3.05)
  // ============================================================
  // Headboard (rounded-corner warm golden teak)
  batch.addBox('wood_golden_teak', 0.06, 0.98, 1.59, {
    pos: [10.21, 0.49, 2.275], radius: 0.02, grain: 'y'
  });
  // Headboard top cap (soft rounded)
  batch.addBox('wood_golden_teak', 0.08, 0.05, 1.61, {
    pos: [10.21, 0.985, 2.275], radius: 0.02, grain: 'z'
  });

  // Bed frame (y: 0.16..0.34)
  batch.addBox('wood_golden_teak', 2.03, 0.18, 1.55, {
    pos: [9.215, 0.25, 2.275], radius: 0.015, grain: 'x'
  });
  // Frame side rails (thicker for stability)
  batch.addBox('wood_golden_teak', 2.03, 0.18, 0.06, {
    pos: [9.215, 0.25, 1.53], radius: 0.01, grain: 'x'
  });
  batch.addBox('wood_golden_teak', 2.03, 0.18, 0.06, {
    pos: [9.215, 0.25, 3.02], radius: 0.01, grain: 'x'
  });

  // 4 thick stable legs (y: 0..0.16)
  const legPositions = [
    [8.28, 1.58], [8.28, 2.97],
    [10.15, 1.58], [10.15, 2.97]
  ];
  legPositions.forEach(([lx, lz]) => {
    batch.addBox('wood_golden_teak', 0.10, 0.16, 0.10, {
      pos: [lx, 0.08, lz], radius: 0.01, grain: 'y'
    });
  });

  // Plush mattress (y: 0.30..0.50) - knee-friendly 0.50m height
  batch.addBox('fabric_linen_oat', 1.98, 0.20, 1.50, {
    pos: [9.215, 0.40, 2.275], radius: 0.04
  });

  // Draped linen duvet (warm oat-beige, soft fringe edge)
  batch.addBox('fabric_linen_oat', 1.96, 0.06, 1.48, {
    pos: [9.215, 0.52, 2.275], radius: 0.03
  });
  // Duvet drape over south edge
  batch.addBox('fabric_linen_oat', 1.96, 0.14, 0.04, {
    pos: [9.215, 0.46, 3.03], radius: 0.015
  });
  // Duvet drape over west edge
  batch.addBox('fabric_linen_oat', 0.04, 0.14, 1.48, {
    pos: [8.24, 0.46, 2.275], radius: 0.015
  });

  // Honey throw blanket at foot of bed (from 362054ba)
  batch.addBox('fabric_honey', 0.55, 0.05, 1.46, {
    pos: [8.55, 0.55, 2.275], radius: 0.02
  });
  // Throw drape over west edge
  batch.addBox('fabric_honey', 0.04, 0.16, 1.46, {
    pos: [8.24, 0.48, 2.275], radius: 0.015
  });

  // 2 plush cream pillows (x=9.92, z=1.95 & 2.60)
  batch.addBox('fabric_linen_oat', 0.42, 0.14, 0.62, {
    pos: [9.92, 0.60, 1.95], radius: 0.06
  });
  batch.addBox('fabric_linen_oat', 0.42, 0.14, 0.62, {
    pos: [9.92, 0.60, 2.60], radius: 0.06
  });

  // Under-bed motion-sensor night-light strip (emissive)
  const nightLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.4
  });
  nightLightMat.castShadow = false;
  if (ctx.addEmissive) {
    ctx.addEmissive('bed_nightlight', nightLightMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  }
  // South edge strip
  const stripSouth = new THREE.Mesh(
    new THREE.BoxGeometry(1.90, 0.015, 0.02),
    nightLightMat
  );
  stripSouth.position.set(9.215, 0.14, 3.04);
  stripSouth.castShadow = false;
  group.add(stripSouth);
  // West edge strip
  const stripWest = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.015, 1.45),
    nightLightMat
  );
  stripWest.position.set(8.22, 0.14, 2.275);
  stripWest.castShadow = false;
  group.add(stripWest);

  // Subtle Wooden Bedside Stand-Up Assist Grip (south bedside frame)
  // x: 9.35..9.72, z: 3.06, y: 0.34..0.68
  // Vertical posts
  batch.addCylinder('wood_teak_brown', 0.018, 0.018, 0.34, 12, {
    pos: [9.37, 0.51, 3.06]
  });
  batch.addCylinder('wood_teak_brown', 0.018, 0.018, 0.34, 12, {
    pos: [9.70, 0.51, 3.06]
  });
  // Horizontal grab bar (brass accent)
  batch.addCylinder('metal_brass', 0.016, 0.016, 0.36, 12, {
    pos: [9.535, 0.68, 3.06], rot: [0, 0, Math.PI / 2]
  });
  // Brass end caps
  batch.addSphere('metal_brass', 0.022, 12, 12, { pos: [9.37, 0.68, 3.06] });
  batch.addSphere('metal_brass', 0.022, 12, 12, { pos: [9.70, 0.68, 3.06] });

  // Minimalist white wall-mounted reading sconce on East wall (10.22, 1.18, 3.12)
  batch.addCylinder('ceramic_white', 0.05, 0.06, 0.10, 16, {
    pos: [10.22, 1.18, 3.12], rot: [0, 0, Math.PI / 2]
  });
  // Sconce arm
  batch.addCylinder('metal_brass', 0.012, 0.012, 0.08, 10, {
    pos: [10.18, 1.18, 3.12], rot: [0, 0, Math.PI / 2]
  });
  // Sconce bulb (emissive)
  const sconceMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.4
  });
  sconceMat.castShadow = false;
  if (ctx.addEmissive) {
    ctx.addEmissive('bed_sconce', sconceMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  }
  const sconceBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 16, 16),
    sconceMat
  );
  sconceBulb.position.set(10.14, 1.18, 3.12);
  sconceBulb.castShadow = false;
  group.add(sconceBulb);

  // ============================================================
  // 2. TWO STABLE WIDE TEAK NIGHTSTANDS
  // ============================================================
  // North nightstand: x: 9.78..10.23, z: 1.02..1.45, y: 0..0.52
  batch.addBox('wood_golden_teak', 0.45, 0.50, 0.43, {
    pos: [10.005, 0.27, 1.235], radius: 0.01, grain: 'y'
  });
  // Top surface
  batch.addBox('wood_golden_teak', 0.47, 0.03, 0.45, {
    pos: [10.005, 0.52, 1.235], radius: 0.01, grain: 'x'
  });
  // Drawer face
  batch.addBox('wood_golden_teak', 0.40, 0.18, 0.02, {
    pos: [10.005, 0.38, 1.02], radius: 0.005, grain: 'x'
  });
  // Large easy-grip wooden drawer pull
  batch.addBox('wood_teak_brown', 0.14, 0.025, 0.03, {
    pos: [10.005, 0.38, 1.00], radius: 0.008, grain: 'x'
  });
  // Ceramic water mug
  batch.addCylinder('ceramic_white', 0.035, 0.032, 0.09, 16, {
    pos: [9.90, 0.575, 1.30]
  });

  // South nightstand: x: 9.78..10.23, z: 3.10..3.53, y: 0..0.52
  batch.addBox('wood_golden_teak', 0.45, 0.50, 0.43, {
    pos: [10.005, 0.27, 3.315], radius: 0.01, grain: 'y'
  });
  batch.addBox('wood_golden_teak', 0.47, 0.03, 0.45, {
    pos: [10.005, 0.52, 3.315], radius: 0.01, grain: 'x'
  });
  batch.addBox('wood_golden_teak', 0.40, 0.18, 0.02, {
    pos: [10.005, 0.38, 3.53], radius: 0.005, grain: 'x'
  });
  batch.addBox('wood_teak_brown', 0.14, 0.025, 0.03, {
    pos: [10.005, 0.38, 3.55], radius: 0.008, grain: 'x'
  });
  // Small warm touch-lamp (ceramic_white base + glowing shade)
  batch.addCylinder('ceramic_white', 0.05, 0.06, 0.14, 16, {
    pos: [9.90, 0.60, 3.25]
  });
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.5
  });
  lampShadeMat.castShadow = false;
  if (ctx.addEmissive) {
    ctx.addEmissive('nightstand_lamp', lampShadeMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  }
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, 0.12, 16),
    lampShadeMat
  );
  lampShade.position.set(9.90, 0.73, 3.25);
  lampShade.castShadow = false;
  group.add(lampShade);

  // ============================================================
  // 3. SOUTH WALL FLUTED-GLASS & UPPER WASHI SLIDING WARDROBE
  // x: 7.70..10.20, z: 3.68..4.24, y: 0..2.45
  // ============================================================
  // Outer carcass
  batch.addBox('wood_golden_teak', 2.50, 2.45, 0.56, {
    pos: [8.95, 1.225, 3.96], radius: 0.01, grain: 'y'
  });
  // Vertical stiles (front frame)
  batch.addBox('wood_golden_teak', 0.06, 2.45, 0.04, {
    pos: [7.73, 1.225, 3.68], radius: 0.005, grain: 'y'
  });
  batch.addBox('wood_golden_teak', 0.06, 2.45, 0.04, {
    pos: [10.17, 1.225, 3.68], radius: 0.005, grain: 'y'
  });
  batch.addBox('wood_golden_teak', 0.06, 2.45, 0.04, {
    pos: [8.95, 1.225, 3.68], radius: 0.005, grain: 'y'
  });

  // Lower sliding doors (y: 0.06..1.85) - 2 wide fluted glass doors
  // Left door
  batch.addBox('wood_golden_teak', 1.18, 1.79, 0.03, {
    pos: [8.34, 0.955, 3.66], radius: 0.005, grain: 'y'
  });
  // Fluted glass panel (left)
  batch.addBox('glass_fluted', 1.10, 1.70, 0.015, {
    pos: [8.34, 0.955, 3.645], radius: 0.003
  });
  // Right door
  batch.addBox('wood_golden_teak', 1.18, 1.79, 0.03, {
    pos: [9.56, 0.955, 3.66], radius: 0.005, grain: 'y'
  });
  batch.addBox('glass_fluted', 1.10, 1.70, 0.015, {
    pos: [9.56, 0.955, 3.645], radius: 0.003
  });

  // Vertical solid-wood grip handles (ergonomic waist height y: 0.95..1.25)
  batch.addBox('wood_teak_brown', 0.025, 0.30, 0.03, {
    pos: [8.92, 1.10, 3.63], radius: 0.008, grain: 'y'
  });
  batch.addBox('wood_teak_brown', 0.025, 0.30, 0.03, {
    pos: [8.98, 1.10, 3.63], radius: 0.008, grain: 'y'
  });

  // Interior brass hanging rod (y=1.62)
  batch.addCylinder('metal_brass', 0.015, 0.015, 2.40, 12, {
    pos: [8.95, 1.62, 3.90], rot: [0, 0, Math.PI / 2]
  });

  // 4 muted-color hanging coat silhouettes
  batch.addBox('fabric_navy', 0.35, 0.55, 0.08, {
    pos: [8.30, 1.30, 3.90], radius: 0.02
  });
  batch.addBox('fabric_linen_oat', 0.35, 0.55, 0.08, {
    pos: [8.75, 1.30, 3.90], radius: 0.02
  });
  batch.addBox('fabric_olive', 0.35, 0.55, 0.08, {
    pos: [9.20, 1.30, 3.90], radius: 0.02
  });
  batch.addBox('fabric_navy', 0.35, 0.55, 0.08, {
    pos: [9.65, 1.30, 3.90], radius: 0.02
  });

  // Waist-height internal drawers (y: 0.65..1.05)
  batch.addBox('wood_golden_teak', 2.30, 0.40, 0.45, {
    pos: [8.95, 0.85, 3.95], radius: 0.01, grain: 'x'
  });
  // Drawer fronts
  batch.addBox('wood_golden_teak', 0.55, 0.35, 0.02, {
    pos: [8.30, 0.85, 3.72], radius: 0.005, grain: 'x'
  });
  batch.addBox('wood_golden_teak', 0.55, 0.35, 0.02, {
    pos: [8.95, 0.85, 3.72], radius: 0.005, grain: 'x'
  });
  batch.addBox('wood_golden_teak', 0.55, 0.35, 0.02, {
    pos: [9.60, 0.85, 3.72], radius: 0.005, grain: 'x'
  });

  // Upper sliding oshiire doors (y: 1.88..2.42) - 2 washi panels
  // Left panel
  batch.addBox('wood_teak_brown', 1.18, 0.54, 0.03, {
    pos: [8.34, 2.15, 3.66], radius: 0.005, grain: 'y'
  });
  batch.addBox('washi_paper', 1.10, 0.46, 0.015, {
    pos: [8.34, 2.15, 3.645], radius: 0.003
  });
  // Right panel
  batch.addBox('wood_teak_brown', 1.18, 0.54, 0.03, {
    pos: [9.56, 2.15, 3.66], radius: 0.005, grain: 'y'
  });
  batch.addBox('washi_paper', 1.10, 0.46, 0.015, {
    pos: [9.56, 2.15, 3.645], radius: 0.003
  });
  // Round dark hikite finger pulls
  batch.addCylinder('metal_black', 0.025, 0.025, 0.015, 16, {
    pos: [8.92, 2.15, 3.63], rot: [Math.PI / 2, 0, 0]
  });
  batch.addCylinder('metal_black', 0.025, 0.025, 0.015, 16, {
    pos: [8.98, 2.15, 3.63], rot: [Math.PI / 2, 0, 0]
  });

  // ============================================================
  // 4. NORTH-EAST RECESSED CORNER TALL CABINET
  // x: 9.65..10.24, z: 0.05..0.95, y: 0..2.45
  // ============================================================
  batch.addBox('wood_golden_teak', 0.59, 2.45, 0.90, {
    pos: [9.945, 1.225, 0.50], radius: 0.01, grain: 'y'
  });
  // 2-door seamless cabinet fronts
  batch.addBox('wood_golden_teak', 0.28, 2.40, 0.02, {
    pos: [9.80, 1.225, 0.05], radius: 0.005, grain: 'y'
  });
  batch.addBox('wood_golden_teak', 0.28, 2.40, 0.02, {
    pos: [10.09, 1.225, 0.05], radius: 0.005, grain: 'y'
  });
  // Middle easy-reach open cubby (y: 0.90..1.35)
  batch.addBox('wood_golden_teak', 0.55, 0.45, 0.02, {
    pos: [9.945, 1.125, 0.05], radius: 0.005, grain: 'x'
  });
  // Rattan basket in cubby
  batch.addBox('rattan_weave', 0.40, 0.30, 0.35, {
    pos: [9.945, 1.05, 0.30], radius: 0.02
  });

  // ============================================================
  // 5. NORTH BAY WINDOW SHOJI SLIDING SCREEN
  // x: 7.55..9.60, z: -0.02..0.66
  // ============================================================
  // 2-panel shoji screen at z = 0.08
  // Left panel (fixed)
  batch.addBox('wood_golden_teak', 1.02, 2.20, 0.04, {
    pos: [8.06, 1.10, 0.08], radius: 0.005, grain: 'y'
  });
  batch.addBox('washi_paper', 0.94, 2.12, 0.015, {
    pos: [8.06, 1.10, 0.065], radius: 0.003
  });
  // Right panel (slid slightly open)
  batch.addBox('wood_golden_teak', 1.02, 2.20, 0.04, {
    pos: [9.10, 1.10, 0.12], radius: 0.005, grain: 'y'
  });
  batch.addBox('washi_paper', 0.94, 2.12, 0.015, {
    pos: [9.10, 1.10, 0.105], radius: 0.003
  });

  // Fine kumiko lattice (3x5) on left panel
  for (let i = 1; i <= 2; i++) {
    batch.addBox('wood_teak_brown', 0.015, 2.12, 0.02, {
      pos: [8.06 - 0.47 + i * 0.313, 1.10, 0.055], radius: 0.003, grain: 'y'
    });
  }
  for (let j = 1; j <= 4; j++) {
    batch.addBox('wood_teak_brown', 0.94, 0.015, 0.02, {
      pos: [8.06, 1.10 - 1.06 + j * 0.424, 0.055], radius: 0.003, grain: 'x'
    });
  }
  // Fine kumiko lattice on right panel
  for (let i = 1; i <= 2; i++) {
    batch.addBox('wood_teak_brown', 0.015, 2.12, 0.02, {
      pos: [9.10 - 0.47 + i * 0.313, 1.10, 0.095], radius: 0.003, grain: 'y'
    });
  }
  for (let j = 1; j <= 4; j++) {
    batch.addBox('wood_teak_brown', 0.94, 0.015, 0.02, {
      pos: [9.10, 1.10 - 1.06 + j * 0.424, 0.095], radius: 0.003, grain: 'x'
    });
  }

  // Warm teak bay bench (y=0.48)
  batch.addBox('wood_golden_teak', 2.05, 0.06, 0.68, {
    pos: [8.575, 0.48, 0.32], radius: 0.01, grain: 'x'
  });
  // Bench legs
  batch.addBox('wood_golden_teak', 0.08, 0.45, 0.08, {
    pos: [7.60, 0.225, 0.02], radius: 0.01, grain: 'y'
  });
  batch.addBox('wood_golden_teak', 0.08, 0.45, 0.08, {
    pos: [9.55, 0.225, 0.02], radius: 0.01, grain: 'y'
  });
  // Oat seat pad
  batch.addBox('fabric_linen_oat', 1.95, 0.06, 0.60, {
    pos: [8.575, 0.54, 0.32], radius: 0.02
  });
  // Potted green plant
  batch.addCylinder('ceramic_white', 0.10, 0.08, 0.18, 16, {
    pos: [9.35, 0.66, 0.32]
  });
  batch.addSphere('plant_leaf', 0.16, 12, 12, { pos: [9.35, 0.88, 0.32] });
  batch.addSphere('plant_leaf', 0.12, 12, 12, { pos: [9.28, 0.82, 0.38] });
  batch.addSphere('plant_leaf', 0.12, 12, 12, { pos: [9.42, 0.82, 0.26] });

  // ============================================================
  // 6. WEST WALL FLOATING TEAK SHELF + BACKLIT SHOJI ACCENT BOX
  // x: 6.91..7.08, z: 1.70..2.92, y: 1.18..1.66
  // ============================================================
  // Two crisp horizontal floating rails
  batch.addBox('wood_golden_teak', 0.17, 0.04, 1.22, {
    pos: [6.995, 1.18, 2.31], radius: 0.005, grain: 'z'
  });
  batch.addBox('wood_golden_teak', 0.17, 0.04, 1.22, {
    pos: [6.995, 1.64, 2.31], radius: 0.005, grain: 'z'
  });

  // Backlit Shoji Light Box (z: 2.38..2.84, y: 1.18..1.64)
  const shojiBoxMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.5
  });
  shojiBoxMat.castShadow = false;
  if (ctx.addEmissive) {
    ctx.addEmissive('shoji_lightbox', shojiBoxMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  }
  const shojiBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.44, 0.44),
    shojiBoxMat
  );
  shojiBox.position.set(6.995, 1.41, 2.61);
  shojiBox.castShadow = false;
  group.add(shojiBox);

  // Dark teak cross muntins on shoji box
  batch.addBox('wood_teak_brown', 0.16, 0.02, 0.44, {
    pos: [6.995, 1.41, 2.61], radius: 0.003, grain: 'z'
  });
  batch.addBox('wood_teak_brown', 0.16, 0.44, 0.02, {
    pos: [6.995, 1.41, 2.61], radius: 0.003, grain: 'y'
  });

  // 2 framed minimalist square prints sitting on top rail
  // Print 1 (metal_black frame)
  batch.addBox('metal_black', 0.02, 0.28, 0.28, {
    pos: [6.995, 1.80, 1.95], radius: 0.005
  });
  batch.addBox('ceramic_white', 0.015, 0.24, 0.24, {
    pos: [6.995, 1.80, 1.95], radius: 0.003
  });
  // Print 2 (metal_black frame)
  batch.addBox('metal_black', 0.02, 0.28, 0.28, {
    pos: [6.995, 1.80, 2.25], radius: 0.005
  });
  batch.addBox('ceramic_white', 0.015, 0.24, 0.24, {
    pos: [6.995, 1.80, 2.25], radius: 0.003
  });

  batch.commit(group, 'secondBedroomBatch');
  return group;
}
