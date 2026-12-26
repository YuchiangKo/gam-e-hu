// 路人：面向 +x，腳與手會擺動
const flex = (l, f) => {
  l.updateMatrix = function () {
    f(this);
    T.Object3D.prototype.updateMatrix.call(this);
  };
  return l;
};
// 一個人的外皮：軀幹一組、手腳各一組。folkKit 載入後改用 Blender 做的
let folkKit = null;
function skin(p) {
  if (folkKit) return folkKit(p);
  const W = (c) => mat(c, { roughness: 0.8 }),
    sk = W(p.skin || '#d9a57c'),
    sh = p.print ? mat('#fff', { map: (p.print.repeat.set(3, 2), p.print), roughness: 0.8 }) : W(p.shirt),
    pa = W(p.pants),
    hr = W(p.hair),
    so = W('#3f3c3b'),
    lt = (q, m, sx = 0.72, sz = 1.12, n = 12) => {
      const o = mesh(
        new T.LatheGeometry(
          q.map(([x, y]) => new T.Vector2(x, y)),
          n,
        ),
        m,
      );
      o.scale.set(sx, 1, sz);
      return o;
    },
    cy = (a, b, h, m, y) => mesh(new T.CylinderGeometry(a, b, h, 9).translate(0, -h / 2, 0), m, 0, y, 0),
    bl = (q, m, x, y, z, a = 1, b = 1, c = 1) => {
      const o = mesh(new T.SphereGeometry(q, 12, 9), m, x, y, z);
      o.scale.set(a, b, c);
      return o;
    },
    B = (...a) => bake(grp(...a), 1, 1).children;
  const G = [
    lt(
      [
        [0, 0.78],
        [0.13, 0.79],
        [0.165, 0.86],
        [0.155, 0.95],
        [0.14, 1.0],
      ],
      pa,
    ),
    lt(
      [
        [0.15, 0.92],
        [0.153, 0.97],
        [0.138, 1.05],
        [0.158, 1.18],
        [0.182, 1.31],
        [0.165, 1.39],
        [0.09, 1.435],
        [0, 1.445],
      ],
      sh,
    ),
    cy(0.05, 0.056, 0.12, sk, 1.5),
    bl(0.112, sk, 0.012, 1.59, 0, 0.98, 1.2, 0.86),
    bl(0.02, sk, 0.122, 1.575, 0, 1, 0.9, 0.8),
    bl(0.026, sk, 0, 1.58, 0.098, 0.7, 1.2, 0.5),
    bl(0.026, sk, 0, 1.58, -0.098, 0.7, 1.2, 0.5),
  ];
  const hc = mesh(new T.SphereGeometry(0.124, 14, 9, 0, 6.3, 0, 1.62), hr, -0.012, 1.612, 0);
  hc.rotation.z = 0.34;
  hc.scale.set(1, 1.12, 0.92);
  G.push(hc);
  if (p.bun) G.push(bl(0.058, hr, -0.135, 1.66, 0));
  if (p.long) G.push(bl(0.12, hr, -0.062, 1.5, 0, 0.6, 1.35, 0.92));
  if (p.skirt)
    G.push(
      lt(
        [
          [0.15, 0.98],
          [0.17, 0.85],
          [0.235, 0.52],
          [0.23, 0.5],
        ],
        pa,
        0.85,
        1.05,
        16,
      ),
    );
  if (p.straw) G.push(mesh(new T.ConeGeometry(0.31, 0.17, 20), W('#d9bd80'), 0, 1.755, 0));
  if (p.apron) G.push(mesh(new RB(0.02, 0.52, 0.28, 2, 0.01), W(p.apron), 0.125, 0.95, 0));
  if (p.pack) G.push(mesh(new RB(0.16, 0.38, 0.3, 3, 0.06), W(p.pack), -0.2, 1.2, 0));
  if (p.cap) {
    const c = mesh(new T.SphereGeometry(0.147, 16, 9, 0, 6.3, 0, 1.5), W(p.cap), -0.008, 1.622, 0);
    c.scale.set(1.03, 1.1, 0.95);
    const v = mesh(new T.CylinderGeometry(0.09, 0.09, 0.014, 14), W(p.cap), 0.105, 1.645, 0);
    v.scale.z = 0.95;
    G.push(c, v);
  }
  const bare = p.shorts || p.skirt;
  return {
    body: B(...G),
    shin: B(
      cy(bare ? 0.056 : 0.066, bare ? 0.036 : 0.05, 0.39, bare ? sk : pa, 0.01),
      mesh(new RB(0.235, 0.075, 0.095, 2, 0.035), so, 0.045, -0.405, 0),
    ),
    thigh: B(cy(0.088, 0.066, 0.42, p.skirt ? sk : pa, 0.01)),
    fore: [
      ...B(cy(0.037, 0.029, 0.235, sk, 0.01), bl(0.038, sk, 0, -0.26, 0, 0.7, 1.2, 0.95)),
      ...(p.bag ? [mesh(new T.BoxGeometry(0.32, 0.3, 0.12), mat('#fff', { map: bagT }), 0.02, -0.46, 0)] : []),
    ],
    upper: B(
      bl(0.062, sh, 0, -0.005, 0),
      cy(0.054, 0.046, p.short === 0 ? 0.27 : 0.17, sh, 0.01),
      cy(0.041, 0.038, 0.28, sk, 0.0),
    ),
  };
}
// 把外皮掛到關節上；換皮時只拿掉舊的外皮，手上拿的東西留著
const everyone = new Set();
function dress(g) {
  const s = skin(g.look),
    J = g.joints;
  for (const o of g.worn || []) o.removeFromParent();
  g.worn = [];
  const on = (to, ms) =>
    ms.forEach((m) => {
      const o = m.parent ? m.clone() : m;
      o.castShadow = o.receiveShadow = true;
      to.add(o);
      g.worn.push(o);
    });
  if (s.one) {
    // 身體和手腳併成一件，每個頂點跟著自己的關節動，一個人只要畫一次
    const o = s.one;
    o.bind(
      new T.Skeleton(
        [g, ...J.flat()],
        Array.from({ length: 9 }, () => new T.Matrix4()),
      ),
      new T.Matrix4(),
    );
    on(g, [o]);
  }
  on(g, s.body);
  J.forEach(([l, kn, a, fo], i) => {
    on(l, s.thigh);
    on(kn, s.shin);
    on(a, s.upper);
    on(fo, i ? s.fore : s.fore.slice(0, 1)); // 袋子只提在一邊
  });
}
function person(p) {
  const g = new T.Group();
  g.look = p;
  g.limbs = [];
  g.joints = [];
  for (const e of [-1, 1]) {
    const kn = new T.Group(),
      l = grp(kn),
      fo = new T.Group(),
      a = grp(fo);
    kn.position.y = -0.4;
    l.position.set(0, 0.85, e * 0.085);
    let pz = 0,
      f = 0.1;
    flex(l, (q) => {
      const z = q.rotation.z,
        d = z - pz;
      pz = z;
      f += ((d > 0.004 ? Math.min(0.95, 0.25 + d * 14) : 0.1) - f) * 0.3;
      kn.rotation.z = z > 1.05 ? -z * 1.02 : -f - Math.max(0, z - 0.5) * 0.5;
    });
    fo.position.y = -0.265;
    a.position.set(0, 1.335, e * 0.2);
    a.fore = fo;
    flex(a, (q) => {
      const z = q.rotation.z;
      fo.rotation.z = z > 1.7 ? 0.25 : 0.3 + Math.max(0, z) * 0.42;
    });
    g.add(l, a);
    g.limbs.push(l, a);
    g.joints.push([l, kn, a, fo]);
  }
  dress(g);
  if (!folkKit) everyone.add(g);
  g.scale.setScalar(p.h);
  return g;
}
// 有 Blender 模型時，把腳踏車、手推車的外觀換掉（輪子、騎士照舊）
let rideKit = null;
const walk = {
  granny() {
    return [person({ shirt: '#b98a9c', pants: '#5d5f72', hair: '#c9c6c2', bag: 1, h: 0.93 }), 0.62, 0.95];
  },
  student() {
    return [
      person({
        shirt: '#f1efe8',
        pants: '#3f5678',
        hair: '#2d2623',
        pack: '#b5543f',
        cap: '#e3b63c',
        shorts: 1,
        h: 0.84,
      }),
      0.6,
      3.3,
    ];
  },
  mover() {
    const p = person({ shirt: '#7d8f9a', pants: '#4b4f60', hair: '#2d2623', cap: '#c8564a', h: 0.95 }),
      st = mat('#b9bec2', { roughness: 0.35, metalness: 0.6 }),
      g = grp(
        p,
        tube(st, 0.022, [0.5, 0.1, -0.2], [0.42, 1.25, -0.2]),
        tube(st, 0.022, [0.5, 0.1, 0.2], [0.42, 1.25, 0.2]),
        tube(st, 0.022, [0.42, 1.2, -0.2], [0.42, 1.2, 0.2]),
        mesh(new T.BoxGeometry(0.36, 0.03, 0.5), st, 0.68, 0.12, 0),
        mesh(new T.BoxGeometry(0.42, 0.4, 0.52), mat('#fff', { map: cartonT }), 0.72, 0.34, 0),
        mesh(new T.BoxGeometry(0.38, 0.34, 0.46), mat('#fff', { map: cartonT }), 0.71, 0.71, 0),
        mesh(new T.CylinderGeometry(0.12, 0.12, 0.06, 14).rotateX(Math.PI / 2), mat('#26272b'), 0.5, 0.12, 0.25),
        mesh(new T.CylinderGeometry(0.12, 0.12, 0.06, 14).rotateX(Math.PI / 2), mat('#26272b'), 0.5, 0.12, -0.25),
      );
    p.limbs[1].rotation.z = p.limbs[3].rotation.z = 0.9;
    g.limbs = [p.limbs[0], p.limbs[2]];
    rideKit?.dolly(g);
    return [g, 0.85, 1.15];
  },
  bike(yc = '#f0b92c', sh = '#6f93b0', cp) {
    const y = mat(yc, { roughness: 0.32 }),
      d = mat('#2c2c30'),
      st = mat('#c4c8ca', { roughness: 0.3, metalness: 0.6 }),
      g = new T.Group(),
      r = person({ shirt: sh, pants: '#4b4a52', hair: '#33291f', cap: cp, h: 0.9 });
    r.position.set(-0.16, 0.2, 0);
    r.rotation.z = -0.16;
    g.add(r);
    g.wheels = [];
    for (const x of [-0.52, 0.55]) {
      const w = grp(mesh(new T.TorusGeometry(0.3, 0.035, 8, 24), d));
      for (let i = 0; i < 4; i++) {
        const q = mesh(new T.BoxGeometry(0.012, 0.58, 0.012), st);
        q.rotation.z = (i * Math.PI) / 4;
        w.add(q);
      }
      w.position.set(x, 0.33, 0);
      g.add(w);
      g.wheels.push(w);
    }
    g.add(
      tube(y, 0.045, [-0.52, 0.33, 0], [-0.1, 0.42, 0]),
      tube(y, 0.05, [-0.1, 0.42, 0], [0.42, 0.82, 0]),
      tube(y, 0.04, [-0.1, 0.42, 0], [-0.24, 0.86, 0]),
      tube(y, 0.04, [0.55, 0.33, 0], [0.38, 1.08, 0]),
      tube(d, 0.025, [0.36, 1.08, -0.27], [0.36, 1.08, 0.27]),
      mesh(new RB(0.3, 0.24, 0.34, 2, 0.03), y, 0.62, 0.92, 0),
      mesh(new RB(0.26, 0.07, 0.16, 2, 0.03), d, -0.25, 0.9, 0),
      mesh(new T.BoxGeometry(0.5, 0.05, 0.12), y, -0.55, 0.68, 0),
    );
    g.limbs = [r.limbs[0], r.limbs[2]];
    g.paint = yc;
    rideKit?.bike(g);
    return [g, 0.95, 5.6];
  },
};
