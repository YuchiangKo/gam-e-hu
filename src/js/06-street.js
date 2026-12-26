/* ---------- 街景：所有重複零件都合併成一次繪製 ---------- */
const walls = [],
  scoots = [],
  TINY = /^(grille|leaf|flow|ac|hub|mseat|mbody|wheel|pot|lampw|meter)$/,
  tiny = [],
  lotMesh = {}, // 各種零件的 InstancedMesh，28 會換成 Blender 模型
  lots = {},
  put = (k, x, ...a) => {
    const q = Math.abs(x);
    put0(k, a[1] > -187.5 && q > 4.5 ? Math.sign(x) * (q + (q < 5.7 ? 2.2 : 3.2)) : x, ...a);
  },
  put0 = (k, x, y, z, sx = 1, sy = 1, sz = 1, c = '#fff', ry = 0, rx = 0, rz = 0) =>
    (lots[k + '|' + (TINY.test(k) ? Math.floor(-z / 36) : MOB ? 'm' + Math.floor(-z / 110) : 'a')] ??= []).push([
      x,
      y,
      z,
      sx,
      sy,
      sz,
      c,
      ry,
      rx,
      rz,
    ]);
const cube = new T.BoxGeometry(),
  PAL = ['#f1e6d2', '#ecc9b8', '#bfd6cc', '#f0dcae', '#cfcae0', '#f3ede2', '#b9d0de', '#e2bf9c', '#d79f8a'],
  TIN = ['#38383b', '#8f4433', '#3f5f52', '#38383b'];
const SIGNS = [
    '進發五金行',
    '阿桃麵店',
    '海順百貨',
    '明月旅社',
    '義成雨具行',
    '金滿銀樓',
    '東岸委託行',
    '老街豆花',
    '順安中藥房',
    '勝光照相館',
    '海興漁具行',
    '三姊妹冰果室',
    '福興碾米廠',
    '港邊理髮廳',
    '新美布莊',
    '山城茶行',
    '阿水仔餅舖',
    '大同鐘錶行',
    '文心書局',
    '永豐醬園',
    '雨港唱片行',
    '春生青草茶',
    '和記魚丸',
    '合成西服號',
  ],
  // 四種做法：琺瑯鐵牌、燈箱、手寫木牌、老式鐵皮招牌
  SC = [
    ['iron', '#7f3d35', '#e9dfcb'],
    ['lamp', '#f3ead6', '#a8362c'],
    ['wood', '#8a5f3b', '#f0e2c0'],
    ['tin', '#3f554e', '#e6decb'],
    ['lamp', '#efe6d2', '#2f5a86'],
    ['iron', '#46546a', '#e6decb'],
    ['wood', '#6b4630', '#e9c877'],
    ['tin', '#dfd3b8', '#6f3a31'],
    ['lamp', '#f0d98f', '#7a2f28'],
    ['iron', '#e4dbc7', '#3b4753'],
    ['tin', '#a8503f', '#f0e6d0'],
  ];
let shopNo = 0; // 同一間店的橫招、直招用同一個店名，隔壁一定不同
const inCross = (a, b) => CROSS.some(([p, q]) => b > p && a < q);
for (const sd of [-1, 1]) {
  shopNo = sd < 0 ? 0 : 12; // 對面的店也錯開
  let s = -174,
    i = 0;
  while (s < 178) {
    const w = Q(7, 5);
    const c = CROSS.find(([p, q]) => s + w > p && s < q);
    if (c) {
      s = c[1] + 0.6;
      continue;
    }
    const mid = s + w / 2,
      y = height(s + w),
      F = 2 + ((Q() * 3) | 0),
      H = F * 3 + 0.3,
      col = PAL[(Q() * 9) | 0],
      fx = sd * 7,
      out = sd > 0 ? Math.PI : 0, // 讓零件正面朝馬路
      z = -mid,
      g0 = height(s),
      y1 = Math.max(y + 3.2, g0 + 2.7),
      no = shopNo++;
    i++;
    put('body', sd * 11.4, y1 + H / 2, z, 8.8, H, w - 0.12, col);
    put('body', sd * 12.4, (y1 + y) / 2 - 2, z, 6.8, y1 - y + 4, w - 0.12, '#94897c');
    put('trim', fx, y1 + 0.05, z, 0.3, 0.28, w, '#e3ddd1');
    put('trim', fx, y1 + H, z, 0.3, 0.3, w, '#e3ddd1');
    for (const e of [-1, 1])
      put('body', sd * 7.25, (y + y1) / 2 - 1, z + e * (w / 2 - 0.3), 0.48, y1 - y + 2, 0.48, '#d8d2c6');
    if (i % 3) put('meter', sd * 6.95, y1 - 1.35, z + w / 2 - 0.3, 1, 1, 1, '#fff', out);
    Q() < 0.6
      ? put(i % 2 ? 'shop' : 'shopb', sd * 8.98, y + 1.5, z, 0.1, 2.7, w - 1.4, Q() < 0.5 ? '#fff' : '#cbb896')
      : put('shut', sd * 8.98, y + 1.5, z, 0.1, 2.7, w - 1.4, '#a9a59e');
    const balcs = []; // 有陽台的樓層高度，直招要避開
    for (let f = 0; f < F; f++) {
      const wy = y1 + f * 3 + 1.75,
        n = w > 6 ? 2 : Q() < 0.5 ? 1 : 2;
      for (let k = 0; k < n; k++) {
        const wz = z + (n > 1 ? (k - 0.5) * w * 0.46 : 0),
          ww = n > 1 ? 1.5 : 2.6;
        put('frame', fx - sd * 0.03, wy, wz, 0.16, 1.6, ww + 0.22, '#2f5b4c', out);
        put(Q() < 0.36 ? 'glow' : 'glass', fx - sd * 0.08, wy, wz, 0.14, 1.4, ww);
        const r = Q();
        if (r < 0.4) put('grille', fx - sd * 0.42, wy - 0.05, wz, 0.62, 1.55, ww + 0.16, '#fff', out);
        else if (r < 0.6) {
          put('ac', fx - sd * 0.32, wy - 1.02, wz, 0.5, 0.5, 0.8, '#d8d5cd', out);
        } else if (r < 0.8)
          put('awn', fx - sd * 0.5, wy + 0.95, wz, 1, 0.06, ww + 0.4, TIN[(Q() * 4) | 0], 0, 0, sd * 0.4);
      }
      if (Q() < 0.28) {
        balcs.push(y1 + f * 3 + 0.5);
        put('balc', fx - sd * 0.5, y1 + f * 3 + 0.35, z, 1, 0.7, w - 0.5, '#cdc6b9', out);
        for (let k = 0; k < 4; k++) {
          const pick = (Q() * 3) | 0;
          put(
            pick == 2 ? 'flow' : 'leaf',
            fx - sd * 0.8,
            y1 + f * 3 + 0.85,
            z + (k - 1.5) * w * 0.2,
            0.32,
            0.34,
            0.36,
            ['#6f8258', '#586d49', '#b98a90'][pick],
          );
        }
      }
    }
    const top = y1 + H;
    if (Q() < 0.55) {
      put('body', sd * 11.8, top + 1.1, z, 6, 2.2, w - 0.8, '#c6c0b6');
      put('tin', sd * 11.6, top + 2.45, z, 7.4, 0.12, w - 0.1, TIN[(Q() * 4) | 0], 0, 0, -sd * 0.13);
    } else {
      put('tank', sd * 9.4, top + 1.5, z, 0.75, 1.6, 0.75);
      put('trim', sd * 9.4, top + 0.45, z, 1.1, 0.7, 1.1, '#9a8f8a');
    }
    if (Q() < 0.42 && Q() >= 0) {
      const sy = y1 + 1.9 + Q(1.6),
        far = balcs.some((b) => Math.abs(b - sy) < 1.75); // 擋到陽台就往外掛
      put('sign', sd * (far ? 5.71 : 6.35), sy, z + w / 2 - 0.4, far ? 0.62 : 0.8, 2.2, 0.1, no, sd, 0);
    }
    if (i % 2) put('maj', fx - sd * 0.02, y1 + 0.46, z, 0.1, 0.46, w - 0.2);
    if (Q() < 0.5 && Q() >= 0) put('fas', fx - sd * 0.2, y1 + 0.08, z, 0.1, 0.62, Math.min(3.4, w * 0.62), no);
    if (Q() < 0.5) put('awn', sd * 6.6, y1 - 0.35, z, 1.7, 0.07, w - 0.5, TIN[(Q() * 4) | 0], 0, 0, sd * 0.28);
    if (Q() < 0.3) {
      const n = Q() < 0.5 ? 1 : 2 + ((Q() * 2) | 0),
        z0 = z - (n - 1) * 0.42,
        an = sd * Q(1.45, 0.75);
      for (let k = 0; k < n; k++) {
        const sz = z0 + k * 0.84;
        moto(
          sd * 9.35,
          height(-sz) + 0.16,
          sz,
          ['#d9d4c9', '#566a7c', '#8d4a42', '#3d4146', '#a99a78', '#6f8a7c', '#b98a6a', '#8a7f95'][(Q() * 8) | 0],
          an + Q(0.14, -0.14),
        );
      }
    }
    if (Q() < 0.5)
      for (let k = 0; k < 3; k++) {
        put('pot', sd * 8.2, y + 0.4, z + (k - 1) * 0.7, 0.3, 0.42, 0.3, '#94604c');
        put('leaf', sd * 8.2, y + 0.95, z + (k - 1) * 0.7, 0.42, 0.55, 0.42, '#607549');
      }
    s += w;
  }
}
function moto(x, y, z, c, r) {
  scoots.push(-z);
  walls.push({ x, s: -z, r: 0.6, l: 0.6, t: 'moto' });
  const a = (k, dx, dy, dz, ...q) =>
    put0(k, x + dz * Math.sin(r) + dx * Math.cos(r), y + dy, z + dz * Math.cos(r) - dx * Math.sin(r), ...q, r);
  for (const w of [0.58, -0.62]) {
    a('wheel', 0, 0.25, w, 0.5, 0.5, 0.5, '#2b2b2e');
    a('hub', 0, 0.25, w, 0.13, 0.3, 0.3, '#b9bcc0');
  }
  a('mbody', 0, 0, 0, 1, 1, 1, c);
  a('mseat', 0, 0.83, 0.36, 0.3, 0.13, 0.78, '#2e2b2c');
  a('mseat', 0, 1.02, -0.47, 0.24, 0.2, 0.2, c);
  a('lampw', 0, 1.0, -0.585, 0.075, 0.065, 0.03, '#f4efe2');
  a('hub', 0, 1.12, -0.42, 0.62, 0.035, 0.035, '#3a3a3d');
  for (const e of [-1, 1]) {
    a('mseat', e * 0.29, 1.12, -0.41, 0.14, 0.055, 0.055, '#2a2a2c');
    a('hub', e * 0.27, 1.26, -0.46, 0.05, 0.11, 0.11, '#55585c');
  }
  a('mseat', 0, 0.5, 0.98, 0.16, 0.07, 0.05, '#a83a30');
  a('mseat', 0, 0.62, 1.02, 0.2, 0.13, 0.02, '#e6e3da');
}
// 樹、電線桿、燈籠
for (let i = 0; i < (MOB ? 140 : 390); i++) {
  const sd = Q() < 0.5 ? -1 : 1,
    x = Q(75, 19);
  let s = Q(176, -174);
  if (JUNC.some(([a, b]) => s > a - 12 && s < b + 12)) s += 26;
  const g = x < 30 ? 1.5 + (x - 16) * 0.54 : 9 + (x - 30) * 0.433,
    r = Q(3.4, 1.7);
  put(
    'tree',
    sd * x,
    height(s) + g + r * 0.5,
    -s,
    r,
    r * 0.95,
    r,
    ['#74875a', '#5f7550', '#8b9a68', '#566d50'][(Q() * 4) | 0],
  );
}
const wires = [];
for (const sd of [-1, 1]) {
  let prev;
  for (let s0 = -153; s0 < 184; s0 += 18) {
    const s = inJ(s0) ? s0 - 3.2 : s0;
    const x = sd * 7.6,
      y = height(s),
      t = [x, y + 8.4, -s];
    walls.push({ x, s, r: 0.12, l: 0.12, t: 'pole' });
    put0('util', x, y + 4.4, -s, 0.2, 8.8, 0.2, '#fff', sd > 0 ? Math.PI : 0);
    put0('trim', x, y + 8, -s, 1.6, 0.12, 0.12, '#8d817c');
    if (sd > 0) put0('xfmr', x + 0.35, y + 6.9, -s, 0.5, 0.8, 0.5);
    if (prev)
      for (const o of [-0.7, 0, 0.7])
        for (let k = 0; k < 8; k++)
          for (const q of [k / 8, (k + 1) / 8])
            wires.push(
              t[0] * q + prev[0] * (1 - q) + o,
              t[1] * q + prev[1] * (1 - q) - Math.sin(Math.PI * q) * 0.6,
              t[2] * q + prev[2] * (1 - q),
            );
    prev = t;
  }
}
for (const s of [80]) {
  const y = height(s) + 6.6;
  for (let k = 0; k < 12; k++) {
    const f = (q) => [-10 + 20 * q, y - Math.sin(Math.PI * q) * 1.1, -s];
    wires.push(...f(k / 12), ...f((k + 1) / 12));
    if (k) {
      const p = f(k / 12);
      put0('lamp', p[0], p[1] - 0.35, p[2], 0.3, 0.34, 0.3);
    }
  }
}
{
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(wires, 3));
  scene.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: '#4a4a4e' })));
}
// 路口的行道樹
for (const [a, b] of JUNC)
  for (const [sd, s] of [
    [-1, a - 3.4],
    [1, b + 3.2],
  ]) {
    const x = sd * 13.6,
      y = height(s);
    put0('pole', x, y + 1.5, -s, 0.3, 3.4, 0.3, '#6d5a48');
    for (const [dx, dy, dz, q] of [
      [0, 3.9, 0, 1.5],
      [0.9, 3.3, 0.5, 1.05],
      [-0.9, 3.4, -0.4, 1.1],
      [0.2, 4.9, -0.3, 1.0],
    ])
      put0(
        'crown',
        x + dx,
        y + dy,
        -s + dz,
        q,
        q * 0.86,
        q,
        ['#7c9257', '#6b8450', '#879a5c'][Math.abs((dx * 10) | 0) % 3],
        dx * 3,
      );
  }
// 路口：斑馬線、紅綠燈、護欄
for (const [a, b] of CROSS) {
  const J = JUNC.find((j) => j[0] > a && j[1] < b + 0.1);
  for (const s of J ? [a + 1.1, b + 1] : [a + 1.2, b - 2.2])
    for (let k = 0; k < 13; k++) {
      const x = -6.6 + k * 1.1;
      put0('zebra', x, height(s) + 0.02, -s, 0.6, 0.02, 1.9, '#f6efe6', 0, -slope(s));
    }
  for (const sd of [-1, 1]) {
    const y = height(b),
      lb = J ? b + 0.9 : b;
    walls.push({ x: sd * 7.8, s: lb - 1, r: 0.1, l: 0.1, t: 'pole' });
    put0('pole', sd * 7.8, y + 2.7, -lb + 1, 0.16, 5.4, 0.16, '#6d7f74');
    put0('soft', sd * 6.9, y + 5.2, -lb + 1, 1.5, 0.5, 0.3, '#2d3431');
    put0('lampg', sd * 6.45, y + 5.2, -lb + 1.17, 0.17, 0.17, 0.06);
    if (!J) put('body', sd * 26, height((a + b) / 2) - 1, -(a + b) / 2, 34, 2, b - a, '#a4a6a8');
  }
}
// 兩條橫街：路面、停止線、斑馬線、街屋
for (const [a, b] of JUNC) {
  const N = 12,
    p = [],
    u = [],
    id = [];
  for (const sd of [-1, 1]) {
    const o = p.length / 3;
    for (let i = 0; i <= N; i++)
      for (const x of [7.1, 98]) {
        const s = a + ((b - a) * i) / N;
        p.push(sd * x, height(s) + 0.035, -s);
        u.push(x / 9, s / 9);
      }
    for (let i = 0; i < N; i++) {
      const k = o + i * 2;
      sd > 0 ? id.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) : id.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(id);
  g.computeVertexNormals();
  const o = new T.Mesh(g, mat('#fff', { map: sideT, roughness: 0.9 }));
  o.receiveShadow = true;
  scene.add(o);
  const m = (a + b) / 2;
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 5; k++)
      put('zebra', sd * 7.4, height(a + 0.9 + k * 1.15) + 0.05, -(a + 0.9 + k * 1.15), 2, 0.02, 0.6, '#ece6dc');
    put('zebra', sd * 9.6, height(m) + 0.05, -m + (b - a) * 0.25 * sd, 0.4, 0.02, (b - a) * 0.46, '#ece6dc');
    for (let k = 0; k < 8; k++) put('zebra', sd * (13 + k * 4), height(m) + 0.05, -m, 2, 0.02, 0.12, '#d9b85e');
    for (const e of [-1, 1]) {
      let x = sd > 0 && e > 0 && a > 80 && a < 100 ? 31 : 17.5;
      for (let i = 0; i < 8; i++) {
        const w = Q(7.4, 5.6),
          F = 2 + ((Q() * 2) | 0),
          H = F * 3 + 3.4,
          z = -(e < 0 ? a - 0.9 : b + 0.9) - e * 4,
          y = height(e < 0 ? a : b),
          fz = z + e * 4,
          cx = sd * (x + w / 2),
          col = PAL[(Q() * 9) | 0];
        put('body', cx, y + H / 2 - 1, z, w - 0.1, H + 2, 8, col);
        put('trim', cx, y + 3.1, fz, w, 0.25, 0.3, '#e3ddd1');
        put('trim', cx, y + H, fz, w, 0.25, 0.3, '#e3ddd1');
        put(
          Q() < 0.6 ? (i % 2 ? 'shop' : 'shopb') : 'shut',
          cx,
          y + 1.45,
          fz + e * 0.06,
          0.1,
          2.6,
          w - 1.2,
          '#fff',
          Math.PI / 2,
        );
        for (let f = 0; f < F; f++)
          for (const q of [-0.24, 0.24]) {
            const wy = y + 4.9 + f * 3;
            put('trim', cx + q * w, wy, fz + e * 0.03, 1.6, 1.6, 0.14, '#2f5b4c');
            put(Q() < 0.35 ? 'glow' : 'glass', cx + q * w, wy, fz + e * 0.07, 1.36, 1.36, 0.14);
          }
        if (Q() < 0.6)
          put('awn', cx, y + 3, fz + e * 0.7, 1.5, 0.07, w - 0.6, TIN[(Q() * 4) | 0], Math.PI / 2, 0, e * 0.28);
        if (Q() < 0.45 && Q() >= 0) put('sign', cx - w * 0.4, y + 5.6, fz + e * 0.55, 0.14, 2.2, 0.8, shopNo++, 0, -e);
        x += w;
      }
    }
  }
}
// 小廟（第二個路口）
{
  const s = 102.6,
    y = height(97),
    x = 23.6,
    r = new T.PlaneGeometry(12, 9, 24, 12).rotateX(-Math.PI / 2),
    p = r.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = Math.abs(p.getX(i)) / 6,
      v = Math.abs(p.getZ(i)) / 4.5;
    p.setY(i, 2.3 * (1 - v) ** 1.35 + 1.2 * u ** 3.5);
  }
  r.computeVertexNormals();
  const t = tex(256, 64, (g) => {
    g.fillStyle = '#e0702a';
    g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = '#b34c1a';
      g.fillRect(i * 16, 0, 5, 64);
      g.fillStyle = '#f49a4c';
      g.fillRect(i * 16 + 8, 0, 3, 64);
    }
  });
  for (const [dy, k] of [
    [4.4, 1],
    [6.6, 0.68],
  ]) {
    const o = new T.Mesh(r, mat('#fff', { map: t, side: T.DoubleSide }));
    o.position.set(x + 3.2, y + dy, -s);
    o.scale.setScalar(k);
    o.castShadow = true;
    scene.add(o);
  }
  put('body', x, y + 1.4, -s - 1, 8, 6.8, 6, '#b5382c');
  put('body', x, y + 5.8, -s - 0.8, 5.4, 2.6, 4, '#c8463a');
  for (let k = -2; k <= 2; k++) {
    put('pole', x + k * 1.9, y + 2.3, -s + 3.4, 0.42, 4.6, 0.42, '#d8402f');
    if (k < 2) put('lamp', x + k * 1.9 + 0.95, y + 3.7, -s + 3.9, 0.42, 0.46, 0.42);
  }
  put('glow', x, y + 1.7, -s + 2.05, 2.6, 2.8, 0.1);
}
{
  // far. 開頭的零件，載入 Blender 遠景後會整批換掉
  const bx = (k, x, y, z, a, b, c, col, ry = 0) => put0('far.' + k, x, SEA + y, z, a, b, c, col, ry);
  // 右邊防波堤與燈塔
  for (let i = 0; i < 16; i++) bx('soft', 26 + i * 6, 1.0, -352 - i * 3.4, 6.6, 2.6, 5, '#a9a79f', 0.5);
  for (let i = 0; i < 4; i++)
    bx('pole', 27, 2.8 + i * 2.5, -352, 2.5 - i * 0.28, 2.5, 2.5 - i * 0.28, i % 2 ? '#c9463a' : '#f4f1ea');
  bx('pole', 27, 13, -352, 2.3, 0.4, 2.3, '#e8e4da');
  bx('lampw', 27, 14, -352, 0.8, 1, 0.8, '#ffe9a8');
  bx('pole', 27, 15.2, -352, 1.7, 0.5, 1.7, '#c9463a');
  // 貨櫃輪
  const sx = -34,
    sz = -452;
  bx('soft', sx, 3.4, sz, 74, 7.6, 11, '#7e2f2b');
  bx('trim', sx, 7.4, sz, 75, 0.7, 11.2, '#e9e4d8');
  bx('trim', sx + 31, 14, sz, 8, 13, 10, '#efece2');
  bx('glass', sx + 26.9, 18.4, sz, 0.3, 1.4, 9, '#2c3a44');
  bx('pole', sx + 33, 23, sz, 2.2, 6, 2.2, '#c9463a');
  const CO = ['#b5483c', '#35648f', '#d29a3a', '#5f8f6a', '#c9c4b6', '#8a4f3c'];
  for (let i = 0; i < 9; i++)
    for (let k = 0; k < 3; k++) {
      const n = 2 + ((i * 7 + k * 3) % 4);
      for (let y = 0; y < n; y++)
        bx(
          'trim',
          sx - 33 + i * 6.4,
          9.1 + y * 2.5,
          sz - 3.4 + k * 3.4,
          6.1,
          2.4,
          3.2,
          CO[(i * 5 + k * 2 + y * 3) % 6],
        );
    }
  // 碼頭與橋式起重機
  bx('trim', 118, 1.6, -470, 150, 4, 26, '#a9a69c');
  for (let i = 0; i < 3; i++) {
    const x = 62 + i * 36,
      c = ['#d9822f', '#2f6f9f', '#d9822f'][i];
    for (const a of [-6, 6]) for (const b of [-6, 6]) bx('trim', x + a, 18, -468 + b, 1.3, 33, 1.3, c);
    bx('trim', x, 33, -468, 14, 1.8, 1.6, c);
    bx('trim', x - 14, 35.4, -468, 66, 1.7, 1.9, c);
    bx('trim', x, 44, -468, 1.2, 18, 1.2, c);
    put0('far.trim', x - 16, SEA + 44, -468, 36, 0.5, 0.5, c, 0, 0, 0.5);
    bx('trim', x - 24, 33.6, -468, 3, 2.2, 3, '#e9e4d8');
    for (let k = 0; k < 5; k++)
      for (let y = 0; y < 2 + ((k + i) % 3); y++)
        bx('trim', x - 10 + k * 6.4, 4.9 + y * 2.5, -478, 6, 2.4, 3, CO[(k * 3 + y + i) % 6]);
  }
}
// 兩側山坡：樹和聚落
for (const [cx, cz, w, d, h, sd] of [
  [-150, -420, 230, 220, 70, -1],
  [215, -560, 250, 200, 92, 1],
]) {
  const f = (u, v) =>
    (bump(u, v, sd * 0.3, -0.1, 2.2) * 0.95 + bump(u, v, -sd * 0.35, 0.15, 5) * 0.5) *
      (1 + 0.07 * Math.sin(u * 17 + v * 13)) -
    0.16;
  hill(cx, cz, w, d, h, f, ['#34583a', '#4e6e40', '#7d7460']);
  for (let i = 0; i < (MOB ? 50 : 120); i++) {
    const u = Q(0.8, -0.8),
      v = Q(0.75, -0.1),
      y = Math.max(0, f(u, v)) * h - 3;
    if (y < 1 || y > h * 0.62) continue;
    const a = Q(7, 4),
      b = Q(8, 4),
      x = cx + (u * w) / 2,
      z = cz + (v * d) / 2;
    put0('house' + (i % 3), x, SEA + y + b * 0.35, z, a, b, a, PAL[(Q() * 9) | 0], Q(0.5, -0.5));
    put0(
      'hroof',
      x,
      SEA + y + b * 0.86,
      z,
      a * 1.12,
      0.7,
      a * 1.12,
      ['#8f4433', '#5f6f78', '#3f5f52'][(Q() * 3) | 0],
      0,
    );
  }
}
// 海灘：椰子樹、林投、消波塊、陽傘、漁船
{
  const g = (x, s) => height(s) + side(x),
    stick = (k, a, b, r, c) => {
      const A = new T.Vector3(...a),
        v = new T.Vector3(...b).sub(A),
        e = new T.Euler().setFromQuaternion(
          new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()),
          'YXZ',
        );
      put(k, A.x + v.x / 2, A.y + v.y / 2, A.z + v.z / 2, r, v.length() * 1.06, r, c, e.y, e.x, e.z);
    };
  for (const [x, s, h, t] of [
    [-11, 193, 7, 1.6],
    [-14.5, 203, 8.5, 2.4],
    [-20, 196, 7.5, -1],
    [-26, 211, 8, 2],
    [11.5, 195, 7.5, -1.8],
    [15.5, 206, 8.5, -2.6],
    [22, 198, 7, 1],
    [27, 212, 8.5, -2],
    [-38, 206, 8, 1.5],
    [40, 208, 8, -1.5],
    [-12.5, 216, 7, 2.2],
  ]) {
    const y = g(x, s);
    let a = [x, y - 0.2, -s];
    for (let i = 1; i <= 6; i++) {
      const q = i / 6,
        b = [x + t * q * q, y + h * q, -s - q * 0.5];
      stick('pole', a, b, 0.42 - 0.18 * q, i % 2 ? '#b08a5e' : '#9c7850');
      a = b;
    }
    for (let i = 0; i < 11; i++)
      put('palm', a[0], a[1], a[2], 1, 1, 1, ['#7d9560', '#6b8553', '#93a873'][i % 3], i * 0.5712 + x, 0, 0);
    for (let i = 0; i < 4; i++)
      put(
        'lampw',
        a[0] + Math.cos(i * 1.6) * 0.28,
        a[1] - 0.25,
        a[2] + Math.sin(i * 1.6) * 0.28,
        0.17,
        0.19,
        0.17,
        '#7a5a32',
      );
  }
  for (let i = 0; i < 60; i++) {
    const sd = i % 2 ? -1 : 1,
      x = sd * Q(60, 9.5),
      s = Q(196, 187),
      r = Q(1.1, 0.5);
    put('leaf', x, g(x, s) + r * 0.45, -s, r, r * 0.8, r, ['#6cb345', '#4f9d46', '#8cc44f'][i % 3]);
  }
  for (let i = 0; i < 34; i++) {
    const sd = i % 2 ? -1 : 1,
      x = sd * (24 + (i >> 1) * 1.9 + Q()),
      s = 222 + Q(7) + (i >> 1) * 0.6,
      y = g(x, s) + 0.75 + Q(0.5),
      q = new T.Quaternion().setFromEuler(new T.Euler(Q(6), Q(6), Q(6)));
    for (const d of [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ]) {
      const v = new T.Vector3(...d).normalize().applyQuaternion(q).multiplyScalar(1.25);
      stick('pole', [x, y, -s], [x + v.x, y + v.y, -s + v.z], 0.72, i % 3 ? '#b9b6ad' : '#a5a39c');
    }
  }
  for (const [x, s, c] of [
    [-10.5, 211, '#efe8da'],
    [-19, 219, '#c98f7c'],
    [21, 220, '#9db7c2'],
  ]) {
    const y = g(x, s);
    put('pole', x, y + 1.2, -s, 0.07, 2.5, 0.07, '#fff');
    put('parasol', x, y + 2.35, -s, 1.5, 0.6, 1.5, c);
    put('soft', x + 0.9, y + 0.12, -s, 0.8, 0.08, 1.8, '#fff');
  }
  [
    [-34, -268, '#5b7f92', 0.6],
    [-14, -296, '#a9665a', -0.8],
    [30, -284, '#c2a672', 0.9],
    [62, -310, '#7c9a8c', -0.5],
  ].forEach(([x, z, c, r]) => {
    const a = (k, dx, dy, dz, sx, sy, sz, cc, rx = 0) =>
      put(
        'far.' + k,
        x + dz * Math.sin(r) + dx * Math.cos(r),
        SEA + dy,
        z + dz * Math.cos(r) - dx * Math.sin(r),
        sx,
        sy,
        sz,
        cc,
        r,
        rx,
      );
    a('soft', 0, 0.8, 0, 3, 1.9, 9.5, c);
    a('soft', 0, 1.35, -4.6, 2.3, 1.5, 3, c, 0.28);
    a('trim', 0, 1.78, 0, 3.12, 0.16, 9.6, '#fff6ea');
    a('trim', 0, 3, 1.6, 2.1, 2.4, 2.8, '#fbf3e8');
    a('glass', 0, 3.4, 1.6, 2.16, 0.8, 2.5);
    a('trim', 0, 4.3, 1.6, 2.5, 0.16, 3.3, c);
    a('pole', 0, 5, -1.4, 0.14, 7, 0.14, '#7a6a66');
  });
}
const palmG = new T.PlaneGeometry(0.75, 3.4, 2, 8).rotateX(-Math.PI / 2).translate(0, 0, -1.7);
{
  const p = palmG.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = -p.getZ(i) / 3.4,
      x = p.getX(i);
    p.setX(i, x * (1 - z * z * 0.85));
    p.setY(i, 0.9 * Math.sin(z * 2) - 1.9 * z * z - Math.abs(x) * 0.5);
  }
  palmG.computeVertexNormals();
}
const shutter = tex(32, 128, (g) => {
    for (let y = 0; y < 128; y += 8) {
      g.fillStyle = '#fff';
      g.fillRect(0, y, 32, 8);
      g.fillStyle = '#a9a2a0';
      g.fillRect(0, y, 32, 2);
    }
  }),
  shopT = tex(512, 256, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#f0dcb4');
    q.addColorStop(1, '#a98c68');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    const c = ['#a65b4c', '#e2d8c2', '#7f9a8c', '#c79a5b', '#76889c', '#b8b2a2', '#8f6f5a'];
    for (let y = 34; y < 190; y += 38) {
      let x = 8;
      while (x < w - 20) {
        const b = R(20, 9),
          t = R(26, 13);
        g.fillStyle = c[(R() * 7) | 0];
        if (R() < 0.3) {
          g.beginPath();
          g.arc(x + b / 2, y + 30 - b / 2, b / 2, 0, 7);
          g.fill();
        } else g.fillRect(x, y + 30 - t, b, t);
        g.fillStyle = 'rgba(255,255,255,.18)';
        g.fillRect(x + 1, y + 30 - t + 2, 2.5, t - 4);
        x += b + R(5, 1);
      }
      g.fillStyle = '#6f5540';
      g.fillRect(0, y + 30, w, 6);
      g.fillStyle = 'rgba(50,34,24,.28)';
      g.fillRect(0, y + 36, w, 5);
    }
    g.fillStyle = '#7d6048';
    g.fillRect(0, 196, w, 60);
    g.fillStyle = '#8f7054';
    g.fillRect(0, 196, w, 7);
    g.fillStyle = '#e4dccb';
    for (const x of [0, 166, 336, 502]) g.fillRect(x, 0, 10, h);
    for (const x of [90, 254, 424]) {
      const l = g.createRadialGradient(x, 20, 2, x, 20, 70);
      l.addColorStop(0, 'rgba(255,244,214,.95)');
      l.addColorStop(1, 'rgba(255,230,180,0)');
      g.fillStyle = l;
      g.fillRect(x - 70, 0, 140, 90);
    }
  });
const grid = tex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = '#dfe6dc';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.strokeRect(4, 4, 248, 248);
  const P = (f) => {
    g.beginPath();
    f();
    g.stroke();
  };
  for (const x of [46, 210])
    P(() => {
      g.moveTo(x, 4);
      g.lineTo(x, 252);
    });
  for (const y of [46, 210])
    P(() => {
      g.moveTo(4, y);
      g.lineTo(252, y);
    });
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 - 1.57;
    P(() => g.arc(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34, 23, 0, 7));
  }
  P(() => g.arc(128, 128, 13, 0, 7));
  for (const [x, y] of [
    [46, 46],
    [210, 46],
    [46, 210],
    [210, 210],
  ]) {
    P(() => {
      g.moveTo(x, y);
      g.lineTo(128 + (x - 128) * 0.72, 128 + (y - 128) * 0.72);
    });
    P(() => g.arc(x, y, 16, 0, 7));
  }
  for (const x of [87, 128, 169])
    for (const y of [4, 210])
      P(() => {
        g.moveTo(x, y);
        g.lineTo(x, y + 42);
      });
  for (const y of [87, 128, 169])
    for (const x of [4, 210])
      P(() => {
        g.moveTo(x, y);
        g.lineTo(x + 42, y);
      });
});
const tile = tex(128, 128, (g) => {
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#e7dcd6';
  for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 1.5);
  for (let i = 0; i < 8; i++) {
    const x = R(128);
    g.fillStyle = 'rgba(110,80,80,.07)';
    g.fillRect(x, 0, R(14, 4), R(128, 40));
  }
});
const wallA = tex(
    512,
    512,
    (g, w) => {
      g.fillStyle = '#d9d5cf';
      g.fillRect(0, 0, w, w);
      for (let y = 0; y < 32; y++)
        for (let x = -1; x < 9; x++) {
          const v = R(255, 222) | 0;
          g.fillStyle = `rgb(${v},${(v - 2) | 0},${(v - 5) | 0})`;
          g.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 16 + 1.5, 61, 13);
        }
    },
    true,
  ),
  wallB = tex(
    512,
    512,
    (g, w) => {
      g.fillStyle = '#efede8';
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 26000; i++) {
        const v = R(252, 205) | 0;
        g.fillStyle = `rgba(${v},${v - 3},${v - 7},.5)`;
        g.fillRect(R(w), R(w), R(3, 1), R(3, 1));
      }
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(120,108,94,${R(0.06)})`;
        g.beginPath();
        g.ellipse(R(w), R(w), R(90, 20), R(60, 15), R(3), 0, 7);
        g.fill();
      }
    },
    true,
  );
const wallM = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.86 });
wallM.onBeforeCompile = (q) => {
  q.uniforms.tA = { value: wallA };
  q.uniforms.tB = { value: wallB };
  q.vertexShader = q.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec3 wP;varying vec3 wN;varying float wK;varying vec2 wL;',
    )
    .replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nmat4 iw=modelMatrix*instanceMatrix;wP=(iw*vec4(position,1.)).xyz;wN=abs(normalize(mat3(iw)*normal));wK=fract(instanceMatrix[3].z*.137+instanceMatrix[3].x*.31);wL=vec2(position.y+.5,length(instanceMatrix[1].xyz));',
    );
  q.fragmentShader = q.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nuniform sampler2D tA,tB;varying vec3 wP;varying vec3 wN;varying float wK;varying vec2 wL;',
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
vec2 u=wN.y>.7?wP.xz:wN.x>.7?wP.zy:wP.xy;vec3 a=texture2D(tA,u*.5).rgb,b=texture2D(tB,u*.32).rgb;vec2 bu=u*vec2(2.1,5.2);bu.x+=step(1.,mod(bu.y,2.))*.5;vec2 bf=fract(bu);float mo=step(.045,bf.x)*step(.1,bf.y),bh=fract(sin(dot(floor(bu),vec2(12.9,78.2)))*43758.);vec3 br=mix(vec3(.5,.45,.39),mix(vec3(.30,.165,.13),vec3(.43,.27,.215),bh),mo);if(wK<.4)diffuseColor.rgb=br;else if(wK<.72)diffuseColor.rgb=vec3(.68,.65,.57)*b*b;else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.84,.76),.55)*a;
float st=texture2D(tB,vec2(u.x*.55,u.y*.035)).r;diffuseColor.rgb*=1.-smoothstep(.93,.72,st)*.2*(.35+wL.x*.65);diffuseColor.rgb*=mix(.5,1.,smoothstep(0.,2.2,wL.x*wL.y));{float g=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(g),diffuseColor.rgb,.86);}`,
    );
};
const majT = tex(
  128,
  128,
  (g) => {
    g.fillStyle = '#efe6d0';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#2f7a68';
    for (const [x, y] of [
      [0, 0],
      [128, 0],
      [0, 128],
      [128, 128],
    ]) {
      g.beginPath();
      g.arc(x, y, 38, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#c8483a' : '#e0a93c';
      g.save();
      g.translate(64, 64);
      g.rotate((i * Math.PI) / 4);
      g.beginPath();
      g.ellipse(0, -27, 9, 20, 0, 0, 7);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#2d5f8c';
    g.beginPath();
    g.arc(64, 64, 12, 0, 7);
    g.fill();
    g.strokeStyle = '#b9ad92';
    g.lineWidth = 3;
    g.strokeRect(0, 0, 128, 128);
  },
  true,
);
majT.repeat.set(12, 1);
const cyl = new T.CylinderGeometry(0.5, 0.5, 1, 14),
  ball = new T.SphereGeometry(1, 14, 10),
  blob = new T.SphereGeometry(1, MOB ? 9 : 12, MOB ? 7 : 9);
{
  const p = blob.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      f = 1 + 0.13 * Math.sin(x * 6 + y * 4) * Math.cos(z * 6 - y * 3);
    p.setXYZ(i, x * f, y * f, z * f);
  }
  blob.computeVertexNormals();
}
function foliage(n, size, core) {
  const p = [],
    q = [],
    c = [],
    V = new T.Vector3(),
    N = new T.Vector3(),
    A = new T.Vector3(),
    B = new T.Vector3(),
    ad = (v, m, k) => {
      p.push(v.x, v.y, v.z);
      q.push(m.x, m.y, m.z);
      c.push(k, k, k);
    };
  const b = new T.IcosahedronGeometry(core, 1),
    bp = b.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    V.fromBufferAttribute(bp, i);
    N.copy(V).normalize();
    ad(V, N, 0.34 + 0.2 * N.y);
  }
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      a = i * 2.39996,
      r = Math.sqrt(1 - y * y);
    N.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const lump = 1 + 0.16 * Math.sin(N.x * 5 + N.y * 3) * Math.cos(N.z * 5 - N.y * 2),
      d = R(1.04, 0.74) * lump;
    V.copy(N).multiplyScalar(d);
    A.set(R(1, -1), R(1, -1), R(1, -1)).cross(N).normalize();
    B.crossVectors(N, A).addScaledVector(N, R(0.9, 0.1)).normalize();
    const L = size * R(1.25, 0.7),
      w = L * 0.46,
      k = (0.62 + 0.4 * N.y + (0.34 * (d - 0.86)) / 0.2) * R(1.14, 0.86),
      M = N.clone()
        .addScaledVector(A, R(0.5, -0.5))
        .setY(N.y + 0.45)
        .normalize(),
      P = [
        V.clone(),
        V.clone()
          .addScaledVector(B, L * 0.5)
          .addScaledVector(A, w),
        V.clone().addScaledVector(B, L),
        V.clone()
          .addScaledVector(B, L * 0.5)
          .addScaledVector(A, -w),
      ];
    for (const j of [0, 1, 2, 0, 2, 3]) ad(P[j], M, k * (j == 2 ? 1.12 : j == 0 ? 0.8 : 1));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(q, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
}
const leafM = () => new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 }),
  glowM = (c) => new T.MeshBasicMaterial({ color: c }),
  mbG = (() => {
    const h = new T.Shape();
    h.moveTo(-0.98, 0.62);
    h.quadraticCurveTo(-0.95, 0.8, -0.7, 0.79);
    h.lineTo(-0.12, 0.77);
    h.quadraticCurveTo(-0.02, 0.72, -0.02, 0.52);
    h.quadraticCurveTo(0, 0.36, 0.14, 0.36);
    h.lineTo(0.26, 0.37);
    h.quadraticCurveTo(0.36, 0.42, 0.38, 0.62);
    h.lineTo(0.42, 1.0);
    h.quadraticCurveTo(0.5, 1.06, 0.56, 0.98);
    h.quadraticCurveTo(0.66, 0.72, 0.86, 0.56);
    h.quadraticCurveTo(0.78, 0.5, 0.62, 0.54);
    h.quadraticCurveTo(0.5, 0.36, 0.34, 0.26);
    h.lineTo(-0.2, 0.25);
    h.quadraticCurveTo(-0.3, 0.5, -0.58, 0.52);
    h.quadraticCurveTo(-0.8, 0.52, -0.98, 0.62);
    const g = new T.ExtrudeGeometry(h, {
      depth: 0.2,
      bevelThickness: 0.06,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 8,
    });
    g.translate(0, 0, -0.1);
    g.rotateY(Math.PI / 2);
    return g;
  })(),
  KIT = {
    maj: [cube, mat('#fff', { map: majT, roughness: 0.25 })],
    mbody: [mbG, mat('#fff', { roughness: 0.3, metalness: 0.1 })],
    mseat: [new RB(1, 1, 1, 3, 0.24), mat('#fff', { roughness: 0.5 })],
    hub: [
      new T.CylinderGeometry(0.5, 0.5, 1, 14).rotateZ(Math.PI / 2),
      mat('#fff', { roughness: 0.3, metalness: 0.6 }),
    ],
    body: [cube, wallM],
    trim: [cube, mat('#fff', { roughness: 0.7 })],
    shop: [cube, mat('#b9ad9c', { map: shopT, emissive: '#fff', emissiveMap: shopT, emissiveIntensity: 0.16 })],
    shopb: [cube, mat('#b9ad9c', { map: shopT, emissive: '#fff', emissiveMap: shopT, emissiveIntensity: 0.16 })],
    frame: [cube, mat('#fff', { roughness: 0.7 })],
    balc: [cube, mat('#fff', { roughness: 0.7 })],
    meter: [new T.BoxGeometry(0.06, 0.5, 0.26), mat('#a4aaab')],
    util: [cyl, mat('#8d8781')],
    xfmr: [cyl, mat('#9fa5a6')],
    shut: [cube, mat('#fff', { map: shutter })],
    glass: [cube, new T.MeshStandardMaterial({ color: '#5d6f7c', roughness: 0.28, metalness: 0.15 })],
    glow: [cube, mat('#d9cba8')],
    grille: [cube, mat('#fff', { map: grid, alphaTest: 0.4, side: T.DoubleSide })],
    ac: [cube, mat('#fff')],
    awn: [cube, mat('#fff', { side: T.DoubleSide })],
    tin: [cube, mat('#fff', { map: shutter })],
    tank: [cyl, new T.MeshStandardMaterial({ color: '#d6d8dc', roughness: 0.28, metalness: 0.15 })],
    pole: [cyl, mat('#fff')],
    pot: [cyl, mat('#fff')],
    leaf: [foliage(MOB ? 50 : 90, 0.5, 0.78), leafM()],
    flow: [foliage(MOB ? 50 : 90, 0.5, 0.78), leafM()],
    ...Object.fromEntries(
      ['house0', 'house1', 'house2', 'hroof'].map((k) => [k, [cube, mat('#fff', { roughness: 0.7 })]]),
    ),
    tree: [foliage(MOB ? 14 : 26, 0.6, 0.92), leafM()],
    crown: [foliage(MOB ? 140 : 330, 0.27, 0.72), leafM()],
    rock: [new T.TetrahedronGeometry(1), mat('#fff', { flatShading: true })],
    wheel: [new T.TorusGeometry(0.39, 0.11, 8, 22).rotateY(Math.PI / 2), mat('#fff')],
    palm: [palmG, mat('#fff', { side: T.DoubleSide })],
    parasol: [new T.ConeGeometry(1, 1, 10), mat('#fff', { flatShading: true, side: T.DoubleSide })],
    soft: [new RB(1, 1, 1, 2, 0.12), mat('#fff')],
    zebra: [cube, mat('#fff')],
    lamp: [ball, mat('#e0382c', { emissive: '#7a120a' })],
    lampg: [ball, glowM('#5dffb0')],
    lampw: [ball, mat('#fff')],
  };
// 招牌：24 個店名畫在同一張圖上，所有招牌合併成一次繪製
{
  const W = 2048,
    H = 1600,
    B = [512, 100], // 橫招一格
    V = [170, 500], // 直招一格
    at = (n, vert) =>
      vert ? [(n % 12) * V[0], 600 + ((n / 12) | 0) * V[1], ...V] : [(n % 4) * B[0], ((n / 4) | 0) * B[1], ...B],
    style = (n) => SC[(n * 7) % SC.length],
    map = tex(W, H, (g) => {
      const face = `"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`,
        brush = `"BiauKai","DFKai-SB","Kaiti TC","STKaiti",serif`;
      SIGNS.forEach((name, n) => {
        const [kind, bg, fg] = style(n);
        for (const vert of [false, true]) {
          const [x, y, w, h] = at(n, vert);
          g.save();
          g.beginPath();
          g.rect(x, y, w, h);
          g.clip();
          g.translate(x, y);
          g.fillStyle = bg;
          g.fillRect(0, 0, w, h);
          if (kind == 'wood') {
            for (let i = 0; i < 90; i++) {
              g.fillStyle = R() < 0.6 ? `rgba(40,22,10,${R(0.22)})` : `rgba(255,225,180,${R(0.1)})`;
              vert ? g.fillRect(R(w), 0, R(3, 0.6), h) : g.fillRect(0, R(h), w, R(3, 0.6));
            }
            for (let i = 1; i < 3; i++) {
              g.fillStyle = 'rgba(25,14,6,.55)';
              vert ? g.fillRect((w * i) / 3, 0, 2, h) : g.fillRect(0, (h * i) / 3, w, 2);
            }
          } else if (kind == 'lamp') {
            const l = vert ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
            l.addColorStop(0, 'rgba(90,60,30,.28)');
            l.addColorStop(0.3, 'rgba(255,255,255,.25)');
            l.addColorStop(0.7, 'rgba(255,255,255,.25)');
            l.addColorStop(1, 'rgba(90,60,30,.3)');
            g.fillStyle = l;
            g.fillRect(0, 0, w, h);
            g.fillStyle = fg;
            vert
              ? (g.fillRect(0, 0, w, 34), g.fillRect(0, h - 34, w, 34))
              : (g.fillRect(0, 0, 26, h), g.fillRect(w - 26, 0, 26, h));
          } else if (kind == 'tin') {
            for (let i = 0; i < (vert ? w : h); i += 12) {
              g.fillStyle = 'rgba(0,0,0,.09)';
              vert ? g.fillRect(i, 0, 4, h) : g.fillRect(0, i, w, 4);
              g.fillStyle = 'rgba(255,255,255,.07)';
              vert ? g.fillRect(i + 4, 0, 3, h) : g.fillRect(0, i + 4, w, 3);
            }
          }
          // 歲月痕跡：雨痕、邊角鏽斑
          for (let i = 0; i < 26; i++) {
            g.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '70,45,30'},${R(0.1)})`;
            g.fillRect(R(w), R(h), R(6, 1), R(h * 0.5));
          }
          if (kind == 'iron' || kind == 'tin')
            for (let i = 0; i < 12; i++) {
              const q = R(9, 2),
                rx = R() < 0.5 ? R(14) : w - R(14),
                ry = R(h),
                l = g.createRadialGradient(rx, ry, 0, rx, ry, q);
              l.addColorStop(0, 'rgba(120,62,30,.75)');
              l.addColorStop(1, 'rgba(120,62,30,0)');
              g.fillStyle = l;
              g.fillRect(rx - q, ry - q, q * 2, q * 2);
            }
          if (kind == 'iron') {
            g.strokeStyle = fg;
            g.lineWidth = 3;
            g.strokeRect(11, 11, w - 22, h - 22);
          }
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          const L = name.length,
            px = vert ? Math.min(100, (h - 80) / L / 1.04) : Math.min(72, (w - 84) / L);
          g.font = `900 ${px}px ${kind == 'wood' ? brush : face}`;
          const ink = (dx, dy, c) => {
            g.fillStyle = c;
            [...name].forEach((ch, i) =>
              vert
                ? g.fillText(ch, w / 2 + dx, 40 + ((h - 80) * (i + 0.5)) / L + dy)
                : g.fillText(ch, 42 + ((w - 84) * (i + 0.5)) / L + dx, h / 2 + 3 + dy),
            );
          };
          if (kind == 'wood') ink(2.5, 3, 'rgba(20,10,4,.7)');
          if (kind == 'tin') ink(2.5, 2.5, 'rgba(0,0,0,.35)');
          ink(0, 0, fg);
          g.restore();
        }
      });
      // 邊框與支架用的素色
      ['#5a5f62', '#8f9698', '#4a3322', '#6d6a62'].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(2044, i * 20, 4, 20);
      });
      g.fillStyle = '#5a5f62';
      g.fillRect(2040, 600, 8, 1000);
    }),
    P = [],
    N = [],
    U = [],
    box = (c, d, uv) => {
      // uv(面)：回傳 [x, y, w, h] 或 null（素色）
      for (const [ax, sg] of [
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [2, 1],
        [2, -1],
      ]) {
        const n = [0, 0, 0];
        n[ax] = sg;
        // u 是面對招牌時的右手邊，v 往上
        const u = ax == 0 ? [0, 0, -sg] : ax == 1 ? [1, 0, 0] : [sg, 0, 0],
          v = ax == 1 ? [0, 0, -sg] : [0, 1, 0],
          r = uv(ax);
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          for (let k = 0; k < 3; k++) P.push(c[k] + ((n[k] + a * u[k] + b * v[k]) * d[k]) / 2);
          N.push(...n);
          Array.isArray(r)
            ? U.push((r[0] + ((a + 1) / 2) * r[2]) / W, 1 - (r[1] + ((1 - b) / 2) * r[3]) / H)
            : U.push(2046 / W, 1 - (r * 20 + 10) / H);
        }
      }
    };
  for (const k in lots) {
    const kn = k.split('|')[0];
    if (kn != 'fas' && kn != 'sign') continue;
    for (const [x, y, z, a, b, d, no, dx, dz] of lots[k]) {
      const n = no % 24,
        vert = kn == 'sign',
        kind = style(n)[0],
        thin = a < d ? 0 : 2,
        D = [a, b, d],
        t = kind == 'lamp' ? 0.2 : kind == 'wood' ? 0.09 : 0.06,
        fr = { iron: 0, lamp: 1, wood: 2, tin: 3 }[kind],
        f = kind == 'wood' ? 0 : 0.035;
      D[thin] = t;
      box([x, y, z], D, (ax) => (ax == thin ? at(n, vert) : fr));
      if (f)
        for (const e of [-1, 1]) {
          const o = thin ? 0 : 2,
            h = [f, b + f * 2, f],
            w = [f, f, f],
            c = [x, y, z];
          h[thin] = w[thin] = t + 0.035;
          w[o] = D[o] + f * 2;
          c[o] += (e * (D[o] + f)) / 2;
          box(c, h, () => fr);
          box([x, y + (e * (b + f)) / 2, z], w, () => fr);
        }
      if (vert)
        for (const e of [-0.36, 0.36]) {
          // 固定在牆上的鐵架
          const q = [0.045, 0.045, 0.045],
            c = [x, y + e * b, z];
          if (dx) {
            const l = 10.2 - Math.abs(x) - a / 2 + 0.05;
            q[0] = l;
            c[0] += dx * (a / 2 + l / 2);
          } else {
            q[2] = 0.42;
            c[2] += dz * (d / 2 + 0.2);
          }
          box(c, q, () => 0);
        }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  map.anisotropy = 8;
  const o = new T.Mesh(g, mat('#fff', { map, roughness: 0.55 }));
  o.receiveShadow = true;
  scene.add(o);
}
{
  const M = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(0, 0, 0, 'YXZ'),
    c = new T.Color();
  for (const k in lots) {
    const L = lots[k],
      kn = k.split('|')[0],
      [g, m] = KIT[kn.replace('far.', '')] || [];
    if (!g) continue; // 招牌在下面另外合併
    const o = new T.InstancedMesh(g, m, L.length);
    L.forEach(([x, y, z, a, b, d, cc, ry, rx, rz], i) => {
      e.set(rx, ry, rz);
      o.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q.setFromEuler(e), new T.Vector3(a, b, d)));
      o.setColorAt(i, c.set(cc));
    });
    o.castShadow =
      !/zebra|glow|lamp|shop|shut|rock|maj|hub|tree|mseat|glass|fas|sign/.test(kn) &&
      !(MOB && /grille|trim|leaf|tree|ac$/.test(kn));
    o.receiveShadow = !/lamp|glow/.test(kn);
    o.computeBoundingSphere();
    (lotMesh[kn] ??= []).push(o);
    if (TINY.test(kn)) tiny.push([+k.split('|')[1] * 36, o]);
    scene.add(o);
  }
}
