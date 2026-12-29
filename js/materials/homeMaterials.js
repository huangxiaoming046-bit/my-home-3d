/**
 * Whole-home additive procedural PBR materials for Aalto Japandi apartment.
 * Registers 13 new materials into ctx.lib so existing 39 bedroom materials remain untouched.
 */
import * as THREE from 'three';

function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  drawFn(g, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function registerHomeMaterials(ctx) {
  const lib = ctx.lib;
  if (!lib) return;

  const extra = new Map();

  // 1. Lake Blue-Grey handmade 10x10cm square tiles (厨房防溅墙/餐边柜)
  {
    const rng = seededRand(101);
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#9c988e'; // warm mortar grout
      g.fillRect(0, 0, S, S);
      const n = 8;
      const cell = S / n;
      const gap = 3;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const dr = Math.round((rng() - 0.5) * 16);
          const dg = Math.round((rng() - 0.5) * 14);
          const db = Math.round((rng() - 0.5) * 16);
          const rr = Math.min(255, Math.max(0, 91 + dr));
          const gg = Math.min(255, Math.max(0, 110 + dg));
          const bb = Math.min(255, Math.max(0, 120 + db));
          g.fillStyle = `rgb(${rr},${gg},${bb})`;
          g.fillRect(c * cell + gap / 2, r * cell + gap / 2, cell - gap, cell - gap);
          // subtle handcrafted glaze highlight
          const grad = g.createLinearGradient(c * cell, r * cell, (c + 1) * cell, (r + 1) * cell);
          grad.addColorStop(0, 'rgba(255,255,255,0.08)');
          grad.addColorStop(1, 'rgba(0,0,0,0.08)');
          g.fillStyle = grad;
          g.fillRect(c * cell + gap / 2, r * cell + gap / 2, cell - gap, cell - gap);
        }
      }
    }, 1.25, 1.25, true);
    extra.set('tile_lake_blue', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.28, metalness: 0.0, clearcoat: 0.42, clearcoatRoughness: 0.22,
    }));
  }

  // 2. Misty Blue-Gray mineral stone (云雾蓝灰石材台盆)
  {
    const rng = seededRand(202);
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#6f757c';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 650; i++) {
        const x = rng() * S, y = rng() * S;
        const rad = 8 + rng() * 44;
        const v = rng();
        g.fillStyle = v > 0.55
          ? `rgba(148,154,160,${0.04 + rng() * 0.08})`
          : `rgba(54,62,74,${0.05 + rng() * 0.09})`;
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
    }, 1.0, 1.0, true);
    extra.set('stone_misty_gray', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.62, metalness: 0.0, clearcoat: 0.08, clearcoatRoughness: 0.55,
    }));
  }

  // 3. Warm White horizontal subway tiles (公卫/主卫墙砖)
  {
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#cfc9be';
      g.fillRect(0, 0, S, S);
      const rows = 16, cols = 4;
      const rh = S / rows, cw = S / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          g.fillStyle = (r + c) % 3 === 0 ? '#f1eee6' : '#edeae2';
          g.fillRect(c * cw + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        }
      }
    }, 1.2, 1.2, true);
    extra.set('tile_subway_white', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.34, metalness: 0.0, clearcoat: 0.25, clearcoatRoughness: 0.28,
    }));
  }

  // 4. Warm Terrazzo matte tile (厨卫/阳台地砖)
  {
    const rng = seededRand(404);
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#c5bfb3';
      g.fillRect(0, 0, S, S);
      const cols = ['#8f877b', '#a89f91', '#dbd5c9', '#6e7275', '#a97b5b'];
      for (let i = 0; i < 900; i++) {
        g.fillStyle = cols[Math.floor(rng() * cols.length)];
        const x = rng() * S, y = rng() * S;
        const rx = 2 + rng() * 6, ry = 2 + rng() * 5;
        g.beginPath();
        g.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
      // large 600x600 tile seam
      g.strokeStyle = 'rgba(110,104,95,0.45)';
      g.lineWidth = 2;
      g.strokeRect(1, 1, S - 2, S - 2);
    }, 1.6, 1.6, true);
    extra.set('tile_terrazzo', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.56, metalness: 0.0, clearcoat: 0.08, clearcoatRoughness: 0.45,
    }));
  }

  // 5. Terracotta vertical slim tiles (陶土红竖砖点缀)
  {
    const rng = seededRand(505);
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#ddd3c5';
      g.fillRect(0, 0, S, S);
      const cols = 12, rows = 4;
      const cw = S / cols, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const d = Math.round((rng() - 0.5) * 18);
          g.fillStyle = `rgb(${172 + d},${94 + Math.round(d * 0.6)},${71 + Math.round(d * 0.5)})`;
          g.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
    }, 1.2, 1.2, true);
    extra.set('tile_terracotta', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.52, metalness: 0.0, clearcoat: 0.14, clearcoatRoughness: 0.4,
    }));
  }

  // 6. Aalto Blue woven wool (阿尔托蓝)
  extra.set('fabric_aalto_blue', new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#235d9f'),
    roughness: 0.88, metalness: 0.0,
    sheen: 0.45, sheenRoughness: 0.78, sheenColor: new THREE.Color('#4a83c2'),
  }));

  // 7. Misty Blue-Gray sofa upholstery (云雾蓝灰布艺沙发)
  extra.set('fabric_misty_blue', new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#5d778d'),
    roughness: 0.86, metalness: 0.0,
    sheen: 0.48, sheenRoughness: 0.76, sheenColor: new THREE.Color('#88a1b5'),
  }));

  // 8. Light Birch Bentwood (阿尔托蜂蜜桦木曲木)
  {
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#dbb680';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 60; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(175,130,72,0.12)' : 'rgba(245,224,185,0.14)';
        g.fillRect(0, (i / 60) * S, S, 3);
      }
    }, 1, 1, true);
    extra.set('wood_birch_light', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.42, metalness: 0.0, clearcoat: 0.18, clearcoatRoughness: 0.35,
    }));
  }

  // 9. Terracotta Matte Metal (公卫陶红龙头)
  extra.set('metal_terracotta', new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#843b2c'),
    roughness: 0.36, metalness: 0.55,
  }));

  // 10. Brushed Stainless Steel (拉丝不锈钢)
  extra.set('metal_stainless', new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8cdd1'),
    roughness: 0.28, metalness: 0.88,
  }));

  // 11. Blue-White Houndstooth Bedding (主卧蓝白千鸟格床品)
  {
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#ece8df';
      g.fillRect(0, 0, S, S);
      const step = 16;
      g.fillStyle = '#2c5b84';
      for (let y = 0; y < S; y += step) {
        for (let x = 0; x < S; x += step) {
          const odd = ((x / step) + (y / step)) % 2 === 0;
          if (odd) {
            g.fillRect(x, y, step * 0.65, step * 0.65);
            g.fillRect(x + step * 0.45, y + step * 0.45, step * 0.45, step * 0.45);
          } else {
            g.fillRect(x + 2, y + 2, step * 0.35, step * 0.35);
          }
        }
      }
    }, 4.5, 4.5, true);
    extra.set('fabric_houndstooth', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.88, metalness: 0.0, sheen: 0.35, sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#c8d8e6'),
    }));
  }

  // 12. Aalto 400 Zebra Fabric (客厅斑马纹休闲椅)
  {
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#efe7d8';
      g.fillRect(0, 0, S, S);
      g.fillStyle = '#2d241e';
      for (let row = 0; row < 12; row++) {
        const y0 = (row / 12) * S;
        g.beginPath();
        g.moveTo(0, y0);
        for (let x = 0; x <= S; x += 16) {
          const wave = Math.sin(x * 0.055 + row * 1.3) * 8;
          g.lineTo(x, y0 + wave);
        }
        for (let x = S; x >= 0; x -= 16) {
          const wave = Math.sin(x * 0.055 + row * 1.3) * 8 + 7 + (row % 2) * 3;
          g.lineTo(x, y0 + wave);
        }
        g.closePath();
        g.fill();
      }
    }, 1.4, 1.4, true);
    extra.set('fabric_zebra', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.85, metalness: 0.0, sheen: 0.3, sheenRoughness: 0.82,
      sheenColor: new THREE.Color('#e6dfd2'),
    }));
  }

  // 13. Teak Ceiling Planks (客厅金柚木条板吊顶)
  {
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#9c6230';
      g.fillRect(0, 0, S, S);
      const planks = 12;
      const pw = S / planks;
      for (let i = 0; i < planks; i++) {
        const shade = (i % 3 - 1) * 7;
        g.fillStyle = `rgb(${156 + shade},${98 + Math.round(shade * 0.7)},${48 + Math.round(shade * 0.4)})`;
        g.fillRect(i * pw + 1.5, 0, pw - 3, S);
        g.fillStyle = 'rgba(42,22,8,0.55)';
        g.fillRect(i * pw, 0, 2, S);
      }
    }, 1.8, 1.8, true);
    extra.set('ceiling_teak', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.56, metalness: 0.0, clearcoat: 0.12, clearcoatRoughness: 0.45,
    }));
  }

  // 14. Warm Gray Microcement TV Wall (客厅暖灰微水泥肌理电视墙)
  {
    const rng = seededRand(1404);
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#c4c0b8';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 900; i++) {
        const x = rng() * S, y = rng() * S;
        const rx = 18 + rng() * 58, ry = 10 + rng() * 36;
        g.fillStyle = rng() > 0.5
          ? `rgba(218,214,206,${0.04 + rng() * 0.06})`
          : `rgba(142,138,130,${0.04 + rng() * 0.06})`;
        g.beginPath();
        g.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
    }, 1.0, 1.0, true);
    extra.set('wall_microcement', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.78, metalness: 0.0, clearcoat: 0.03, clearcoatRoughness: 0.85,
    }));
  }

  // 15. Foyer Matte Slate-Gray Stone Tiles (玄关 1m 齐平深灰石砖落尘区)
  {
    const rng = seededRand(1505);
    const map = makeCanvasTex(512, (g, S) => {
      g.fillStyle = '#5c6268';
      g.fillRect(0, 0, S, S);
      const rows = 4, cols = 2;
      const rh = S / rows, cw = S / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset;
          const y = r * rh;
          const d = Math.round((rng() - 0.5) * 14);
          g.fillStyle = `rgb(${112 + d},${117 + d},${122 + d})`;
          g.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        }
      }
      for (let i = 0; i < 450; i++) {
        g.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
        g.beginPath();
        g.arc(rng() * S, rng() * S, 6 + rng() * 24, 0, Math.PI * 2);
        g.fill();
      }
    }, 1.5, 1.5, true);
    extra.set('tile_slate_gray', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.68, metalness: 0.0, clearcoat: 0.06, clearcoatRoughness: 0.6,
    }));
  }

  // 16. Deep Charcoal Wool Rug (客厅深墨灰羊毛地毯)
  {
    const rng = seededRand(1606);
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#3c434a';
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 3) {
        g.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
        g.fillRect(0, y, S, 1.5);
      }
      for (let i = 0; i < 600; i++) {
        g.fillStyle = rng() > 0.5 ? 'rgba(130,142,152,0.08)' : 'rgba(20,24,28,0.10)';
        g.fillRect(rng() * S, rng() * S, 2, 2);
      }
    }, 6, 6, true);
    extra.set('rug_charcoal', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.94, metalness: 0.0, sheen: 0.55, sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#6a737d'),
    }));
  }

  // 17. Warm Sage-Gray Linen Sofa Fabric (客厅暖灰/灰绿挺括棉麻沙发)
  extra.set('fabric_sofa_sage', new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#777c75'),
    roughness: 0.88, metalness: 0.0, sheen: 0.46, sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#a4aaa1'),
  }));

  // 18. Deep Sea Blue Matte Lacquer (方案C3 电视书架墙南端 1 组深海蓝点睛双抽)
  extra.set('cabinet_deep_blue', new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2c4860'),
    roughness: 0.42, metalness: 0.02, clearcoat: 0.14, clearcoatRoughness: 0.45,
  }));

  // 19. Warm Honey-Caramel Full-Grain Leather (玄关换鞋卡座软垫 & 沙发焦糖皮抱枕)
  {
    const rng = seededRand(1909);
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#b46930';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = rng() > 0.5 ? 'rgba(235,175,112,0.08)' : 'rgba(92,44,14,0.09)';
        g.beginPath();
        g.arc(rng() * S, rng() * S, 1.5 + rng() * 6, 0, Math.PI * 2);
        g.fill();
      }
    }, 2, 2, true);
    extra.set('leather_honey_caramel', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.46, metalness: 0.0, clearcoat: 0.22, clearcoatRoughness: 0.38,
    }));
  }

  // 20. Warm Cream Textured Woven Wool Rug (客厅暖米编织大地毯)
  {
    const rng = seededRand(2020);
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#e3dac9';
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 6) {
        g.fillStyle = y % 12 === 0 ? 'rgba(176,158,132,0.22)' : 'rgba(255,250,240,0.25)';
        g.fillRect(0, y, S, 3);
      }
      for (let x = 0; x < S; x += 8) {
        g.fillStyle = 'rgba(155,138,114,0.14)';
        g.fillRect(x, 0, 2, S);
      }
      for (let i = 0; i < 600; i++) {
        g.fillStyle = rng() > 0.5 ? 'rgba(255,252,245,0.12)' : 'rgba(130,114,92,0.12)';
        g.fillRect(rng() * S, rng() * S, 2, 2);
      }
    }, 8, 8, true);
    extra.set('rug_cream_woven', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.94, metalness: 0.0, sheen: 0.45, sheenRoughness: 0.88,
      sheenColor: new THREE.Color('#f4eee2'),
    }));
  }

  // 21. Warm Oatmeal-Beige Textured Slub Linen (客厅燕麦亚麻实木框三人沙发)
  {
    const rng = seededRand(2121);
    const map = makeCanvasTex(256, (g, S) => {
      g.fillStyle = '#cfc4b2';
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 3) {
        g.fillStyle = y % 6 === 0 ? 'rgba(255,248,236,0.12)' : 'rgba(140,124,102,0.10)';
        g.fillRect(0, y, S, 1.5);
      }
      for (let i = 0; i < 700; i++) {
        g.fillStyle = rng() > 0.5 ? 'rgba(248,240,226,0.10)' : 'rgba(118,104,86,0.10)';
        g.fillRect(rng() * S, rng() * S, 3, 1.5);
      }
    }, 6, 6, true);
    extra.set('fabric_sofa_oatmeal', new THREE.MeshPhysicalMaterial({
      map, roughness: 0.90, metalness: 0.0, sheen: 0.42, sheenRoughness: 0.80,
      sheenColor: new THREE.Color('#ece4d6'),
    }));
  }

  // Patch lib.get / lib.has / lib.materials cleanly
  const origGet = lib.get.bind(lib);
  const origHas = lib.has.bind(lib);
  for (const [k, m] of extra.entries()) {
    lib.materials[k] = m;
  }
  lib.has = (key) => extra.has(key) || origHas(key);
  lib.get = (key) => (extra.has(key) ? extra.get(key) : origGet(key));
}
