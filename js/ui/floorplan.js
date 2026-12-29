/**
 * 全屋 2D 建筑平面图（SVG 动态生成，严格对齐 爱博三村21号402-模型.pdf 毫米级尺寸）
 * 点击任意房间即可飞往对应 3D 机位鉴赏！
 */
const S = 100; // 1m = 100 SVG units

const C = {
  bg: '#EFE9DC',
  wall: '#4A4137',
  floorWood: '#EADBC5',
  floorMyRoom: '#DEC8A8',
  floorTile: '#D8D6CF',
  accentBlue: '#2A629A',
  accentMisty: '#5E778D',
  accentLake: '#5B6E78',
  accentOlive: '#7D8458',
  furniture: '#C69E6E',
  furnitureDark: '#8F6237',
  ink: '#2F261D',
  sub: '#6C5E4D',
  dim: '#7A6248',
};

const u = (m) => Number((m * S).toFixed(1));

function rect(x1, z1, x2, z2, attrs = '') {
  const X = u(Math.min(x1, x2)), Z = u(Math.min(z1, z2));
  const W = u(Math.abs(x2 - x1)), H = u(Math.abs(z2 - z1));
  return `<rect x="${X}" y="${Z}" width="${W}" height="${H}" ${attrs}/>`;
}

function text(cx, cz, str, { fs = 18, color = C.ink, weight = 600 } = {}) {
  return `<text x="${u(cx)}" y="${u(cz)}" fill="${color}" font-size="${fs}" font-weight="${weight}" text-anchor="middle" dominant-baseline="middle">${str}</text>`;
}

export function createFloorplan(ctx, { uiRoot, onSelectFurniture } = {}) {
  const wrap = document.createElement('div');
  wrap.id = 'ui-floorplan';
  wrap.className = 'ui-floorplan';
  wrap.innerHTML = `
    <div class="ui-floorplan-stage">
      <svg class="ui-floorplan-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="爱博三村402全屋平面图"></svg>
    </div>
    <div class="ui-floorplan-caption">点击平面图中的任意空间，立即切入对应 3D 机位鉴赏（严格按 PDF 实尺）</div>
  `;
  if (uiRoot) uiRoot.appendChild(wrap);

  const svgEl = wrap.querySelector('.ui-floorplan-svg');

  const zones = [
    { id: 'myroom', name: '我的房间', sub: '2770×4350 · 日杂V3.4', x1: 0.0, z1: 0.0, x2: 2.77, z2: 4.35, fill: C.floorMyRoom, cam: 'myroom' },
    { id: 'living', name: '客厅', sub: '3650×5200 · 柚木吊顶', x1: 3.01, z1: 0.0, x2: 6.66, z2: 5.20, fill: C.floorWood, cam: 'living' },
    { id: 'foyer', name: '入户玄关', sub: '换鞋凳+鞋柜', x1: 0.54, z1: 4.59, x2: 3.13, z2: 6.11, fill: C.floorWood, cam: 'foyer' },
    { id: 'dining', name: '餐厅', sub: '2650×3550 · 顺手餐边柜', x1: 3.13, z1: 5.20, x2: 5.78, z2: 8.75, fill: C.floorWood, cam: 'dining' },
    { id: 'balcony', name: '生活阳台', sub: '洗衣机+热水器', x1: 3.13, z1: 8.75, x2: 5.78, z2: 10.15, fill: C.floorTile, cam: 'balcony' },
    { id: 'kitchen', name: '厨房', sub: '2350×4040 · 灰湖蓝砖', x1: 0.54, z1: 6.11, x2: 2.89, z2: 10.15, fill: C.floorTile, cam: 'kitchen' },
    { id: 'elder', name: '次卧二 · 老人房', sub: '3370×3600 · 适老50cm床', x1: 6.90, z1: 0.66, x2: 10.27, z2: 4.26, fill: C.floorWood, cam: 'elder' },
    { id: 'bath', name: '公卫(干湿分离)', sub: '云雾石盆+适老扶手', x1: 6.90, z1: 4.50, x2: 10.27, z2: 6.25, fill: C.floorTile, cam: 'bath' },
    { id: 'masterBath', name: '主卫', sub: '套卫', x1: 6.02, z1: 6.49, x2: 7.55, z2: 7.65, fill: C.floorTile, cam: 'masterBath' },
    { id: 'master', name: '主卧套房', sub: '4130×3660 · 千鸟格', x1: 6.02, z1: 7.65, x2: 10.27, z2: 10.15, fill: C.floorWood, cam: 'master' },
  ];

  function buildSVG() {
    svgEl.setAttribute('viewBox', '-110 -150 1250 1320');
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const p = [];
    p.push(`<rect x="-110" y="-150" width="1250" height="1320" fill="${C.bg}"/>`);

    // 飘窗底块
    p.push(rect(0.68, -0.80, 2.09, 0.0, `fill="${C.floorMyRoom}" stroke="${C.wall}" stroke-width="6"`));
    p.push(rect(7.55, -0.04, 9.60, 0.66, `fill="${C.floorWood}" stroke="${C.wall}" stroke-width="6"`));
    p.push(rect(7.67, 10.15, 10.27, 10.85, `fill="${C.floorWood}" stroke="${C.wall}" stroke-width="6"`));

    // 主卧右上补充区（主卫东侧）
    p.push(rect(7.55, 6.49, 10.27, 7.75, `fill="${C.floorWood}" stroke="none"`));
    // 东走廊连接区
    p.push(rect(5.78, 4.30, 6.90, 6.49, `fill="${C.floorWood}" stroke="none"`));

    // 各空间区块
    for (const z of zones) {
      p.push(rect(z.x1, z.z1, z.x2, z.z2, `fill="${z.fill}" stroke="${C.wall}" stroke-width="10" rx="2"`));
    }

    // 主要家具示意
    // 我的房间：床 + 书桌 + 衣柜
    p.push(rect(0.72, 0.04, 2.74, 1.37, `fill="${C.accentOlive}" fill-opacity="0.55" stroke="${C.furnitureDark}" stroke-width="3"`));
    p.push(rect(0.02, 3.73, 1.85, 4.33, `fill="${C.furnitureDark}" fill-opacity="0.65"`));
    p.push(rect(2.17, 3.04, 2.75, 4.34, `fill="${C.furniture}" fill-opacity="0.7"`));

    // 客厅：西墙沙发 + 茶几 + 东墙电视柜 + 北窗花池
    p.push(rect(3.08, 2.00, 3.98, 4.15, `fill="${C.accentMisty}" fill-opacity="0.72" rx="6"`));
    p.push(rect(4.35, 2.65, 5.15, 3.45, `fill="${C.furniture}" rx="12"`));
    p.push(rect(6.26, 1.45, 6.64, 4.25, `fill="${C.furnitureDark}" fill-opacity="0.75"`));
    p.push(rect(3.70, 0.12, 6.00, 0.52, `fill="#6B8B5A" fill-opacity="0.65" rx="4"`));

    // 玄关鞋柜 + 餐厅桌椅 + 餐边柜
    p.push(rect(1.15, 4.61, 2.95, 4.99, `fill="${C.furnitureDark}" fill-opacity="0.72"`));
    p.push(rect(3.95, 6.35, 4.90, 7.85, `fill="${C.furniture}" stroke="${C.furnitureDark}" stroke-width="3" rx="6"`));
    p.push(rect(3.15, 6.20, 3.52, 7.95, `fill="${C.accentLake}" fill-opacity="0.65"`));

    // 厨房：冰箱 + L型台面
    p.push(rect(0.58, 6.18, 1.34, 6.98, `fill="#E8E4DA" stroke="${C.ink}" stroke-width="3"`));
    p.push(rect(0.56, 7.05, 1.18, 10.13, `fill="${C.accentLake}" fill-opacity="0.65"`));
    p.push(rect(1.18, 9.50, 2.87, 10.13, `fill="${C.accentLake}" fill-opacity="0.65"`));

    // 老人房：50cm床 + 南衣柜
    p.push(rect(8.20, 1.50, 10.23, 3.05, `fill="${C.furniture}" fill-opacity="0.7" stroke="${C.furnitureDark}" stroke-width="3"`));
    p.push(rect(7.70, 3.68, 10.20, 4.24, `fill="${C.furnitureDark}" fill-opacity="0.65"`));

    // 主卧：1.8m床 + 北衣柜 + 西衣柜 + 阿尔托蓝地毯
    p.push(rect(8.15, 7.45, 10.23, 9.30, `fill="${C.accentBlue}" fill-opacity="0.55" stroke="${C.furnitureDark}" stroke-width="3"`));
    p.push(rect(7.95, 6.51, 10.23, 7.08, `fill="${C.furnitureDark}" fill-opacity="0.65"`));
    p.push(rect(6.04, 7.82, 6.60, 9.60, `fill="${C.furnitureDark}" fill-opacity="0.65"`));
    p.push(rect(6.78, 8.95, 7.52, 10.02, `fill="${C.accentBlue}" fill-opacity="0.38" rx="4"`));

    // 房间标签
    for (const z of zones) {
      const cx = (z.x1 + z.x2) / 2;
      const cz = (z.z1 + z.z2) / 2;
      p.push(text(cx, cz - 0.14, z.name, { fs: z.id === 'masterBath' ? 18 : 24, weight: 700 }));
      p.push(text(cx, cz + 0.22, z.sub, { fs: 14, color: C.sub, weight: 500 }));
    }

    // 标题与外包尺寸
    p.push(text(5.13, -1.08, '爱博三村 21 号 402 · 全屋日式现代平面图（10270 × 10150 mm）', { fs: 28, weight: 700 }));
    p.push(text(1.38, -0.45, '北飘窗', { fs: 14, color: C.sub }));
    p.push(text(8.58, 0.30, '北飘窗', { fs: 14, color: C.sub }));
    p.push(text(8.97, 10.50, '主卧南飘窗', { fs: 15, color: C.sub }));

    svgEl.innerHTML = p.join('');
  }

  svgEl.onclick = (ev) => {
    const pt = svgEl.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    const ctm = svgEl.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    const mx = p.x / S, mz = p.y / S;
    for (const z of zones) {
      if (mx >= z.x1 && mx <= z.x2 && mz >= z.z1 && mz <= z.z2) {
        onSelectFurniture?.(z.cam, z.name);
        return;
      }
    }
    if (mx >= 7.55 && mx <= 10.27 && mz >= 6.49 && mz <= 7.75) {
      onSelectFurniture?.('master', '主卧套房');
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
