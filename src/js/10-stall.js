/* ---------- 海邊的空攤子 ---------- */
const STALL = { x: 5.6, s: 217 },
  gy = (x, s) => height(s) + side(x);
let stallG; // 標了 keep 的（字牌、燈泡）會留下，其餘載入後換成 models/stall.glb
{
  const g = new T.Group(),
    steel = mat('#c4c8ca', { roughness: 0.28, metalness: 0.75 }),
    lat = tex(128, 64, (c) => {
      c.clearRect(0, 0, 128, 64);
      c.fillStyle = '#fff';
      c.fillRect(0, 0, 128, 11);
      c.fillRect(0, 54, 128, 10);
      for (let x = 0; x <= 128; x += 10.6) c.fillRect(x - 2, 0, 4.4, 64);
      c.fillRect(0, 30, 128, 4);
    }),
    bas = (x, y, z, h, c) =>
      g.add(
        mesh(
          new T.BoxGeometry(0.68, h, 0.42),
          mat(c, { map: lat, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.45 }),
          x,
          y + h / 2,
          z,
        ),
        mesh(new T.BoxGeometry(0.68, 0.02, 0.42), mat(c, { roughness: 0.45 }), x, y + h - 0.01, z),
      );
  [-0.72, 0, 0.72].forEach((x, k) => {
    bas(x, 0, 0.45, 0.42, ['#4f7f95', '#b5544a', '#4f7f95', '#5f8a70'][k]);
    bas(x, 0.78, -0.41, 0.36, ['#b5544a', '#5f8a70', '#4f7f95', '#b5544a'][k]);
  });
  g.add(mesh(new RB(2.25, 0.035, 1, 2, 0.012), steel, 0, 0.765, -0.18));
  for (const x of [-1.02, 1.02])
    for (const e of [-1, 1]) g.add(tube(steel, 0.018, [x, 0.76, -0.18 + e * 0.42], [x * 0.93, 0, -0.18 - e * 0.42]));
  const nyl = tex(512, 64, (c) => {
    let x = 0;
    const p = [
      ['#2f5f8f', 26],
      ['#e6e0d2', 5],
      ['#b23a35', 26],
      ['#e6e0d2', 5],
      ['#3f7f5a', 14],
      ['#e6e0d2', 5],
    ];
    for (let i = 0; x < 512; i++) {
      c.fillStyle = p[i % 6][0];
      c.fillRect(x, 0, p[i % 6][1], 64);
      x += p[i % 6][1];
    }
    c.fillStyle = 'rgba(255,255,255,.13)';
    for (let y = 0; y < 64; y += 4) c.fillRect(0, y, 512, 1.4);
  });
  g.add(mesh(new T.BoxGeometry(2.2, 0.3, 0.012), mat('#fff', { map: nyl, roughness: 0.55 }), 0, 0.62, 0.325));
  const um = new T.Group(),
    cg = new T.ConeGeometry(1.7, 0.5, 16, 1, true).toNonIndexed(),
    cp = cg.attributes.position,
    cc = [],
    A = new T.Color('#b5483f'),
    B = new T.Color('#ece5d6');
  for (let i = 0; i < cp.count; i++) {
    const q = Math.floor(i / 6) % 2 ? A : B;
    cc.push(q.r, q.g, q.b);
  }
  cg.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
  cg.computeVertexNormals();
  um.add(
    mesh(cg, mat('#fff', { vertexColors: true, side: T.DoubleSide, roughness: 0.85 }), 0, 2.45, 0),
    tube(steel, 0.026, [0, -0.1, 0], [0, 2.74, 0]),
  );
  um.position.set(0.35, 0, -0.85);
  um.rotation.set(0.1, 0, 0.09);
  g.add(um);
  g.add(
    mesh(new RB(0.72, 0.42, 0.46, 3, 0.03), mat('#f1f1ec', { roughness: 0.9 }), 1.62, 0.21, -0.42),
    mesh(new RB(0.75, 0.07, 0.49, 2, 0.02), mat('#f7f7f3', { roughness: 0.9 }), 1.62, 0.45, -0.42),
  );
  const st = look.stool(0);
  st.position.set(1.55, 0.2, 0.5);
  st.rotation.y = 0.4;
  g.add(st);
  // ---- 細節 ----
  const D = [],
    ad = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz);
      D.push(o);
      return o;
    },
    K = [],
    keep = (o) => {
      K.push(o);
      return o;
    },
    wd = mat('#b48a58', { roughness: 0.85 }),
    wd2 = mat('#94683c', { roughness: 0.88 }),
    dk = mat('#2a2a2c', { roughness: 0.7 }),
    hand = '"Chiron GoRound TC","Kaiti TC","BiauKai","Noto Sans TC",sans-serif';
  // 塑膠籃：厚邊、把手、墊報紙
  const news = tex(256, 128, (c) => {
    c.fillStyle = '#e6dfcf';
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = '#6b665c';
    for (let x = 0; x < 5; x++) for (let y = 0; y < 22; y++) c.fillRect(6 + x * 50, 8 + y * 5.4, 40 * R(1, 0.6), 1.8);
    c.fillRect(8, 6, 120, 9);
  });
  [-0.72, 0, 0.72].forEach((x, k) => {
    [
      [0.45, 0.42, ['#4f7f95', '#b5544a', '#4f7f95'][k]],
      [-0.41, 1.14, ['#b5544a', '#5f8a70', '#4f7f95'][k]],
    ].forEach(([z, y, c]) => {
      const m = mat(c, { roughness: 0.4 });
      for (const e of [-1, 1]) {
        ad(new T.Mesh(new RB(0.72, 0.045, 0.03, 2, 0.012), m), x, y, z + e * 0.215);
        ad(new T.Mesh(new RB(0.03, 0.045, 0.44, 2, 0.012), m), x + e * 0.345, y, z);
        ad(new T.Mesh(new RB(0.03, 0.32, 0.03, 2, 0.01), m), x + e * 0.338, y - 0.2, z + 0.21);
        ad(
          new T.Mesh(new T.TorusGeometry(0.05, 0.012, 6, 14, 3.14), m),
          x + e * 0.362,
          y - 0.02,
          z,
          0,
          Math.PI / 2,
          Math.PI,
        );
      }
      ad(
        new T.Mesh(
          new T.PlaneGeometry(0.64, 0.4, 6, 4).rotateX(-Math.PI / 2),
          mat('#fff', { map: news, side: T.DoubleSide }),
        ),
        x,
        y + 0.006,
        z,
        0.02,
        0,
        0,
      );
    });
  });
  // 桌面與前垂布：打褶的帆布
  {
    const fg = new T.PlaneGeometry(2.42, 0.42, 90, 8),
      p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = (0.21 - p.getY(i)) / 0.42;
      p.setZ(i, (Math.sin(u * 21) * 0.028 + Math.sin(u * 37 + 1) * 0.012) * v + 0.01);
      p.setY(i, p.getY(i) - Math.abs(Math.sin(u * 10.5)) * 0.018 * v);
    }
    fg.computeVertexNormals();
    ad(new T.Mesh(fg, mat('#fff', { map: nyl, side: T.DoubleSide, roughness: 0.6 })), 0, 0.58, 0.36);
    const tc = tex(256, 128, (c) => {
      c.fillStyle = '#e9e2d0';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = 'rgba(168,60,52,.75)';
      c.lineWidth = 5;
      for (let x = 0; x < 256; x += 32) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 128);
        c.stroke();
      }
      c.lineWidth = 3;
      for (let y = 0; y < 128; y += 26) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(256, y);
        c.stroke();
      }
    });
    ad(new T.Mesh(new RB(2.4, 0.016, 1.12, 2, 0.007), mat('#fff', { map: tc, roughness: 0.5 })), 0, 0.789, -0.17);
  }
  // 手寫價錢牌
  const tag = (a, b, w = 0.3) =>
    new T.Mesh(new T.BoxGeometry(w, w * 0.66, 0.01), [
      wd,
      wd,
      wd,
      wd,
      mat('#fff', {
        map: tex(300, 198, (c) => {
          c.fillStyle = '#d8bb8a';
          c.fillRect(0, 0, 300, 198);
          for (let i = 0; i < 160; i++) {
            c.fillStyle = `rgba(${R() < 0.5 ? '255,240,205' : '120,84,44'},.12)`;
            c.fillRect(R(300), R(198), R(90, 20), 1.5);
          }
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.save();
          c.translate(150, 72);
          c.rotate(-0.05);
          c.fillStyle = '#c2271c';
          c.font = '900 78px ' + hand;
          c.fillText(a, 0, 0);
          c.restore();
          c.save();
          c.translate(152, 148);
          c.rotate(0.03);
          c.fillStyle = '#23201d';
          c.font = '900 46px ' + hand;
          c.fillText(b, 0, 0);
          c.restore();
        }),
        roughness: 0.9,
      }),
      wd2,
    ]);
  [
    ['俗俗賣', '一件 50', -0.98, 0.3, 0.715, 0.1],
    ['三件100', '免殺價', 0.02, 0.27, 0.715, -0.06],
    ['古早味', '現切現賣', 1.0, 0.3, 0.715, -0.12],
  ].forEach(([a, b, x, y, z, q], i) => {
    if (i == 2) b = '懷舊童玩';
    keep(ad(tag(a, b), x, y, z, -0.12, 0, q));
    keep(ad(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.34, 6), wd2), x, y - 0.13, z - 0.012, 0, 0, q));
  });
  // 電子秤、保麗龍箱上的雜物
  {
    const lcd = tex(256, 64, (c) => {
      c.fillStyle = '#12241a';
      c.fillRect(0, 0, 256, 64);
      c.fillStyle = '#7dffa0';
      c.font = '700 46px ui-monospace,Menlo,monospace';
      c.textAlign = 'right';
      c.textBaseline = 'middle';
      c.fillText('0.350', 240, 35);
    });
    ad(new T.Mesh(new RB(0.34, 0.1, 0.3, 3, 0.03), mat('#e9e6dc', { roughness: 0.4 })), 1.62, 0.54, -0.42);
    ad(new T.Mesh(new RB(0.36, 0.018, 0.3, 2, 0.008), steel), 1.62, 0.612, -0.42);
    keep(ad(new T.Mesh(new T.PlaneGeometry(0.2, 0.05), new T.MeshBasicMaterial({ map: lcd })), 1.62, 0.545, -0.266));
    ad(new T.Mesh(new T.TorusGeometry(0.12, 0.012, 6, 24).rotateX(Math.PI / 2), steel), 1.62, 0.63, -0.42);
  }
  // 紅白塑膠袋掛一串
  {
    const bt = tex(
      64,
      128,
      (c) => {
        for (let x = 0; x < 64; x += 16) {
          c.fillStyle = x % 32 ? '#fbf3ef' : '#e0584e';
          c.fillRect(x, 0, 16, 128);
        }
      },
      true,
    );
    for (let i = 0; i < 5; i++) {
      const q = new T.PlaneGeometry(0.26, 0.42, 8, 10),
        p = q.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const v = (p.getY(k) + 0.21) / 0.42,
          u = p.getX(k);
        p.setX(k, u * (v > 0.72 ? 0.45 + ((0.55 * (1 - v)) / 0.28) * 0.8 : 1) + Math.sin(v * 7 + i) * 0.012);
        p.setZ(k, Math.sin(u * 34 + i * 1.7) * 0.018 + Math.sin(v * 9 + i) * 0.014);
      }
      q.computeVertexNormals();
      ad(
        new T.Mesh(q, mat('#fff', { map: bt, side: T.DoubleSide, transparent: true, opacity: 0.93, roughness: 0.35 })),
        -1.2,
        0.62 - i * 0.012,
        0.16 - i * 0.045,
        0.05,
        -0.25 + i * 0.07,
        (i - 2) * 0.03,
      );
    }
    ad(new T.Mesh(new T.TorusGeometry(0.04, 0.007, 6, 14), steel), -1.17, 0.84, 0.08);
  }
  // 木箱與椰子
  const crate = (x, y, z, ry) => {
    const c = new T.Group(),
      b = (w, h, d, X, Y, Z, m = wd) => {
        const o = new T.Mesh(new RB(w, h, d, 1, 0.006), m);
        o.position.set(X, Y, Z);
        c.add(o);
      };
    for (let k = 0; k < 3; k++)
      for (const e of [-1, 1]) {
        b(0.62, 0.085, 0.016, 0, 0.06 + k * 0.115, e * 0.2, k % 2 ? wd2 : wd);
        b(0.016, 0.085, 0.4, e * 0.31, 0.06 + k * 0.115, 0, k % 2 ? wd : wd2);
      }
    for (const e of [-1, 1]) for (const f of [-1, 1]) b(0.035, 0.35, 0.035, e * 0.29, 0.175, f * 0.18, wd2);
    b(0.6, 0.014, 0.38, 0, 0.02, 0, wd2);
    c.position.set(x, y, z);
    c.rotation.y = ry;
    c.updateMatrixWorld(true);
    D.push(c);
    return c;
  };
  crate(-1.62, 0, -0.12, 0.14);
  crate(-1.58, 0.37, -0.16, -0.1);
  for (const [x, z, c] of [
    [-0.17, -0.07, '#7f9a4a'],
    [0.03, 0.08, '#8fa552'],
    [0.2, -0.06, '#76903f'],
    [-0.18, 0.1, '#94a85c'],
  ]) {
    const o = ad(
      new T.Mesh(new T.SphereGeometry(0.105, 16, 12), mat(c, { roughness: 0.55 })),
      -1.58 + x,
      0.7,
      -0.16 + z,
    );
    o.scale.set(1, 1.12, 1);
    ad(new T.Mesh(new T.CylinderGeometry(0.045, 0.055, 0.02, 10), mat('#e9dfbf')), -1.58 + x, 0.815, -0.16 + z);
  }
  // 傘：傘骨、垂邊、沙包底座、燈泡串
  {
    const V = new T.CylinderGeometry(1.7, 1.72, 0.17, 64, 1, true).toNonIndexed(),
      p = V.attributes.position,
      c = [],
      A = new T.Color('#b5483f'),
      B = new T.Color('#ece5d6');
    for (let i = 0; i < p.count; i++) {
      const f = Math.floor(i / 6),
        a = Math.atan2(p.getX(i), p.getZ(i));
      if (p.getY(i) < 0) p.setY(i, -0.05 - 0.055 * Math.abs(Math.sin(a * 8)));
      const q = Math.floor(f / 4) % 2 ? A : B;
      c.push(q.r, q.g, q.b);
    }
    V.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    V.computeVertexNormals();
    um.add(mesh(V, mat('#fff', { vertexColors: true, side: T.DoubleSide, roughness: 0.85 }), 0, 2.13, 0));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      um.add(
        tube(steel, 0.009, [0, 2.66, 0], [Math.sin(a) * 1.68, 2.2, Math.cos(a) * 1.68]),
        tube(steel, 0.007, [0, 2.08, 0], [Math.sin(a) * 0.9, 2.42, Math.cos(a) * 0.9]),
      );
    }
    um.add(mesh(new T.SphereGeometry(0.045, 10, 8), steel, 0, 2.74, 0));
    const sb = mesh(new T.SphereGeometry(0.3, 18, 10), mat('#8d9a86', { roughness: 0.95 }), 0, 0.04, 0);
    sb.scale.set(1.2, 0.45, 1);
    um.add(sb);
  }
  {
    const P = [];
    for (let i = 0; i <= 30; i++) {
      const q = i / 30,
        x = -1.35 + q * 3.1;
      P.push(new T.Vector3(x, 1.86 - Math.abs(Math.sin(q * Math.PI * 3)) * 0.13, -0.05));
    }
    keep(ad(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 60, 0.007, 5), dk)));
    for (const q of [1 / 6, 0.5, 5 / 6]) {
      const x = -1.35 + q * 3.1;
      keep(ad(new T.Mesh(new T.CylinderGeometry(0.022, 0.026, 0.06, 10), dk), x, 1.7, -0.05));
      keep(ad(new T.Mesh(new T.SphereGeometry(0.052, 14, 10), new T.MeshBasicMaterial({ color: '#ffe9b0' })), x, 1.63, -0.05));
    }
    for (const x of [-1.35, 1.75]) ad(tube(wd2, 0.02, [x, 0, -0.05], [x, 1.9, -0.05]));
  }
  // 地上的藍白帆布
  {
    const fg = new T.PlaneGeometry(4.3, 2.5, 70, 40).rotateX(-Math.PI / 2),
      p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        e = Math.max(Math.abs(x) / 2.15, Math.abs(z) / 1.25);
      p.setY(
        i,
        0.02 +
          (Math.sin(x * 5 + z * 3) * 0.5 + Math.sin(x * 11 - z * 7) * 0.3) * 0.011 +
          (e > 0.93 ? 0.02 * Math.sin(x * 9 + z * 13) : 0),
      );
    }
    fg.computeVertexNormals();
    const t = tex(512, 256, (c) => {
      for (let x = 0, i = 0; x < 512; x += 43, i++) {
        c.fillStyle = ['#3d6f9f', '#e8e3d4', '#3d6f9f', '#e8e3d4', '#b8483f', '#e8e3d4'][i % 6];
        c.fillRect(x, 0, 43, 256);
      }
      c.fillStyle = 'rgba(255,255,255,.07)';
      for (let y = 0; y < 256; y += 5) c.fillRect(0, y, 512, 2);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(205,178,130,${R(0.4)})`;
        c.fillRect(R(512), R() < 0.5 ? R(40) : R(256, 216), R(9, 2), R(5, 1));
      }
    });
    ad(new T.Mesh(fg, mat('#fff', { map: t, side: T.DoubleSide, roughness: 0.72 })), 0.1, 0, -0.05);
  }
  g.updateMatrixWorld(true);
  const merge = (a) => {
    const d = new T.Group();
    d.add(...a);
    return bake(d, 1, 1).children;
  };
  g.add(...merge(D.filter((o) => !K.includes(o))));
  stallG = { g, old: [...g.children] };
  g.add(...merge(K));
  g.position.set(STALL.x, gy(STALL.x, STALL.s), -STALL.s);
  shade(g);
  scene.add(g);
  // 攤位四周的沙：起伏、腳印、貝殼
  const nx = 120,
    nz = 90,
    W = 11,
    L = 9,
    cx = STALL.x - 0.4,
    cz = STALL.s - 1.6,
    sg = new T.PlaneGeometry(W, L, nx, nz).rotateX(-Math.PI / 2),
    sp = sg.attributes.position,
    uv = sg.attributes.uv,
    F = [];
  const walk2 = (x0, z0, x1, z1, k = 1) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.33 / k),
      a = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < n; i++) {
      const q = i / n,
        e = i % 2 ? 1 : -1;
      F.push([
        x0 + (x1 - x0) * q + Math.cos(a) * e * 0.085 * k,
        z0 + (z1 - z0) * q - Math.sin(a) * e * 0.085 * k,
        a,
        k,
      ]);
    }
  };
  walk2(-3.4, 3.6, -1.75, 1.3);
  walk2(-2.7, 3.7, -1.1, 1.35, 0.72);
  walk2(2.4, 3.9, 1.2, 1.2);
  walk2(1.9, 3.9, 3.6, -0.4);
  walk2(-4.2, 1.2, -2.2, 0.9);
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i),
      z = sp.getZ(i),
      X = cx + x,
      sW = cz - z,
      lx = X - STALL.x,
      lz = -(sW - STALL.s),
      ed = Math.min(1, (1 - Math.abs(x) / (W / 2)) * 5, (1 - Math.abs(z) / (L / 2)) * 5);
    let y =
      (Math.sin(X * 2.3 + sW * 1.1) * 0.4 +
        Math.sin(X * 5.1 - sW * 3.7) * 0.28 +
        Math.sin(X * 11 + sW * 8.3) * 0.16 +
        Math.sin(sW * 17 + X * 4) * 0.12) *
      0.055;
    const inn = Math.abs(lx) < 2.4 && lz > -1.5 && lz < 1.4;
    if (inn) y = y * 0.2 - 0.02;
    for (const [fx, fz, a, k] of F) {
      const dx = lx - fx,
        dz = lz - fz;
      if (Math.abs(dx) > 0.3 || Math.abs(dz) > 0.3) continue;
      const u = (dx * Math.cos(a) - dz * Math.sin(a)) / (0.065 * k),
        v = (dx * Math.sin(a) + dz * Math.cos(a)) / (0.14 * k),
        d = u * u + v * v;
      y += d < 1 ? -0.065 * (1 - d * d * 0.6) : d < 2.4 ? 0.014 * (1 - (d - 1) / 1.4) : 0;
    }
    sp.setY(i, gy(X, sW) + 0.012 + y * ed - (1 - ed) * 0.03);
    uv.setXY(i, X / 7, sW / 7);
    sp.setX(i, X);
    sp.setZ(i, -sW);
  }
  sg.computeVertexNormals();
  const so = new T.Mesh(sg, mat('#fff', { map: sandT, roughness: 0.95 }));
  so.receiveShadow = true;
  scene.add(so);
  const sh = [];
  for (let i = 0; i < 46; i++) {
    const x = STALL.x + R(4.4, -5),
      q = STALL.s + R(3.6, -4.6),
      lx = x - STALL.x,
      lz = STALL.s - q;
    if (Math.abs(lx) < 2.4 && lz > -1.4 && lz < 1.4) continue;
    const o = mesh(
      i % 3 ? new T.SphereGeometry(R(0.035, 0.014), 7, 5) : new T.ConeGeometry(R(0.04, 0.025), R(0.08, 0.05), 8),
      mat(['#efe3cf', '#d9b79a', '#c98f7c', '#8f8678', '#f4efe6'][i % 5], { roughness: 0.6 }),
      x,
      gy(x, q) + 0.03,
      -q,
    );
    o.rotation.set(R(3), R(3), R(3));
    sh.push(o);
  }
  scene.add(...bake(grp(...sh), 1, 1).children);
}

/* ---------- 老鷹：基隆港上空盤旋 ---------- */
const kites = [];
{
  const w = new T.Shape();
  w.moveTo(0, -0.12);
  w.lineTo(0.5, -0.2);
  w.lineTo(1.05, -0.05);
  w.lineTo(1.5, 0.16);
  w.lineTo(1.2, 0.2);
  w.lineTo(0.7, 0.24);
  w.lineTo(0, 0.2);
  const wg = new T.ShapeGeometry(w).rotateX(Math.PI / 2),
    m = mat('#4a3a2c', { side: T.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const g = new T.Group(),
      a = mesh(wg, m),
      b = mesh(wg, m);
    b.scale.x = -1;
    const t = mesh(new T.ConeGeometry(0.2, 0.6, 4).rotateX(-Math.PI / 2), m, 0, 0, 0.55);
    t.scale.y = 0.2;
    const bd = mesh(new T.CapsuleGeometry(0.1, 0.6, 4, 8).rotateX(Math.PI / 2), m);
    g.add(a, b, bd, t);
    g.wl = a;
    g.wr = b;
    g.scale.setScalar(1.5);
    scene.add(g);
    kites.push(g);
  }
}
const soar = (t) =>
  kites.forEach((g, i) => {
    const a = t * (0.16 + i * 0.02) + i * 1.9,
      q = 9 + i * 3,
      x = Math.cos(a) * q + (i % 2 ? 6 : -5),
      z = -S.s - 62 - i * 13 + Math.sin(a) * q * 0.6;
    g.position.set(x, height(Math.min(230, S.s + 50)) + 27 + i * 3 + Math.sin(t * 0.5 + i) * 1.4, z);
    g.rotation.set(0, -a + Math.PI, 0.35, 'YXZ');
    const f = Math.sin(t * 0.7 + i * 2) > 0.75 ? Math.sin(t * 9) * 0.35 : 0.12;
    g.wl.rotation.z = f;
    g.wr.rotation.z = -f;
  });
