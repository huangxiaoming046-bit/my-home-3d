import * as THREE from 'three';
import { GeometryBatcher } from '../furniture/casework/helpers.js';

export function buildMasterSuite(ctx) {
  const group = new THREE.Group();
  group.name = 'MasterSuite';
  const batch = new GeometryBatcher(ctx);

  // ============================================================
  // 1. 1.8m MASTER SOLID-WOOD PLATFORM BED (East wall head)
  // ============================================================
  // Headboard (minimalist solid teak)
  batch.addBox('wood_golden_teak', 0.06, 0.98, 1.91, {
    pos: [10.21, 0.49, 8.375], radius: 0.008, grain: 'z'
  });
  // Recessed base (teak brown)
  batch.addBox('wood_teak_brown', 2.02, 0.14, 1.79, {
    pos: [9.19, 0.07, 8.375], radius: 0.004, grain: 'x'
  });
  // Floating platform frame (golden teak)
  batch.addBox('wood_golden_teak', 2.08, 0.18, 1.85, {
    pos: [9.19, 0.23, 8.375], radius: 0.010, grain: 'x'
  });
  // Mattress (fitted sheet)
  batch.addBox('fabric_linen_oat', 1.96, 0.22, 1.77, {
    pos: [9.18, 0.39, 8.375], radius: 0.045, grain: 'x'
  });
  // Houndstooth duvet (signature blue-white)
  batch.addBox('fabric_houndstooth', 1.44, 0.195, 1.83, {
    pos: [8.90, 0.4375, 8.375], radius: 0.055, grain: 'x'
  });
  // Folded white sheet cuff near headboard
  batch.addBox('fabric_linen_oat', 0.16, 0.06, 1.80, {
    pos: [9.66, 0.535, 8.375], radius: 0.020, grain: 'z'
  });
  // 2 plump white sleeping pillows
  batch.addBox('fabric_linen_oat', 0.42, 0.14, 0.62, {
    pos: [9.92, 0.58, 7.95], radius: 0.055, grain: 'z'
  });
  batch.addBox('fabric_linen_oat', 0.42, 0.14, 0.62, {
    pos: [9.92, 0.58, 8.80], radius: 0.055, grain: 'z'
  });
  // 2 deep sea-blue accent pillows
  batch.addBox('fabric_navy', 0.34, 0.12, 0.44, {
    pos: [9.68, 0.58, 8.10], radius: 0.045, grain: 'z'
  });
  batch.addBox('fabric_navy', 0.34, 0.12, 0.44, {
    pos: [9.68, 0.58, 8.65], radius: 0.045, grain: 'z'
  });

  // ============================================================
  // 2. PAIR OF TEAK NIGHTSTANDS + GLOWING OPAL ORB LAMPS
  // ============================================================
  const buildNightstand = (zCenter) => {
    // Body
    batch.addBox('wood_golden_teak', 0.48, 0.44, 0.44, {
      pos: [9.99, 0.26, zCenter], radius: 0.006, grain: 'x'
    });
    // Top slab
    batch.addBox('wood_golden_teak', 0.50, 0.03, 0.46, {
      pos: [9.99, 0.495, zCenter], radius: 0.005, grain: 'x'
    });
    // Drawer front
    batch.addBox('wood_golden_teak', 0.44, 0.16, 0.02, {
      pos: [9.99, 0.36, zCenter - 0.225], radius: 0.004, grain: 'x'
    });
    // Drawer pull
    batch.addBox('metal_black', 0.10, 0.012, 0.012, {
      pos: [9.99, 0.36, zCenter - 0.245], radius: 0.003
    });
    // Open shelf recess (dark interior)
    batch.addBox('wood_teak_brown', 0.42, 0.14, 0.40, {
      pos: [9.99, 0.14, zCenter], radius: 0.003, grain: 'x'
    });
    // 4 short legs
    const legOffsets = [[-0.20, -0.18], [0.20, -0.18], [-0.20, 0.18], [0.20, 0.18]];
    legOffsets.forEach(([dx, dz]) => {
      batch.addCylinder('wood_teak_brown', 0.018, 0.014, 0.04, 10, {
        pos: [9.99 + dx, 0.02, zCenter + dz]
      });
    });
  };
  buildNightstand(7.18);
  buildNightstand(9.57);

  // Glowing opal orb lamps (emissive)
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.4,
    metalness: 0.0
  });
  if (ctx.addEmissive) {
    ctx.addEmissive('master_orb_lamp', orbMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  }
  const buildOrbLamp = (zCenter) => {
    // Chrome stem
    batch.addCylinder('metal_chrome', 0.008, 0.010, 0.14, 12, {
      pos: [9.99, 0.58, zCenter]
    });
    // Base disc
    batch.addCylinder('metal_chrome', 0.045, 0.045, 0.008, 16, {
      pos: [9.99, 0.512, zCenter]
    });
    // Orb (custom mesh for emissive)
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), orbMat);
    orb.position.set(9.99, 0.72, zCenter);
    orb.castShadow = false;
    orb.receiveShadow = false;
    group.add(orb);
    // Small hardcover book
    batch.addBox('fabric_navy', 0.14, 0.025, 0.20, {
      pos: [9.86, 0.522, zCenter + 0.14], radius: 0.003, grain: 'z'
    });
  };
  buildOrbLamp(7.18);
  buildOrbLamp(9.57);

  // ============================================================
  // 3. NORTH WALL WARDROBE + SLATE-BLUE 3-DRAWER CHEST
  // ============================================================
  // Main flush teak wardrobe (x: 8.46..10.23, z: 6.51..7.08, y: 0..2.50)
  // 4 seamless floor-to-ceiling panels
  const panelW = (10.23 - 8.46) / 4; // 0.4425
  for (let i = 0; i < 4; i++) {
    const cx = 8.46 + panelW * (i + 0.5);
    // Lower panel (y: 0..1.95)
    batch.addBox('wood_golden_teak', panelW - 0.008, 1.95, 0.55, {
      pos: [cx, 0.975, 6.795], radius: 0.006, grain: 'y'
    });
    // Upper storage door (y: 1.95..2.50)
    batch.addBox('wood_golden_teak', panelW - 0.008, 0.55, 0.55, {
      pos: [cx, 2.225, 6.795], radius: 0.006, grain: 'y'
    });
    // Slim vertical recessed black pull (lower)
    batch.addBox('metal_black', 0.012, 0.28, 0.014, {
      pos: [cx + panelW * 0.35, 1.15, 6.52], radius: 0.003
    });
    // Slim vertical recessed black pull (upper)
    batch.addBox('metal_black', 0.012, 0.16, 0.014, {
      pos: [cx + panelW * 0.35, 2.22, 6.52], radius: 0.003
    });
  }
  // Wardrobe top trim
  batch.addBox('wood_golden_teak', 1.77, 0.04, 0.57, {
    pos: [9.345, 2.52, 6.795], radius: 0.004, grain: 'x'
  });

  // Dark Slate-Blue 3-Drawer Chest (x: 7.92..8.46, z: 6.55..7.02, y: 0..0.82)
  batch.addBox('fabric_navy', 0.54, 0.78, 0.47, {
    pos: [8.19, 0.41, 6.785], radius: 0.008, grain: 'x'
  });
  // Top slab
  batch.addBox('fabric_navy', 0.56, 0.03, 0.49, {
    pos: [8.19, 0.815, 6.785], radius: 0.005, grain: 'x'
  });
  // 3 wide horizontal drawer fronts
  for (let i = 0; i < 3; i++) {
    const dy = 0.16 + i * 0.24;
    batch.addBox('fabric_navy', 0.50, 0.20, 0.02, {
      pos: [8.19, dy, 6.545], radius: 0.004, grain: 'x'
    });
    // Slim horizontal pull
    batch.addBox('metal_black', 0.14, 0.010, 0.012, {
      pos: [8.19, dy, 6.525], radius: 0.003
    });
  }
  // 4 short legs
  [[-0.24, -0.20], [0.24, -0.20], [-0.24, 0.20], [0.24, 0.20]].forEach(([dx, dz]) => {
    batch.addCylinder('metal_black', 0.014, 0.012, 0.04, 10, {
      pos: [8.19 + dx, 0.02, 6.785 + dz]
    });
  });
  // Matte black round ceramic vase on chest
  batch.addCylinder('metal_black', 0.055, 0.075, 0.22, 20, {
    pos: [8.19, 0.94, 6.785]
  });
  // Slender natural branches
  batch.addCylinder('wood_teak_brown', 0.006, 0.008, 0.42, 8, {
    pos: [8.19, 1.26, 6.785], rot: [0.08, 0, 0.05]
  });
  batch.addCylinder('wood_teak_brown', 0.005, 0.007, 0.36, 8, {
    pos: [8.16, 1.24, 6.80], rot: [-0.10, 0, -0.12]
  });
  batch.addCylinder('wood_teak_brown', 0.005, 0.007, 0.34, 8, {
    pos: [8.22, 1.23, 6.77], rot: [0.12, 0, 0.15]
  });

  // ============================================================
  // 4. WEST ALCOVE DRESSING & READING NOOK
  // ============================================================
  // West Wall Secondary Wardrobe (x: 6.04..6.60, z: 7.82..9.62, y: 0..2.45)
  const wPanelW = (9.62 - 7.82) / 3; // 0.60
  for (let i = 0; i < 3; i++) {
    const cz = 7.82 + wPanelW * (i + 0.5);
    batch.addBox('wood_golden_teak', 0.55, 2.45, wPanelW - 0.008, {
      pos: [6.32, 1.225, cz], radius: 0.006, grain: 'y'
    });
    // Recessed black pull
    batch.addBox('metal_black', 0.014, 0.30, 0.012, {
      pos: [6.60, 1.20, cz + wPanelW * 0.35], radius: 0.003
    });
  }
  // Wardrobe top trim
  batch.addBox('wood_golden_teak', 0.57, 0.04, 1.82, {
    pos: [6.32, 2.47, 8.72], radius: 0.004, grain: 'z'
  });

  // Aalto Blue Wool Rug (x: 6.72..7.62, z: 8.85..10.05)
  batch.addBox('fabric_aalto_blue', 0.90, 0.012, 1.20, {
    pos: [7.17, 0.006, 9.45], radius: 0.004, grain: 'z'
  });

  // Aalto Bentwood Cream Reading Armchair at (7.18, 9.48), rotY = 0.65
  const chairGroup = new THREE.Group();
  chairGroup.position.set(7.18, 0, 9.48);
  chairGroup.rotation.y = 0.65;
  // Seat cushion
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.14, 0.60),
    ctx.mat('fabric_linen_oat')
  );
  seat.position.set(0, 0.42, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chairGroup.add(seat);
  // Back cushion (angled)
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.52, 0.12),
    ctx.mat('fabric_linen_oat')
  );
  back.position.set(0, 0.72, -0.26);
  back.rotation.x = -0.18;
  back.castShadow = true;
  chairGroup.add(back);
  // Bentwood armrests (curved via torus segments)
  const armGeo = new THREE.TorusGeometry(0.28, 0.022, 8, 16, Math.PI * 0.9);
  const armMat = ctx.mat('wood_birch_light');
  const armL = new THREE.Mesh(armGeo, armMat);
  armL.position.set(-0.34, 0.62, 0.02);
  armL.rotation.set(Math.PI / 2, 0, Math.PI * 0.55);
  armL.castShadow = true;
  chairGroup.add(armL);
  const armR = new THREE.Mesh(armGeo, armMat);
  armR.position.set(0.34, 0.62, 0.02);
  armR.rotation.set(Math.PI / 2, 0, -Math.PI * 0.55);
  armR.castShadow = true;
  chairGroup.add(armR);
  // Bentwood legs (4)
  const legGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.42, 10);
  [[-0.28, -0.26], [0.28, -0.26], [-0.28, 0.26], [0.28, 0.26]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, armMat);
    leg.position.set(lx, 0.21, lz);
    leg.castShadow = true;
    chairGroup.add(leg);
  });
  group.add(chairGroup);

  // Small Round Teak Side Table at (6.78, 9.85, h=0.52)
  batch.addCylinder('wood_golden_teak', 0.22, 0.22, 0.025, 24, {
    pos: [6.78, 0.52, 9.85]
  });
  batch.addCylinder('wood_golden_teak', 0.025, 0.025, 0.50, 12, {
    pos: [6.78, 0.26, 9.85]
  });
  batch.addCylinder('wood_golden_teak', 0.16, 0.16, 0.02, 20, {
    pos: [6.78, 0.01, 9.85]
  });
  // Small ceramic cup on table
  batch.addCylinder('ceramic_white', 0.035, 0.030, 0.07, 16, {
    pos: [6.78, 0.57, 9.85]
  });

  // Pleated Floor Lamp at (7.52, 9.88, h=1.42)
  batch.addCylinder('metal_black', 0.012, 0.014, 1.30, 12, {
    pos: [7.52, 0.65, 9.88]
  });
  batch.addCylinder('metal_black', 0.14, 0.14, 0.02, 20, {
    pos: [7.52, 0.01, 9.88]
  });
  // Tiered white pleated shade (emissive)
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff2dc,
    emissive: new THREE.Color(0xffcf86),
    emissiveIntensity: 0.35,
    roughness: 0.5,
    metalness: 0.0
  });
  if (ctx.addEmissive) {
    ctx.addEmissive('master_floor_lamp', shadeMat, { day: 0.15, dusk: 0.85, night: 1.8 });
  }
  const shade1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.20, 0.18, 24, 1, true),
    shadeMat
  );
  shade1.position.set(7.52, 1.32, 9.88);
  shade1.castShadow = false;
  group.add(shade1);
  const shade2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 0.14, 24, 1, true),
    shadeMat
  );
  shade2.position.set(7.52, 1.46, 9.88);
  shade2.castShadow = false;
  group.add(shade2);

  // ============================================================
  // 5. SOUTH BAY WINDOW
  // ============================================================
  // Tufted bay cushion (x: 7.80..10.02, z: 10.22..10.76, y: 0.48..0.55)
  batch.addBox('fabric_linen_oat', 2.22, 0.07, 0.54, {
    pos: [8.91, 0.515, 10.49], radius: 0.030, grain: 'x'
  });
  // Bay bench base (below cushion)
  batch.addBox('wood_golden_teak', 2.26, 0.48, 0.58, {
    pos: [8.91, 0.24, 10.49], radius: 0.008, grain: 'x'
  });
  // 2 accent cushions
  batch.addBox('fabric_aalto_blue', 0.36, 0.14, 0.36, {
    pos: [8.30, 0.62, 10.49], radius: 0.045, grain: 'x'
  });
  batch.addBox('fabric_honey', 0.36, 0.14, 0.36, {
    pos: [9.52, 0.62, 10.49], radius: 0.045, grain: 'x'
  });

  // Pleated cream linen curtains with navy trim (both sides of bay)
  const buildCurtain = (xPos) => {
    // Main pleated curtain panel
    for (let i = 0; i < 5; i++) {
      const px = xPos + (i - 2) * 0.045;
      batch.addBox('fabric_linen_oat', 0.038, 2.30, 0.06, {
        pos: [px, 1.35, 10.80], radius: 0.015, grain: 'y'
      });
    }
    // Navy trim strip at bottom
    batch.addBox('fabric_navy', 0.24, 0.06, 0.065, {
      pos: [xPos, 0.22, 10.80], radius: 0.010, grain: 'x'
    });
    // Curtain rod
    batch.addCylinder('metal_black', 0.012, 0.012, 0.30, 10, {
      pos: [xPos, 2.52, 10.80], rot: [0, 0, Math.PI / 2]
    });
  };
  buildCurtain(7.72);
  buildCurtain(10.08);

  // ============================================================
  // COMMIT BATCH & ADD TO SCENE
  // ============================================================
  batch.commit(group, 'masterSuiteBatch');
  ctx.scene.add(group);
  return group;
}
