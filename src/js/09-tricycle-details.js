/* ---------- 三輪車與老闆的細節 ---------- */
let bossHat, truckFixed;
{
  const iron = mat('#35564b', { roughness: 0.34, metalness: 0.3 }),
    st = mat('#c9ced2', { roughness: 0.24, metalness: 0.8 }),
    dk = mat('#1f2022', { roughness: 0.75 }),
    wd = mat('#8a6238', { roughness: 0.78 }),
    wd2 = mat('#6f4c2b', { roughness: 0.85 }),
    rust = mat('#8a5a3c', { roughness: 0.9 }),
    A = [],
    ring = (r, t, x, y, z, m, a = 6.3, rot = 0) => {
      const o = mesh(new T.TorusGeometry(r, t, 6, 26, a).rotateZ(rot).rotateY(Math.PI / 2), m, x, y, z);
      A.push(o);
      return o;
    },
    tb = (m, r, ...p) => {
      for (let i = 0; i + 1 < p.length; i++) A.push(tube(m, r, p[i], p[i + 1]));
    },
    bx = (w, h, d, m, x, y, z, q = 0.008) => {
      const o = mesh(new RB(w, h, d, 2, q), m, x, y, z);
      A.push(o);
      return o;
    };
  // 後擋板的木條、鐵角、鉚釘
  for (let i = 0; i < 3; i++) bx(BW + 0.15, 0.012, 0.012, wd2, 0, BY + 0.045 + i * 0.088, BD / 2 + 0.06, 0.004);
  for (const e of [-1, 1]) {
    bx(0.07, BH + 0.05, 0.02, iron, e * (BW / 2 + 0.03), BY + BH / 2, BD / 2 + 0.066);
    bx(0.02, BH + 0.05, 0.1, iron, e * (BW / 2 + 0.06), BY + BH / 2, BD / 2 - 0.02);
    for (const y of [0.05, 0.2])
      A.push(mesh(new T.SphereGeometry(0.012, 8, 6), st, e * (BW / 2 + 0.03), BY + y, BD / 2 + 0.08));
    for (let k = 0; k < 4; k++)
      for (const y of [0.07, 0.225])
        A.push(mesh(new T.SphereGeometry(0.011, 7, 5), st, e * (BW / 2 + 0.057), BY + y, -BD / 2 + 0.25 + k * 0.45));
    bx(0.018, 0.02, BD + 0.12, wd2, e * (BW / 2 + 0.03), BY + 0.292, 0, 0.005);
  }
  for (let i = 0; i < 5; i++) bx(0.008, 0.004, BD, wd2, -BW / 2 + (BW * (i + 1)) / 6, BY + 0.002, 0, 0.001);
  // 擋泥板、葉片彈簧、輪軸
  for (const e of [-1, 1]) {
    const g = mesh(
      new T.CylinderGeometry(0.42, 0.42, 0.12, 20, 1, true, Math.PI * 0.62, Math.PI * 0.82).rotateZ(Math.PI / 2),
      mat('#35564b', { roughness: 0.34, metalness: 0.3, side: T.DoubleSide }),
      e * (BW / 2 + 0.16),
      0.38,
      0.35,
    );
    A.push(g);
    for (let k = 0; k < 3; k++) bx(0.05, 0.012, 0.62 - k * 0.16, dk, e * (BW / 2 - 0.06), 0.5 - k * 0.018, 0.35, 0.004);
    tb(iron, 0.018, [e * (BW / 2 - 0.06), 0.5, 0.05], [e * 0.38, BY - 0.1, 0.02]);
    tb(iron, 0.018, [e * (BW / 2 - 0.06), 0.5, 0.65], [e * 0.38, BY - 0.1, 0.68]);
  }
  // 牙盤、鏈條、踏板曲柄、煞車線、車鈴、坐墊彈簧
  const cz = SZ - 0.12,
    cy = 0.42;
  ring(0.105, 0.012, 0.06, cy, cz, st);
  for (let k = 0; k < 5; k++) {
    const a = k * 1.257;
    tb(st, 0.007, [0.06, cy, cz], [0.06, cy + Math.cos(a) * 0.1, cz + Math.sin(a) * 0.1]);
  }
  for (const [y0, y1] of [
    [cy + 0.105, 0.38 + 0.055],
    [cy - 0.105, 0.38 - 0.055],
  ])
    for (let k = 0; k < 14; k++) {
      const t = k / 14,
        y = y0 + (y1 - y0) * t,
        z = cz + (0.35 - cz) * t;
      A.push(mesh(new T.BoxGeometry(0.014, 0.016, 0.05), k % 2 ? dk : rust, 0.06, y, z));
    }
  ring(0.055, 0.01, 0.06, 0.38, 0.35, st);
  tb(dk, 0.008, [0.3, 1.23, FZ + 0.42], [0.2, 1.3, FZ + 0.62], [0.08, 1.1, FZ + 0.5], [0.03, 0.7, FZ + 0.15]);
  tb(dk, 0.008, [-0.3, 1.23, FZ + 0.42], [-0.22, 1.31, FZ + 0.64], [-0.05, 1.05, FZ + 0.75], [-0.02, 0.6, SZ - 0.3]);
  for (const e of [-1, 1]) {
    tb(st, 0.008, [e * 0.3, 1.225, FZ + 0.44], [e * 0.22, 1.2, FZ + 0.36]);
    A.push(
      mesh(
        new T.CylinderGeometry(0.028, 0.028, 0.13, 12).rotateZ(Math.PI / 2),
        mat('#9b3a2e', { roughness: 0.7 }),
        e * 0.32,
        1.24,
        FZ + 0.42,
      ),
    );
  }
  A.push(
    mesh(new T.SphereGeometry(0.035, 12, 8, 0, 6.3, 0, 1.6), st, 0.13, 1.25, FZ + 0.42),
    mesh(new T.CylinderGeometry(0.07, 0.08, 0.09, 16).rotateX(Math.PI / 2), st, 0, 1.08, FZ + 0.16),
    mesh(new T.SphereGeometry(0.062, 12, 8), mat('#f6efd6', { roughness: 0.15 }), 0, 1.08, FZ + 0.115),
  );
  for (const e of [-1, 1]) ring(0.03, 0.007, e * 0.07, 0.96, SZ + 0.12, st);
  const fd = mesh(
    new T.CylinderGeometry(0.42, 0.42, 0.08, 18, 1, true, Math.PI * 0.55, Math.PI * 0.7).rotateZ(Math.PI / 2),
    mat('#35564b', { roughness: 0.34, metalness: 0.3, side: T.DoubleSide }),
    0,
    0.38,
    FZ,
  );
  A.push(fd);
  const add = grp(...A),
    keep = new Set([boss, ...tyres]),
    fix = truck.children.filter((o) => !keep.has(o) && !o.material?.transparent);
  const all = bake(grp(...fix, add), 1, 1).children;
  truckFixed = [...all];
  truck.add(...all);
  for (const t of tyres) {
    const L = t.children.slice(0, 2),
      e = [];
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8,
        o = mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.32, 4).translate(0, 0.16, 0), st);
      o.rotation.x = a;
      o.position.x = k % 2 ? 0.02 : -0.02;
      e.push(o);
    }
    e.push(mesh(new T.TorusGeometry(0.305, 0.014, 6, 26).rotateY(Math.PI / 2), st));
    t.clear();
    t.add(...bake(grp(...L, ...e), 1, 1).children);
  }
  // 老闆：斗笠、毛巾、汗衫、短褲、藍白拖
  const W = (c) => mat(c, { roughness: 0.8 }),
    sk = W('#c98a5c'),
    ve = W('#efebe0'),
    pa = W('#3d5a82'),
    bl = W('#2f74c8'),
    wh = W('#f3f1ea'),
    gy2 = W('#b9b4aa'),
    lt = (q, m, sx, sz) => {
      const o = mesh(
        new T.LatheGeometry(
          q.map(([x, y]) => new T.Vector2(x, y)),
          18,
        ),
        m,
      );
      o.scale.set(sx, 1, sz);
      return o;
    },
    sp = (q, m, x, y, z, a = 1, b = 1, c = 1) => {
      const o = mesh(new T.SphereGeometry(q, 16, 12), m, x, y, z);
      o.scale.set(a, b, c);
      return o;
    };
  const hatT = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#cfae6d';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 7) {
      g.fillStyle = y % 14 ? 'rgba(255,236,180,.28)' : 'rgba(120,80,30,.34)';
      g.fillRect(0, y, w, 3);
    }
    for (let i = 0; i < 44; i++) {
      g.strokeStyle = 'rgba(110,74,30,.4)';
      g.lineWidth = 2;
      const x = (i * w) / 44;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 16, h);
      g.stroke();
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(${R() < 0.5 ? '255,240,200' : '90,58,20'},.22)`;
      g.fillRect(R(w), R(h), R(12, 3), 2);
    }
    g.fillStyle = 'rgba(120,80,34,.7)';
    g.fillRect(0, h - 9, w, 9);
  });
  const B = [
    lt(
      [
        [0, 0.0],
        [0.17, 0.01],
        [0.205, 0.1],
        [0.19, 0.2],
      ],
      pa,
      1,
      0.82,
    ),
    lt(
      [
        [0.192, 0.16],
        [0.188, 0.24],
        [0.172, 0.36],
        [0.19, 0.5],
        [0.205, 0.6],
        [0.17, 0.69],
        [0.075, 0.725],
        [0, 0.73],
      ],
      ve,
      1,
      0.74,
    ),
    sp(0.085, sk, 0.19, 0.625, 0, 0.9, 0.85, 0.95),
    sp(0.085, sk, -0.19, 0.625, 0, 0.9, 0.85, 0.95),
    mesh(new T.CylinderGeometry(0.058, 0.07, 0.12, 12), sk, 0, 0.755, -0.01),
    sp(0.122, sk, 0, 0.875, -0.03, 0.9, 1.16, 0.98),
    sp(0.03, sk, 0.108, 0.87, -0.02, 0.5, 1.1, 0.7),
    sp(0.03, sk, -0.108, 0.87, -0.02, 0.5, 1.1, 0.7),
    sp(0.127, gy2, 0, 0.9, -0.005, 0.93, 1.0, 0.95),
    sp(0.105, sk, 0, 0.83, -0.055, 0.86, 0.9, 0.9),
  ];
  // 汗衫背後的皺褶、毛巾
  for (const [x, y, a] of [
    [-0.06, 0.32, 0.5],
    [0.07, 0.3, -0.45],
    [-0.03, 0.45, 0.25],
    [0.05, 0.52, -0.2],
  ]) {
    const o = mesh(new T.CapsuleGeometry(0.008, 0.13, 3, 6), W('#d3cdbf'), x, y, 0.142);
    o.rotation.z = a + 1.57;
    B.push(o);
  }
  {
    const o = mesh(new T.TorusGeometry(0.092, 0.03, 8, 20).rotateX(Math.PI / 2), wh, 0, 0.735, -0.015);
    o.scale.set(1.1, 1, 1);
    o.rotation.x = 0.18;
    B.push(o);
    const q = mesh(new RB(0.095, 0.3, 0.025, 2, 0.01), wh, 0.1, 0.58, 0.15);
    q.rotation.set(0.06, 0, -0.08);
    B.push(q);
    for (const y of [0.46, 0.49]) B.push(mesh(new RB(0.098, 0.014, 0.028, 1, 0.004), bl, 0.112, y, 0.153));
  }
  for (const e of [-1, 1])
    B.push(
      tube(sk, 0.047, [e * 0.205, 0.615, 0], [e * 0.3, 0.42, -0.2]),
      sp(0.046, sk, e * 0.3, 0.42, -0.2),
      tube(sk, 0.038, [e * 0.3, 0.42, -0.2], [e * 0.31, 0.26, -0.55]),
      sp(0.045, sk, e * 0.31, 0.25, -0.6, 0.8, 0.8, 1.1),
    );
  boss.add(...bake(grp(...B), 1, 1).children);
  const ht = mesh(
    new T.ConeGeometry(0.35, 0.21, 36, 1, true),
    mat('#fff', { map: hatT, roughness: 0.85, side: T.DoubleSide }),
    0,
    1.03,
    -0.02,
  );
  boss.add(ht);
  bossHat = ht;
  for (const x of [-1, 1]) {
    const l = grp(
      ...bake(
        grp(
          tube(pa, 0.09, [0, 0, 0], [0, -0.09, -0.24]),
          sp(0.09, pa, 0, 0, 0),
          tube(sk, 0.062, [0, -0.07, -0.2], [0, -0.13, -0.3]),
          sp(0.06, sk, 0, -0.13, -0.3),
          tube(sk, 0.055, [0, -0.13, -0.3], [0, -0.5, -0.2]),
          tube(sk, 0.036, [0, -0.4, -0.225], [0, -0.52, -0.19]),
          mesh(new RB(0.085, 0.05, 0.19, 2, 0.022), sk, 0, -0.535, -0.25),
          mesh(new RB(0.1, 0.026, 0.25, 2, 0.01), wh, 0, -0.57, -0.25),
          mesh(new RB(0.102, 0.012, 0.252, 2, 0.005), bl, 0, -0.588, -0.25),
          mesh(new RB(0.11, 0.03, 0.05, 2, 0.012), bl, 0, -0.52, -0.285),
        ),
        1,
        1,
      ).children,
    );
    l.position.set(x * 0.12, 0.1, 0);
    boss.add(l);
    legs.push(l);
  }
  shade(truck);
}
