/* ---------- 三輪車與老闆 ---------- */
const truck = new T.Group(),
  tyres = [],
  legs = [],
  boss = new T.Group();
scene.add(truck);
const mesh = (g, m, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    return o;
  },
  grp = (...a) => {
    const g = new T.Group();
    g.add(...a);
    return g;
  },
  shade = (o) =>
    o.traverse((m) => {
      m.castShadow = m.receiveShadow = !m.material?.transparent;
    });
const tube = (m, r, a, b) => {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    v = B.clone().sub(A),
    o = mesh(new T.CylinderGeometry(r, r, v.length(), 8), m);
  o.position.copy(A).add(B).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return o;
};
const FZ = -BD / 2 - 1.55,
  SZ = -BD / 2 - 0.55;
{
  const wt = (a, b) =>
      tex(512, 128, (g, w, h) => {
        g.fillStyle = a;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 150; i++) {
          g.strokeStyle = `rgba(${R() < 0.6 ? b : '240,215,180'},${R(0.3, 0.05)})`;
          g.lineWidth = R(2.4, 0.5);
          const y = R(h),
            q = R(5, -5);
          g.beginPath();
          g.moveTo(0, y);
          g.bezierCurveTo(w * 0.3, y + q, w * 0.6, y - q, w, y + q * 0.5);
          g.stroke();
        }
        for (let i = 0; i < 5; i++) {
          g.fillStyle = 'rgba(60,38,24,.45)';
          g.beginPath();
          g.ellipse(R(w), R(h), R(9, 4), R(4, 2), 0, 0, 7);
          g.fill();
        }
        for (let i = 0; i < 60; i++) {
          g.fillStyle = `rgba(230,215,195,${R(0.22)})`;
          g.fillRect(R(w), R() < 0.5 ? 0 : h - 5, R(40, 8), 5);
        }
      }),
    wood = mat('#fff', { map: wt('#a87f58', '70,44,26'), roughness: 0.72 }),
    wood2 = mat('#fff', { map: wt('#8d6644', '58,36,22'), roughness: 0.76 }),
    iron = new T.MeshStandardMaterial({ color: '#4d6a5f', roughness: 0.28, metalness: 0.15 }),
    steel = new T.MeshStandardMaterial({ color: '#cfd4d8', roughness: 0.28, metalness: 0.55 }),
    dark = mat('#2a2a2f'),
    b = (w, h, d, m, x, y, z) => {
      const o = mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
      truck.add(o);
      return o;
    };
  for (let i = 0; i < 6; i++)
    b(BW / 6 - 0.015, 0.06, BD + 0.06, i % 2 ? wood : wood2, -BW / 2 + (BW * (i + 0.5)) / 6, BY - 0.03, 0);
  for (const x of [-1, 1]) {
    b(0.045, 0.12, BD + 0.1, wood, x * (BW / 2 + 0.03), BY + 0.07, 0);
    b(0.045, 0.12, BD + 0.1, wood2, x * (BW / 2 + 0.03), BY + 0.225, 0);
    for (const z of [-BD / 2 + 0.1, 0, BD / 2 - 0.1]) b(0.05, 0.36, 0.06, iron, x * (BW / 2 + 0.07), BY + 0.12, z);
  }
  b(BW + 0.1, BH, 0.045, wood, 0, BY + BH / 2, -BD / 2 - 0.03);
  {
    const w = wood2,
      t = wood,
      o = mesh(new T.BoxGeometry(BW + 0.14, BH + 0.02, 0.05), [w, w, w, w, t, w], 0, BY + BH / 2, BD / 2 + 0.03);
    truck.add(o);
  }
  truck.add(
    tube(iron, 0.035, [-0.38, BY - 0.1, -BD / 2 - 0.1], [-0.38, BY - 0.1, BD / 2]),
    tube(iron, 0.035, [0.38, BY - 0.1, -BD / 2 - 0.1], [0.38, BY - 0.1, BD / 2]),
    tube(iron, 0.035, [0, BY - 0.12, -BD / 2], [0, 0.42, SZ - 0.1]),
    tube(iron, 0.035, [0, 0.42, SZ - 0.1], [0, 0.98, FZ + 0.22]),
    tube(iron, 0.035, [0, 0.42, SZ - 0.1], [0, 0.98, SZ + 0.02]),
    tube(steel, 0.03, [0, 1.22, FZ + 0.3], [0, 0.36, FZ]),
    tube(steel, 0.022, [-0.36, 1.24, FZ + 0.42], [0.36, 1.24, FZ + 0.42]),
    tube(steel, 0.03, [-BW / 2 - 0.16, 0.38, 0.35], [BW / 2 + 0.16, 0.38, 0.35]),
  );
  truck.add(mesh(new RB(0.26, 0.1, 0.36, 3, 0.05), dark, 0, 1.02, SZ + 0.04));
  b(0.13, 0.09, 0.04, new T.MeshBasicMaterial({ color: '#ff4a30' }), -0.36, BY - 0.12, BD / 2 + 0.02);
  b(0.13, 0.09, 0.04, new T.MeshBasicMaterial({ color: '#ff4a30' }), 0.36, BY - 0.12, BD / 2 + 0.02);
  for (const [x, z] of [
    [-BW / 2 - 0.16, 0.35],
    [BW / 2 + 0.16, 0.35],
    [0, FZ],
  ]) {
    const g = new T.Group();
    g.add(
      mesh(new T.TorusGeometry(0.34, 0.045, 8, 26).rotateY(Math.PI / 2), dark),
      mesh(new T.CylinderGeometry(0.05, 0.05, 0.12, 10).rotateZ(Math.PI / 2), steel),
    );
    for (let i = 0; i < 5; i++) {
      const s = mesh(new T.BoxGeometry(0.014, 0.66, 0.014), steel);
      s.rotation.x = (i * Math.PI) / 5;
      g.add(s);
    }
    g.position.set(x, 0.38, z);
    truck.add(g);
    tyres.push(g);
  }
  // 老闆：斗笠、白汗衫、短褲、藍白拖
  const skin = mat('#d99a6c'),
    vest = mat('#efece4'),
    pants = mat('#44608a'),
    hat = mat('#cdb27c'),
    blue = mat('#2f74c8');
  boss.position.set(0, 1.02, SZ + 0.04);
  truck.add(boss);
  shade(truck);
}
