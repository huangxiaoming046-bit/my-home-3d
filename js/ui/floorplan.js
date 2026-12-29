/**
 * 全屋 2D 建筑平面图（SVG 动态生成，严格 1:1 对齐已确认的 V3 结构图与毫米级尺寸）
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
      <svg class="ui-floorplan-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="爱博三村402全屋V3平面图"></svg>
    </div>
    <div class="ui-floorplan-caption">点击 V3 平面图中任意空间或家具，立即飞往对应 3D 机位鉴赏（玄关·客厅·电视墙·美背过道·窗边角·端景干区）</div>
  `;
  if (uiRoot) uiRoot.appendChild(wrap);

  const svgEl = wrap.querySelector('.ui-floorplan-svg');

  // Room zones (fallback click hit regions + display rects)
  const rooms = [
    { id: 'myroom', name: '我的房间', sub: '已定稿 V3.4 · 2770×4350', x1: 0.0, z1: 0.0, x2: 2.77, z2: 4.35, fill: C.floorMyRoom, cam: 'myroom' },
    { id: 'living', name: '客厅', sub: '3650×5200 · 原木回字吊顶', x1: 3.01, z1: -0.32, x2: 6.66, z2: 5.20, fill: C.floorWood, cam: 'living' },
    { id: 'foyer', name: '玄关落尘区', sub: '1.2m 齐平石砖', x1: 1.85, z1: 4.72, x2: 3.05, z2: 6.00, fill: C.floorSlate, cam: 'foyer' },
    { id: 'dining', name: '餐厅', sub: '2650×3550 · 后续设计', x1: 3.13, z1: 5.20, x2: 5.78, z2: 8.75, fill: C.floorWood, cam: 'dining' },
    { id: 'balcony', name: '生活阳台', sub: '1400 · 后续设计', x1: 3.13, z1: 8.75, x2: 5.78, z2: 10.15, fill: C.floorTile, cam: 'balcony' },
    { id: 'elder', name: '次卧二 · 老人房', sub: '3370×3600 · 后续设计', x1: 6.90, z1: 0.66, x2: 10.27, z2: 4.26, fill: C.floorWood, cam: 'elder' },
    { id: 'bath', name: '公卫湿区', sub: '淋浴 + 马桶', x1: 8.35, z1: 4.50, x2: 10.27, z2: 6.25, fill: C.floorBath, cam: 'bath' },
    { id: 'masterBath', name: '主卫马桶间', sub: '东门进主卧', x1: 6.02, z1: 6.48, x2: 7.45, z2: 7.65, fill: C.floorBath, cam: 'master' },
    { id: 'master', name: '主卧套房', sub: '4130×3660 · 后续设计', x1: 7.55, z1: 6.45, x2: 10.27, z2: 10.15, fill: C.floorWood, cam: 'master' },
  ];

  // Interactive clickable furniture hotspots (higher priority than room background)
  const hotspots = [
    { cam: 'tvWall', label: '微水泥电视墙', x1: 6.20, z1: 1.45, x2: 6.66, z2: 4.95 },
    { cam: 'sofaBack', label: '美背沙发与过道', x1: 3.85, z1: 1.92, x2: 4.82, z2: 4.18 },
    { cam: 'windowNook', label: '窗边休闲角', x1: 3.35, z1: -0.30, x2: 6.20, z2: 1.55 },
    { cam: 'foyer', label: '入户玄关', x1: 1.68, z1: 4.35, x2: 3.12, z2: 6.06 },
    { cam: 'corridorVanity', label: '外置干区洗手台', x1: 6.02, z1: 5.52, x2: 7.56, z2: 6.38 },
  ];

  function buildSVG() {
    svgEl.setAttribute('viewBox', '-110 -155 1255 1335');
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const p = [];
    p.push(`<rect x="-110" y="-155" width="1255" height="1335" fill="${C.bg}"/>`);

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
    p.push(rect(1.85, 4.40, 2.85, 4.72, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(3.01, 4.50, 8.35, 6.38, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(3.05, 4.95, 6.02, 6.08, `fill="${C.floorWood}" stroke="none"`));
    p.push(rect(7.55, 6.25, 8.35, 6.50, `fill="${C.floorWood}" stroke="none"`));

    // Room floor fills
    for (const r of rooms) {
      p.push(rect(r.x1, r.z1, r.x2, r.z2, `fill="${r.fill}" stroke="none"`));
    }

    // Foyer 1.6m slate gray stone dust zone + brass transition strip
    p.push(rect(1.45, 4.72, 3.05, 6.00, `fill="${C.floorSlate}" fill-opacity="0.72" stroke="none"`));
    // Subtle tile grid on dust zone
    p.push(line(2.25, 4.72, 2.25, 6.00, `stroke="#6E747A" stroke-width="2" stroke-opacity="0.5"`));
    p.push(line(1.45, 5.15, 3.05, 5.15, `stroke="#6E747A" stroke-width="2" stroke-opacity="0.5"`));
    p.push(line(1.45, 5.58, 3.05, 5.58, `stroke="#6E747A" stroke-width="2" stroke-opacity="0.5"`));
    // Brushed brass strip at x = 3.05
    p.push(line(3.05, 4.72, 3.05, 6.00, `stroke="${C.brass}" stroke-width="4.5"`));

    // 3. Living Room Perimeter Teak Soffit & Cove Dashed Guide (3.52..6.14, 0.42..4.48)
    p.push(rect(3.01, -0.32, 6.66, 4.88, `fill="none" stroke="${C.furnitureDark}" stroke-width="2" stroke-dasharray="10 6" stroke-opacity="0.5"`));
    p.push(rect(3.52, 0.42, 6.14, 4.48, `fill="none" stroke="#C98A3A" stroke-width="3" stroke-dasharray="12 8"`));

    // Living Room charcoal wool rug
    p.push(rect(3.75, 1.55, 6.02, 4.22, `fill="#6D7276" fill-opacity="0.34" rx="4"`));

    // 4. Microcement TV wall cladding highlight + wall wash (ends z=4.42 for 1220mm wide corridor mouth!)
    p.push(rect(6.58, 1.45, 6.66, 4.42, `fill="${C.microcement}" stroke="#8C877E" stroke-width="2"`));
    p.push(line(6.59, 1.48, 6.59, 4.39, `stroke="#E8A94B" stroke-width="3"`));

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
    p.push(rect(2.77, -0.45, 3.01, 2.13, wAttrs));
    p.push(rect(2.77, 2.95, 3.01, 4.35, wAttrs));
    // Foyer west piers (expanded foyer entry wall at x: 1.25..1.45, doorway z: 4.92..5.96)
    p.push(rect(1.25, 4.59, 1.45, 4.92, wAttrs));
    p.push(rect(1.25, 5.96, 1.45, 6.11, wAttrs));
    // Living North balcony piers + black-frame window
    p.push(rect(2.77, -0.52, 3.35, -0.32, wAttrs));
    p.push(rect(6.30, -0.52, 6.90, -0.32, wAttrs));
    p.push(rect(3.35, -0.46, 6.30, -0.38, `fill="#2B2E31"`));
    p.push(line(3.38, -0.34, 6.27, -0.34, `stroke="#7D5232" stroke-width="5" stroke-dasharray="14 6"`));
    // Living East solid TV wall (ends z=4.42) + Column pier 480×300
    p.push(rect(6.66, -0.32, 6.90, 4.42, wAttrs));
    p.push(rect(6.18, 1.15, 6.66, 1.45, wAttrs));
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
    // My Room door (hinge 2.89, 2.13, swings into My Room -x, +z)
    p.push(`<path d="M ${u(2.77)} ${u(2.95)} A ${u(0.82)} ${u(0.82)} 0 0 1 ${u(2.14)} ${u(2.52)}" fill="none" stroke="${C.doorBlue}" stroke-width="2.5" stroke-dasharray="5 4"/>`);
    p.push(line(2.77, 2.13, 2.22, 2.74, `stroke="${C.doorBlue}" stroke-width="4"`));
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

    // 7. V6 Furniture Drawings
    // Foyer: expanded rattan shoe cabinet (1340×340) + shoe bench
    p.push(`<g class="fp-hit" data-cam="foyer" data-label="入户玄关">` +
      rect(1.48, 4.40, 2.82, 4.74, `class="fp-hl" fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="2.5" rx="2"`) +
      rect(3.08, 4.52, 3.52, 4.92, `fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="2" rx="4"`) +
      text(2.15, 4.57, '藤编鞋柜 1340×340', { fs: 10.5, color: '#FFF8EE', weight: 700 }) +
      text(3.30, 4.72, '换鞋凳', { fs: 10, color: C.ink, weight: 600 }) +
      `</g>`);

    // Living Room: 2 NW storage cabinets (1000×450 each)
    p.push(`<g class="fp-hit" data-cam="windowNook" data-label="窗边休闲角">` +
      rect(3.03, 0.02, 3.48, 1.02, `class="fp-hl" fill="${C.furnitureDark}" fill-opacity="0.88" stroke="${C.ink}" stroke-width="2" rx="2"`) +
      rect(3.03, 1.05, 3.48, 2.05, `class="fp-hl" fill="${C.furnitureDark}" fill-opacity="0.88" stroke="${C.ink}" stroke-width="2" rx="2"`) +
      text(3.255, 0.52, '储物柜1', { fs: 11, color: '#FFF8EE', rotate: -90 }) +
      text(3.255, 1.55, '储物柜2', { fs: 11, color: '#FFF8EE', rotate: -90 }) +
      // Lounge chair & round side table
      rect(4.36, 0.72, 5.10, 1.40, `class="fp-hl" fill="#D9CEBB" stroke="${C.furnitureDark}" stroke-width="2.5" rx="6"`) +
      text(4.73, 1.06, '休闲单椅', { fs: 12, color: C.ink }) +
      circle(5.48, 1.02, 0.24, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="2.5"`) +
      text(5.48, 1.02, '边几', { fs: 10.5, color: C.ink }) +
      `</g>`);

    // Living Room: Solid-wood 3-seat sofa (2200×880) + rattan coffee table (1250×600) + pouf (no fishing lamp!)
    p.push(`<g class="fp-hit" data-cam="sofaBack" data-label="美背与过道">` +
      rect(3.92, 1.98, 4.80, 4.18, `class="fp-hl" fill="${C.accentSage}" stroke="${C.furnitureDark}" stroke-width="5" rx="6"`) +
      text(4.36, 3.08, '美背三人沙发', { fs: 13.5, color: '#FFFDF8', weight: 700 }) +
      text(4.36, 3.32, '2200×880', { fs: 10.5, color: '#F0EDE5', weight: 500 }) +
      // Walkway 900mm callout arrow
      line(3.04, 3.22, 3.88, 3.22, `stroke="${C.doorBlue}" stroke-width="3"`) +
      text(3.46, 3.02, '过道', { fs: 11, color: C.doorBlue, weight: 700 }) +
      text(3.46, 3.44, '900mm', { fs: 10.5, color: C.doorBlue, weight: 700 }) +
      `</g>`);

    p.push(`<g class="fp-hit" data-cam="living" data-label="客厅全景">` +
      rect(5.05, 2.48, 5.65, 3.73, `class="fp-hl" fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="3" rx="6"`) +
      text(5.35, 3.10, '藤编茶几', { fs: 12, color: C.ink, weight: 700 }) +
      text(5.35, 3.32, '1250×600', { fs: 10, color: C.sub }) +
      circle(5.32, 4.02, 0.21, `fill="#C7A274" stroke="${C.furnitureDark}" stroke-width="2"`) +
      text(5.32, 4.02, '藤筐', { fs: 10, color: C.ink }) +
      circle(6.36, 4.12, 0.20, `fill="${C.plant}" stroke="#3F5736" stroke-width="2"`) +
      text(6.36, 4.12, '绿植', { fs: 10, color: '#FFF', weight: 700 }) +
      `</g>`);

    // Living Room: Slatted TV console (2200×420)
    p.push(`<g class="fp-hit" data-cam="tvWall" data-label="微水泥电视墙">` +
      rect(6.22, 1.62, 6.64, 3.82, `class="fp-hl" fill="${C.furnitureDark}" stroke="${C.ink}" stroke-width="2.5" rx="2"`) +
      text(6.43, 2.72, '横格栅电视柜 2200×420', { fs: 11.5, color: '#FFF6E8', rotate: -90, weight: 700 }) +
      `</g>`);

    // Corridor Open North-Facing Dry Vanity + East Wet Bath + Master Toilet fixtures
    p.push(`<g class="fp-hit" data-cam="corridorVanity" data-label="外置干区洗手台">` +
      rect(6.14, 5.72, 7.42, 6.32, `class="fp-hl" fill="#E8EBEF" stroke="${C.accentMisty}" stroke-width="3" rx="3"`) +
      rect(6.48, 5.84, 7.08, 6.18, `fill="#DCE3E8" stroke="${C.accentMisty}" stroke-width="1.5" rx="6"`) +
      text(6.78, 5.50, '外置干区洗手台', { fs: 12, color: C.doorBlue, weight: 700 }) +
      `</g>`);

    // Public wet bath toilet schematic & Master toilet schematic
    p.push(rect(9.32, 5.50, 10.02, 5.95, `fill="#9B563B" stroke="${C.ink}" stroke-width="2" rx="3"`));
    p.push(rect(6.18, 6.72, 6.84, 7.18, `fill="#9B563B" stroke="${C.ink}" stroke-width="2" rx="3"`));

    // Courtyard green backdrop silhouette outside living north window
    p.push(circle(3.92, -0.95, 0.25, `fill="${C.plant}" fill-opacity="0.72"`));
    p.push(circle(5.68, -0.95, 0.22, `fill="${C.plant}" fill-opacity="0.72"`));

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

    p.push(text(2.45, 5.26, '1m 齐平石砖', { fs: 11.5, color: '#FFFFFF', weight: 700 }));
    p.push(text(2.45, 5.48, '落尘区(零高差)', { fs: 10, color: '#F3EFE8', weight: 500 }));
    p.push(text(0.86, 5.36, '入户门', { fs: 13.5, color: '#A33328', weight: 700 }));
    p.push(text(0.86, 5.60, '(1520mm)', { fs: 11, color: '#A33328', weight: 600 }));

    p.push(text(6.42, 0.96, '结构柱垛', { fs: 10.5, color: C.ink, weight: 700 }));
    p.push(text(4.82, 0.16, '北窗黑框 + 深木横百叶帘', { fs: 11, color: '#694726', weight: 600 }));

    // Title
    p.push(text(5.13, -1.14, '爱博三村 21 号 402 · 2D 房屋结构确认图 V3（10270 × 10150 mm）', { fs: 26, weight: 700 }));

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
