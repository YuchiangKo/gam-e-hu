/* ---------- 九份老街：街屋、鐵窗、燈籠、石階（由 05、06 呼叫） ---------- */
// 六段老街 [起, 迄]，用整數公尺，中間隔著路口
const TOWN = [
    [-174, -85],
    [-74, -30],
    [-19, 31],
    [42, 86],
    [97, 142],
    [153, 178],
  ],
  inTown = (s) => TOWN.find(([a, b]) => s >= a && s < b),
  // 把整條路切成 [起, 迄, 是不是老街]
  spans = (s0, s1) => {
    const r = [];
    let s = s0;
    for (const [a, b] of TOWN) {
      if (a > s) r.push([s, a, 0]);
      r.push([a, b, 1]);
      s = b;
    }
    if (s < s1) r.push([s, s1, 0]);
    return r;
  };
// 牆的材質編號：灰泥、紅磚、洗石子、方磁磚、石砌
const [PLAS, BRICK, WASH, TILE, STONE] = [0, 1, 2, 3, 4],
  FACES = [
    [BRICK, '#98452f'],
    [PLAS, '#8fb8a0'],
    [WASH, '#a39c8f'],
    [TILE, '#efe9d8'],
    [PLAS, '#d9a24a'],
    [BRICK, '#8a3f2e'],
    [TILE, '#7fae9f'],
    [PLAS, '#e6d3a6'],
    [WASH, '#b3a58c'],
  ],
  WOODS = ['#b5301d', '#1d5a43', '#1d5a43', '#2f7f78', '#6b3a22'],
  IRONS = ['#f1ede0', '#2f6b55', '#8ec2ac', '#f1ede0', '#a5452c'],
  ROOFS = ['#2c2a2c', '#2c2a2c', '#353234', '#8f3d27', '#2f5f50'],
  CLOTHS = ['#f4efe2', '#c93a2b', '#2f5f9e', '#e7b23c', '#7fb7c4', '#e58a86', '#3d6b4c'];
// 很多小零件併成一個形狀；c 是頂點顏色
const weld = (list) => {
    const P = [],
      N = [],
      U = [],
      K = [],
      k = new T.Color();
    for (const [g0, c] of list) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      P.push(...g.attributes.position.array);
      N.push(...g.attributes.normal.array);
      U.push(...g.attributes.uv.array);
      k.set(c || '#fff');
      for (let i = 0; i < g.attributes.position.count; i++) K.push(k.r, k.g, k.b);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(K, 3));
    return g;
  },
  rod = (a, b, t) => {
    const p = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(p),
      l = d.length();
    return new T.BoxGeometry(t, l, t)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l)))
      .translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  };
// 外凸鐵窗四種花樣，+x 朝馬路。實際大小 0.62 × 1.55 × 1.66，再縮成 1×1×1
// lite：遠處用，鐵條改成單片
const slat = (a, b, t) => {
  // 一片薄條：朝外（+x），側面的橫條改朝上
  const d = new T.Vector3(...b).sub(new T.Vector3(...a)),
    l = d.length(),
    x = d.divideScalar(l),
    n = Math.abs(x.x) > 0.5 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0),
    m = new T.Matrix4().makeBasis(n.clone().cross(x).negate(), x, n);
  return new T.PlaneGeometry(t * 1.2, l)
    .applyMatrix4(m)
    .translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
};
const cage = (kind, lite) => {
  const X = 0.31,
    Y = 0.775,
    Z = 0.83,
    L = [],
    b = (a, c, t = 0.022) => L.push([(lite ? slat : rod)(a, c, t)]),
    front = (y0, z0, y1, z1, t) => b([X, y0, z0], [X, y1, z1], t),
    hoop = (y, z, r, t = 0.012) =>
      L.push([
        (lite ? new T.RingGeometry(r - t * 1.2, r + t * 1.2, 8, 1) : new T.TorusGeometry(r, t, 4, 14))
          .rotateY(Math.PI / 2)
          .translate(X, y, z),
      ]);
  for (const e of [-1, 1]) {
    front(-Y, e * Z, Y, e * Z, 0.036);
    front(e * Y, -Z, e * Y, Z, 0.036);
    for (const y of [-Y, -0.26, 0.26, Y]) b([-X, y, e * Z], [X, y, e * Z]);
    b([0, -Y, e * Z], [0, Y, e * Z]);
  }
  for (let i = 1; i < 6; i++) b([-X, -Y, -Z + i * 0.277], [X, -Y, -Z + i * 0.277]);
  if (kind == 0) {
    // 海棠花：兩朵四瓣花，上下配直條
    for (const z of [-0.415, 0.415]) {
      for (const [y, q] of [
        [0.15, 0],
        [-0.15, 0],
        [0, 0.15],
        [0, -0.15],
      ])
        hoop(y, z + q, 0.15, 0.014);
      hoop(0, z, 0.055, 0.014);
    }
    for (const y of [-0.34, 0.34]) front(y, -Z, y, Z);
    for (let i = 1; i < 8; i++)
      for (const e of [-1, 1]) front(e * 0.34, -Z + i * 0.2075, e * Y, -Z + i * 0.2075, 0.017);
  } else if (kind == 1) {
    // 菱格
    for (let c = -1.6; c <= 1.61; c += 0.4)
      for (const e of [-1, 1]) {
        const y0 = Math.max(-Y, -Z - c),
          y1 = Math.min(Y, Z - c);
        if (y1 - y0 > 0.05) front(e * y0, y0 + c, e * y1, y1 + c, 0.02);
      }
  } else if (kind == 2) {
    // 直條配一排圓圈
    for (let i = 1; i < 10; i++) front(-Y, -Z + i * 0.166, 0.42, -Z + i * 0.166, 0.018);
    front(0.42, -Z, 0.42, Z);
    front(-0.2, -Z, -0.2, Z);
    for (let i = 0; i < 5; i++) hoop(0.6, -Z + 0.166 + i * 0.332, 0.15);
  } else {
    // 山形紋
    for (let i = 0; i < 4; i++) {
      const z = -Z + 0.2075 + i * 0.415;
      for (const y of [-0.62, -0.2, 0.22]) for (const e of [-1, 1]) front(y + 0.36, z, y, z + e * 0.2075, 0.018);
      front(-Y, z, Y, z, 0.018);
    }
    front(0.58, -Z, 0.58, Z);
  }
  return weld(L).scale(1 / 0.62, 1 / 1.55, 1 / 1.66);
};
const lanternG = (n = 12) => {
  // 紅燈籠：有稜的圓鼓形，黑邊金穗。原點在吊點，半徑約 1
  const pt = [
      [0.42, -0.2],
      [0.82, -0.42],
      [1, -0.9],
      [0.82, -1.38],
      [0.42, -1.6],
    ],
    g = new T.LatheGeometry(pt.map(([r, y]) => new T.Vector2(r, y)).reverse(), n);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = ((i / pt.length) | 0) % 2 ? 0.93 : 1.03;
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  const cap = (r, y, h, c) => [new T.CylinderGeometry(r, r, h, n - 2, 1, n < 9).translate(0, y, 0), c];
  return weld([
    [g, '#ffffff'],
    cap(0.44, -0.16, 0.12, '#3a2216'),
    cap(0.44, -1.64, 0.12, '#3a2216'),
    [new T.ConeGeometry(0.16, 0.75, 6).translate(0, -2.05, 0), '#e8b040'],
    [new T.BoxGeometry(0.05, 0.2, 0.05).translate(0, 0, 0), '#3a2216'],
  ]);
};
// 木欄杆：長 1（沿 z）、高 1，擺放時再拉長
const railG = (n = 14) => {
  const L = [];
  for (const y of [-0.46, -0.05, 0.46]) L.push([new T.BoxGeometry(0.09, y > 0.4 ? 0.1 : 0.07, 1).translate(0, y, 0)]);
  for (let i = 0; i <= n; i++)
    L.push([
      new T.BoxGeometry(i % 7 ? 0.04 : 0.1, 0.94, i % 7 ? 0.126 / n : 0.02).translate(0, 0, (i / n - 0.5) * 0.98),
    ]);
  return weld(L);
};
const shirtG = () => {
  const h = new T.Shape();
  [
    [-0.12, 0.5],
    [-0.5, 0.32],
    [-0.4, 0.06],
    [-0.27, 0.13],
    [-0.27, -0.5],
    [0.27, -0.5],
    [0.27, 0.13],
    [0.4, 0.06],
    [0.5, 0.32],
    [0.12, 0.5],
    [0, 0.42],
  ].forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y)));
  return new T.ShapeGeometry(h).rotateY(Math.PI / 2);
};
const gableG = () => {
  const h = new T.Shape();
  h.moveTo(-0.5, 0);
  h.lineTo(0.5, 0);
  h.lineTo(0, 1);
  return new T.ExtrudeGeometry(h, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
};
const roofT = tex(
    128,
    128,
    (g) => {
      g.fillStyle = '#e4e1de';
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '60,55,55'},${R(0.25)})`;
        g.fillRect(R(128), R(128), R(5, 1), R(3, 1));
      }
      for (let y = 0; y < 128; y += 32) {
        g.fillStyle = 'rgba(20,16,16,.65)';
        g.fillRect(0, y, 128, 3);
        g.fillStyle = 'rgba(255,255,255,.5)';
        g.fillRect(0, y + 3, 128, 2);
      }
    },
    true,
  ),
  curtainT = tex(256, 64, (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(0, 0, 256, 7);
    for (let i = 0; i < 5; i++) {
      const x = i * 51.2;
      g.fillStyle = 'rgba(0,0,0,.55)';
      if (i) g.fillRect(x - 1.5, 12, 3, 52);
      const l = g.createLinearGradient(x, 0, x + 51, 0);
      l.addColorStop(0, 'rgba(0,0,0,.2)');
      l.addColorStop(0.4, 'rgba(0,0,0,0)');
      l.addColorStop(1, 'rgba(0,0,0,.16)');
      g.fillStyle = l;
      g.fillRect(x, 0, 51, 64);
    }
  });
// 老牆：材質編號藏在顏色的紅色裡（紅 + 編號 × 4）
const townM = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.88 });
townM.onBeforeCompile = (q) => {
  q.vertexShader = q.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 wP;varying vec3 wN;varying vec2 wL;')
    .replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nmat4 iw=modelMatrix*instanceMatrix;wP=(iw*vec4(position,1.)).xyz;wN=abs(normalize(mat3(iw)*normal));wL=vec2(position.y+.5,length(instanceMatrix[1].xyz));',
    );
  q.fragmentShader = q.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
varying vec3 wP;varying vec3 wN;varying vec2 wL;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`,
    )
    .replace(
      '#include <color_fragment>',
      `float kd=floor(vColor.r*.25+.01);vec3 cc=vec3(vColor.r-kd*4.,vColor.gb);
vec2 u=wN.y>.7?wP.xz:wN.x>.7?wP.zy:wP.xy;float far=smoothstep(14.,48.,vViewPosition.z);
float n1=vn(u*vec2(.9,.7)),n2=vn(u*7.);
if(kd<.5){cc*=.86+.2*n1+.06*n2;float pe=smoothstep(.70,.78,vn(u*.75+9.)*.75+n2*.25);cc=mix(cc,vec3(.36,.2,.15),pe*.7);}
else if(kd<1.5){vec2 b=u*vec2(4.2,12.);b.x+=step(1.,mod(b.y,2.))*.5;vec2 f=fract(b);float m=step(.05,f.x)*step(.13,f.y);cc=mix(cc*1.25+.06,cc*(.72+.55*h2(floor(b))),mix(m,.88,far));}
else if(kd<2.5){float g=mix(h2(floor(u*55.)),.5,far);cc*=.78+.36*g;vec2 f=fract(u*vec2(.55,1.1));cc*=mix(1.,.72,(1.-step(.018,f.x)*step(.03,f.y))*(1.-far*.6));}
else if(kd<3.5){vec2 b=u*5.,f=fract(b);float m=smoothstep(.02,.1,min(f.x,1.-f.x))*smoothstep(.02,.1,min(f.y,1.-f.y));cc=mix(cc*.55,cc*(.9+.16*h2(floor(b))),mix(m,.88,far));}
else{vec2 b=u*vec2(1.7,3.1);b.x+=h2(vec2(floor(b.y),3.))*.9;vec2 f=fract(b);float m=smoothstep(0.,.07,min(f.x,1.-f.x))*smoothstep(0.,.12,min(f.y,1.-f.y));cc*=mix(.42,.74+.5*h2(floor(b)),m)*(.88+.24*n2);}
float up=wL.x*wL.y;
cc*=1.-.3*smoothstep(.45,.8,vn(vec2(u.x*2.6,u.y*.16)))*smoothstep(0.,3.,up)*step(wN.y,.7);
cc=mix(cc,cc*vec3(.42,.5,.36),(1.-smoothstep(0.,1.5,up))*.65*step(wN.y,.7));
diffuseColor.rgb*=cc;`,
    );
};
const TOWNKIT = () => ({
  tw: [new T.BoxGeometry(), townM],
  gable: [gableG(), townM],
  roof: [new T.BoxGeometry(), mat('#fff', { map: roofT, roughness: 0.8 })],
  cage0: [cage(0), mat('#fff', { roughness: 0.6 })],
  cage1: [cage(1), mat('#fff', { roughness: 0.6 })],
  cage2: [cage(2), mat('#fff', { roughness: 0.6 })],
  cage3: [cage(3), mat('#fff', { roughness: 0.6 })],
  rail: [railG(), mat('#fff', { roughness: 0.65 })],
  redlan: [lanternG(), mat('#fff', { vertexColors: true, roughness: 0.45, emissive: '#5a0a04' })],
  noren: [new T.BoxGeometry().rotateY(0), mat('#fff', { map: curtainT, roughness: 0.95 })],
  shirt: [shirtG(), mat('#fff', { side: T.DoubleSide, roughness: 0.95 })],
});
const lantern = (x, y, z, r = 0.24, c = '#e0301c') => put0('redlan', x, y, z, r, r, r, c, Q(6));

// 一間街屋。sd 哪一側、s 起點、w 寬、lead 上坡那面牆是否露出來（路口轉角、小巷旁）
function oldHouse(sd, s, w, i, no, lead) {
  const z = -(s + w / 2),
    y = height(s + w),
    y1 = Math.max(y + 3.3, height(s) + 2.95), // 騎樓上緣
    F = i % 3 == 1 ? 3 : 2,
    H = F * 2.85 + 0.25,
    // 二樓往馬路凸出的程度；坡頂起跳後那十幾公尺不凸出，騰空靠邊時才不會穿進房子
    X = inTown(s)[0] + 13 > s ? 10.1 : [8.7, 9.5, 8.7, 10.1][(i * 7) % 4],
    out = sd > 0 ? Math.PI : 0,
    [kind, col] = FACES[(i * 4 + (sd > 0 ? 3 : 0)) % FACES.length],
    wood = WOODS[(i * 3 + (sd > 0 ? 1 : 0)) % WOODS.length],
    iron = IRONS[(i * 2 + (sd > 0 ? 1 : 0)) % IRONS.length],
    W = (x0, x1, yy, h, zz, d, c, k) => put0('tw', (sd * (x0 + x1)) / 2, yy, zz, x1 - x0, h, d, [c, k]),
    tea = i % 4 == 2; // 茶樓：整排木窗加欄杆
  // 樓上、樓下後半、柱子、二樓樓板
  W(X, 19, y1 + H / 2, H, z, w - 0.1, col, kind);
  W(12.2, 19, (y1 + y) / 2 - 1.5, y1 - y + 3, z, w - 0.1, '#8d8375', STONE);
  for (const e of [-1, 1]) W(10.22, 10.68, (y + y1) / 2 - 1, y1 - y + 2, z + e * (w / 2 - 0.27), 0.46, '#a3988a', WASH);
  put0('trim', sd * (X + 0.9), y1 - 0.06, z, 1.9, 0.2, w, '#5b3a26');
  put0('trim', sd * (X - 0.05), y1 + 0.08, z, 0.22, 0.3, w, tea ? wood : '#d8cfbd');
  if (X < 10)
    for (const e of [-1, 0, 1])
      // 撐住二樓的斜木
      put0(
        'trim',
        sd * (X + 10.3) * 0.5,
        y1 - 0.5,
        z + e * (w / 2 - 0.27),
        Math.hypot(10.3 - X, 0.8),
        0.12,
        0.12,
        '#5b3a26',
        0,
        0,
        -sd * Math.atan2(0.8, 10.3 - X),
      );
  // 店面、布簾、招牌
  Q() < 0.8
    ? put0(i % 2 ? 'shop' : 'shopb', sd * 12.18, y + 1.5, z, 0.1, 2.7, w - 1.2, '#fff')
    : put0('shut', sd * 12.18, y + 1.5, z, 0.1, 2.7, w - 1.2, '#6f9a8c');
  put0('trim', sd * 12.1, y + 3.1, z, 0.2, 0.5, w - 0.6, wood);
  if (Q() < 0.7)
    put0(
      'noren',
      sd * 10.1,
      y1 - 0.5,
      z,
      0.03,
      0.62,
      w - 1.1,
      ['#9e2b20', '#24476b', '#e9dfc6', '#3a6650'][(Q() * 4) | 0],
      out,
    );
  put0('fas', sd * (X - 0.2), y1 + 0.1, z, 0.1, 0.66, Math.min(3.6, w * 0.7), no);
  // 樓上的窗
  for (let f = 0; f < F; f++) {
    const wy = y1 + f * 2.85 + 1.62,
      n = w > 4.4 ? 2 : 1;
    if (tea) {
      for (let k = 0; k < 3; k++) {
        const wz = z + (k - 1) * w * 0.3;
        put0('frame', sd * (X - 0.03), wy, wz, 0.16, 1.9, w * 0.29, wood, out);
        put0(k == 1 ? 'glow' : 'glass', sd * (X - 0.08), wy, wz, 0.14, 1.7, w * 0.26);
      }
      put0('trim', sd * (X - 0.45), wy - 1.32, z, 0.95, 0.12, w - 0.2, '#5b3a26');
      put0('rail', sd * (X - 0.86), wy - 0.86, z, 0.9, 0.82, w - 0.25, wood);
      const rz = -sd * 0.0 + sd * 0.35;
      put0('roof', sd * (X - 0.5), wy + 1.2, z, 1.25, 0.07, w - 0.05, '#2c2a2c', 0, 0, rz);
      for (let k = 0; k < 5; k++) lantern(sd * (X - 0.78), wy + 0.92, z + (k - 2) * w * 0.19, 0.2);
      continue;
    }
    for (let k = 0; k < n; k++) {
      const wz = z + (n > 1 ? (k - 0.5) * w * 0.47 : 0),
        ww = 1.5;
      put0('frame', sd * (X - 0.03), wy, wz, 0.16, 1.6, ww + 0.22, wood, out);
      put0(Q() < 0.3 ? 'glow' : 'glass', sd * (X - 0.08), wy, wz, 0.14, 1.4, ww);
      const r = Q();
      if (r < 0.82) {
        put0('cage' + ((i + f) % 4), sd * (X - 0.42), wy - 0.05, wz, 0.62, 1.55, ww + 0.16, iron, out);
        if (r < 0.5)
          for (let q = 0; q < 3; q++) {
            // 鐵窗裡的盆栽
            const pz = wz + (q - 1) * 0.45;
            put0('pot', sd * (X - 0.42), wy - 0.66, pz, 0.24, 0.24, 0.24, '#a8512f');
            put0(
              q == 1 ? 'flow' : 'leaf',
              sd * (X - 0.42),
              wy - 0.38,
              pz,
              0.3,
              0.32,
              0.3,
              q == 1 ? '#c8455c' : '#4f7a35',
            );
          }
        else if (r < 0.72)
          for (let q = 0; q < 3; q++)
            put0(
              'shirt',
              sd * (X - 0.8),
              wy - 0.1,
              wz + (q - 1) * 0.5,
              1,
              0.72,
              0.46,
              CLOTHS[(Q() * 7) | 0],
              Q(0.25, -0.25),
            );
        put0('roof', sd * (X - 0.45), wy + 0.86, wz, 0.95, 0.05, ww + 0.4, ROOFS[3 + ((i + k) % 2)], 0, 0, sd * 0.3);
      } else put0('ac', sd * (X - 0.3), wy - 1.02, wz, 0.5, 0.5, 0.8, '#e6e2d6', out);
    }
  }
  if (kind != BRICK && !tea) put0('maj', sd * (X - 0.02), y1 + 0.52, z, 0.1, 0.42, w - 0.2);
  // 斜屋頂：油毛氈或鐵皮
  const top = y1 + H,
    half = (19 - X) / 2,
    rise = half * 0.26,
    a = Math.atan(0.26),
    rc = ROOFS[(i * 3 + (sd > 0 ? 1 : 0)) % ROOFS.length];
  put0('gable', sd * (X + half), top, z, half * 2, rise, w - 0.1, [col, kind]);
  for (const e of [-1, 1])
    put0(
      'roof',
      sd * (X + half + e * (half / 2 + 0.22)),
      top + rise / 2 - 0.02,
      z,
      (half + 0.6) / Math.cos(a),
      0.12,
      w + 0.1,
      rc,
      0,
      0,
      -sd * e * a,
    );
  if (i % 3 == 0) put0('tank', sd * (X + 2.6), top + 1.5, z + w * 0.2, 0.75, 1.6, 0.75);
  // 屋簷下的燈籠、直招
  if (i % 3 != 2)
    for (let k = 0, n = Math.floor(w / 0.95); k < n; k++)
      lantern(sd * (X - 0.02), y1 - 0.12, z + (k - (n - 1) / 2) * 0.95, 0.2);
  if (i % 3 != 1) put0('sign', sd * (X - (tea ? 1.5 : 1.25)), y1 + 1.75, z + w / 2 - 0.3, 0.72, 2.3, 0.1, no, sd, 0, X);
  // 上坡那面牆朝著鏡頭：加窗和橫招
  const zu = z + w / 2 - 0.05;
  if (lead) {
    for (let f = 0; f < F; f++)
      for (const x of [X + 1.4, X + 4.2]) {
        const wy = y1 + f * 2.85 + 1.62;
        put0('frame', sd * x, wy, zu + 0.03, 0.16, 1.6, 1.72, wood, -Math.PI / 2);
        put0('glass', sd * x, wy, zu + 0.08, 1.5, 1.4, 0.14);
        if (lead == 1 || f)
          put0('cage' + ((i + f) % 4), sd * x, wy - 0.05, zu + 0.42, 0.62, 1.55, 1.66, iron, -Math.PI / 2);
      }
    if (lead == 1) put0('fas', sd * (X + 1.9), y1 + 0.12, zu + 0.2, 3.2, 0.66, 0.1, no);
    for (let k = 0; k < (lead == 1 ? 4 : 0); k++) lantern(sd * (X + 0.5 + k * 0.95), y1 - 0.35, zu + 0.35, 0.22);
  }
  // 路邊：機車、盆栽
  if (Q() < 0.3)
    moto(
      sd * 11.3,
      height(-z) + 0.16,
      z,
      ['#c9503c', '#4f7f8f', '#e0d9c8', '#3f7a5c'][(Q() * 4) | 0],
      sd * Q(1.45, 0.9),
    );
  else
    for (let k = 0; k < 4; k++) {
      const pz = z + (k - 1.5) * 0.62,
        py = height(-pz) + 0.16;
      put0('pot', sd * 11.6, py + 0.22, pz, 0.36, 0.46, 0.36, k % 2 ? '#a8512f' : '#3f6f78');
      put0(k == 2 ? 'flow' : 'leaf', sd * 11.6, py + 0.78, pz, 0.46, 0.6, 0.46, k == 2 ? '#d0506a' : '#4f7a35');
    }
}
// 街屋之間往上的窄石階，盡頭是一面磚牆，看不到後面
function oldLane(sd, s, w) {
  const z = -(s + w / 2),
    y = height(s + w / 2) + 0.16,
    n = 22,
    run = 0.31,
    up = 0.17;
  for (let k = 0; k < n; k++)
    put0('tw', sd * (10.5 + (k + 0.5) * run), y + (k + 1) * up - 1.2, z, run + 0.02, 2.4, w, [
      k % 2 ? '#8f887c' : '#a19a8d',
      STONE,
    ]);
  const x1 = 10.5 + n * run,
    yt = y + n * up;
  put0('tw', sd * (x1 + 0.6), yt + 1.2, z, 1.2, 5.4, w, ['#9c4330', BRICK]);
  put0('trim', sd * (x1 - 0.04), yt + 1.05, z, 0.12, 2.1, 1.1, '#b5301d');
  put0('roof', sd * (x1 + 0.2), yt + 4.0, z, 2.4, 0.12, w + 0.1, '#2c2a2c', 0, 0, sd * 0.24);
  // 靠上坡一側的扶手
  const len = Math.hypot(n * run, n * up);
  for (const h of [0.55, 0.95])
    put0(
      'trim',
      sd * (10.5 + (n * run) / 2),
      y + (n * up) / 2 + h,
      z - w / 2 + 0.25,
      len,
      0.06,
      0.06,
      '#2f6b55',
      0,
      0,
      sd * Math.atan2(up, run),
    );
  for (let k = 0; k <= 5; k++)
    put0(
      'trim',
      sd * (10.5 + (k / 5) * n * run),
      y + (k / 5) * n * up + 0.48,
      z - w / 2 + 0.25,
      0.06,
      0.98,
      0.06,
      '#2f6b55',
    );
  for (let k = 0; k < 7; k++) {
    const px = 11 + k * 0.93,
      py = y + Math.ceil((px - 10.5) / run) * up;
    put0('pot', sd * px, py + 0.2, z + w / 2 - 0.35, 0.34, 0.42, 0.34, k % 2 ? '#a8512f' : '#3f6f78');
    put0(
      k % 3 == 1 ? 'flow' : 'leaf',
      sd * px,
      py + 0.7,
      z + w / 2 - 0.35,
      0.44,
      0.55,
      0.44,
      k % 3 == 1 ? '#d0506a' : '#4f7a35',
    );
  }
  // 巷口的木門架，掛一排燈籠
  for (const e of [-1, 1]) put0('trim', sd * 10.35, y + 1.9, z + e * (w / 2 - 0.12), 0.2, 4.2, 0.2, '#8f2a1c');
  put0('trim', sd * 10.35, y + 3.85, z, 0.24, 0.24, w + 0.5, '#8f2a1c');
  put0('roof', sd * 10.35, y + 4.15, z, 1.1, 0.1, w + 0.7, '#2c2a2c');
  for (let k = 0; k < 4; k++) lantern(sd * 10.35, y + 3.72, z + (k - 1.5) * 0.72, 0.22);
}
// 一段老街的一側，回傳用到第幾個店名
function oldBlock(sd, [a, b], no) {
  let s = a + 0.6,
    i = 0,
    lead = 1; // 1 路口轉角、2 小巷旁、0 被隔壁擋住
  const lane = sd < 0 ? 4 : 2; // 第幾間之後開小巷，長的路段每九間一條
  while (s < b - 0.5) {
    if (i % 9 == lane && !lead && b - s > 12) {
      oldLane(sd, s, 3);
      s += 3;
      lead = 2;
    }
    const left = b - s,
      w = left < 8 ? (left > 6 ? left / 2 : left) : Q(5.4, 4.3);
    oldHouse(sd, s, w, no, no++, lead);
    s += w;
    i++;
    lead = 0;
  }
  return no;
}
// 橫過馬路的燈籠串
function oldStrings(wires) {
  for (const [a, b] of TOWN)
    for (let s = a + 9; s < b - 3; s += b - a > 60 ? 16 : 11) {
      const y = height(s) + 7.1,
        n = 13,
        f = (q) => [-8.7 + 17.4 * q, y - Math.sin(Math.PI * q) * 1.15, -s];
      for (let k = 0; k < n; k++) {
        wires.push(...f(k / n), ...f((k + 1) / n));
        const p = f((k + 0.5) / n);
        lantern(p[0], p[1] + 0.02, p[2], 0.3);
      }
    }
}
