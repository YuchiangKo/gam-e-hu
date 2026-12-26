let jk = 0;
const taxiT = word(128, 44, '#f7f3e6', '#2c2c30', 'TAXI', 30);
const PAINT = (c) => mat(c, { roughness: 0.24, metalness: 0.12, envMapIntensity: 1.9 }),
  GLASS = mat('#1d2830', { roughness: 0.06, metalness: 0.62, envMapIntensity: 2.6 }),
  RUB = mat('#1d1e21', { roughness: 0.7 }),
  DARK = mat('#17181b', { roughness: 0.9 }),
  RIM = mat('#c3c8cc', { roughness: 0.3, metalness: 0.75 }),
  LAMP = mat('#fdf6de', { roughness: 0.15, emissive: '#fff3cf', emissiveIntensity: 0.5 }),
  TAIL = mat('#c4281e', { roughness: 0.2, emissive: '#a01810', emissiveIntensity: 0.7 });
function slab(pts, w, m, o = {}) {
  const h = new T.Shape();
  let first = true;
  for (const q of pts) {
    if (q.arch) {
      h.absarc(q.arch, q.y, q.r, Math.PI, 0, true);
    } else if (q.length == 4) h.quadraticCurveTo(...q);
    else first ? h.moveTo(...q) : h.lineTo(...q);
    first = false;
  }
  for (const c of o.holes || []) {
    const k = new T.Path();
    c.forEach((q, i) => (i ? k.lineTo(...q) : k.moveTo(...q)));
    k.closePath();
    h.holes.push(k);
  }
  const bv = o.b ?? 0.05,
    g = new T.ExtrudeGeometry(h, {
      depth: w - bv * 2,
      bevelThickness: bv,
      bevelSize: bv * 0.7,
      bevelOffset: -bv * 0.7,
      bevelSegments: o.seg ?? 3,
      curveSegments: 7,
      steps: 1,
    }).translate(0, 0, -(w / 2 - bv) + (o.z || 0)),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    let k = 1;
    if (o.belt !== undefined && y > o.belt) k -= ((o.lean || 0.2) * (y - o.belt)) / (o.top - o.belt);
    if (o.nose) {
      const t = Math.abs(x) / o.nose;
      k -= 0.13 * t ** 6;
    }
    p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return mesh(g, m);
}
function wheel(g, x, z, r = 0.33, w = 0.21) {
  g.add(
    mesh(new T.CylinderGeometry(r, r, w, 22).rotateX(Math.PI / 2), RUB, x, r, z),
    mesh(new T.CylinderGeometry(r * 0.68, r * 0.68, w + 0.008, 20).rotateX(Math.PI / 2), RIM, x, r, z),
    mesh(new T.CylinderGeometry(r * 0.6, r * 0.6, w + 0.014, 20).rotateX(Math.PI / 2), DARK, x, r, z),
    mesh(new T.CylinderGeometry(r * 0.17, r * 0.17, w + 0.034, 10).rotateX(Math.PI / 2), RIM, x, r, z),
  );
  for (let k = 0; k < 5; k++) {
    const o = mesh(new T.BoxGeometry(r * 0.17, r * 0.58, w + 0.026).translate(0, r * 0.33, 0), RIM, x, r, z);
    o.rotation.z = k * 1.2566;
    g.add(o);
  }
}
const CARS = {
  sedan: {
    h: 2.2,
    ax: 1.34,
    low: [
      [-2.1, 0.3],
      { arch: -1.34, y: 0.33, r: 0.4 },
      { arch: 1.34, y: 0.33, r: 0.4 },
      [2.08, 0.3],
      [2.2, 0.32, 2.21, 0.5],
      [2.21, 0.72, 2.02, 0.8],
      [1.5, 0.93, 0.98, 0.96],
      [-1.45, 0.99],
      [-2.0, 0.98, -2.12, 0.9],
      [-2.2, 0.8, -2.19, 0.45],
      [-2.19, 0.32, -2.1, 0.3],
    ],
    cab: [
      [1.02, 0.95],
      [0.98, 1.0],
      [0.32, 1.4],
      [0.1, 1.45],
      [-0.95, 1.45],
      [-1.12, 1.41],
      [-1.62, 0.97],
    ],
    win: [
      [
        [0.8, 1.02],
        [0.24, 1.37],
        [-0.28, 1.38],
        [-0.28, 1.02],
      ],
      [
        [-0.38, 1.02],
        [-0.38, 1.38],
        [-1.0, 1.37],
        [-1.32, 1.04],
      ],
    ],
    roof: [0.2, -1.02, 1.45],
  },
  hatch: {
    h: 1.92,
    ax: 1.2,
    low: [
      [-1.84, 0.3],
      { arch: -1.2, y: 0.33, r: 0.4 },
      { arch: 1.2, y: 0.33, r: 0.4 },
      [1.82, 0.3],
      [1.93, 0.33, 1.93, 0.5],
      [1.93, 0.76, 1.74, 0.84],
      [1.35, 0.95, 1.0, 0.98],
      [-1.72, 1.02],
      [-1.9, 0.98, -1.92, 0.7],
      [-1.92, 0.33, -1.84, 0.3],
    ],
    cab: [
      [1.06, 0.97],
      [1.02, 1.02],
      [0.4, 1.45],
      [0.18, 1.5],
      [-1.2, 1.5],
      [-1.42, 1.46],
      [-1.82, 1.0],
    ],
    win: [
      [
        [0.84, 1.04],
        [0.3, 1.42],
        [-0.22, 1.43],
        [-0.22, 1.04],
      ],
      [
        [-0.32, 1.04],
        [-0.32, 1.43],
        [-1.02, 1.42],
        [-1.14, 1.04],
      ],
    ],
    roof: [0.28, -1.3, 1.5],
  },
  van: {
    h: 2.15,
    ax: 1.36,
    low: [
      [-2.08, 0.3],
      { arch: -1.34, y: 0.33, r: 0.4 },
      { arch: 1.4, y: 0.33, r: 0.4 },
      [2.05, 0.3],
      [2.16, 0.34, 2.16, 0.55],
      [2.16, 0.86, 2.02, 0.98],
      [1.96, 1.06],
      [-2.08, 1.08],
      [-2.15, 1.06, -2.15, 0.8],
      [-2.15, 0.33, -2.08, 0.3],
    ],
    cab: [
      [2.0, 1.04],
      [1.96, 1.1],
      [1.42, 1.72],
      [1.2, 1.78],
      [-1.9, 1.8],
      [-2.06, 1.74],
      [-2.12, 1.06],
    ],
    win: [
      [
        [1.72, 1.12],
        [1.34, 1.66],
        [0.72, 1.68],
        [0.72, 1.12],
      ],
      [
        [0.6, 1.12],
        [0.6, 1.68],
        [-0.6, 1.69],
        [-0.6, 1.12],
      ],
      [
        [-0.72, 1.12],
        [-0.72, 1.69],
        [-1.86, 1.69],
        [-1.92, 1.12],
      ],
    ],
    roof: [1.24, -1.98, 1.79],
  },
};
function taxiLamp(top) {
  const s = mat('#f7f3e6');
  return mesh(
    new T.BoxGeometry(0.2, 0.17, 0.52),
    [mat('#fff', { map: taxiT }), mat('#fff', { map: taxiT }), s, s, s, s],
    -0.2,
    top + 0.11,
    0,
  );
}
function sedan(kind, c, taxi) {
  if (rideKit) return rideKit.car(kind, c, taxi);
  const K = CARS[kind],
    y = PAINT(c),
    g = new T.Group(),
    top = K.roof[2],
    belt = K.cab[0][1],
    tp = { belt, top, lean: 0.21 },
    W = 1.74,
    h = K.h;
  g.add(slab(K.low, W, y, { b: 0.09, seg: 4, nose: h }), slab(K.cab, 1.5, GLASS, { ...tp, b: 0.04 }));
  for (const e of [-1, 1]) g.add(slab(K.cab, 0.05, y, { ...tp, b: 0.012, seg: 1, holes: K.win, z: e * 0.745 }));
  const [r0, r1] = K.roof,
    rf = mesh(new RB(r0 - r1 + 0.12, 0.075, 1.2, 4, 0.035), y, (r0 + r1) / 2, top - 0.005, 0);
  g.add(rf, mesh(new RB(h * 2 - 0.7, 0.2, 1.5, 2, 0.05), DARK, 0, 0.3, 0));
  for (const x of [-K.ax, K.ax]) for (const e of [-1, 1]) wheel(g, x, e * 0.76);
  for (const e of [-1, 1]) {
    const l = mesh(new RB(0.1, 0.15, 0.36, 3, 0.045), LAMP, h - 0.07, 0.7, e * 0.58);
    l.rotation.y = e * -0.16;
    const t = mesh(
      new RB(0.08, kind == 'sedan' ? 0.15 : 0.3, kind == 'sedan' ? 0.36 : 0.15, 3, 0.03),
      TAIL,
      -h + 0.035,
      kind == 'sedan' ? 0.78 : 0.86,
      e * (kind == 'sedan' ? 0.57 : 0.71),
    );
    t.rotation.y = e * 0.12;
    g.add(
      l,
      t,
      mesh(new RB(0.09, 0.11, 0.17, 3, 0.035), y, K.cab[0][0] - 0.24, belt + 0.09, e * 0.9),
      mesh(new T.BoxGeometry(0.01, 0.5, 0.012), DARK, -0.33, 0.72, e * 0.872),
      mesh(new T.BoxGeometry(h * 1.1, 0.022, 0.012), DARK, -0.1, 0.52, e * 0.872),
      mesh(new RB(0.17, 0.025, 0.02, 1, 0.008), RIM, -0.52, 0.86, e * 0.878),
    );
  }
  g.add(
    mesh(new RB(0.06, 0.12, 1.2, 2, 0.02), DARK, h - 0.012, 0.52, 0),
    mesh(new RB(0.05, 0.09, 1.45, 2, 0.02), DARK, -h + 0.0, 0.42, 0),
    mesh(new RB(0.03, 0.15, 0.42, 2, 0.01), mat('#eceae0'), -h - 0.012, 0.62, 0),
    mesh(new RB(0.03, 0.13, 0.4, 2, 0.01), mat('#eceae0'), h + 0.012, 0.4, 0),
  );
  const o = grp(...bake(g, 1, 1).children);
  if (taxi) o.add(taxiLamp(top));
  return o;
}
const car = {
  taxi() {
    return [sedan('sedan', '#efb018', 1), 2.15];
  },
  scoot() {
    const m = mat('#4f7f95', { roughness: 0.28 }),
      d = mat('#2b2b2e'),
      t = new T.TorusGeometry(0.195, 0.055, 8, 20).rotateY(Math.PI / 2),
      k = grp(
        mesh(mbG, m),
        mesh(t, d, 0, 0.25, 0.58),
        mesh(t, d, 0, 0.25, -0.62),
        mesh(new RB(0.3, 0.13, 0.78, 3, 0.04), d, 0, 0.83, 0.36),
        mesh(new RB(0.24, 0.2, 0.2, 3, 0.05), m, 0, 1.02, -0.47),
        mesh(new T.BoxGeometry(0.62, 0.035, 0.035), d, 0, 1.12, -0.42),
        mesh(new T.SphereGeometry(0.085, 12, 10), new T.MeshBasicMaterial({ color: '#fffbe0' }), 0, 1.0, -0.59),
      );
    k.rotation.y = -Math.PI / 2;
    const p = person({ shirt: '#a9665a', pants: '#3f4654', hair: '#2d2623', cap: '#e8e4da', helmet: 1, h: 0.92 });
    p.position.set(-0.3, 0.12, 0);
    p.limbs[0].rotation.z = p.limbs[2].rotation.z = 1.15;
    p.limbs[1].rotation.z = p.limbs[3].rotation.z = 1.0;
    rideKit?.scoot(k, '#4f7f95');
    const g = grp(k, p);
    g.scale.setScalar(1.12);
    return [g, 1.05];
  },
};
const busSign = word(420, 90, '#20242a', '#ffc04a', '海 水 浴 場', 58),
  busNo = word(150, 90, '#20242a', '#ffc04a', '赴1', 58);
const own = {
  bus() {
    const w = mat('#ece8dc', { roughness: 0.24, envMapIntensity: 1.8 }),
      gr = mat('#2f7a6c', { roughness: 0.24, envMapIntensity: 1.8 }),
      d = mat('#1b1c20'),
      gl = GLASS,
      st = mat('#b9bec2', { roughness: 0.35, metalness: 0.6 }),
      g = new T.Group(),
      b = (m, x, y, z, a, h, l, q = 0.05) => {
        const o = mesh(new RB(a, h, l, 3, q), m, x, y, z);
        g.add(o);
        return o;
      };
    b(w, 0, 1.72, 0, 2.2, 2.5, 8, 0.16);
    b(gr, 0, 0.95, 0, 2.23, 0.62, 8.03, 0.1);
    b(mat('#d6a94a', { roughness: 0.3 }), 0, 1.31, 0, 2.235, 0.07, 8.035, 0.02);
    for (const e of [-1, 1]) for (let i = 0; i < 5; i++) b(gl, e * 1.1, 2.05, -2.95 + i * 1.48, 0.05, 0.92, 1.32, 0.05);
    b(gl, 0, 2.02, 3.99, 1.8, 0.86, 0.06, 0.06);
    b(gl, 0, 1.95, -3.99, 2, 1.2, 0.06, 0.06);
    b(d, 0, 0.42, 0, 2.1, 0.24, 7.7, 0.05);
    const sg = (t, x, y, z, a, h) =>
      g.add(
        mesh(
          new T.BoxGeometry(a, h, 0.05),
          [d, d, d, d, mat('#fff', { map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.5 }), d],
          x,
          y,
          z,
        ),
      );
    sg(busSign, -0.25, 2.7, 4, 1.3, 0.28);
    sg(busNo, 0.68, 2.7, 4, 0.46, 0.28);
    for (let i = 0; i < 4; i++) b(d, 0, 0.82 + i * 0.1, 4.02, 1.1, 0.035, 0.03, 0.01);
    b(st, 0, 0.5, 4.03, 2.1, 0.16, 0.1, 0.04);
    b(w, 0, 3.05, -0.6, 1.5, 0.2, 2.4, 0.08);
    b(d, 0, 3.0, 1.7, 1.0, 0.12, 0.9, 0.05);
    b(mat('#eceae0'), 0, 0.62, 4.06, 0.46, 0.16, 0.03, 0.01);
    for (const e of [-1, 1]) {
      b(d, e * 1.0, 2.85, 4.0, 0.12, 0.1, 0.05, 0.02);
      b(d, e * 1.22, 2.2, -3.95, 0.1, 0.34, 0.2, 0.04);
      b(d, e * 1.1, 1.62, 0, 0.03, 0.03, 7.6, 0.01);
      for (const z of [-2.5, 2.4])
        g.add(mesh(new T.CylinderGeometry(0.6, 0.6, 0.1, 24).rotateZ(Math.PI / 2), d, e * 1.09, 0.5, z));
    }
    g.brake = mat('#a02c22', { emissive: '#ff3a20', emissiveIntensity: 0.25 });
    for (const e of [-1, 1]) {
      b(g.brake, e * 0.92, 1.06, 4.02, 0.2, 0.36, 0.05, 0.03);
      b(mat('#f0a63a'), e * 0.92, 1.36, 4.02, 0.2, 0.16, 0.05, 0.03);
      for (const z of [-2.5, 2.4]) {
        g.add(
          mesh(new T.CylinderGeometry(0.46, 0.46, 0.26, 22).rotateZ(Math.PI / 2), d, e * 0.98, 0.46, z),
          mesh(new T.CylinderGeometry(0.24, 0.24, 0.28, 12).rotateZ(Math.PI / 2), st, e * 0.98, 0.46, z),
        );
      }
    }
    const o = grp(
      ...bake(g, 1, 1).children,
      mesh(new RB(0.21, 0.37, 0.06, 2, 0.03), g.brake, -0.92, 1.06, 4.02),
      mesh(new RB(0.21, 0.37, 0.06, 2, 0.03), g.brake, 0.92, 1.06, 4.02),
    );
    o.brake = g.brake;
    rideKit?.bus(o);
    return [o, 1.1, 4];
  },
  rider() {
    const cs = ['#6f8a7c', '#b98a6a', '#566a7c', '#d9d4c9', '#8a7f95'],
      paint = cs[R(5) | 0],
      m = mat(paint, { roughness: 0.28 }),
      d = mat('#2b2b2e'),
      t = new T.TorusGeometry(0.195, 0.055, 8, 18).rotateY(Math.PI / 2),
      k = grp(
        mesh(mbG, m),
        mesh(t, d, 0, 0.25, 0.58),
        mesh(t, d, 0, 0.25, -0.62),
        mesh(new RB(0.3, 0.13, 0.78, 3, 0.04), d, 0, 0.83, 0.36),
        mesh(new RB(0.24, 0.2, 0.2, 3, 0.05), m, 0, 1.02, -0.47),
        mesh(new T.BoxGeometry(0.62, 0.035, 0.035), d, 0, 1.12, -0.42),
        mesh(new RB(0.18, 0.08, 0.05, 2, 0.02), new T.MeshBasicMaterial({ color: '#e8432f' }), 0, 0.66, 1.0),
        mesh(new RB(0.17, 0.2, 0.02, 2, 0.008), mat('#eceae0'), 0, 0.46, 1.06),
        ...[-1, 1].flatMap((e) => [
          tube(d, 0.012, [e * 0.27, 1.12, -0.42], [e * 0.36, 1.36, -0.4]),
          mesh(new RB(0.13, 0.09, 0.02, 2, 0.03), GLASS, e * 0.38, 1.4, -0.4),
        ]),
        mesh(new RB(0.34, 0.03, 0.5, 2, 0.012), d, 0, 0.3, -0.2),
      ),
      p = person({
        shirt: SHIRT[R(12) | 0],
        pants: '#4b4f60',
        hair: '#2d2623',
        cap: ['#e8e4da', '#c8564a', '#4f7f95', '#e0b34a'][R(4) | 0],
        long: R() < 0.4,
        helmet: 1,
        h: 0.92,
      });
    p.rotation.y = Math.PI / 2;
    p.position.set(0, 0.12, 0.3);
    p.limbs[0].rotation.z = p.limbs[2].rotation.z = 1.15;
    p.limbs[1].rotation.z = p.limbs[3].rotation.z = 1;
    const box = R() < 0.5 && ['#c98f7c', '#7d9bb0', '#d6b45e'][R(3) | 0];
    if (box) k.add(mesh(new RB(0.42, 0.38, 0.4, 3, 0.05), mat(box), 0, 1.1, 0.86));
    const old = grp(...bake(k, 1, 1).children),
      o = grp(old, p);
    Object.assign(o, { old, paint, box });
    o.scale.setScalar(1.08);
    return [o, 0.3, 1];
  },
};
const SHIRT = [
  '#efe9dc',
  '#c98f7c',
  '#7d9bb0',
  '#d6b45e',
  '#8fa889',
  '#b98a9c',
  '#5f7f8f',
  '#d9a08a',
  '#a9b7a0',
  '#8d7f9c',
  '#c7bfae',
  '#6f8a7c',
];
const CC = ['#b9c4cb', '#8d3f38', '#2f4f6f', '#e4dfd3', '#5d6f5a', '#c9a46a', '#3c3f47', '#7f9fb0'];
function auto(kind, c, taxi) {
  const o = sedan(kind, c, taxi);
  o.rotation.y = Math.PI / 2;
  return [grp(o), 0.88, CARS[kind].h];
}
own.truck = (k = 0) => {
  const u = PAINT('#2560a8'),
    d = mat('#26272b'),
    gl = mat('#3a4753', { roughness: 0.12, metalness: 0.3 }),
    st = mat('#c4c8ca', { roughness: 0.3, metalness: 0.6 }),
    g = new T.Group(),
    b = (m, w, h, l, x, y, z, q = 0.06) => g.add(mesh(new RB(w, h, l, 3, q), m, x, y, z));
  {
    const c = new T.Group(),
      Y = PAINT('#2560a8'),
      cb = [
        [2.1, 1.05],
        [2.06, 1.1],
        [1.76, 1.72],
        [1.6, 1.78],
        [0.9, 1.78],
        [0.82, 1.72],
        [0.8, 1.05],
      ],
      tp = { belt: 1.05, top: 1.78, lean: 0.13 };
    c.add(
      slab(
        [
          [0.8, 0.42],
          { arch: 1.4, y: 0.33, r: 0.42 },
          [2.1, 0.36],
          [2.17, 0.4, 2.18, 0.6],
          [2.17, 1.0, 2.08, 1.1],
          [0.8, 1.1],
        ],
        1.62,
        Y,
        { b: 0.07, nose: 2.4 },
      ),
      slab(cb, 1.5, GLASS, { ...tp, b: 0.03 }),
    );
    for (const e of [-1, 1])
      c.add(
        slab(cb, 0.05, Y, {
          ...tp,
          b: 0.012,
          seg: 1,
          holes: [
            [
              [1.9, 1.14],
              [1.66, 1.68],
              [1.0, 1.68],
              [1.0, 1.14],
            ],
          ],
          z: e * 0.745,
        }),
        mesh(new RB(0.1, 0.2, 0.12, 2, 0.03), DARK, 1.9, 1.26, e * 0.84),
        mesh(new RB(0.06, 0.16, 0.3, 2, 0.03), LAMP, 2.17, 0.72, e * 0.56),
      );
    c.add(mesh(new RB(0.86, 0.07, 1.32, 3, 0.03), Y, 1.28, 1.79, 0));
    c.rotation.y = Math.PI / 2;
    g.add(...grp(c).children);
  }
  b(d, 1.5, 0.18, 4.2, 0, 0.45, 0, 0.04);
  b(mat('#8f9397'), 1.62, 0.06, 2.7, 0, 0.76, 0.75, 0.02);
  for (const e of [-1, 1]) b(u, 0.05, 0.32, 2.7, e * 0.81, 0.92, 0.75, 0.02);
  b(u, 1.66, 0.32, 0.05, 0, 0.92, 2.1, 0.02);
  for (const y of [1.05, 1.35]) b(st, 1.55, 0.04, 0.04, 0, y, -0.62, 0.01);
  for (const e of [-1, 1]) {
    b(mat('#c8372b', { emissive: '#7a1208' }), 0.24, 0.12, 0.05, e * 0.62, 0.62, 2.12, 0.02);
    for (const z of [-1.4, 1.3])
      g.add(
        mesh(new T.CylinderGeometry(0.32, 0.32, 0.22, 18).rotateZ(Math.PI / 2), d, e * 0.74, 0.32, z),
        mesh(new T.CylinderGeometry(0.17, 0.17, 0.24, 12).rotateZ(Math.PI / 2), st, e * 0.74, 0.32, z),
      );
  }
  if (k == 0)
    for (let i = 0; i < 8; i++) {
      const x = ((i % 3) - 1) * 0.48,
        z = -0.2 + ((i / 3) | 0) * 0.62,
        c = mat('#9aa39c', { roughness: 0.35, metalness: 0.4 });
      g.add(
        mesh(new T.CapsuleGeometry(0.19, 0.62, 5, 14), c, x, 1.28, z),
        mesh(new T.CylinderGeometry(0.09, 0.09, 0.1, 10), mat('#b5483f'), x, 1.8, z),
      );
    }
  else if (k == 1)
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 0.5,
        z = -0.15 + ((i / 3) | 0) * 0.78,
        c = ['#4f7f95', '#b5544a', '#5f8a70'][i % 3];
      g.add(mesh(new RB(0.46, 0.26, 0.66, 2, 0.03), mat(c), x, 0.94, z));
      for (let q = 0; q < 7; q++)
        g.add(
          mesh(
            new T.SphereGeometry(0.105, 9, 7),
            mat(['#e88a2a', '#7f9f3f', '#e3bd45'][i % 3], { roughness: 0.4 }),
            x + ((q % 2) - 0.5) * 0.2,
            1.13 + (q > 5 ? 0.1 : 0),
            z + ((q >> 1) - 1) * 0.2,
          ),
        );
    }
  else
    [
      [-0.38, 1.05, 0, 0.62],
      [0.36, 1.02, 0.1, 0.56],
      [-0.3, 1.02, 0.85, 0.56],
      [0.4, 1.05, 0.95, 0.62],
      [-0.05, 1.55, 0.1, 0.56],
      [0.1, 1.5, 0.9, 0.5],
      [0, 1.03, 1.62, 0.5],
    ].forEach(([x, y, z, q], i) => {
      const m = mesh(new T.BoxGeometry(q, q * 0.86, q), mat('#fff', { map: cartonT }), x, y, z);
      m.rotation.y = (((i * 37) % 10) - 5) * 0.04;
      g.add(m);
    });
  return [grp(...bake(g, 1, 1).children), 0.85, 2.15];
};
own.cyclist = (k = 0) => {
  const [m] = walk.bike(
    ['#3f7f74', '#a4473c', '#4f6f95'][k],
    ['#c9bfa8', '#8fa889', '#d9a08a'][k],
    [undefined, '#e3b63c', '#f0ece0'][k],
  );
  m.rotation.y = Math.PI / 2;
  const g = grp(m);
  g.bk = m;
  return [g, 0.34, 0.95];
};
const fleet = {
  bus: [own.bus(), own.bus()],
  car: CC.map((c, i) => auto(['sedan', 'hatch', 'van'][i % 3], c)),
  taxi2: [auto('sedan', '#efb62c', 1)],
  truck: [0, 1, 2].map(own.truck),
  rider: Array.from({ length: 6 }, own.rider),
  cyclist: [0, 1, 2].map(own.cyclist),
};
for (const k in fleet) for (const [m] of fleet[k]) shade(m);
const SGM = new T.MeshBasicMaterial({ color: '#ffa114' }),
  SGG = new RB(1, 1, 1, 2, 0.2);
const aoT = tex(128, 128, (g) => {
    const q = g.createRadialGradient(64, 64, 6, 64, 64, 63);
    q.addColorStop(0, 'rgba(18,16,20,.85)');
    q.addColorStop(0.55, 'rgba(18,16,20,.5)');
    q.addColorStop(1, 'rgba(18,16,20,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  }),
  aoM = new T.MeshBasicMaterial({
    map: aoT,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    fog: true,
  }),
  aoG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  blot = (w, l) => {
    const o = new T.Mesh(aoG, aoM);
    o.scale.set(w, 1, l);
    o.position.y = 0.045;
    o.renderOrder = 1;
    return o;
  };
truck.add(
  (() => {
    const o = blot(1.7, 3.2);
    o.position.z = -0.5;
    return o;
  })(),
);
function ride([m, w, l], t, s, x, v) {
  const g = new T.Group();
  g.add(m);
  g.add(blot(w * 2.7, l * 2.5));
  const sig = [];
  if (t != 'cyclist')
    for (const e of [-1, 1]) {
      const q = new T.Group(),
        y = t == 'bus' ? 1.05 : t == 'truck' ? 0.8 : t == 'rider' ? 0.72 : 0.76,
        X = e * (t == 'rider' ? 0.2 : w * (t == 'bus' ? 0.9 : 0.86)),
        k = t == 'rider' ? 0.18 : t == 'bus' ? 0.42 : 0.33;
      for (const z of [t == 'rider' ? l * 0.98 : l + 0.03, t == 'rider' ? -l * 0.5 : -l - 0.02]) {
        const o = mesh(SGG, SGM, X, y, z);
        o.scale.set(k, k * 0.75, 0.07);
        q.add(o);
      }
      q.visible = false;
      g.add(q);
      sig.push(q);
    }
  g.position.set(x, height(s), -s);
  scene.add(g);
  bumps.push({
    s,
    x,
    x0: x,
    tx: x,
    r: w,
    t,
    mv: 1,
    hw: w,
    hl: l,
    v,
    v0: v,
    cool: 0,
    ph: R(6),
    honk: R(9, 2),
    sig,
    us: t != 'cyclist' && R() < 0.72,
    sgn: 0,
    wt: 0,
    lc: R(5, 1.5),
    mesh: g,
    body: m,
    brake: m.brake,
  });
}
