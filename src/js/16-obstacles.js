const radM = ['#e2c583', '#d2ab62', '#eedba6'].map((c) => mat(c));
const obs = {
  // r 碰撞半寬
  chair() {
    const g = grp(
      look.stool(0),
      mesh(new T.CylinderGeometry(0.2, 0.15, 0.32, 14), mat('#94604c'), 0.55, -0.04),
      mesh(blob, mat('#6f8258'), 0.55, 0.28),
    );
    g.children[2].scale.set(0.27, 0.3, 0.27);
    g.position.y = 0.22;
    return [g, 0.95];
  },
  cone() {
    const g = grp(mesh(hole[0], hole[1]), mesh(hole[2], hole[3])),
      c = grp(
        mesh(new T.ConeGeometry(0.17, 0.62, 16), mat('#fff', { map: coneT }), 0, 0.34),
        mesh(new T.BoxGeometry(0.42, 0.05, 0.42), mat('#c4643a'), 0, 0.03),
      );
    c.position.set(0.2, 0, 0.55);
    const o = grp(g, c);
    o.fly = c;
    return [o, 1.15];
  },
  cones() {
    const g = new T.Group(),
      c = new T.Group(),
      P = [
        [-0.85, 0.75],
        [0.85, 0.75],
        [0, -0.85],
      ];
    for (const [x, z] of P)
      c.add(
        grp(
          mesh(new T.ConeGeometry(0.17, 0.62, 16), mat('#fff', { map: coneT }), x, 0.34, z),
          mesh(new T.BoxGeometry(0.42, 0.05, 0.42), mat('#c4643a'), x, 0.03, z),
        ),
      );
    for (let i = 0; i < 3; i++) {
      const a = P[i],
        b = P[(i + 1) % 3];
      c.add(tube(mat('#e0a63a'), 0.018, [a[0], 0.52, a[1]], [b[0], 0.52, b[1]]));
    }
    const w = person({ shirt: '#e2743a', pants: '#4a5262', hair: '#2d2623', cap: '#f0c23a', h: 0.95 });
    w.rotation.y = (Math.PI / 2) * 1;
    w.limbs[3].add(
      mesh(new T.CylinderGeometry(0.03, 0.03, 0.5, 8), mat('#e8432f', { emissive: '#a01c10' }), 0.05, -0.72, 0),
    );
    g.add(c, mesh(new T.CircleGeometry(0.42, 14).rotateX(-Math.PI / 2), hole[1], 0, 0.02, 0.1), w);
    w.position.z = 0.05;
    g.fly = c;
    g.wk = w;
    return [g, 1.15];
  },
  rough(e) {
    const g = new T.Group();
    for (let i = 0; i < 15; i++) {
      const h = R(0.09, 0.03),
        q = mesh(
          new RB(R(1.2, 0.6), h * 2, R(1.4, 0.8), 2, 0.03),
          mat(['#6a6b70', '#8b8c90', '#5b5c61'][i % 3], { roughness: 0.95 }),
          R(1, -1),
          0,
          -R(6.6, 0.2),
        );
      q.rotation.y = R(0.5, -0.5);
      q.rotation.x = R(0.05, -0.05);
      g.add(q);
    }
    return [g, 1.35];
  },
  moto() {
    const c = ['#8d4a42', '#566a7c', '#d9d4c9'][R(3) | 0],
      m = mat(c, { roughness: 0.3 }),
      d = mat('#2b2b2e'),
      t = new T.TorusGeometry(0.195, 0.055, 8, 20).rotateY(Math.PI / 2);
    const g = grp(
      mesh(mbG, m),
      mesh(t, d, 0, 0.25, 0.58),
      mesh(t, d, 0, 0.25, -0.62),
      mesh(new RB(0.3, 0.13, 0.78, 3, 0.04), d, 0, 0.83, 0.36),
      mesh(new RB(0.24, 0.2, 0.2, 3, 0.05), m, 0, 1.02, -0.47),
      mesh(new T.BoxGeometry(0.62, 0.035, 0.035), d, 0, 1.12, -0.42),
    );
    g.rotation.y = 0.25;
    return [g, 1.0];
  },
  fish() {
    const g = new T.Group();
    for (const [x, z] of [
      [-0.55, 0.3],
      [0.5, -0.35],
    ]) {
      g.add(
        mesh(new T.CylinderGeometry(0.56, 0.52, 0.07, 24), mat('#c9ad7d', { map: weave }), x, 0.28, z),
        mesh(new T.CylinderGeometry(0.03, 0.03, 0.26, 6), mat('#8d6b48'), x - 0.35, 0.12, z),
        mesh(new T.CylinderGeometry(0.03, 0.03, 0.26, 6), mat('#8d6b48'), x + 0.35, 0.12, z),
      );
      for (let i = 0; i < 9; i++) {
        const f = mesh(
          fishG,
          fishM,
          x + Math.cos(i * 2.4) * 0.13 * Math.sqrt(i),
          0.34,
          z + Math.sin(i * 2.4) * 0.13 * Math.sqrt(i),
        );
        f.rotation.y = i * 0.35;
        g.add(f);
      }
    }
    return [g, 1.25];
  },
  water() {
    const p = new T.CircleGeometry(1, 30).rotateX(-Math.PI / 2),
      a = p.attributes.position;
    for (let i = 1; i < a.count; i++) {
      const k = 1 + 0.2 * Math.sin(i * 1.3) + 0.12 * Math.sin(i * 2.9);
      a.setXYZ(i, a.getX(i) * 1.25 * k, 0, a.getZ(i) * 1.7 * k);
    }
    return [
      grp(
        mesh(
          p,
          new T.MeshStandardMaterial({
            color: '#5d6d7a',
            roughness: 0.03,
            metalness: 0.55,
            transparent: true,
            opacity: 0.86,
            envMapIntensity: 1.5,
          }),
        ),
      ),
      1.3,
    ];
  },
  dry() {
    const g = obs.fish()[0];
    g.traverse((o) => {
      if (o.geometry == fishG) o.visible = false;
    });
    for (const [x, z] of [
      [-0.55, 0.3],
      [0.5, -0.35],
    ])
      for (let i = 0; i < 26; i++) {
        const q = mesh(
          new T.CapsuleGeometry(0.022, 0.12, 3, 6),
          radM[i % 3],
          x + Math.cos(i * 2.4) * 0.09 * Math.sqrt(i),
          0.335,
          z + Math.sin(i * 2.4) * 0.09 * Math.sqrt(i),
        );
        q.rotation.set(1.57, 0, i * 1.7);
        g.add(q);
      }
    return [g, 1];
  },
  fence() {
    const g = new T.Group(),
      y = mat('#fff', { map: tigerT }),
      d = mat('#3a3c42');
    g.add(
      mesh(new T.CylinderGeometry(0.42, 0.42, 0.03, 24), d, 0, 0.02),
      mesh(new T.CircleGeometry(0.36, 20).rotateX(-Math.PI / 2), glowM('#1d1f24'), 0, 0.04),
    );
    for (let i = 0; i < 4; i++) {
      const q = grp(
        mesh(new RB(1.35, 0.2, 0.04, 2, 0.01), y, 0, 0.86, 0.68),
        mesh(new RB(1.35, 0.12, 0.04, 2, 0.01), y, 0, 0.5, 0.68),
        mesh(new T.CylinderGeometry(0.025, 0.025, 1, 8), d, -0.66, 0.5, 0.68),
        mesh(new T.CylinderGeometry(0.025, 0.025, 1, 8), d, 0.66, 0.5, 0.68),
      );
      q.rotation.y = (i * Math.PI) / 2;
      g.add(q);
    }
    for (const x of [-0.67, 0.67])
      g.add(mesh(new T.SphereGeometry(0.08, 12, 9), mat('#ff8a2b', { emissive: '#e85a10' }), x, 1.06, 0.68));
    return [g, 0.9];
  },
  boxes() {
    const g = new T.Group();
    [
      [-0.42, 0.25, 0.1, 0.3],
      [0.32, 0.22, -0.15, -0.4],
      [-0.05, 0.68, 0, 0.8],
      [0.75, 0.17, 0.45, 1.2],
    ].forEach(([x, y, z, a], i) => {
      const s = [0.6, 0.52, 0.46, 0.38][i],
        q = mesh(new T.BoxGeometry(s, s * 0.78, s * 0.85), mat('#fff', { map: cartonT }), x, y, z);
      q.rotation.y = a;
      g.add(q);
    });
    return [g, 0.95];
  },
  tire() {
    const g = grp(
      mesh(new T.TorusGeometry(0.33, 0.13, 12, 28).rotateY(Math.PI / 2), mat('#26272b', { roughness: 0.7 })),
      mesh(
        new T.CylinderGeometry(0.2, 0.2, 0.1, 16).rotateZ(Math.PI / 2),
        mat('#aeb2b5', { roughness: 0.35, metalness: 0.6 }),
      ),
    );
    g.position.y = 0.46;
    return [g, 0.42];
  },
  pots() {
    const g = new T.Group();
    [
      [-0.5, 0, 1.4],
      [0.35, 0.35, -1.3],
      [0.15, -0.55, 0],
    ].forEach(([x, z, a], i) => {
      const q = grp(
        mesh(new T.CylinderGeometry(0.2, 0.14, 0.3, 16), mat(['#a2563c', '#3f6f86', '#a2563c'][i]), 0, 0.15),
        mesh(blob, mat(['#6f8a55', '#7d9a5e', '#5f7f4d'][i]), 0, 0.5),
        ...[0, 1, 2].map((k) =>
          mesh(
            new T.SphereGeometry(0.055, 8, 6),
            mat(['#d8607a', '#e8b34a', '#f0e6da'][i]),
            Math.cos(k * 2.1) * 0.2,
            0.6,
            Math.sin(k * 2.1) * 0.2,
          ),
        ),
      );
      q.children[1].scale.set(0.28, 0.3, 0.28);
      q.position.set(x, a ? 0.18 : 0, z);
      q.rotation.z = a;
      g.add(q);
    });
    return [g, 0.85];
  },
  dog() {
    const k = mat('#2a2523'),
      g = new T.Group(),
      b = mesh(new T.CapsuleGeometry(0.15, 0.42, 6, 12).rotateX(Math.PI / 2), k, 0, 0.42, 0),
      h = grp(
        mesh(new T.SphereGeometry(0.145, 14, 10), k),
        mesh(new RB(0.11, 0.09, 0.17, 3, 0.03), mat('#3a312d'), 0, -0.03, 0.15),
        mesh(new T.SphereGeometry(0.024, 8, 6), mat('#111'), 0, 0, 0.24),
      );
    h.position.set(0, 0.6, 0.38);
    for (const e of [-1, 1]) {
      const r = mesh(new T.ConeGeometry(0.05, 0.13, 8), k, e * 0.08, 0.14, -0.02);
      h.add(r);
    }
    g.add(b, h);
    const L = [];
    for (const x of [-0.09, 0.09])
      for (const z of [-0.22, 0.24]) {
        const l = grp(mesh(new T.CylinderGeometry(0.035, 0.028, 0.34, 8), k, 0, -0.17, 0));
        l.position.set(x, 0.36, z);
        g.add(l);
        L.push(l);
      }
    const t = tube(k, 0.022, [0, 0.5, -0.34], [0, 0.72, -0.5]);
    g.add(t);
    g.legs = L;
    g.scale.setScalar(1.15);
    return [g, 0];
  },
  fruit() {
    const g = new T.Group(),
      w = mat('#fff', { map: cartonT }),
      st = mat('#b9bec2', { roughness: 0.35, metalness: 0.6 }),
      cs = ['#e88a2a', '#c9372c', '#8fb23f', '#f0c63f'];
    g.add(mesh(new RB(1.7, 0.1, 1.05, 2, 0.02), mat('#8f6a48'), 0, 0.78, 0));
    for (const e of [-1, 1]) {
      const t = mesh(new T.TorusGeometry(0.33, 0.035, 8, 24).rotateY(Math.PI / 2), mat('#2a2a2f'), e * 0.92, 0.36, 0);
      g.add(t);
      for (let k = 0; k < 3; k++) {
        const q = mesh(new T.BoxGeometry(0.02, 0.64, 0.02), st, e * 0.92, 0.36, 0);
        q.rotation.x = k * 1.05;
        g.add(q);
      }
    }
    g.add(tube(st, 0.025, [-0.92, 0.36, 0], [0.92, 0.36, 0]));
    cs.forEach((c, i) => {
      const m = mat(c, { roughness: 0.35 }),
        X = (i - 1.5) * 0.41;
      for (let k = 0; k < 14; k++)
        g.add(
          mesh(
            new T.SphereGeometry(0.075, 10, 8),
            m,
            X + ((k % 3) - 1) * 0.12,
            0.9 + (k > 8 ? 0.11 : 0),
            ((((k / 3) | 0) % 3) - 1) * 0.24 + (k > 8 ? 0.06 : 0),
          ),
        );
    });
    g.add(tube(st, 0.02, [0, 0.8, -0.4], [0, 2.3, -0.4]));
    const u = mesh(
      new T.ConeGeometry(1.15, 0.34, 10, 1, true),
      mat('#d9a441', { side: T.DoubleSide, flatShading: true }),
      0,
      2.35,
      -0.4,
    );
    g.add(u);
    return [g, 1.1];
  },
  plate() {
    const g = grp(
      mesh(new T.BoxGeometry(2.1, 0.05, 2.6), mat('#fff', { map: plateT, roughness: 0.45, metalness: 0.55 }), 0, 0.03),
    );
    g.children[0].rotation.y = 0.06;
    return [g, 1.0];
  },
  stove() {
    const m = mat('#a5473a', { roughness: 0.45 }),
      y = mat('#c9a55a', { roughness: 0.35, metalness: 0.5 });
    return [
      grp(
        mesh(
          new T.CylinderGeometry(0.3, 0.26, 0.62, 18, 1, true),
          mat('#a5473a', { side: T.DoubleSide, roughness: 0.45 }),
          0,
          0.44,
        ),
        mesh(new T.TorusGeometry(0.3, 0.025, 8, 24).rotateX(Math.PI / 2), y, 0, 0.75),
        mesh(new T.CylinderGeometry(0.27, 0.27, 0.02, 18), new T.MeshBasicMaterial({ color: '#ff9a4a' }), 0, 0.62),
        mesh(new T.CylinderGeometry(0.2, 0.28, 0.14, 12), y, 0, 0.08),
      ),
      0.85,
    ];
  },
};
const tigerT = tex(128, 32, (g) => {
    g.fillStyle = '#e8b52f';
    g.fillRect(0, 0, 128, 32);
    g.fillStyle = '#26272b';
    for (let x = -32; x < 160; x += 32) {
      g.beginPath();
      g.moveTo(x, 32);
      g.lineTo(x + 16, 32);
      g.lineTo(x + 32, 0);
      g.lineTo(x + 16, 0);
      g.fill();
    }
  }),
  cartonT = tex(128, 128, (g) => {
    g.fillStyle = '#c39a68';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 200; i++) {
      g.fillStyle = `rgba(90,60,30,${R(0.08)})`;
      g.fillRect(R(128), R(128), R(30, 4), 1);
    }
    g.fillStyle = '#ddc394';
    g.fillRect(52, 0, 24, 128);
    g.fillStyle = '#7a4a28';
    g.font = '900 26px "Noto Sans TC",sans-serif';
    g.fillText('易碎', 8, 112);
  }),
  plateT = tex(256, 256, (g) => {
    g.fillStyle = '#8a8d92';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        g.save();
        g.translate(x * 16 + 8, y * 16 + 8);
        g.rotate((x + y) % 2 ? 0.78 : -0.78);
        g.fillStyle = '#a9acb0';
        g.fillRect(-5, -1.5, 10, 3);
        g.restore();
      }
    g.strokeStyle = '#e0ac30';
    g.lineWidth = 12;
    g.strokeRect(4, 4, 248, 248);
  }),
  barT = tex(256, 16, (g) => {
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 ? '#efe9dc' : '#c9583c';
      g.fillRect(i * 16, 0, 16, 16);
    }
  }),
  coneT = tex(8, 64, (g) => {
    g.fillStyle = '#cf6a3c';
    g.fillRect(0, 0, 8, 64);
    g.fillStyle = '#efe9dc';
    g.fillRect(0, 20, 8, 12);
  }),
  weave = tex(128, 128, (g) => {
    g.fillStyle = '#d8bd8c';
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++)
        if ((i + j) % 2) {
          g.fillStyle = '#b99a68';
          g.fillRect(i * 8, j * 8, 8, 8);
        }
  }),
  fishG = (() => {
    const h = new T.Shape();
    h.moveTo(-0.15, 0);
    h.quadraticCurveTo(-0.04, 0.07, 0.08, 0.012);
    h.lineTo(0.15, 0.055);
    h.lineTo(0.13, 0);
    h.lineTo(0.15, -0.055);
    h.lineTo(0.08, -0.012);
    h.quadraticCurveTo(-0.04, -0.07, -0.15, 0);
    return new T.ExtrudeGeometry(h, { depth: 0.015, bevelEnabled: false }).rotateX(-Math.PI / 2);
  })(),
  fishM = mat('#c3c6c4', { roughness: 0.3, metalness: 0.45 });
const flat = (g, m, n) => {
    const o = new T.InstancedMesh(g, m, n);
    o.frustumCulled = false;
    o.receiveShadow = true;
    scene.add(o);
    return o;
  },
  RMAX = 12,
  manT = tex(256, 256, (g, w) => {
    g.fillStyle = '#6b6e73';
    g.fillRect(0, 0, w, w);
    g.strokeStyle = '#94979b';
    g.lineWidth = 7;
    for (const q of [112, 84, 30]) {
      g.beginPath();
      g.arc(128, 128, q, 0, 7);
      g.stroke();
    }
    g.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const a = i * 0.3927;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 36, 128 + Math.sin(a) * 36);
      g.lineTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
      g.stroke();
    }
  }),
  patchT = tex(256, 256, (g, w) => {
    g.fillStyle = '#5f6167';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 6000; i++) {
      const v = R() < 0.5 ? R(125, 95) : R(75, 45);
      g.fillStyle = `rgba(${v},${v},${v + 3},.5)`;
      g.fillRect(R(w), R(w), 2, 2);
    }
    g.strokeStyle = '#3f4146';
    g.lineWidth = 9;
    g.strokeRect(3, 3, w - 6, w - 6);
  }),
  RM = {
    patch: flat(new RB(1, 0.05, 1, 2, 0.02), mat('#fff', { map: patchT, roughness: 0.95 }), RMAX),
    man: flat(
      new T.CylinderGeometry(1, 1, 0.05, 28),
      [mat('#55585d'), mat('#fff', { map: manT, roughness: 0.5, metalness: 0.35 }), mat('#55585d')],
      RMAX,
    ),
    pit: flat(new T.CircleGeometry(1, 11).rotateX(-Math.PI / 2), mat('#4b4d53', { roughness: 1 }), RMAX),
  };
const props = []; // 騎樓邊的爐子、竹篩：[種類, 群組]
let pits = [],
  extra = [];
