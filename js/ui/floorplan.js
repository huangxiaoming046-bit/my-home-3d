/**
 * 全屋 2D 建筑平面图（SVG 动态生成，严格 1:1 对齐 V7 方案 C3+C2 结构与毫米级尺寸）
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
      <svg class="ui-floorplan-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="爱博三村402全屋V7方案C3+C2平面图"></svg>
    </div>
    <div class="ui-floorplan-caption">点击 V7 方案 C3+C2 平面图中任意空间或家具，立即飞往对应 3D 机位鉴赏（玄关·双柱垛阳光阳台·燕麦实木沙发·满墙书架电视墙·灰湖蓝干区）</div>
  `;
  if (uiRoot) uiRoot.appendChild(wrap);

  const svgEl = wrap.querySelector('.ui-floorplan-svg');

  // Room zones (fallback click hit regions + display rects)
  const rooms = [
    { id: 'myroom', name: '我的房间', sub: '已定稿 V3.4 · 2770×4350', x1: 0.0, z1: 0.0, x2: 2.77, z2: 4.35, fill: C.floorMyRoom, cam: 'myroom' },
    { id: 'living', name: '客厅与阳光阳台', sub: '3650×5230 · 双柱垛垭口 + 原木吊顶', x1: 3.01, z1: -0.35, x2: 6.66, z2: 5.20, fill: C.floorWood, cam: 'living' },
    { id: 'foyer', name: '玄关落尘区', sub: '1.6m 齐平石砖', x1: 1.45, z1: 4.72, x2: 3.05, z2: 6.00, fill: C.floorSlate, cam: 'foyer' },
    { id: 'dining', name: '餐厅', sub: '2650×3550 · 后续设计', x1: 3.13, z1: 5.20, x2: 5.78, z2: 8.75, fill: C.floorWood, cam: 'dining' },
    { id: 'balcony', name: '生活阳台', sub: '1400 · 后续设计', x1: 3.13, z1: 8.75, x2: 5.78, z2: 10.15, fill: C.floorTile, cam: 'balcony' },
    { id: 'elder', name: '次卧二 · 老人房', sub: '3370×3600 · 后续设计', x1: 6.90, z1: 0.66, x2: 10.27, z2: 4.26, fill: C.floorWood, cam: 'elder' },
    { id: 'bath', name: '公卫湿区', sub: '淋浴 + 马桶', x1: 8.35, z1: 4.50, x2: 10.27, z2: 6.25, fill: C.floorBath, cam: 'bath' },
    { id: 'masterBath', name: '主卫马桶间', sub: '东门进主卧', x1: 6.02, z1: 6.48, x2: 7.45, z2: 7.65, fill: C.floorBath, cam: 'master' },
    { id: 'master', name: '主卧套房', sub: '4130×3660 · 后续设计', x1: 7.55, z1: 6.45, x2: 10.27, z2: 10.15, fill: C.floorWood, cam: 'master' },
  ];

  // Interactive clickable furniture hotspots (higher priority than room background)
  const hotspots = [
    { cam: 'tvWall', label: '通顶原木满墙书架电视墙', x1: 6.22, z1: 1.20, x2: 6.66, z2: 4.42 },
    { cam: 'sofaBack', label: '燕麦实木沙发与茶水吧过道', x1: 3.88, z1: 1.85, x2: 4.86, z2: 4.02 },
    { cam: 'windowNook', label: '双柱垛阳光阳台', x1: 3.01, z1: -0.35, x2: 6.66, z2: 1.18 },
    { cam: 'foyer', label: '玄关换鞋放菜驿站', x1: 1.45, z1: 4.35, x2: 3.12, z2: 6.06 },
    { cam: 'corridorVanity', label: '灰湖蓝干区洗手台', x1: 5.80, z1: 5.52, x2: 7.56, z2: 6.38 },
  ];

  function buildSVG() {
    svgEl.setAttribute('viewBox', '-110 -170 1255 1350');
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const p = [];
    p.push(`<rect x="-110" y="-170" width="1255" height="1350" fill="${C.bg}"/>`);

    // 1. Bay Window bases
    p.push(rect(0.68, -0.80, 2.09, 0.0, `fill="${C.floorMyRoom}" stroke="${C.wall}" stroke-width="8"`));
    p.push(rect(7.55, -0.04, 9.60, 0.66, `fill="${C.floorWood}" stroke="${C.wall}" stroke-width="8"`));
    p.push(rect(7.67, 10.15, 10.15, 10.85, `fill="${C.floorWood}" stroke="${C.wall}" stroke-width="8"`));
    p.push(rect(6.02, 9.65, 7.25, 9.83, `fill="${C.floorWood}" stroke="none"`));

    // 2. Stepped floor backgrounds
    // Kitchen stepped polygon (1.35..2.89, 6.11..8.55 -> 0.54..2.89, 8.55..10.15)
    p.push(`<polygon points="${u(1.35)},${u(6.11)} ${u(2.89)},${u(6.11)} ${u(2.89)},${u(10.15)} ${u(0.54)},${u(10.15)} ${u(0.54)},${u(8.55)} ${u(1.35)},${u(8.55)}" fill="${C.floorTile}" stroke="none"/>`);
    // Master West Alcove
    p.push(rect(6.02, 7.65, 7.55, 9.65, `fill="${C.floorWood}" stroke="none"`));
    // Foyer + Corridor continuous teak floor
    p.push(rect(1.45, 4.40, 2.85, 4.72, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(3.01, 4.50, 8.35, 6.38, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(3.05, 4.95, 6.02, 6.08, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(7.55, 6.25, 8.35, 6.50, `fill="${C.floorWood}" stroke="none"`));

    // Room floor fills
    for (const r of rooms) {
      p.push(rect(r.x1, r.z1, r.x2, r.z2, `fill="${r.fill}" stroke="none"`));
    }

    // Subtle sunlit balcony daylight wash (z: -0.35..0.92)
    p.push(rect(3.01, -0.35, 6.66, 0.92, `fill="#F6EEDA" fill-opacity="0.48" stroke="none"`));

    // Foyer 1.6m slate gray stone dust zone + brass transition strip
    p.push(rect(1.45, 4.72, 3.05, 6.00, `fill="${C.floorSlate}" fill-opacity="0.72" stroke="none"`));
    // Subtle tile grid on dust zone
    p.push(line(2.25, 4.72, 2.25, 6.00, `stroke="#6E747A" stroke-width="2" stroke-opacity="0.5"`));
    p.push(line(1.45, 5.15, 3.05, 5.15, `stroke="#6E747A" stroke-width="2" stroke-opacity="0.5"`));
    p.push(line(1.45, 5.58, 3.05, 5.58, `stroke="#6E747A" stroke-width="2" stroke-opacity="0.5"`));
    // Brushed brass strip at x = 3.05
    p.push(line(3.05, 4.72, 3.05, 6.00, `stroke="${C.brass}" stroke-width="4.5"`));

    // 3. Main Living Room Perimeter Teak Soffit & Cove Dashed Guide (z: 1.18..4.88, inner 3.50..6.16, 1.38..4.48)
    p.push(rect(3.01, 1.18, 6.66, 4.88, `fill="none" stroke="${C.furnitureDark}" stroke-width="2" stroke-dasharray="10 6" stroke-opacity="0.5"`));
    p.push(rect(3.50, 1.38, 6.16, 4.48, `fill="none" stroke="#C98A3A" stroke-width="3" stroke-dasharray="12 8"`));

    // Living Room Warm Cream Rug (4.18..6.06, 1.62..4.18)
    p.push(rect(4.18, 1.62, 6.06, 4.18, `fill="#F5EFE3" fill-opacity="0.88" stroke="#D5C7AE" stroke-width="2" rx="5"`));

    // 4. Overhead Balcony Portal Beam dashed centerline (z = 1.05) + TV wall warm wash guide (z: 1.24..4.36)
    p.push(line(3.47, 1.05, 6.20, 1.05, `stroke="${C.dim}" stroke-width="3" stroke-dasharray="10 6"`));
    p.push(line(6.62, 1.24, 6.62, 4.36, `stroke="#E8A94B" stroke-width="3.5"`));

    // 5. Architectural Walls & Piers (exact V5/V6!)
    const wAttrs = `fill="${C.wall}" stroke="none"`;
    // My Room
    p.push(rect(-0.24, -0.24, 0.00, 4.59, wAttrs));
    p.push(rect(0.00, -0.24, 0.68, 0.00, wAttrs));
    p.push(rect(2.09, -0.24, 2.77, 0.00, wAttrs));
    p.push(rect(0.00, 4.35, 1.45, 4.59, wAttrs));
    p.push(rect(1.45, 4.28, 2.85, 4.40, wAttrs)); // Expanded 1.40m Shoe-cab back wall
    p.push(rect(2.85, 4.35, 3.01, 4.78, wAttrs)); // Shoe-cab east pier
    // My Room / Living shared wall with door gap z:2.13..2.95
    p.push(rect(2.77, -0.55, 3.01, 2.13, wAttrs));
    p.push(rect(2.77, 2.95, 3.01, 4.35, wAttrs));
    // Foyer west piers (expanded foyer entry wall at x: 1.25..1.45, doorway z: 4.92..5.96)
    p.push(rect(1.25, 4.59, 1.45, 4.92, wAttrs));
    p.push(rect(1.25, 5.96, 1.45, 6.11, wAttrs));
    // Living North balcony piers (z: -0.55..-0.35) + black-frame window (z: -0.45) + walnut blinds (z: -0.37)
    p.push(rect(2.77, -0.55, 3.35, -0.35, wAttrs));
    p.push(rect(6.30, -0.55, 6.90, -0.35, wAttrs));
    p.push(rect(3.35, -0.49, 6.30, -0.41, `fill="#2B2E31"`));
    p.push(line(3.38, -0.37, 6.27, -0.37, `stroke="#7D5232" stroke-width="5" stroke-dasharray="14 6"`));
    // Living East solid wall (z: -0.55..4.42) + Twin Balcony Structural Column Piers (z: 0.92..1.18, 460×260 each!)
    p.push(rect(6.66, -0.55, 6.90, 4.42, wAttrs));
    p.push(rect(3.01, 0.92, 3.47, 1.18, wAttrs)); // West Balcony Pier
    p.push(rect(6.20, 0.92, 6.66, 1.18, wAttrs)); // East Balcony Pier
    // Elder Room
    p.push(rect(6.90, 0.42, 7.55, 0.66, wAttrs));
    p.push(rect(9.60, 0.42, 10.27, 0.66, wAttrs));
    p.push(rect(7.72, 4.26, 10.27, 4.50, wAttrs)); // Solid ONLY east of SW door!
    // East outer wall
    p.push(rect(10.27, 0.42, 10.51, 5.45, wAttrs));
    p.push(rect(10.27, 6.05, 10.51, 10.39, wAttrs));
    p.push(rect(10.33, 5.45, 10.45, 6.05, `fill="#8EB1CC"`)); // High frosted bath window
    // Public Wet Bath
    p.push(rect(8.35, 5.28, 8.50, 6.25, wAttrs));
    p.push(rect(8.35, 6.25, 10.27, 6.45, wAttrs));
    // Corridor dry vanity west end-wall + shared back wall
    p.push(rect(6.02, 5.64, 6.12, 6.38, wAttrs));
    p.push(rect(6.02, 6.33, 7.55, 6.48, wAttrs));
    // Master Toilet + Dining/Master west wall
    p.push(rect(5.78, 6.33, 6.02, 9.85, wAttrs));
    p.push(rect(6.02, 7.53, 7.55, 7.68, wAttrs));
    p.push(rect(7.42, 7.12, 7.55, 7.68, wAttrs));
    // Master South step & bay
    p.push(rect(7.25, 9.65, 7.67, 10.39, wAttrs));
    p.push(rect(10.15, 10.15, 10.27, 10.39, wAttrs));
    p.push(rect(6.02, 9.70, 7.25, 9.78, `fill="#8EB1CC"`));
    // Kitchen stepped west wall + north opening + east full-height sliding doorway (z: 7.05..8.45)
    p.push(rect(1.15, 5.95, 1.35, 8.55, wAttrs));
    p.push(rect(0.30, 8.55, 1.35, 8.75, wAttrs));
    p.push(rect(0.30, 8.55, 0.54, 10.39, wAttrs));
    p.push(rect(1.15, 5.95, 2.00, 6.11, wAttrs));
    p.push(rect(2.89, 5.95, 3.13, 7.05, wAttrs));
    p.push(rect(2.89, 8.45, 3.13, 10.39, wAttrs));
    // Kitchen east sliding glass doorway dashed guide (full-height dual opening!)
    p.push(line(3.01, 7.05, 3.01, 8.45, `stroke="${C.doorBlue}" stroke-width="4" stroke-dasharray="10 5"`));
    // South facade Kitchen & Service Balcony
    p.push(rect(0.30, 10.15, 1.30, 10.39, wAttrs));
    p.push(rect(2.55, 10.15, 3.30, 10.39, wAttrs));
    p.push(rect(5.60, 10.15, 5.78, 10.39, wAttrs));
    p.push(rect(1.30, 10.22, 2.55, 10.32, `fill="#8EB1CC"`));
    p.push(rect(3.30, 10.22, 5.60, 10.32, `fill="#8EB1CC"`));
    // Balcony 3-track slider guide
    p.push(line(3.13, 8.75, 5.78, 8.75, `stroke="#7D858D" stroke-width="4" stroke-dasharray="14 6"`));
    // Kitchen north sliding glass door dashed guide
    p.push(line(2.00, 6.03, 2.92, 6.03, `stroke="${C.doorBlue}" stroke-width="4" stroke-dasharray="10 5"`));

    // 6. Door Swing Arcs (crisp architectural blue)
    // My Room door (hinge 2.89, 2.13, nearly closed -8° into My Room)
    p.push(`<path d="M ${u(2.77)} ${u(2.95)} A ${u(0.82)} ${u(0.82)} 0 0 1 ${u(2.65)} ${u(2.94)}" fill="none" stroke="${C.doorBlue}" stroke-width="2" stroke-dasharray="4 3"/>`);
    p.push(line(2.77, 2.13, 2.66, 2.94, `stroke="${C.doorBlue}" stroke-width="4"`));
    // Elder Room SW door (hinge 6.90, 4.26, swings north into Elder Room)
    p.push(`<path d="M ${u(7.72)} ${u(4.26)} A ${u(0.82)} ${u(0.82)} 0 0 0 ${u(7.48)} ${u(3.68)}" fill="none" stroke="${C.doorBlue}" stroke-width="2.5" stroke-dasharray="5 4"/>`);
    p.push(line(6.90, 4.26, 7.48, 3.68, `stroke="${C.doorBlue}" stroke-width="4"`));
    // Public Wet Bath frosted door
    p.push(line(8.42, 4.50, 8.42, 5.28, `stroke="#4D89B2" stroke-width="4"`));
    // Master Entry door (hinge 7.55, 6.45, swings south into Master)
    p.push(`<path d="M ${u(8.35)} ${u(6.45)} A ${u(0.80)} ${u(0.80)} 0 0 1 ${u(8.20)} ${u(6.92)}" fill="none" stroke="${C.doorBlue}" stroke-width="2.5" stroke-dasharray="5 4"/>`);
    p.push(line(7.55, 6.45, 8.20, 6.92, `stroke="${C.doorBlue}" stroke-width="4"`));
    // Master Toilet door line
    p.push(line(7.48, 6.48, 7.48, 7.12, `stroke="#4D89B2" stroke-width="3.5" stroke-dasharray="6 4"`));
    // Entry door red callout arrow + leaf (at expanded x = 1.35, z: 4.92..5.96)
    p.push(line(1.35, 4.92, 1.35, 5.96, `stroke="#B33A2E" stroke-width="5"`));
    p.push(`<path d="M ${u(0.78)} ${u(5.44)} L ${u(1.22)} ${u(5.44)}" stroke="#B33A2E" stroke-width="4"/>`);
    p.push(`<polygon points="${u(1.28)},${u(5.44)} ${u(1.12)},${u(5.34)} ${u(1.12)},${u(5.54)}" fill="#B33A2E"/>`);

    // 7. V7 Scheme C3+C2 Furniture Drawings
    // Foyer split station: elderly leather bench (1.46..2.02) + rattan grocery/shoe cabinet (2.02..2.84)
    p.push(`<g class="fp-hit" data-cam="foyer" data-label="玄关换鞋放菜驿站">` +
      rect(1.46, 4.40, 2.02, 4.76, `class="fp-hl" fill="#B57A4A" stroke="${C.ink}" stroke-width="2.2" rx="3"`) +
      rect(2.02, 4.40, 2.84, 4.74, `class="fp-hl" fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="2.2" rx="2"`) +
      text(1.74, 4.58, '皮换鞋凳', { fs: 9.5, color: '#FFF8EE', weight: 700 }) +
      text(2.43, 4.57, '藤编鞋柜/放菜', { fs: 9.5, color: '#FFF8EE', weight: 700 }) +
      `</g>`);

    // 52cm Japanese slatted half-screen separating foyer/living (x: 3.01..3.53, z = 4.46)
    let screenMarkup = rect(3.01, 4.43, 3.53, 4.49, `fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="1.6" rx="1"`);
    for (let sx = 3.06; sx <= 3.50; sx += 0.065) {
      screenMarkup += line(sx, 4.425, sx, 4.495, `stroke="#E9CFA8" stroke-width="1.8"`);
    }
    p.push(`<g class="fp-hit" data-cam="foyer" data-label="日式原木格栅半屏风">${screenMarkup}` +
      text(3.27, 4.30, '格栅半屏 52cm', { fs: 9.5, color: C.dim, weight: 700 }) +
      `</g>`);

    // 1.3m Sunlit Balcony (z: -0.35..0.92): west oak storage, plant shelf, bent-wood chair, east tall plant
    p.push(`<g class="fp-hit" data-cam="windowNook" data-label="双柱垛阳光阳台">` +
      rect(3.01, -0.32, 3.45, 0.90, `class="fp-hl" fill="${C.furnitureDark}" fill-opacity="0.90" stroke="${C.ink}" stroke-width="2" rx="2"`) +
      text(3.23, 0.29, '阳台橡木柜', { fs: 10, color: '#FFF8EE', rotate: -90, weight: 700 }) +
      rect(3.60, -0.32, 5.15, 0.02, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="2" rx="2"`) +
      circle(3.85, -0.15, 0.11, `fill="${C.plant}" stroke="#3F5736" stroke-width="1.5"`) +
      circle(4.36, -0.15, 0.12, `fill="${C.plant}" stroke="#3F5736" stroke-width="1.5"`) +
      circle(4.86, -0.15, 0.10, `fill="${C.plant}" stroke="#3F5736" stroke-width="1.5"`) +
      text(4.38, 0.17, '花架', { fs: 10, color: '#3F5736', weight: 700 }) +
      circle(5.55, 0.38, 0.27, `class="fp-hl" fill="#DEC8A8" stroke="${C.furnitureDark}" stroke-width="3"`) +
      text(5.55, 0.38, '曲木椅', { fs: 9.5, color: C.ink, weight: 600 }) +
      circle(6.40, 0.45, 0.21, `fill="${C.plant}" stroke="#3F5736" stroke-width="2"`) +
      text(6.40, 0.45, '琴叶榕', { fs: 9, color: '#FFF', weight: 700 }) +
      `</g>`);

    // Compact 900mm West Tea & Coffee Bar (x: 3.01..3.39, z: 1.20..2.10)
    p.push(`<g class="fp-hit" data-cam="sofaBack" data-label="西墙茶水咖啡吧">` +
      rect(3.01, 1.20, 3.39, 2.10, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="2.2" rx="2"`) +
      text(3.20, 1.65, '茶水吧 900', { fs: 9.5, color: C.ink, rotate: -90, weight: 700 }) +
      `</g>`);

    // Oatmeal 3-Seat Solid-Wood Sofa (3.96..4.82, 1.88..3.98)
    p.push(`<g class="fp-hit" data-cam="sofaBack" data-label="燕麦实木三人沙发">` +
      rect(3.96, 1.88, 4.82, 3.98, `class="fp-hl" fill="#DDD2BE" stroke="${C.furnitureDark}" stroke-width="4.5" rx="6"`) +
      rect(3.99, 1.94, 4.18, 3.92, `fill="#CBBBA0" stroke="none" rx="3"`) +
      text(4.46, 2.86, '燕麦三人沙发', { fs: 12.5, color: C.ink, weight: 700 }) +
      text(4.46, 3.12, '2100×860', { fs: 10, color: C.sub, weight: 600 }) +
      // Walkway clearance arrow west of sofa
      line(3.04, 3.18, 3.92, 3.18, `stroke="${C.doorBlue}" stroke-width="2.5"`) +
      text(3.48, 2.98, '过道', { fs: 10.5, color: C.doorBlue, weight: 700 }) +
      text(3.48, 3.39, '950mm', { fs: 10, color: C.doorBlue, weight: 700 }) +
      `</g>`);

    // Nesting Round Wood Coffee Tables (5.42, 2.74) & (5.18, 3.24)
    p.push(`<g class="fp-hit" data-cam="living" data-label="客厅全景 · 嵌套圆茶几">` +
      circle(5.42, 2.74, 0.36, `class="fp-hl" fill="#C9A272" stroke="${C.furnitureDark}" stroke-width="2.8"`) +
      circle(5.18, 3.24, 0.25, `class="fp-hl" fill="#DEC096" stroke="${C.furnitureDark}" stroke-width="2.4"`) +
      text(5.42, 2.72, '大圆茶几', { fs: 9.5, color: C.ink, weight: 700 }) +
      text(5.18, 3.25, '小几', { fs: 9, color: C.ink, weight: 600 }) +
      `</g>`);

    // Full-Wall Golden-Teak Bookshelf TV Unit (6.26..6.66, 1.22..4.38) + small Deep Sea Blue accent drawer (z: 3.74..4.38)
    let tvBayLines = '';
    for (const bz of [1.84, 2.48, 3.12, 3.74]) {
      tvBayLines += line(6.26, bz, 6.66, bz, `stroke="#6A4624" stroke-width="1.6"`);
    }
    p.push(`<g class="fp-hit" data-cam="tvWall" data-label="通顶原木满墙书架电视墙">` +
      rect(6.26, 1.22, 6.66, 4.38, `class="fp-hl" fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="2.2" rx="2"`) +
      rect(6.26, 3.74, 6.66, 4.38, `fill="${C.accentBlue}" stroke="${C.ink}" stroke-width="1.8" rx="1"`) +
      tvBayLines +
      text(6.46, 2.48, '通顶原木满墙书架电视墙 3160×400', { fs: 10.5, color: '#FFF6E8', rotate: -90, weight: 700 }) +
      text(6.46, 4.06, '深海蓝', { fs: 9, color: '#FFFFFF', rotate: -90, weight: 700 }) +
      `</g>`);

    // Corridor Open North-Facing Ash-Lake Blue Dry Vanity + Slim Console Shelf (5.82..6.01, 5.72..6.28)
    p.push(`<g class="fp-hit" data-cam="corridorVanity" data-label="灰湖蓝干区洗手台">` +
      rect(6.14, 5.72, 7.42, 6.32, `class="fp-hl" fill="#DCE5EA" stroke="${C.accentMisty}" stroke-width="3" rx="3"`) +
      rect(6.48, 5.84, 7.08, 6.18, `fill="#F0F4F6" stroke="${C.accentMisty}" stroke-width="1.5" rx="6"`) +
      text(6.78, 5.50, '灰湖蓝干区洗手台', { fs: 11.5, color: C.accentMisty, weight: 700 }) +
      rect(5.82, 5.72, 6.01, 6.28, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="1.8" rx="1"`) +
      text(5.915, 6.00, '窄边柜', { fs: 8.5, color: C.ink, rotate: -90, weight: 700 }) +
      `</g>`);

    // Public wet bath toilet schematic & Master toilet schematic
    p.push(rect(9.32, 5.50, 10.02, 5.95, `fill="#9B563B" stroke="${C.ink}" stroke-width="2" rx="3"`));
    p.push(rect(6.18, 6.72, 6.84, 7.18, `fill="#9B563B" stroke="${C.ink}" stroke-width="2" rx="3"`));

    // Courtyard green backdrop silhouette outside living north window (shifted clear of z = -0.55)
    p.push(circle(3.92, -0.96, 0.24, `fill="${C.plant}" fill-opacity="0.72"`));
    p.push(circle(5.68, -0.96, 0.21, `fill="${C.plant}" fill-opacity="0.72"`));

    // 8. Room Titles & Key Dimension Labels
    p.push(text(1.38, 2.05, '我的房间', { fs: 22, weight: 700 }));
    p.push(text(1.38, 2.40, '已定稿 V3.4 · 2770×4350', { fs: 12.5, color: C.sub }));
    p.push(text(1.38, -0.45, '北飘窗', { fs: 12, color: C.sub }));

    p.push(text(8.58, 2.28, '次卧二 · 老人房', { fs: 22, weight: 700 }));
    p.push(text(8.58, 2.63, '3370 × 3600（后续设计）', { fs: 12.5, color: C.sub }));
    p.push(text(8.58, 0.30, '北飘窗', { fs: 12, color: C.sub }));

    p.push(text(9.31, 4.96, '公卫湿区', { fs: 16, weight: 700, color: '#27455E' }));
    p.push(text(9.31, 5.22, '淋浴 + 马桶', { fs: 11, color: '#3F6380' }));
    p.push(text(6.74, 7.35, '主卫马桶间', { fs: 13.5, weight: 700, color: '#27455E' }));
    p.push(text(6.74, 7.56, '', { fs: 10 }));

    p.push(text(8.88, 8.38, '主卧套房', { fs: 23, weight: 700 }));
    p.push(text(8.88, 8.72, '4130 × 3660（后续设计）', { fs: 12.5, color: C.sub }));
    p.push(text(8.91, 10.52, '主卧南飘窗', { fs: 12.5, color: C.sub }));

    p.push(text(4.45, 7.12, '餐厅', { fs: 22, weight: 700 }));
    p.push(text(4.45, 7.46, '2650 × 3550（后续设计）', { fs: 12.5, color: C.sub }));
    p.push(text(4.45, 9.48, '生活阳台 1400', { fs: 15, color: C.sub, weight: 600 }));

    p.push(text(2.12, 8.02, '厨房', { fs: 20, weight: 700 }));
    p.push(text(2.12, 8.34, '2350 × 4040（阶梯西墙）', { fs: 11.5, color: C.sub }));
    p.push(text(2.45, 6.26, '厨房玻璃门开口', { fs: 10.5, color: C.doorBlue, weight: 700 }));

    p.push(text(2.25, 5.26, '1.6m 齐平石砖', { fs: 11.5, color: '#FFFFFF', weight: 700 }));
    p.push(text(2.25, 5.48, '落尘区(零高差)', { fs: 10, color: '#F3EFE8', weight: 500 }));
    p.push(text(0.86, 5.36, '入户门', { fs: 13.5, color: '#A33328', weight: 700 }));
    p.push(text(0.86, 5.60, '(1520mm)', { fs: 11, color: '#A33328', weight: 600 }));

    p.push(text(3.24, 1.05, '柱垛', { fs: 9.5, color: '#FFF8EE', weight: 700 }));
    p.push(text(6.43, 1.05, '柱垛', { fs: 9.5, color: '#FFF8EE', weight: 700 }));
    p.push(text(4.83, 0.80, '垭口梁 · 2730×2380（1.3m 阳光阳台）', { fs: 10.5, color: '#694726', weight: 700 }));
    p.push(text(4.82, -0.64, '北窗黑框 + 深木横百叶帘', { fs: 10, color: '#694726', weight: 600 }));

    // Title
    p.push(text(5.13, -1.34, '爱博三村 21 号 402 · V7 方案 C3+C2 平面图（10270 × 10150 mm）', { fs: 25, weight: 700 }));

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
    if ((mx >= 1.35 && mx <= 2.89 && mz >= 6.11 && mz <= 8.55) || (mx >= 0.54 && mx <= 2.89 && mz >= 8.55 && mz <= 10.15)) {
      onSelectFurniture?.('kitchen', '厨房');
    } else if (mx >= 6.02 && mx <= 7.55 && mz >= 7.65 && mz <= 9.65) {
      onSelectFurniture?.('master', '主卧套房');
    } else if (mx >= 6.02 && mx <= 8.35 && mz >= 4.50 && mz <= 6.38) {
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
