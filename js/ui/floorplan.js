/**
 * 全屋 2D 建筑平面图（SVG 动态生成，1:1 对齐 V8 AutoCAD 矢量 PDF 精确毫米级坐标）
 * 点击任意房间或核心家具即可飞往对应 3D 机位鉴赏。
 */
const S = 100; // 1m = 100 SVG units

const C = {
  bg: '#EFE9DC',
  wall: '#3F372F',
  floorWood: '#EADBC5',
  floorMyRoom: '#E2D0B6',
  floorTile: '#D8D6CF',
  floorSlate: '#8D9399',
  floorBath: '#D4DFE7',
  accentBlue: '#2A629A',
  accentMisty: '#647987',
  accentSage: '#787E74',
  accentOlive: '#7D8458',
  furniture: '#C69E6E',
  furnitureDark: '#8F6237',
  microcement: '#B9B4AA',
  brass: '#B89352',
  doorBlue: '#3A638E',
  ink: '#2A221A',
  sub: '#685B4B',
  dim: '#7A6248',
  plant: '#5E7F52',
};

const u = (m) => Number((m * S).toFixed(1));

function rect(x1, z1, x2, z2, attrs = '') {
  const X = u(Math.min(x1, x2));
  const Z = u(Math.min(z1, z2));
  const W = u(Math.abs(x2 - x1));
  const H = u(Math.abs(z2 - z1));
  return `<rect x="${X}" y="${Z}" width="${W}" height="${H}" ${attrs}/>`;
}

function line(x1, z1, x2, z2, attrs = '') {
  return `<line x1="${u(x1)}" y1="${u(z1)}" x2="${u(x2)}" y2="${u(z2)}" ${attrs}/>`;
}

function circle(cx, cz, r, attrs = '') {
  return `<circle cx="${u(cx)}" cy="${u(cz)}" r="${u(r)}" ${attrs}/>`;
}

function text(cx, cz, str, { fs = 18, color = C.ink, weight = 600, rotate = 0 } = {}) {
  const tr = rotate ? ` transform="rotate(${rotate} ${u(cx)} ${u(cz)})"` : '';
  return `<text x="${u(cx)}" y="${u(cz)}" fill="${color}" font-size="${fs}" font-weight="${weight}" text-anchor="middle" dominant-baseline="middle"${tr}>${str}</text>`;
}

export function createFloorplan(ctx, { uiRoot, onSelectFurniture } = {}) {
  const wrap = document.createElement('div');
  wrap.id = 'ui-floorplan';
  wrap.className = 'ui-floorplan';
  wrap.innerHTML = `
    <style>
      .fp-hit { cursor: pointer; transition: filter 0.16s ease, opacity 0.16s ease; }
      .fp-hit:hover { filter: brightness(1.06); }
      .fp-hit:hover rect.fp-hl, .fp-hit:hover circle.fp-hl { stroke: #9D5A2A; stroke-width: 5; }
    </style>
    <div class="ui-floorplan-stage">
      <svg class="ui-floorplan-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="爱博三村402全屋V8 AutoCAD精确平面图"></svg>
    </div>
    <div class="ui-floorplan-caption">点击 V8 AutoCAD 精确平面图中任意空间或家具，立即飞往对应 3D 机位鉴赏（玄关 1940×1520 · 2350 厨房 · 2650 餐厅 · 550 双柱垛阳光阳台 · 1.73m 宽廊口）</div>
  `;
  if (uiRoot) uiRoot.appendChild(wrap);

  const svgEl = wrap.querySelector('.ui-floorplan-svg');

  // Room zones (exact V8 AutoCAD coordinates: x 0..11.15, z -0.39..10.15)
  const rooms = [
    { id: 'myroom', name: '我的房间', sub: '已定稿 V3.4 · 2770×4350', x1: 0.0, z1: 0.0, x2: 2.77, z2: 4.35, fill: C.floorMyRoom, cam: 'myroom' },
    { id: 'living', name: '客厅与阳光阳台', sub: '3650×5270 · 550双柱垛', x1: 3.01, z1: -0.39, x2: 6.66, z2: 4.88, fill: C.floorWood, cam: 'living' },
    { id: 'foyer', name: '玄关 1940×1520', sub: '1.94×1.43m 零高差落尘区', x1: 1.83, z1: 4.68, x2: 3.77, z2: 6.11, fill: C.floorSlate, cam: 'foyer' },
    { id: 'dining', name: '餐厅', sub: '2650×2800', x1: 4.01, z1: 6.11, x2: 6.66, z2: 8.91, fill: C.floorWood, cam: 'dining' },
    { id: 'balcony', name: '生活阳台', sub: '2650×1240', x1: 4.01, z1: 8.91, x2: 6.66, z2: 10.15, fill: C.floorTile, cam: 'balcony' },
    { id: 'elder', name: '次卧二 · 老人房', sub: '3370×3600', x1: 6.90, z1: 0.56, x2: 10.27, z2: 4.16, fill: C.floorWood, cam: 'elder' },
    { id: 'bath', name: '公卫湿区', sub: '1830×1750', x1: 9.32, z1: 4.40, x2: 11.15, z2: 6.15, fill: C.floorBath, cam: 'bath' },
    { id: 'masterBath', name: '主卫马桶间', sub: '1450×1070', x1: 6.90, z1: 7.08, x2: 8.35, z2: 8.15, fill: C.floorBath, cam: 'master' },
    { id: 'master', name: '主卧套房', sub: '2720×3760 + 壁龛', x1: 8.43, z1: 6.39, x2: 11.15, z2: 10.15, fill: C.floorWood, cam: 'master' },
  ];

  // Interactive clickable furniture hotspots (higher priority than room background)
  const hotspots = [
    { cam: 'tvWall', label: '通顶原木满墙书架电视墙', x1: 6.22, z1: 1.12, x2: 6.66, z2: 4.42 },
    { cam: 'sofaBack', label: '燕麦实木沙发与茶水吧过道', x1: 3.88, z1: 1.75, x2: 4.86, z2: 3.92 },
    { cam: 'windowNook', label: '550双柱垛阳光阳台', x1: 3.01, z1: -0.39, x2: 6.66, z2: 1.05 },
    { cam: 'foyer', label: '玄关 1940×1520 换鞋放菜驿站', x1: 1.83, z1: 4.35, x2: 3.77, z2: 6.11 },
    { cam: 'corridorVanity', label: '灰湖蓝干区洗手台', x1: 6.66, z1: 6.15, x2: 8.43, z2: 6.92 },
  ];

  function buildSVG() {
    svgEl.setAttribute('viewBox', '-110 -180 1350 1360');
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const p = [];
    p.push(`<rect x="-110" y="-180" width="1350" height="1360" fill="${C.bg}"/>`);

    // 1. Bay Window bases
    p.push(rect(0.68, -0.80, 2.09, 0.0, `fill="${C.floorMyRoom}" stroke="${C.wall}" stroke-width="8"`));
    p.push(rect(7.55, -0.14, 9.60, 0.56, `fill="${C.floorWood}" stroke="${C.wall}" stroke-width="8"`));
    p.push(rect(8.55, 10.15, 11.03, 10.85, `fill="${C.floorWood}" stroke="${C.wall}" stroke-width="8"`));
    p.push(rect(6.90, 9.65, 8.13, 9.83, `fill="${C.floorWood}" stroke="none"`));

    // 2. Stepped floor backgrounds (zero overlap!)
    // Kitchen stepped polygon: (2.12,6.31)-(3.77,6.31)-(3.77,10.15)-(1.42,10.15)-(1.42,8.75)-(2.12,8.75)
    p.push(`<polygon points="${u(2.12)},${u(6.31)} ${u(3.77)},${u(6.31)} ${u(3.77)},${u(10.15)} ${u(1.42)},${u(10.15)} ${u(1.42)},${u(8.75)} ${u(2.12)},${u(8.75)}" fill="${C.floorTile}" stroke="none"/>`);
    // Master West Alcove
    p.push(rect(6.90, 8.30, 8.43, 9.65, `fill="${C.floorWood}" stroke="none"`));
    // Foyer under-cabinet teak strip (x: 1.83..3.01, z: 4.36..4.68)
    p.push(rect(1.83, 4.36, 3.01, 4.68, `fill="${C.floorWood}" stroke="none"`));
    // Living south / Transition / Corridor / Dry Vanity / Master entry continuous teak
    p.push(rect(3.77, 4.68, 6.66, 6.11, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(6.66, 4.42, 9.32, 6.15, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(6.76, 6.15, 8.43, 6.92, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(8.43, 6.15, 9.32, 6.39, `fill="${C.floorWood}" stroke="none"`));
    // Kitchen north apron (slate) & east threshold (teak)
    p.push(rect(2.53, 6.11, 3.77, 6.31, `fill="${C.floorSlate}" fill-opacity="0.72" stroke="none"`));
    p.push(rect(1.59, 5.10, 1.83, 6.10, `fill="${C.floorSlate}" fill-opacity="0.72" stroke="none"`));
    p.push(rect(3.77, 7.41, 4.01, 8.91, `fill="${C.floorWood}" stroke="none"`));

    // Room floor fills
    for (const r of rooms) {
      p.push(rect(r.x1, r.z1, r.x2, r.z2, `fill="${r.fill}" stroke="none"`));
    }

    // Sunlit balcony daylight wash (1.20m deep: z -0.39..0.81)
    p.push(rect(3.01, -0.39, 6.66, 0.81, `fill="#F6EEDA" fill-opacity="0.48" stroke="none"`));

    // Foyer 1.94m × 1.43m slate stone tile grid + brass transition strips
    p.push(line(2.47, 4.68, 2.47, 6.11, `stroke="#6E747A" stroke-width="1.8" stroke-opacity="0.5"`));
    p.push(line(3.12, 4.68, 3.12, 6.11, `stroke="#6E747A" stroke-width="1.8" stroke-opacity="0.5"`));
    p.push(line(1.83, 5.16, 3.77, 5.16, `stroke="#6E747A" stroke-width="1.8" stroke-opacity="0.5"`));
    p.push(line(1.83, 5.63, 3.77, 5.63, `stroke="#6E747A" stroke-width="1.8" stroke-opacity="0.5"`));
    // Brushed brass strips at x = 3.77 & z = 6.11
    p.push(line(3.77, 4.68, 3.77, 6.11, `stroke="${C.brass}" stroke-width="4.5"`));
    p.push(line(2.53, 6.11, 3.77, 6.11, `stroke="${C.brass}" stroke-width="4"`));

    // 3. Living Room Perimeter Teak Soffit & Cove Dashed Guide (z: 1.05..4.88, inner 3.50..6.16, 1.25..4.48)
    p.push(rect(3.01, 1.05, 6.66, 4.88, `fill="none" stroke="${C.furnitureDark}" stroke-width="2" stroke-dasharray="10 6" stroke-opacity="0.45"`));
    p.push(rect(3.50, 1.25, 6.16, 4.48, `fill="none" stroke="#C98A3A" stroke-width="3" stroke-dasharray="12 8"`));

    // Living Room Warm Cream Rug (4.18..6.06, 1.54..4.10)
    p.push(rect(4.18, 1.54, 6.06, 4.10, `fill="#F5EFE3" fill-opacity="0.88" stroke="#D5C7AE" stroke-width="2" rx="5"`));

    // 4. Overhead Balcony Portal Beam dashed centerline (z = 0.93) + TV wall warm wash guide (z: 1.12..4.36)
    p.push(line(3.56, 0.93, 6.11, 0.93, `stroke="${C.dim}" stroke-width="3" stroke-dasharray="10 6"`));
    p.push(line(6.62, 1.12, 6.62, 4.36, `stroke="#E8A94B" stroke-width="3.5"`));

    // 5. Architectural Walls & Piers (exact V8 AutoCAD!)
    const wAttrs = `fill="${C.wall}" stroke="none"`;
    // My Room (UNTOUCHED)
    p.push(rect(-0.24, -0.24, 0.00, 4.59, wAttrs));
    p.push(rect(0.00, -0.24, 0.68, 0.00, wAttrs));
    p.push(rect(2.09, -0.24, 2.77, 0.00, wAttrs));
    p.push(rect(0.00, 4.35, 1.83, 4.59, wAttrs)); // Solid south wall below My Room west
    p.push(rect(1.83, 4.28, 3.01, 4.36, wAttrs)); // Recessed shoe-cabinet back wall (1.18m wide!)
    p.push(rect(3.00, 4.35, 3.03, 4.68, wAttrs)); // Neat 30mm east end cheek
    // My Room / Living shared wall (x: 2.77..3.01, door gap z:2.13..2.95)
    p.push(rect(2.77, -0.63, 3.01, 2.13, wAttrs));
    p.push(rect(2.77, 2.95, 3.01, 4.35, wAttrs));
    // Foyer west entry wall (x: 1.59..1.83, doorway z: 5.10..6.10 = 1.00m wide!)
    p.push(rect(1.59, 4.59, 1.83, 5.10, wAttrs));
    p.push(rect(1.59, 6.10, 1.83, 6.31, wAttrs));
    // Living North balcony outer piers (z: -0.63..-0.39) + black-frame window (z: -0.47) + walnut blinds (z: -0.39)
    p.push(rect(3.01, -0.63, 3.34, -0.39, wAttrs));
    p.push(rect(6.26, -0.63, 6.66, -0.39, wAttrs));
    p.push(rect(3.34, -0.51, 6.26, -0.43, `fill="#2B2E31"`));
    p.push(line(3.37, -0.39, 6.23, -0.39, `stroke="#7D5232" stroke-width="5" stroke-dasharray="14 6"`));
    // Living East Wall (x: 6.66..6.90, z: -0.63..4.42) — FLUSH with Dining East Wall!
    p.push(rect(6.66, -0.63, 6.90, 4.42, wAttrs));
    // Twin AutoCAD Balcony Structural Column Piers (550×240, z: 0.81..1.05!)
    p.push(rect(3.01, 0.81, 3.56, 1.05, wAttrs));
    p.push(rect(6.11, 0.81, 6.66, 1.05, wAttrs));
    // Elder Room (x: 6.90..10.27, z: 0.56..4.16)
    p.push(rect(6.90, 0.32, 7.55, 0.56, wAttrs));
    p.push(rect(9.60, 0.32, 10.27, 0.56, wAttrs));
    p.push(rect(10.27, 0.32, 10.51, 4.26, wAttrs));
    p.push(rect(7.80, 4.16, 10.27, 4.40, wAttrs)); // Solid east of SW door x: 6.90..7.80
    // East exterior wall (Wet Bath + Master: x: 11.15..11.39, z: 4.26..10.39)
    p.push(rect(11.15, 4.26, 11.39, 5.30, wAttrs));
    p.push(rect(11.15, 5.90, 11.39, 10.39, wAttrs));
    p.push(rect(11.21, 5.30, 11.33, 5.90, `fill="#8EB1CC"`)); // High frosted bath window
    // Public Wet Bath (x: 9.32..11.15, z: 4.40..6.15)
    p.push(rect(10.27, 4.26, 11.15, 4.40, wAttrs));
    p.push(rect(9.32, 4.26, 9.46, 4.40, wAttrs));
    p.push(rect(9.32, 5.20, 9.46, 6.15, wAttrs));
    p.push(rect(9.32, 6.15, 11.15, 6.39, wAttrs));
    // Corridor end-wall gallery (x: 6.66..6.76) + shared back wall (x: 6.66..8.43, z: 6.92..7.08)
    p.push(rect(6.66, 6.15, 6.76, 6.92, wAttrs));
    p.push(rect(6.66, 6.92, 8.43, 7.08, wAttrs));
    // Dining East Shared Wall (x: 6.66..6.90, z: 7.08..10.39) — 100% FLUSH with Living East Wall!
    p.push(rect(6.66, 7.08, 6.90, 10.39, wAttrs));
    // Master Toilet (x: 6.90..8.35, z: 7.08..8.15)
    p.push(rect(6.90, 8.15, 8.43, 8.30, wAttrs));
    p.push(rect(8.35, 7.68, 8.48, 8.30, wAttrs));
    // Master South step & bay
    p.push(rect(8.13, 9.65, 8.55, 10.39, wAttrs));
    p.push(rect(11.03, 10.15, 11.15, 10.39, wAttrs));
    p.push(rect(6.90, 9.70, 8.13, 9.78, `fill="#8EB1CC"`));
    // Kitchen walls (TRUE 2350mm wide: x: 1.42..3.77, z: 6.31..10.15)
    p.push(rect(1.83, 6.11, 2.53, 6.31, wAttrs)); // North solid west segment
    p.push(rect(1.88, 6.31, 2.12, 8.51, wAttrs)); // Upper west stepped wall
    p.push(rect(1.18, 8.51, 2.12, 8.75, wAttrs)); // Stepped jog wall
    p.push(rect(1.18, 8.75, 1.42, 10.39, wAttrs)); // Lower west exterior wall
    // Kitchen / Dining East shared wall (x: 3.77..4.01) with FULL 1.50m doorway z: 7.41..8.91
    p.push(rect(3.77, 6.11, 4.01, 7.41, wAttrs));
    p.push(rect(3.77, 8.91, 4.01, 10.39, wAttrs));
    // Kitchen north & east sliding doorway dashed guides
    p.push(line(2.53, 6.21, 3.77, 6.21, `stroke="${C.doorBlue}" stroke-width="4" stroke-dasharray="10 5"`));
    p.push(line(3.89, 7.41, 3.89, 8.91, `stroke="${C.doorBlue}" stroke-width="4" stroke-dasharray="10 5"`));
    // South facade Kitchen & Service Balcony
    p.push(rect(1.42, 10.15, 2.00, 10.39, wAttrs));
    p.push(rect(3.10, 10.15, 4.15, 10.39, wAttrs));
    p.push(rect(6.31, 10.15, 6.66, 10.39, wAttrs));
    p.push(rect(2.00, 10.22, 3.10, 10.32, `fill="#8EB1CC"`)); // Kitchen south window
    p.push(rect(4.15, 10.22, 6.31, 10.32, `fill="#8EB1CC"`)); // Service balcony south window
    // Service balcony 3-track slider guide at z = 8.91
    p.push(line(4.01, 8.91, 6.66, 8.91, `stroke="#7D858D" stroke-width="4" stroke-dasharray="14 6"`));

    // 6. Corridor 1.73m Opening Callout Arrow (z: 4.42..6.15 at x = 6.78)
    p.push(line(6.78, 4.46, 6.78, 6.11, `stroke="${C.doorBlue}" stroke-width="2.2" stroke-dasharray="6 4"`));
    p.push(text(6.78, 5.28, '1.73m 宽廊口', { fs: 10.5, color: C.doorBlue, rotate: -90, weight: 700 }));

    // 7. Door Swing Arcs
    // My Room door
    p.push(`<path d="M ${u(2.77)} ${u(2.95)} A ${u(0.82)} ${u(0.82)} 0 0 1 ${u(2.65)} ${u(2.94)}" fill="none" stroke="${C.doorBlue}" stroke-width="2" stroke-dasharray="4 3"/>`);
    p.push(line(2.77, 2.13, 2.66, 2.94, `stroke="${C.doorBlue}" stroke-width="4"`));
    // Elder Room SW door (x: 6.90..7.80, z: 4.16..4.40, swings north)
    p.push(`<path d="M ${u(7.80)} ${u(4.16)} A ${u(0.90)} ${u(0.90)} 0 0 0 ${u(7.54)} ${u(3.52)}" fill="none" stroke="${C.doorBlue}" stroke-width="2.5" stroke-dasharray="5 4"/>`);
    p.push(line(6.90, 4.16, 7.54, 3.52, `stroke="${C.doorBlue}" stroke-width="4"`));
    // Public Wet Bath frosted door (x: 9.39, z: 4.40..5.20)
    p.push(line(9.39, 4.40, 9.39, 5.20, `stroke="#4D89B2" stroke-width="4"`));
    // Master Entry door (x: 8.43..9.32, z: 6.39, swings south)
    p.push(`<path d="M ${u(9.32)} ${u(6.39)} A ${u(0.89)} ${u(0.89)} 0 0 1 ${u(9.15)} ${u(6.91)}" fill="none" stroke="${C.doorBlue}" stroke-width="2.5" stroke-dasharray="5 4"/>`);
    p.push(line(8.43, 6.39, 9.15, 6.91, `stroke="${C.doorBlue}" stroke-width="4"`));
    // Master Toilet doorway line (x: 8.41, z: 7.08..7.68)
    p.push(line(8.41, 7.08, 8.41, 7.68, `stroke="#4D89B2" stroke-width="3.5" stroke-dasharray="6 4"`));
    // Entry door red callout arrow (x = 1.71, z: 5.10..6.10 = 1.00m)
    p.push(line(1.71, 5.10, 1.71, 6.10, `stroke="#B33A2E" stroke-width="5"`));
    p.push(`<path d="M ${u(1.12)} ${u(5.60)} L ${u(1.56)} ${u(5.60)}" stroke="#B33A2E" stroke-width="4"/>`);
    p.push(`<polygon points="${u(1.62)},${u(5.60)} ${u(1.46)},${u(5.50)} ${u(1.46)},${u(5.70)}" fill="#B33A2E"/>`);

    // 8. Furniture Drawings (exact V8 AutoCAD placement!)
    // Foyer recessed shoe cabinet (full 1.17m alcove x: 1.83..3.00, front at z = 4.68)
    p.push(`<g class="fp-hit" data-cam="foyer" data-label="玄关 1940×1520 换鞋放菜驿站">` +
      rect(1.83, 4.36, 2.35, 4.68, `class="fp-hl" fill="#B57A4A" stroke="${C.ink}" stroke-width="2.2" rx="3"`) +
      rect(2.35, 4.36, 3.00, 4.68, `class="fp-hl" fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="2.2" rx="2"`) +
      text(2.09, 4.52, '换鞋凳', { fs: 9, color: '#FFF8EE', weight: 700 }) +
      text(2.675, 4.52, '藤编鞋柜', { fs: 9, color: '#FFF8EE', weight: 700 }) +
      `</g>`);

    // 1.20m Sunlit Balcony (z: -0.39..0.81)
    p.push(`<g class="fp-hit" data-cam="windowNook" data-label="550双柱垛阳光阳台">` +
      rect(3.01, -0.36, 3.45, 0.79, `class="fp-hl" fill="${C.furnitureDark}" fill-opacity="0.90" stroke="${C.ink}" stroke-width="2" rx="2"`) +
      text(3.23, 0.21, '阳台橡木柜', { fs: 9.5, color: '#FFF8EE', rotate: -90, weight: 700 }) +
      rect(3.60, -0.36, 5.15, -0.02, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="2" rx="2"`) +
      circle(3.85, -0.19, 0.11, `fill="${C.plant}" stroke="#3F5736" stroke-width="1.5"`) +
      circle(4.36, -0.19, 0.12, `fill="${C.plant}" stroke="#3F5736" stroke-width="1.5"`) +
      circle(4.86, -0.19, 0.10, `fill="${C.plant}" stroke="#3F5736" stroke-width="1.5"`) +
      text(4.38, 0.14, '花架', { fs: 10, color: '#3F5736', weight: 700 }) +
      circle(5.55, 0.30, 0.26, `class="fp-hl" fill="#DEC8A8" stroke="${C.furnitureDark}" stroke-width="3"`) +
      text(5.55, 0.30, '曲木椅', { fs: 9.5, color: C.ink, weight: 600 }) +
      circle(6.40, 0.36, 0.20, `fill="${C.plant}" stroke="#3F5736" stroke-width="2"`) +
      text(6.40, 0.36, '琴叶榕', { fs: 8.5, color: '#FFF', weight: 700 }) +
      `</g>`);

    // Compact 900mm West Tea & Coffee Bar
    p.push(`<g class="fp-hit" data-cam="sofaBack" data-label="西墙茶水咖啡吧">` +
      rect(3.01, 1.12, 3.39, 2.02, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="2.2" rx="2"`) +
      text(3.20, 1.57, '茶水吧 900', { fs: 9.5, color: C.ink, rotate: -90, weight: 700 }) +
      `</g>`);

    // Oatmeal 3-Seat Solid-Wood Sofa
    p.push(`<g class="fp-hit" data-cam="sofaBack" data-label="燕麦实木三人沙发">` +
      rect(3.96, 1.80, 4.82, 3.90, `class="fp-hl" fill="#DDD2BE" stroke="${C.furnitureDark}" stroke-width="4.5" rx="6"`) +
      rect(3.99, 1.86, 4.18, 3.84, `fill="#CBBBA0" stroke="none" rx="3"`) +
      text(4.46, 2.78, '燕麦三人沙发', { fs: 12.5, color: C.ink, weight: 700 }) +
      text(4.46, 3.04, '2100×860', { fs: 10, color: C.sub, weight: 600 }) +
      line(3.04, 3.10, 3.92, 3.10, `stroke="${C.doorBlue}" stroke-width="2.5"`) +
      text(3.48, 2.90, '过道', { fs: 10.5, color: C.doorBlue, weight: 700 }) +
      text(3.48, 3.31, '950mm', { fs: 10, color: C.doorBlue, weight: 700 }) +
      `</g>`);

    // Nesting Round Wood Coffee Tables
    p.push(`<g class="fp-hit" data-cam="living" data-label="客厅全景 · 嵌套圆茶几">` +
      circle(5.42, 2.66, 0.36, `class="fp-hl" fill="#C9A272" stroke="${C.furnitureDark}" stroke-width="2.8"`) +
      circle(5.18, 3.16, 0.25, `class="fp-hl" fill="#DEC096" stroke="${C.furnitureDark}" stroke-width="2.4"`) +
      text(5.42, 2.64, '大圆茶几', { fs: 9.5, color: C.ink, weight: 700 }) +
      text(5.18, 3.17, '小几', { fs: 9, color: C.ink, weight: 600 }) +
      `</g>`);

    // Full-Wall Golden-Teak Bookshelf TV Unit (6.26..6.66, 1.12..4.36)
    let tvBayLines = '';
    for (const bz of [1.76, 2.40, 3.04, 3.68]) {
      tvBayLines += line(6.26, bz, 6.66, bz, `stroke="#6A4624" stroke-width="1.6"`);
    }
    p.push(`<g class="fp-hit" data-cam="tvWall" data-label="通顶原木满墙书架电视墙">` +
      rect(6.26, 1.12, 6.66, 4.36, `class="fp-hl" fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="2.2" rx="2"`) +
      rect(6.26, 3.68, 6.66, 4.36, `fill="${C.accentBlue}" stroke="${C.ink}" stroke-width="1.8" rx="1"`) +
      tvBayLines +
      text(6.46, 2.40, '通顶原木满墙书架电视墙 3240×400', { fs: 10.5, color: '#FFF6E8', rotate: -90, weight: 700 }) +
      text(6.46, 4.02, '深海蓝', { fs: 9, color: '#FFFFFF', rotate: -90, weight: 700 }) +
      `</g>`);

    // Corridor Open North-Facing Ash-Lake Blue Dry Vanity (x: 6.76..8.43, z: 6.15..6.92)
    p.push(`<g class="fp-hit" data-cam="corridorVanity" data-label="灰湖蓝干区洗手台">` +
      rect(6.88, 6.26, 8.32, 6.90, `class="fp-hl" fill="#DCE5EA" stroke="${C.accentMisty}" stroke-width="3" rx="3"`) +
      rect(7.28, 6.38, 7.92, 6.76, `fill="#F0F4F6" stroke="${C.accentMisty}" stroke-width="1.5" rx="6"`) +
      text(7.60, 6.02, '灰湖蓝干区洗手台 1670', { fs: 11, color: C.accentMisty, weight: 700 }) +
      `</g>`);

    // Public wet bath toilet & Master toilet schematics
    p.push(rect(10.22, 5.42, 10.92, 5.88, `fill="#9B563B" stroke="${C.ink}" stroke-width="2" rx="3"`));
    p.push(rect(7.08, 7.34, 7.74, 7.80, `fill="#9B563B" stroke="${C.ink}" stroke-width="2" rx="3"`));

    // Courtyard green backdrop silhouette outside living north window
    p.push(circle(3.92, -1.04, 0.24, `fill="${C.plant}" fill-opacity="0.72"`));
    p.push(circle(5.68, -1.04, 0.21, `fill="${C.plant}" fill-opacity="0.72"`));

    // 9. Room Titles & Exact V8 AutoCAD Dimension Labels
    p.push(text(1.38, 2.05, '我的房间', { fs: 22, weight: 700 }));
    p.push(text(1.38, 2.40, '已定稿 V3.4 · 2770×4350', { fs: 12.5, color: C.sub }));
    p.push(text(1.38, -0.45, '北飘窗', { fs: 12, color: C.sub }));

    p.push(text(8.58, 2.28, '次卧二 · 老人房', { fs: 22, weight: 700 }));
    p.push(text(8.58, 2.63, '3370 × 3600', { fs: 12.5, color: C.sub }));
    p.push(text(8.58, 0.20, '北飘窗', { fs: 12, color: C.sub }));

    p.push(text(10.24, 4.92, '公卫湿区', { fs: 16, weight: 700, color: '#27455E' }));
    p.push(text(10.24, 5.18, '1830×1750', { fs: 10.5, color: '#3F6380' }));
    p.push(text(7.62, 7.98, '主卫马桶间 1450×1070', { fs: 11, weight: 700, color: '#27455E' }));

    p.push(text(9.78, 8.32, '主卧套房', { fs: 23, weight: 700 }));
    p.push(text(9.78, 8.66, '2720 × 3760 + 西壁龛', { fs: 12.5, color: C.sub }));
    p.push(text(9.79, 10.52, '主卧南飘窗', { fs: 12.5, color: C.sub }));

    p.push(text(5.33, 7.36, '餐厅', { fs: 22, weight: 700 }));
    p.push(text(5.33, 7.72, '2650 × 2800', { fs: 13, color: C.sub, weight: 600 }));
    p.push(text(5.33, 9.54, '生活阳台 2650×1240', { fs: 14.5, color: C.sub, weight: 600 }));

    p.push(text(2.94, 8.08, '厨房', { fs: 20, weight: 700 }));
    p.push(text(2.94, 8.40, '2350 × 3840', { fs: 12, color: C.sub, weight: 600 }));
    p.push(text(2.94, 8.66, '阶梯西墙 · 东移门1.50m', { fs: 9.5, color: C.sub }));
    p.push(text(3.15, 6.46, '北门 1.24m', { fs: 10, color: C.doorBlue, weight: 700 }));

    p.push(text(2.80, 5.26, '玄关 1940×1520', { fs: 13, color: '#FFFFFF', weight: 700 }));
    p.push(text(2.80, 5.52, '净过道 1.43m (零高差)', { fs: 10, color: '#F3EFE8', weight: 600 }));
    p.push(text(1.16, 5.48, '入户门', { fs: 13, color: '#A33328', weight: 700 }));
    p.push(text(1.16, 5.74, '(1.00m)', { fs: 10.5, color: '#A33328', weight: 600 }));

    p.push(text(3.285, 0.93, '550柱垛', { fs: 9, color: '#FFF8EE', weight: 700 }));
    p.push(text(6.385, 0.93, '550柱垛', { fs: 9, color: '#FFF8EE', weight: 700 }));
    p.push(text(4.835, 0.68, '垭口梁 · 2550×2380（1.20m 阳光阳台）', { fs: 10.5, color: '#694726', weight: 700 }));
    p.push(text(4.80, -0.72, '北窗黑框 + 深木横百叶帘', { fs: 10, color: '#694726', weight: 600 }));

    // Title
    p.push(text(5.55, -1.40, '爱博三村 21 号 402 · V8 AutoCAD 精确平面图（11150 × 10150 mm）', { fs: 25, weight: 700 }));

    svgEl.innerHTML = p.join('');
  }

  svgEl.onclick = (ev) => {
    const hitEl = ev.target?.closest?.('.fp-hit');
    if (hitEl) {
      const cam = hitEl.getAttribute('data-cam');
      const label = hitEl.getAttribute('data-label') || cam;
      if (cam) {
        onSelectFurniture?.(cam, label);
        return;
      }
    }

    const pt = svgEl.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const ctm = svgEl.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    const mx = p.x / S;
    const mz = p.y / S;

    for (const h of hotspots) {
      if (mx >= h.x1 && mx <= h.x2 && mz >= h.z1 && mz <= h.z2) {
        onSelectFurniture?.(h.cam, h.label);
        return;
      }
    }
    for (const r of rooms) {
      if (mx >= r.x1 && mx <= r.x2 && mz >= r.z1 && mz <= r.z2) {
        onSelectFurniture?.(r.cam, r.name);
        return;
      }
    }
    // Fallback sub-zones (kitchen stepped L, master west alcove, corridor)
    if ((mx >= 2.12 && mx <= 3.77 && mz >= 6.31 && mz <= 8.75) || (mx >= 1.42 && mx <= 3.77 && mz >= 8.75 && mz <= 10.15)) {
      onSelectFurniture?.('kitchen', '厨房');
    } else if (mx >= 6.90 && mx <= 8.43 && mz >= 8.30 && mz <= 9.65) {
      onSelectFurniture?.('master', '主卧套房');
    } else if (mx >= 6.66 && mx <= 9.32 && mz >= 4.40 && mz <= 6.92) {
      onSelectFurniture?.('corridorVanity', '走廊端景 · 外置干区');
    }
  };

  buildSVG();

  return {
    el: wrap,
    render: buildSVG,
    show: () => wrap.classList.add('is-active'),
    hide: () => wrap.classList.remove('is-active'),
    setVisible: (v) => wrap.classList.toggle('is-active', Boolean(v)),
    setPanelCollapsed: (c) => wrap.classList.toggle('is-panel-collapsed', Boolean(c)),
    destroy: () => wrap.remove(),
  };
}
