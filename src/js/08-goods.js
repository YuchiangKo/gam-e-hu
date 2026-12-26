/* ---------- 柑仔店雜貨 ---------- */
const disc = (s, bg, fg) =>
  tex(128, 128, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = fg;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(64, 64, 52, 0, 7);
    g.stroke();
    g.fillStyle = fg;
    g.font = '900 64px "Noto Sans TC","PingFang TC",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s, 64, 68);
  });
const pokeT = tex(200, 160, (g) => {
  g.fillStyle = '#d8372b';
  g.fillRect(0, 0, 200, 160);
  g.fillStyle = '#ffe14d';
  g.font = '900 24px "Noto Sans TC","PingFang TC",sans-serif';
  g.textAlign = 'center';
  g.fillText('戳戳樂', 100, 26);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 6; x++) {
      g.fillStyle = ['#fff', '#ffe14d', '#7fd0f0', '#ffb3cf', '#9ddc7a'][(x + y * 2) % 5];
      g.beginPath();
      g.arc(24 + x * 30, 50 + y * 29, 11, 0, 7);
      g.fill();
    }
});
const CANDY = ['#ff5a6e', '#ffd23f', '#4fc3f7', '#7ed957', '#ff9f43', '#c58bff'],
  glassy = (c, o) =>
    new T.MeshStandardMaterial({
      color: c,
      transparent: true,
      opacity: o,
      roughness: 0.04,
      metalness: 0.1,
      envMapIntensity: 2.2,
      depthWrite: false,
    });
const packs = [
  ['脆脆', '#f0b429', '#b3261e'],
  ['海苔', '#2f8f5b', '#fff'],
  ['辣味', '#d8372b', '#ffe14d'],
  ['花生', '#e98a3a', '#fff'],
  ['乳酪', '#ffd94d', '#23508c'],
  ['梅子', '#b0457b', '#fff'],
].map(([w, b, f]) => word(130, 170, b, f, w, 54));
const { goods, bake } = (() => {
  let sd = 11;
  const LQ = 0.62,
    sq = (n) => (n > 18 ? Math.round(n * LQ) : n),
    sph = (r, a, b, ...q) => new T.SphereGeometry(r, sq(a), sq(b), ...q),
    cyl = (a, b, h, n, o) => new T.CylinderGeometry(a, b, h, sq(n), 1, !!o),
    F = (n) => `900 ${n}px "Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif`;
  const R = (a = 1, b = 0) => {
    sd = (sd * 16807) % 2147483647;
    return b + (sd / 2147483647) * (a - b);
  };
  const P = (c, o = {}) => {
      const { clearcoat: k, clearcoatRoughness: a, sheen: b, sheenColor: d, sheenRoughness: e, ...q } = o;
      if (k > 0.5) q.roughness = Math.min(q.roughness ?? 0.45, 0.16);
      const m = new T.MeshStandardMaterial({ color: c, roughness: 0.42, envMapIntensity: 1.5, ...q });
      m.onBeforeCompile = (z) => {
        z.fragmentShader = z.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n{float g=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=max(vec3(0.),mix(vec3(g),diffuseColor.rgb,1.7))*.72;}',
        );
      };
      return m;
    },
    glass = (c, o) =>
      new T.MeshStandardMaterial({
        color: c,
        transparent: true,
        opacity: o,
        roughness: 0.04,
        envMapIntensity: 2.2,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    steel = P('#c9cdd1', { metalness: 0.8, roughness: 0.25 });
  const M = (g, m, x = 0, y = 0, z = 0) => {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      return o;
    },
    G = (...a) => {
      const g = new T.Group();
      g.add(...a);
      return g;
    };
  const tex = (w, h, f, rep) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };
  const lathe = (pts, m, n = 48, _ = (n = sq(n)), z = pts[0][1] > pts.at(-1)[1] && (pts = [...pts].reverse())) =>
    M(
      new T.LatheGeometry(
        new T.CatmullRomCurve3(
          pts.map((p) => new T.Vector3(p[0], p[1], 0)),
          false,
          'centripetal',
        )
          .getPoints(22)
          .map((p) => new T.Vector2(Math.max(0, p.x), p.y)),
        n,
      ),
      m,
    );
  const tube = (pts, r, m, seg = 48, rad = 10) =>
    M(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
        seg > 40 ? Math.round(seg * 0.45) : seg,
        r,
        Math.min(rad, 7),
      ),
      m,
    );
  const lab = (w, h, bg, fg, t, px) =>
    tex(w, h, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.fillRect(0, h * 0.05, w, h * 0.05);
      g.fillRect(0, h * 0.9, w, h * 0.05);
      g.font = F(px);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const x of w > 400 ? [w * 0.25, w * 0.75] : [w / 2]) g.fillText(t, x, h * 0.53);
    });
  const wood = tex(
    512,
    512,
    (g, w) => {
      g.fillStyle = '#c98f55';
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 260; i++) {
        g.strokeStyle = `rgba(${R() < 0.6 ? '110,62,28' : '240,200,150'},${R(0.22, 0.04)})`;
        g.lineWidth = R(3, 0.6);
        const y = R(w);
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(170, y + R(9, -9), 340, y + R(9, -9), w, y);
        g.stroke();
      }
    },
    true,
  );
  const goods = {
    puppet() {
      // 布袋戲偶：原創造型的白面書生
      const face = tex(1024, 512, (g, w, h) => {
        g.fillStyle = '#f4dfcb';
        g.fillRect(0, 0, w, h);
        const c = w * 0.25,
          y = h * 0.5;
        for (const e of [-1, 1]) {
          const q = g.createRadialGradient(c + e * 74, y + 52, 4, c + e * 74, y + 52, 52);
          q.addColorStop(0, 'rgba(222,110,96,.55)');
          q.addColorStop(1, 'rgba(222,110,96,0)');
          g.fillStyle = q;
          g.fillRect(c + e * 74 - 60, y - 10, 120, 120);
          g.strokeStyle = '#2a1a16';
          g.lineCap = 'round';
          g.lineWidth = 9;
          g.beginPath();
          g.moveTo(c + e * 28, y - 34);
          g.quadraticCurveTo(c + e * 62, y - 66, c + e * 104, y - 56);
          g.stroke();
          g.fillStyle = '#fffaf2';
          g.beginPath();
          g.ellipse(c + e * 60, y - 4, 30, 12, e * -0.16, 0, 7);
          g.fill();
          g.fillStyle = '#1d1412';
          g.beginPath();
          g.arc(c + e * 58, y - 4, 11, 0, 7);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(c + e * 58 + 4, y - 8, 3.4, 0, 7);
          g.fill();
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(c + e * 28, y + 2);
          g.quadraticCurveTo(c + e * 60, y - 26, c + e * 96, y - 10);
          g.stroke();
        }
        g.fillStyle = '#b8322c';
        g.beginPath();
        g.moveTo(c - 24, y + 86);
        g.quadraticCurveTo(c - 10, y + 74, c, y + 81);
        g.quadraticCurveTo(c + 10, y + 74, c + 24, y + 86);
        g.quadraticCurveTo(c, y + 106, c - 24, y + 86);
        g.fill();
        g.fillStyle = '#c33d33';
        g.beginPath();
        g.ellipse(c, y - 70, 6, 13, 0, 0, 7);
        g.fill();
      });
      const hg = sph(0.15, 64, 48),
        p = hg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i) / 0.15,
          y = p.getY(i) / 0.15,
          z = p.getZ(i) / 0.15;
        const jaw = 1 - 0.2 * Math.max(0, -y) ** 1.3;
        x *= jaw * 0.94;
        z *= 1 - 0.06 * Math.max(0, -y);
        y *= 1.14;
        const nose = Math.exp(-(x * x * 60 + (y + 0.12) ** 2 * 22)) * (z > 0 ? 0.17 : 0),
          brow = Math.exp(-((Math.abs(x) - 0.32) ** 2 * 26 + (y - 0.2) ** 2 * 50)) * (z > 0 ? 0.03 : 0),
          lip = Math.exp(-(x * x * 26 + (y + 0.44) ** 2 * 90)) * (z > 0 ? 0.045 : 0),
          chin = Math.exp(-(x * x * 16 + (y + 0.86) ** 2 * 20)) * (z > 0 ? 0.06 : 0);
        p.setXYZ(i, x * 0.15, y * 0.15, (z + nose + brow + lip + chin) * 0.15);
      }
      hg.computeVertexNormals();
      const head = M(hg, P('#fff', { map: face, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.2 }), 0, 0.42);
      const hair = P('#17130f', { roughness: 0.34, clearcoat: 0.35 }),
        cap = M(sph(0.163, 40, 28, 0, Math.PI * 2, 0, 1.5), hair, 0, 0.432, -0.012);
      cap.scale.set(1, 1.12, 1.02);
      cap.rotation.x = -0.62;
      const bun = lathe(
        [
          [0, 0],
          [0.05, 0.005],
          [0.066, 0.04],
          [0.05, 0.085],
          [0, 0.1],
        ],
        hair,
      );
      bun.position.set(0, 0.6, -0.03);
      const gold = P('#d9a63f', { metalness: 0.85, roughness: 0.25 }),
        pin = tube(
          [
            [-0.13, 0.63, -0.03],
            [0, 0.635, -0.03],
            [0.13, 0.63, -0.03],
          ],
          0.007,
          gold,
        ),
        ring = M(new T.TorusGeometry(0.052, 0.012, 6, 17).rotateX(Math.PI / 2), gold, 0, 0.605, -0.03),
        jade = M(sph(0.02, 16, 12), P('#3fa383', { roughness: 0.12, clearcoat: 1 }), 0, 0.625, 0.035);
      const locks = [-1, 1].map((e) =>
        tube(
          [
            [e * 0.135, 0.44, 0.02],
            [e * 0.16, 0.34, 0.035],
            [e * 0.15, 0.22, 0.06],
            [e * 0.155, 0.1, 0.07],
          ],
          0.017,
          hair,
        ),
      );
      const robe = tex(
        1024,
        512,
        (g, w, h) => {
          g.fillStyle = '#27577f';
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 5200; i++) {
            g.fillStyle = `rgba(255,255,255,${R(0.05)})`;
            g.fillRect(R(w), R(h), R(9, 2), 1);
          }
          for (let k = 0; k < 8; k++) {
            const x = k * 128 + 64,
              y = 270 + (k % 2) * 44;
            g.strokeStyle = '#e0b65a';
            g.lineWidth = 4;
            for (let j = 0; j < 6; j++) {
              const a = j * 1.047;
              g.beginPath();
              g.ellipse(x + Math.cos(a) * 19, y + Math.sin(a) * 19, 16, 8, a, 0, 7);
              g.fillStyle = j % 2 ? '#e9d9b4' : '#c9584a';
              g.fill();
              g.stroke();
            }
            g.fillStyle = '#e0b65a';
            g.beginPath();
            g.arc(x, y, 7, 0, 7);
            g.fill();
            g.beginPath();
            g.arc(x + 40, y + 58, 26, 3.4, 6.1);
            g.stroke();
          }
          g.fillStyle = '#b23a32';
          g.fillRect(0, h - 66, w, 66);
          g.fillStyle = '#e0b65a';
          g.fillRect(0, h - 72, w, 8);
          g.fillRect(0, h - 12, w, 7);
          for (let x = 0; x < w; x += 32) {
            g.beginPath();
            g.arc(x + 16, h - 38, 11, 0, 7);
            g.lineWidth = 4;
            g.strokeStyle = '#e0b65a';
            g.stroke();
          }
        },
        true,
      );
      const rg = new T.CylinderGeometry(0.085, 0.29, 0.6, 66, 12, true),
        q = rg.attributes.position;
      for (let i = 0; i < q.count; i++) {
        const x = q.getX(i),
          y = q.getY(i),
          z = q.getZ(i),
          a = Math.atan2(z, x),
          k = (0.3 - y) / 0.6,
          f = 1 + Math.sin(a * 11) * 0.085 * k * k + Math.sin(a * 5 + 1) * 0.05 * k - 0.16 * Math.sin(k * Math.PI);
        q.setXYZ(i, x * f, y, z * f * 0.82);
      }
      rg.computeVertexNormals();
      const silk = P('#fff', {
          map: robe,
          roughness: 0.42,
          sheen: 1,
          sheenColor: new T.Color('#9fc4e8'),
          sheenRoughness: 0.4,
          side: T.DoubleSide,
        }),
        body = M(rg, silk, 0, -0.04);
      const col = [-1, 1].map((e) => {
          const o = M(new RB(0.035, 0.24, 0.02, 3, 0.008), P('#efe6d2'), e * 0.035, 0.16, 0.105);
          o.rotation.set(0.22, 0, e * 0.36);
          return o;
        }),
        sash = M(
          new T.TorusGeometry(0.148, 0.022, 6, 29).rotateX(Math.PI / 2),
          P('#b23a32', { roughness: 0.5 }),
          0,
          0.04,
        );
      sash.scale.set(1, 1.3, 0.84);
      const sl = [-1, 1].map((e) => {
        const g = new T.CylinderGeometry(0.045, 0.1, 0.27, 40, 10, true),
          v = g.attributes.position;
        for (let i = 0; i < v.count; i++) {
          const k = (0.135 - v.getY(i)) / 0.27,
            a = Math.atan2(v.getZ(i), v.getX(i)),
            f = 1 + Math.sin(a * 6) * 0.09 * k;
          v.setX(i, v.getX(i) * f);
          v.setZ(i, v.getZ(i) * f * 0.7);
        }
        g.computeVertexNormals();
        const o = G(
          M(g, silk),
          M(new T.TorusGeometry(0.092, 0.012, 6, 22).rotateX(Math.PI / 2), P('#efe6d2'), 0, -0.13),
        );
        o.children[1].scale.z = 0.7;
        const hd = G(M(sph(0.036, 18, 14), P('#f4dfcb', { roughness: 0.26, clearcoat: 0.6 }), 0, -0.165));
        for (let i = 0; i < 4; i++)
          hd.add(
            M(
              new T.CapsuleGeometry(0.0085, 0.04, 4, 8),
              P('#f4dfcb', { roughness: 0.26, clearcoat: 0.6 }),
              (i - 1.5) * 0.017,
              -0.205,
              0.004,
            ),
          );
        o.add(hd);
        o.position.set(e * 0.17, 0.14, 0.02);
        o.rotation.set(-0.25, 0, e * 0.95);
        return o;
      });
      return G(head, cap, bun, pin, ring, jade, ...locks, body, ...col, sash, ...sl);
    },
    tanghulu() {
      const s = G(
          tube(
            [
              [0, -0.5, 0],
              [0, 0.36, 0],
            ],
            0.011,
            P('#d9b980', { roughness: 0.7 }),
            4,
          ),
        ),
        red = [
          P('#a30d08', { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
          P('#b81a0a', { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
        ],
        sug = new T.MeshStandardMaterial({
          color: '#ffb060',
          transparent: true,
          opacity: 0.1,
          roughness: 0.03,
          envMapIntensity: 2.2,
          depthWrite: false,
        });
      for (let i = 0; i < 5; i++) {
        const y = -0.2 + i * 0.128,
          g = sph(0.076, 40, 30),
          p = g.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const v = new T.Vector3().fromBufferAttribute(p, k),
            a = Math.atan2(v.z, v.x),
            t = Math.abs(v.y) / 0.076;
          v.multiplyScalar(1 + 0.012 * Math.sin(a * 5 + i) * (1 - t * 0.5) - 0.05 * t ** 8);
          p.setXYZ(k, v.x, v.y * 0.94, v.z);
        }
        g.computeVertexNormals();
        const o = M(g, red[i % 2], 0, y);
        o.rotation.set(R(0.3, -0.3), R(6), R(0.3, -0.3));
        s.add(o);
        const c = M(sph(0.081, 32, 24), sug, 0, y - 0.001);
        c.scale.y = 0.97;
        s.add(c);
        if (i < 4)
          s.add(
            M(
              new T.TorusGeometry(0.03, 0.013, 6, 16).rotateX(Math.PI / 2),
              P('#e5a765', { transparent: true, opacity: 0.8, roughness: 0.05, clearcoat: 1 }),
              0,
              y + 0.064,
            ),
          );
      }
      const flat = new T.Shape();
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2,
          r = 0.062 + 0.014 * Math.sin(a * 3 + 1) + 0.008 * Math.sin(a * 5);
        flat[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      const f = M(
        new T.ExtrudeGeometry(flat, {
          depth: 0.004,
          bevelThickness: 0.004,
          bevelSize: 0.006,
          bevelSegments: 3,
        }).rotateX(-Math.PI / 2),
        P('#f2b766', { transparent: true, opacity: 0.72, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.8 }),
        0.012,
        0.385,
      );
      s.add(f);
      return s;
    },
    bag() {
      const wv = tex(
        1024,
        1024,
        (g, w) => {
          const B = [
            '#1f5c9e',
            '#1f5c9e',
            '#1f5c9e',
            '#e9e4d6',
            '#c5302c',
            '#c5302c',
            '#c5302c',
            '#e9e4d6',
            '#2c8a55',
            '#2c8a55',
            '#2c8a55',
            '#e9e4d6',
          ];
          const n = 64,
            q = w / n;
          for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++) {
              g.fillStyle = B[((i * 0.75) | 0) % 12];
              g.fillRect(i * q, j * q, q, q);
              g.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.17)';
              g.fillRect(i * q, j * q, q, q);
              g.fillStyle = 'rgba(0,0,0,.28)';
              (i + j) % 2 ? g.fillRect(i * q, j * q + q - 1.6, q, 1.6) : g.fillRect(i * q + q - 1.6, j * q, 1.6, q);
            }
        },
        true,
      );
      const g = new T.BoxGeometry(0.62, 0.5, 0.22, 20, 14, 6),
        p = g.attributes.position,
        uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const k = (y + 0.25) / 0.5,
          b = 1 - 0.45 * k;
        uv.setXY(i, (Math.abs(Math.abs(x) - 0.31) < 1e-4 ? z + x : x) * 1.55 + 0.5, y * 1.55);
        z = z * (b + 0.14 * Math.sin(k * 3.1)) + Math.sin(x * 9 + k * 3) * 0.012 * k;
        x *= 0.94 + 0.06 * k + 0.02 * Math.sin(k * 3.1);
        y += 0.016 * Math.sin(x * 8) * k - 0.012 * Math.cos(x * 5) * (1 - k);
        p.setXYZ(i, x, y, z);
      }
      g.computeVertexNormals();
      const m = P('#fff', {
          map: wv,
          bumpMap: wv,
          bumpScale: 1.5,
          roughness: 0.4,
          clearcoat: 0.25,
          side: T.DoubleSide,
        }),
        blu = P('#1f5c9e', { roughness: 0.35, clearcoat: 0.4 }),
        dk = P('#20242c'),
        s = G(M(g, [m, m, dk, m, m, m]));
      for (const e of [-1, 1]) {
        s.add(
          tube(
            [
              [-0.17, 0.15, e * 0.077],
              [-0.165, 0.27, e * 0.07],
              [-0.12, 0.42, e * 0.05],
              [0, 0.475, e * 0.042],
              [0.12, 0.42, e * 0.05],
              [0.165, 0.27, e * 0.07],
              [0.17, 0.15, e * 0.077],
            ],
            0.0135,
            blu,
            60,
          ),
          M(new RB(0.6, 0.028, 0.012, 2, 0.005), blu, 0, 0.247, e * 0.066),
        );
        for (const x of [-0.17, 0.17]) s.add(M(new RB(0.052, 0.052, 0.012, 2, 0.005), blu, x, 0.16, e * 0.082));
      }
      return s;
    },
    slipper() {
      const one = (e) => {
        const h = new T.Shape();
        h.moveTo(-0.02, -0.33);
        h.bezierCurveTo(0.1, -0.35, 0.115, -0.22, 0.1, -0.1);
        h.bezierCurveTo(0.09, 0, 0.15, 0.1, 0.145, 0.2);
        h.bezierCurveTo(0.14, 0.32, 0.05, 0.37, -0.03, 0.35);
        h.bezierCurveTo(-0.12, 0.33, -0.13, 0.18, -0.11, 0.06);
        h.bezierCurveTo(-0.095, -0.05, -0.12, -0.15, -0.115, -0.23);
        h.bezierCurveTo(-0.11, -0.31, -0.07, -0.33, -0.02, -0.33);
        const ex = (d, b) =>
          new T.ExtrudeGeometry(h, {
            depth: d,
            bevelThickness: b,
            bevelSize: b,
            bevelSegments: 4,
            curveSegments: 11,
          }).rotateX(-Math.PI / 2);
        const top = tex(
          256,
          256,
          (g, w) => {
            g.fillStyle = '#f4f2ea';
            g.fillRect(0, 0, w, w);
            for (let y = 0; y < w; y += 10)
              for (let x = ((y / 10) % 2) * 5; x < w; x += 10) {
                g.fillStyle = 'rgba(120,130,140,.34)';
                g.beginPath();
                g.arc(x, y, 1.8, 0, 7);
                g.fill();
              }
          },
          true,
        );
        top.repeat.set(3, 3);
        const a = M(ex(0.022, 0.01), P('#2465b3', { roughness: 0.5 }), 0, -0.02),
          b = M(ex(0.026, 0.012), P('#fff', { map: top, bumpMap: top, bumpScale: 2, roughness: 0.62 }), 0, 0.018),
          N = 30,
          W = 14,
          pos = [],
          id = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N,
            an = Math.PI * (1 - t);
          for (let j = 0; j <= W; j++) {
            const u = j / W - 0.5,
              wd = 0.21 - 0.05 * Math.sin(an),
              x = Math.cos(an) * 0.137 + 0.012,
              y = 0.03 + Math.sin(an) ** 0.72 * 0.115 + 0.012 * Math.sin(u * Math.PI + Math.PI / 2),
              z = -0.12 - u * wd + 0.03 * Math.cos(an);
            pos.push(x, y, z);
          }
          if (i < N)
            for (let j = 0; j < W; j++) {
              const k = i * (W + 1) + j;
              id.push(k, k + 1, k + W + 1, k + 1, k + W + 2, k + W + 1);
            }
        }
        const sg = new T.BufferGeometry();
        sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        sg.setIndex(id);
        sg.computeVertexNormals();
        const st = M(sg, P('#2b72c8', { roughness: 0.3, clearcoat: 0.5, side: T.DoubleSide })),
          edge = [0, W].map((j) =>
            tube(
              Array.from({ length: N + 1 }, (_, i) => pos.slice((i * (W + 1) + j) * 3, (i * (W + 1) + j) * 3 + 3)),
              0.009,
              P('#2360ab', { roughness: 0.3, clearcoat: 0.5 }),
              60,
              8,
            ),
          );
        const g = G(a, b, st, ...edge);
        g.scale.x = e;
        return g;
      };
      const l = one(1),
        r = one(-1);
      l.position.set(-0.17, 0, 0);
      r.position.set(0.17, 0.0, 0.05);
      r.rotation.y = -0.22;
      l.rotation.y = 0.1;
      return G(l, r);
    },
    top() {
      const lac = P('#fff', { map: wood, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
        b = lathe(
          [
            [0, -0.2],
            [0.022, -0.19],
            [0.05, -0.14],
            [0.12, -0.05],
            [0.19, 0.03],
            [0.215, 0.085],
            [0.205, 0.125],
            [0.15, 0.15],
            [0.07, 0.165],
            [0.045, 0.19],
            [0.04, 0.235],
            [0.028, 0.25],
            [0, 0.252],
          ],
          lac,
          72,
        ),
        st = P('#c9ccd0', { metalness: 0.9, roughness: 0.22 }),
        nail = lathe(
          [
            [0, -0.3],
            [0.006, -0.285],
            [0.013, -0.23],
            [0.02, -0.18],
            [0, -0.17],
          ],
          st,
          20,
        );
      const g = G(b, nail);
      for (const [y, r, c] of [
        [0.082, 0.2145, '#c23a2e'],
        [0.108, 0.2115, '#e3b53d'],
        [0.055, 0.206, '#2f7d62'],
      ])
        g.add(
          M(
            new T.TorusGeometry(r, 0.0055, 6, 48).rotateX(Math.PI / 2),
            P(c, { roughness: 0.35, clearcoat: 0.6 }),
            0,
            y,
          ),
        );
      const pt = [];
      for (let i = 0; i <= 260; i++) {
        const t = i / 260,
          a = t * Math.PI * 2 * 8,
          y = -0.165 + t * 0.155,
          r = 0.036 + (y + 0.165) * 0.83 + 0.009;
        pt.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      const rp = tex(
        64,
        16,
        (q, w, h) => {
          q.fillStyle = '#efe4cc';
          q.fillRect(0, 0, w, h);
          q.strokeStyle = '#c2412f';
          q.lineWidth = 7;
          for (let x = -32; x < w + 32; x += 32) {
            q.beginPath();
            q.moveTo(x, h);
            q.lineTo(x + 18, 0);
            q.stroke();
          }
        },
        true,
      );
      rp.repeat.set(170, 1);
      const L = pt.at(-1);
      pt.push(
        [L[0] + 0.06, L[1] + 0.02, L[2] + 0.05],
        [0.3, -0.12, 0.16],
        [0.36, -0.27, 0.1],
        [0.3, -0.285, -0.08],
        [0.42, -0.285, -0.13],
      );
      g.add(tube(pt, 0.0092, P('#fff', { map: rp, roughness: 0.8 }), 620, 5));
      return g;
    },
    soda() {
      const gl = (c, o, x = {}) =>
          new T.MeshStandardMaterial({
            color: c,
            transparent: true,
            opacity: o,
            roughness: 0.03,
            envMapIntensity: 2.4,
            depthWrite: false,
            ...x,
          }),
        pr = [
          [0, -0.4],
          [0.085, -0.4],
          [0.105, -0.385],
          [0.108, -0.33],
          [0.108, -0.05],
          [0.104, 0.0],
          [0.082, 0.045],
          [0.05, 0.072],
          [0.046, 0.1],
          [0.066, 0.13],
          [0.07, 0.18],
          [0.062, 0.23],
          [0.055, 0.262],
          [0.06, 0.275],
          [0.06, 0.3],
          [0.05, 0.305],
        ];
      const o = lathe(pr, gl('#58cfc0', 0.42, { side: T.DoubleSide })),
        inn = lathe(
          pr
            .map(([x, y]) => [x * 0.88, y + 0.012])
            .slice(0, 9)
            .concat([[0, 0.1]]),
          gl('#c9f3ea', 0.42),
        ),
        mb = M(sph(0.036, 28, 20), P('#2f8fd0', { roughness: 0.03, clearcoat: 1, envMapIntensity: 2 }), 0, 0.142),
        sw = M(new T.TorusGeometry(0.02, 0.008, 6, 14), P('#fff', { roughness: 0.1 }), 0, 0.142);
      sw.rotation.set(0.6, 0.5, 0);
      const lb = tex(1024, 320, (g, w, h) => {
        g.fillStyle = '#fbf6e9';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#1c7f8c';
        g.fillRect(0, 0, w, 36);
        g.fillRect(0, h - 36, w, 36);
        for (const x of [256, 768]) {
          g.fillStyle = '#d8402f';
          g.beginPath();
          g.arc(x, h / 2, 96, 0, 7);
          g.fill();
          g.fillStyle = '#fff7e2';
          g.font = '900 74px "Noto Sans TC","Noto Sans CJK TC",sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('彈珠', x, h / 2 - 34);
          g.fillText('汽水', x, h / 2 + 42);
          for (let i = 0; i < 9; i++) {
            g.fillStyle = i % 2 ? '#7fcfd0' : '#f0b83f';
            g.beginPath();
            g.arc(x + 140 + R(230), R(h - 60, 60), R(17, 7), 0, 7);
            g.fill();
          }
        }
      });
      const l = M(
        new T.CylinderGeometry(0.1095, 0.1095, 0.17, 64, 1, true),
        P('#fff', { map: lb, roughness: 0.35, clearcoat: 0.4 }),
        0,
        -0.19,
      );
      l.rotation.y = -2.36;
      const cap = lathe(
          [
            [0, 0.335],
            [0.05, 0.334],
            [0.064, 0.325],
            [0.066, 0.29],
            [0.064, 0.268],
          ],
          P('#ef5f7d', { roughness: 0.3, clearcoat: 0.6 }),
        ),
        g = G(inn, mb, sw, l, o, cap);
      for (let i = 0; i < 26; i++) {
        const a = R(6.3),
          q = R(0.08);
        g.add(M(sph(R(0.006, 0.0025), 8, 6), gl('#fff', 0.75), Math.cos(a) * q, R(0, -0.36), Math.sin(a) * q));
      }
      return g;
    },
    // ---- 以下 24 樣 ----
    jar() {
      const c = [],
        cs = ['#e8455a', '#f2b632', '#3fa7dc', '#6cc04a', '#f08a3c', '#b07be0'];
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4,
          r = 0.125 * Math.sqrt((i % 12) / 12);
        c.push(
          M(
            sph(0.042, 9, 6),
            P(cs[i % 6], { roughness: 0.2 }),
            Math.cos(a) * r,
            -0.15 + Math.floor(i / 12) * 0.07,
            Math.sin(a) * r,
          ),
        );
      }
      return G(
        ...c,
        lathe(
          [
            [0, -0.2],
            [0.16, -0.2],
            [0.175, -0.18],
            [0.175, 0.08],
            [0.15, 0.13],
            [0.13, 0.15],
          ],
          glass('#e8f6ff', 0.24),
        ),
        lathe(
          [
            [0, 0.21],
            [0.1, 0.208],
            [0.14, 0.2],
            [0.145, 0.15],
            [0.14, 0.14],
          ],
          P('#d43a2c', { roughness: 0.3 }),
        ),
        M(
          new T.CylinderGeometry(0.178, 0.178, 0.11, 32, 1, true),
          P('#fff', { map: lab(512, 120, '#fff4d8', '#c0392b', '糖 果', 78) }),
          0,
          -0.03,
        ),
      );
    },
    poke() {
      const t = tex(400, 320, (g, w, h) => {
          g.fillStyle = '#c93226';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#ffd94d';
          g.fillRect(10, 10, w - 20, 52);
          g.fillStyle = '#b3261e';
          g.font = F(40);
          g.textAlign = 'center';
          g.fillText('戳 戳 樂', w / 2, 50);
          for (let y = 0; y < 5; y++)
            for (let x = 0; x < 8; x++) {
              const a = 36 + x * 47,
                b = 92 + y * 48;
              g.fillStyle = '#8e1f17';
              g.beginPath();
              g.arc(a, b + 2, 19, 0, 7);
              g.fill();
              g.fillStyle =
                (x * 3 + y * 5) % 11 == 0
                  ? '#3b1a14'
                  : ['#fff4d8', '#ffd94d', '#8fd3ec', '#f6b3c8', '#a9dc8b'][(x + y * 2) % 5];
              g.beginPath();
              g.arc(a, b, 17, 0, 7);
              g.fill();
            }
        }),
        s = P('#e9d9b4'),
        f = P('#fff', { map: t, roughness: 0.55 });
      return M(new T.BoxGeometry(0.46, 0.05, 0.37), [s, s, f, s, s, s]);
    },
    card() {
      const t = tex(256, 256, (g, w) => {
          g.fillStyle = '#f6c945';
          g.fillRect(0, 0, w, w);
          g.fillStyle = '#e5532f';
          for (let i = 0; i < 12; i++) {
            g.beginPath();
            g.moveTo(128, 128);
            g.arc(128, 128, 130, i * 0.5236, i * 0.5236 + 0.26);
            g.fill();
          }
          g.fillStyle = '#fff8e4';
          g.beginPath();
          g.arc(128, 128, 74, 0, 7);
          g.fill();
          g.fillStyle = '#1f3f73';
          g.font = F(100);
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('俠', 128, 134);
          g.strokeStyle = '#1f3f73';
          g.lineWidth = 9;
          g.beginPath();
          g.arc(128, 128, 120, 0, 7);
          g.stroke();
        }),
        e = P('#efe2c2'),
        f = P('#fff', { map: t, roughness: 0.5 });
      return G(
        ...[0, 1, 2].map((i) => {
          const o = M(cyl(0.15, 0.15, 0.022, 30), [e, f, f], i * 0.035 - 0.03, i * 0.024, -i * 0.03);
          o.rotation.y = Math.PI / 2 + i * 0.4;
          return o;
        }),
      );
    },
    bean() {
      return G(
        ...[
          ['#c8485a', '#ffe3a8', -0.09, 0, 0.04],
          ['#2f73a8', '#ffd3dd', 0.09, 0, 0.05],
          ['#e0a52e', '#7a3f8a', 0, 0.09, -0.02],
        ].map(([a, b, x, y, z], i) => {
          const t = tex(128, 128, (g) => {
              g.fillStyle = a;
              g.fillRect(0, 0, 128, 128);
              for (let k = 0; k < 9; k++) {
                const X = (k % 3) * 44 + 20,
                  Y = ((k / 3) | 0) * 44 + 20;
                g.fillStyle = b;
                for (let j = 0; j < 5; j++) {
                  g.beginPath();
                  g.arc(X + Math.cos(j * 1.257) * 8, Y + Math.sin(j * 1.257) * 8, 6, 0, 7);
                  g.fill();
                }
                g.fillStyle = '#fff';
                g.beginPath();
                g.arc(X, Y, 4, 0, 7);
                g.fill();
              }
            }),
            g = sph(0.09, 24, 18),
            p = g.attributes.position;
          for (let k = 0; k < p.count; k++) {
            const q = ['getX', 'getY', 'getZ'].map((f) => p[f](k) / 0.09),
              e = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
            p.setXYZ(k, e(q[0]) * 0.082, e(q[1]) * 0.056, e(q[2]) * 0.082);
          }
          g.computeVertexNormals();
          const o = M(g, P('#fff', { map: t, roughness: 0.85 }), x, y, z);
          o.rotation.set(R(0.3, -0.3), i * 0.7, R(0.3, -0.3));
          return o;
        }),
      );
    },
    snack() {
      const t = tex(300, 380, (g, w, h) => {
          const q = g.createLinearGradient(0, 0, 0, h);
          q.addColorStop(0, '#f2a51f');
          q.addColorStop(1, '#d8461f');
          g.fillStyle = q;
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#fff4d4';
          g.beginPath();
          g.ellipse(w / 2, 120, 120, 56, -0.12, 0, 7);
          g.fill();
          g.fillStyle = '#b8271c';
          g.font = F(66);
          g.textAlign = 'center';
          g.fillText('辣 脆 片', w / 2, 144);
          for (let i = 0; i < 13; i++) {
            g.save();
            g.translate(R(250, 50), R(330, 215));
            g.rotate(R(6));
            g.fillStyle = '#f7c95c';
            g.beginPath();
            g.ellipse(0, 0, 34, 20, 0, 0, 7);
            g.fill();
            g.strokeStyle = '#c9822b';
            g.lineWidth = 3;
            g.stroke();
            g.restore();
          }
          g.fillStyle = 'rgba(255,255,255,.5)';
          g.fillRect(0, 0, w, 20);
          g.fillRect(0, h - 20, w, 20);
        }),
        g = new T.BoxGeometry(0.28, 0.36, 0.02, 14, 16, 1),
        p = g.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const u = p.getX(k) / 0.14,
          v = p.getY(k) / 0.18,
          b = (1 - u ** 4) * (1 - Math.abs(v) ** 5);
        p.setZ(k, Math.sign(p.getZ(k)) * (0.004 + 0.062 * b) + Math.sin(u * 9 + v * 4) * 0.004 * b);
        p.setX(k, p.getX(k) * (1 - 0.05 * (1 - v * v)));
      }
      g.computeVertexNormals();
      return M(g, P('#fff', { map: t, roughness: 0.22, metalness: 0.25 }));
    },
    kumquat() {
      const c = [],
        cs = ['#f0923a', '#f5c23b', '#e8604c', '#8fca5a', '#f7efe0'];
      for (let i = 0; i < 34; i++) {
        const y = -0.11 + Math.floor(i / 9) * 0.055,
          a = i * 2.4,
          r = 0.105 * Math.sqrt((i % 9) / 9);
        const o = G(
          M(sph(0.036, 9, 6), P(cs[i % 5], { roughness: 0.5 })),
          M(new T.TorusGeometry(0.036, 0.0045, 5, 14), P('#fffaf0', { roughness: 0.5 })),
        );
        o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        o.rotation.set(R(3), R(3), 0);
        c.push(o);
      }
      return G(
        ...c,
        lathe(
          [
            [0, -0.155],
            [0.1, -0.15],
            [0.15, -0.1],
            [0.15, 0.02],
            [0.11, 0.09],
            [0.035, 0.12],
            [0.03, 0.135],
            [0.07, 0.19],
            [0.075, 0.2],
          ],
          glass('#f4fbff', 0.26),
        ),
        M(new T.TorusGeometry(0.035, 0.011, 6, 20).rotateX(Math.PI / 2), P('#d43a2c'), 0, 0.127),
        M(
          new RB(0.15, 0.09, 0.008, 2, 0.003),
          P('#fff', { map: lab(256, 150, '#d43a2c', '#fff4d8', '金柑糖', 72) }),
          0,
          -0.02,
          0.152,
        ),
      );
    },
    malt() {
      return G(
        M(
          cyl(0.135, 0.135, 0.2, 36, true),
          P('#fff', { map: lab(900, 220, '#e3a92f', '#7a1f14', '麥 芽 糖', 120), roughness: 0.3, metalness: 0.3 }),
          0,
          -0.03,
        ),
        M(new T.TorusGeometry(0.135, 0.009, 6, 24).rotateX(Math.PI / 2), steel, 0, 0.07),
        M(new T.TorusGeometry(0.135, 0.009, 6, 24).rotateX(Math.PI / 2), steel, 0, -0.13),
        M(cyl(0.133, 0.133, 0.01, 30), steel, 0, -0.13),
        lathe(
          [
            [0, 0.13],
            [0.05, 0.12],
            [0.1, 0.085],
            [0.13, 0.06],
          ],
          P('#c9761a', { roughness: 0.06, transparent: true, opacity: 0.9 }),
        ),
        ...[-1, 1].map((e) =>
          tube(
            [
              [e * 0.01, 0.08, 0],
              [e * 0.05, 0.2, 0.02],
              [e * 0.09, 0.31, 0.03],
            ],
            0.008,
            P('#dcc08c', { roughness: 0.7 }),
            6,
            7,
          ),
        ),
      );
    },
    copter() {
      const g = new T.BoxGeometry(0.44, 0.012, 0.06, 24, 1, 4),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          t = x / 0.22,
          a = -t * 0.55,
          y = p.getY(i),
          z = p.getZ(i) * (0.75 + 0.4 * Math.abs(t));
        p.setXYZ(i, x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a));
      }
      g.computeVertexNormals();
      return G(
        M(
          g,
          P('#fff', {
            map: tex(256, 32, (c, w, h) => {
              c.fillStyle = '#d9b56c';
              c.fillRect(0, 0, w, h);
              for (let i = 0; i < 30; i++) {
                c.fillStyle = 'rgba(130,90,40,.2)';
                c.fillRect(0, R(h), w, 1);
              }
              c.fillStyle = '#d8432f';
              c.fillRect(0, 0, 34, h);
              c.fillRect(w - 34, 0, 34, h);
              c.fillStyle = '#2f7d62';
              c.fillRect(40, 0, 10, h);
              c.fillRect(w - 50, 0, 10, h);
            }),
            roughness: 0.5,
          }),
          0,
          0.16,
        ),
        M(cyl(0.0105, 0.0095, 0.34, 10), P('#cfa556', { roughness: 0.6 }), 0, -0.01),
        M(sph(0.017, 12, 9), P('#d8432f'), 0, 0.172),
      );
    },
    pinwheel() {
      const s = [],
        cs = ['#e8455a', '#f5c23b', '#3b9bd0', '#5cb85c'];
      for (let i = 0; i < 4; i++) {
        const N = 10,
          q = [],
          id = [];
        for (let a = 0; a <= N; a++)
          for (let b = 0; b <= N; b++) {
            const u = a / N,
              v = (b / N) * (1 - (a / N) * 0.98),
              x = 0.02 + 0.17 * u + 0.02 * v,
              y = 0.19 * v,
              z = 0.055 * Math.sin((v / (1 - u * 0.98 + 0.001)) * 3.1) * (0.3 + u) + 0.02;
            q.push(x, y, z);
          }
        for (let a = 0; a < N; a++)
          for (let b = 0; b < N; b++) {
            const k = a * (N + 1) + b;
            id.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2);
          }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(q, 3));
        g.setIndex(id);
        g.computeVertexNormals();
        const o = M(g, P(cs[i], { side: T.DoubleSide, roughness: 0.4 }));
        o.rotation.z = (i * Math.PI) / 2;
        s.push(o);
      }
      const w = G(...s, M(sph(0.02, 12, 9), P('#fff3d0'), 0, 0, 0.06));
      w.position.y = 0.12;
      return G(w, M(cyl(0.009, 0.009, 0.44, 8), P('#f4efe2'), 0, -0.1, -0.005));
    },
    gun() {
      const h = new T.Shape();
      [
        [-0.2, 0.06],
        [-0.19, 0.1],
        [0.06, 0.1],
        [0.08, 0.075],
        [0.2, 0.07],
        [0.2, 0.03],
        [0.06, 0.02],
        [0.04, -0.02],
        [-0.03, -0.03],
        [-0.055, -0.15],
        [-0.15, -0.15],
        [-0.125, -0.01],
        [-0.2, 0.02],
      ].forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x, y));
      const g = new T.ExtrudeGeometry(h, {
        depth: 0.045,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 3,
      }).translate(0, 0, -0.0225);
      return G(
        M(g, P('#38b36b', { roughness: 0.2, transparent: true, opacity: 0.86 })),
        lathe(
          [
            [0, 0.1],
            [0.03, 0.105],
            [0.075, 0.13],
            [0.08, 0.19],
            [0.06, 0.22],
            [0, 0.225],
          ],
          P('#ff8a2b', { roughness: 0.2 }),
        ),
        M(cyl(0.02, 0.026, 0.05, 14).rotateZ(Math.PI / 2), P('#ff8a2b'), 0.225, 0.05),
        M(new T.TorusGeometry(0.036, 0.008, 6, 16), P('#ff8a2b'), 0.0, -0.05),
        M(new RB(0.03, 0.05, 0.02, 2, 0.006), P('#ffd23f'), -0.02, -0.045),
      );
    },
    ball() {
      const t = tex(512, 256, (g, w, h) => {
        g.fillStyle = '#e2562c';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 7)
          for (let x = ((y / 7) % 2) * 3.5; x < w; x += 7) {
            g.fillStyle = 'rgba(80,14,0,.2)';
            g.beginPath();
            g.arc(x, y, 1.7, 0, 7);
            g.fill();
          }
        g.strokeStyle = '#ffe9c4';
        g.lineWidth = 6;
        for (const x of [64, 192, 320, 448]) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, h);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(0, h / 2);
        g.lineTo(w, h / 2);
        g.stroke();
        g.fillStyle = '#ffe9c4';
        g.font = F(30);
        g.textAlign = 'center';
        for (const x of [128, 384]) g.fillText('躲避球', x, h / 2 - 22);
      });
      return M(sph(0.17, 34, 24), P('#fff', { map: t, roughness: 0.5 }));
    },
    robot() {
      const f = tex(256, 256, (g, w) => {
          g.fillStyle = '#d8402f';
          g.fillRect(0, 0, w, w);
          g.strokeStyle = '#ffd23f';
          g.lineWidth = 8;
          g.strokeRect(14, 14, w - 28, w - 28);
          g.fillStyle = '#20242c';
          g.fillRect(44, 44, 168, 78);
          for (let i = 0; i < 3; i++) {
            g.fillStyle = ['#ffd23f', '#6fd08c', '#66b8ea'][i];
            g.beginPath();
            g.arc(76 + i * 52, 83, 20, 0, 7);
            g.fill();
            g.fillStyle = '#20242c';
            g.fillRect(74 + i * 52, 68, 4, 16);
          }
          for (let i = 0; i < 5; i++) {
            g.fillStyle = i % 2 ? '#fff' : '#ffd23f';
            g.fillRect(46 + i * 34, 152, 26, 56);
          }
        }),
        r = P('#d8402f', { metalness: 0.35, roughness: 0.28 }),
        b = P('#2f6fb0', { metalness: 0.35, roughness: 0.28 }),
        y = P('#ffd23f', { roughness: 0.3 }),
        s = [
          M(new RB(0.2, 0.18, 0.13, 3, 0.012), [r, r, r, r, P('#fff', { map: f, roughness: 0.3 }), r]),
          M(new RB(0.13, 0.11, 0.11, 3, 0.014), b, 0, 0.16),
          M(new RB(0.09, 0.035, 0.01, 2, 0.004), y, 0, 0.168, 0.058),
          M(cyl(0.007, 0.007, 0.07, 6), steel, 0, 0.24),
          M(sph(0.014, 10, 8), r, 0, 0.28),
          M(cyl(0.016, 0.016, 0.06, 10), steel, 0.0, 0.09),
        ];
      for (const e of [-1, 1])
        s.push(
          M(cyl(0.024, 0.024, 0.03, 14).rotateZ(Math.PI / 2), steel, e * 0.115, 0.05),
          M(new RB(0.04, 0.15, 0.05, 2, 0.01), b, e * 0.14, -0.02),
          M(new T.TorusGeometry(0.022, 0.009, 6, 14, 4.4), y, e * 0.14, -0.115),
          M(new RB(0.065, 0.12, 0.07, 2, 0.01), b, e * 0.05, -0.15),
          M(new RB(0.08, 0.035, 0.12, 2, 0.01), r, e * 0.05, -0.215, 0.015),
          M(cyl(0.02, 0.02, 0.012, 12).rotateZ(Math.PI / 2), y, e * 0.07, 0.165),
        );
      return G(...s);
    },
    balloon() {
      return G(
        lathe(
          [
            [0, 0.3],
            [0.07, 0.292],
            [0.14, 0.24],
            [0.165, 0.15],
            [0.14, 0.05],
            [0.075, -0.03],
            [0.02, -0.07],
            [0.014, -0.08],
            [0.026, -0.1],
          ],
          P('#e2382f', { roughness: 0.12, transparent: true, opacity: 0.93 }),
        ),
        tube(
          [
            [0, -0.09, 0],
            [0.02, -0.17, 0.01],
            [-0.015, -0.25, 0],
            [0, -0.33, 0],
          ],
          0.0035,
          P('#f5f0e4'),
          16,
          5,
        ),
        M(new RB(0.07, 0.05, 0.07, 2, 0.012), P('#f2c23b'), 0, -0.35),
      );
    },
    fish() {
      const f = new T.Shape();
      f.moveTo(0.07, 0);
      f.quadraticCurveTo(0.02, 0.05, -0.035, 0.012);
      f.quadraticCurveTo(-0.08, 0.055, -0.11, 0.04);
      f.quadraticCurveTo(-0.085, 0, -0.11, -0.04);
      f.quadraticCurveTo(-0.08, -0.05, -0.035, -0.012);
      f.quadraticCurveTo(0.02, -0.05, 0.07, 0);
      const fg = new T.ExtrudeGeometry(f, {
          depth: 0.012,
          bevelThickness: 0.012,
          bevelSize: 0.006,
          bevelSegments: 3,
        }).translate(0, 0, -0.006),
        k = [
          ['#f0622a', 0.02, -0.03, 0.03, 0.5],
          ['#f7f1e6', -0.03, 0.03, -0.03, 2.6],
        ].map(([c, x, y, z, r]) => {
          const o = M(fg, P(c, { roughness: 0.2 }), x, y, z);
          o.rotation.y = r;
          o.scale.setScalar(0.95);
          return o;
        });
      return G(
        ...k,
        lathe(
          [
            [0, -0.17],
            [0.09, -0.16],
            [0.145, -0.08],
            [0.14, 0.03],
            [0.12, 0.05],
            [0, 0.05],
          ],
          glass('#7fd0ea', 0.38),
        ),
        lathe(
          [
            [0, -0.175],
            [0.095, -0.165],
            [0.152, -0.08],
            [0.145, 0.05],
            [0.09, 0.12],
            [0.02, 0.155],
            [0.02, 0.165],
            [0.06, 0.21],
          ],
          glass('#f2fbff', 0.22),
        ),
        M(new T.TorusGeometry(0.024, 0.01, 6, 18).rotateX(Math.PI / 2), P('#d43a2c'), 0, 0.16),
        tube(
          [
            [0.02, 0.16, 0],
            [0.08, 0.25, 0],
            [0, 0.32, 0],
            [-0.08, 0.25, 0],
            [-0.02, 0.16, 0],
          ],
          0.006,
          P('#d43a2c'),
          26,
          6,
        ),
      );
    },
    pig() {
      const w = P('#fbf3ea', { roughness: 0.12 }),
        k = P('#f0a3a8', { roughness: 0.14 }),
        t = tex(512, 256, (g, W, H) => {
          g.fillStyle = '#fbf0e8';
          g.fillRect(0, 0, W, H);
          for (let i = 0; i < 8; i++) {
            const x = i * 64 + 32,
              y = 110 + (i % 2) * 46;
            for (let j = 0; j < 5; j++) {
              g.fillStyle = i % 2 ? '#d8483c' : '#3f76b5';
              g.beginPath();
              g.arc(x + Math.cos(j * 1.257) * 13, y + Math.sin(j * 1.257) * 13, 9, 0, 7);
              g.fill();
            }
            g.fillStyle = '#f0b83f';
            g.beginPath();
            g.arc(x, y, 7, 0, 7);
            g.fill();
          }
        }),
        b = M(sph(0.15, 30, 22), P('#fff', { map: t, roughness: 0.12 }));
      b.scale.set(1.2, 0.95, 1);
      const s = [
        b,
        M(cyl(0.045, 0.052, 0.05, 18).rotateZ(Math.PI / 2), k, 0.19, 0.0),
        M(new RB(0.06, 0.012, 0.018, 2, 0.004), P('#3a2a26'), -0.02, 0.143),
      ];
      for (const e of [-1, 1]) {
        s.push(
          M(sph(0.012, 8, 6), P('#2a1d1a'), 0.217, 0.005, e * 0.017),
          M(sph(0.014, 10, 8), P('#20181a'), 0.145, 0.06, e * 0.068),
        );
        const c = M(new T.ConeGeometry(0.04, 0.075, 12), k, 0.09, 0.145, e * 0.07);
        c.rotation.set(e * 0.4, 0, -0.3);
        s.push(c);
        for (const x of [-0.09, 0.09]) s.push(M(cyl(0.032, 0.028, 0.07, 12), w, x, -0.14, e * 0.075));
      }
      s.push(
        tube(
          [
            [-0.175, 0.02, 0],
            [-0.215, 0.05, 0.015],
            [-0.2, 0.075, -0.012],
            [-0.228, 0.085, 0],
          ],
          0.008,
          k,
          18,
          6,
        ),
      );
      return G(...s);
    },
    corn() {
      const g = new T.CylinderGeometry(1, 1, 1, 64, 54, true),
        p = g.attributes.position,
        c = [],
        A = new T.Color('#f3b92c'),
        B = new T.Color('#7a3d12'),
        C = new T.Color('#fbd968'),
        q = new T.Color();
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + 0.5,
          a = Math.atan2(p.getZ(i), p.getX(i)),
          r = 0.07 * Math.sin(Math.min(1, (1 - y) * 3.2 + 0.12) * 1.57) * (0.88 + 0.12 * Math.sin(y * 3)),
          k =
            Math.max(0, Math.sin(a * 6)) ** 0.4 *
            Math.max(0, Math.sin(y * 58 + (Math.floor(a / 1.047 + 9) % 2) * 1.5)) ** 0.4,
          f = r * (0.86 + 0.17 * k);
        p.setXYZ(i, Math.cos(a) * f, y * 0.36 - 0.12, Math.sin(a) * f);
        const br = Math.max(0, Math.sin(a * 2 + y * 7) * Math.sin(y * 17 + a)) ** 1.6;
        q.copy(A)
          .lerp(C, k * 0.6)
          .lerp(B, Math.min(0.85, br * 1.1) * (0.4 + k * 0.6));
        c.push(q.r, q.g, q.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.computeVertexNormals();
      return G(
        M(g, P('#fff', { vertexColors: true, roughness: 0.28 })),
        M(sph(0.03, 10, 8), P('#e6b040'), 0, 0.235),
        M(cyl(0.012, 0.01, 0.2, 8), P('#d9b980', { roughness: 0.7 }), 0, -0.21),
        M(sph(0.05, 14, 8), P('#dcd6a0'), 0, -0.12),
      );
    },
    cotton() {
      const s = [M(cyl(0.011, 0.009, 0.34, 8), P('#f4efe2'), 0, -0.15)],
        cs = ['#f9b7d0', '#fbc9dc', '#f7a8c6', '#c9dcf6'];
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          y = 0.02 + i * 0.0165,
          r = 0.075 * Math.sin(((i + 1) / 14) * 3.1),
          g = sph(0.095 - 0.012 * (i % 3), 16, 12),
          p = g.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const x = p.getX(k),
            Y = p.getY(k),
            z = p.getZ(k),
            f = 1 + 0.07 * Math.sin(x * 70 + i) * Math.sin(Y * 62) * Math.cos(z * 66);
          p.setXYZ(k, x * f, Y * f, z * f);
        }
        g.computeVertexNormals();
        s.push(M(g, P(cs[i % 4], { roughness: 1 }), Math.cos(a) * r, y, Math.sin(a) * r));
      }
      return G(...s);
    },
    bowl() {
      const o = [
          [0, -0.075],
          [0.055, -0.075],
          [0.06, -0.06],
          [0.09, -0.045],
          [0.14, 0.0],
          [0.165, 0.06],
          [0.168, 0.075],
        ],
        i = o.map(([x, y]) => [Math.max(0, x - 0.008), y + 0.01]).slice(3);
      return G(
        lathe(o, P('#fbf8f0', { roughness: 0.08 })),
        lathe([[0, -0.045], ...i], P('#fdfbf5', { roughness: 0.08, side: T.DoubleSide })),
        ...[
          [0.152, 0.02, '#c8382c', 0.0045],
          [0.168, 0.074, '#2f5f9e', 0.005],
          [0.114, -0.022, '#2f5f9e', 0.0028],
        ].map(([r, y, c, t]) =>
          M(new T.TorusGeometry(r, t, 6, 29).rotateX(Math.PI / 2), P(c, { roughness: 0.1 }), 0, y),
        ),
        ...Array.from({ length: 6 }, (_, k) => {
          const a = k * 1.047,
            x = G(
              ...[0, 1, 2, 3, 4].map((j) =>
                M(
                  sph(0.0095, 8, 6),
                  P(j ? '#c8382c' : '#efb43a', { roughness: 0.1 }),
                  j ? Math.cos(j * 1.57) * 0.012 : 0,
                  j ? Math.sin(j * 1.57) * 0.012 : 0,
                  0,
                ),
              ),
            );
          x.position.set(Math.cos(a) * 0.163, 0.048, Math.sin(a) * 0.163);
          x.rotation.y = -a + 1.57;
          return x;
        }),
      );
    },
    kettle() {
      const m = P('#cdd2d5', { metalness: 0.85, roughness: 0.26 });
      return G(
        lathe(
          [
            [0, -0.14],
            [0.12, -0.14],
            [0.155, -0.12],
            [0.165, -0.05],
            [0.15, 0.03],
            [0.1, 0.08],
            [0.075, 0.09],
          ],
          m,
        ),
        lathe(
          [
            [0, 0.13],
            [0.03, 0.125],
            [0.078, 0.1],
            [0.082, 0.088],
            [0, 0.088],
          ],
          m,
        ),
        M(sph(0.02, 12, 9), P('#23242a'), 0, 0.145),
        tube(
          [
            [0.13, -0.05, 0],
            [0.2, -0.02, 0],
            [0.225, 0.05, 0],
            [0.255, 0.085, 0],
          ],
          0.021,
          m,
          20,
          10,
        ),
        tube(
          [
            [-0.1, 0.075, 0],
            [-0.12, 0.19, 0],
            [0, 0.255, 0],
            [0.12, 0.19, 0],
            [0.1, 0.075, 0],
          ],
          0.0085,
          m,
          30,
          7,
        ),
        tube(
          [
            [-0.055, 0.243, 0],
            [0, 0.256, 0],
            [0.055, 0.243, 0],
          ],
          0.0155,
          P('#8a5a34', { roughness: 0.5 }),
          10,
          8,
        ),
      );
    },
    duster() {
      const s = [
          M(cyl(0.0095, 0.0095, 0.3, 8), P('#c99b57', { roughness: 0.5 }), 0, -0.21),
          M(new T.TorusGeometry(0.012, 0.006, 6, 14).rotateX(Math.PI / 2), P('#c8382c'), 0, -0.05),
        ],
        g = sph(1, 7, 5),
        cs = ['#7a3b1c', '#9c5526', '#5c2a16', '#b56d33', '#3a2018'];
      for (let i = 0; i < 64; i++) {
        const t = i / 64,
          a = i * 2.4,
          o = M(g, P(cs[i % 5], { roughness: 0.75 }), Math.cos(a) * 0.032, -0.04 + t * 0.3, Math.sin(a) * 0.032);
        o.scale.set(0.016, 0.062, 0.007);
        o.rotation.set(0, -a, 0);
        o.rotateZ(-0.62 - R(0.35));
        o.translateY(0.034);
        s.push(o);
      }
      return G(...s);
    },
    stool() {
      const m = P('#dc3529', { roughness: 0.3 }),
        s = [M(new RB(0.3, 0.03, 0.3, 3, 0.012), m, 0, 0.165)];
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          const l = M(new T.CylinderGeometry(0.021, 0.027, 0.34, 4), m, x * 0.135, 0, z * 0.135);
          l.rotation.set(-z * 0.07, Math.PI / 4, x * 0.07);
          s.push(l);
        }
      for (const e of [-1, 1])
        s.push(
          M(new RB(0.27, 0.04, 0.014, 2, 0.004), m, 0, 0.125, e * 0.14),
          M(new RB(0.014, 0.04, 0.27, 2, 0.004), m, e * 0.14, 0.125, 0),
          M(new RB(0.28, 0.026, 0.014, 2, 0.004), m, 0, -0.05, e * 0.148),
          M(new RB(0.014, 0.026, 0.28, 2, 0.004), m, e * 0.148, -0.05, 0),
        );
      s.push(M(new T.TorusGeometry(0.03, 0.006, 6, 20).rotateX(Math.PI / 2), P('#b3261c'), 0, 0.181));
      return G(...s);
    },
    fan() {
      const h = new T.Shape(),
        n = 40;
      for (let i = 0; i <= n; i++) {
        const a = -1.05 + (i / n) * (Math.PI * 2 - 1.04),
          r = 0.17 * (1 + 0.05 * Math.cos(a * 2));
        h[i ? 'lineTo' : 'moveTo'](Math.sin(a + Math.PI) * r * 1.08 * -1, -Math.cos(a + Math.PI) * r);
      }
      const t = tex(256, 256, (g, w) => {
          g.fillStyle = '#d8bd83';
          g.fillRect(0, 0, w, w);
          for (let i = 0; i < 70; i++) {
            const a = -2.6 + (i / 70) * 5.2 - 1.57;
            g.strokeStyle = i % 2 ? 'rgba(138,100,48,.5)' : 'rgba(250,232,186,.55)';
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(128, 232);
            g.lineTo(128 + Math.cos(a) * 280, 232 + Math.sin(a) * 280);
            g.stroke();
          }
          g.fillStyle = '#b8352a';
          g.font = F(74);
          g.textAlign = 'center';
          g.fillText('涼', 128, 150);
        }),
        g = new T.CircleGeometry(0.17, 40),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.12, p.getY(i), Math.sin(p.getX(i) * 30) * 0.006);
      g.computeVertexNormals();
      const rim = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * 6.283;
        rim.push([Math.cos(a) * 0.19, Math.sin(a) * 0.17, 0]);
      }
      return G(
        M(g, P('#fff', { map: t, roughness: 0.8, side: T.DoubleSide }), 0, 0.08),
        (() => {
          const o = tube(rim, 0.007, P('#a0733a', { roughness: 0.7 }), 50, 6);
          o.position.y = 0.08;
          return o;
        })(),
        M(cyl(0.013, 0.016, 0.22, 10), P('#b5803f', { roughness: 0.6 }), 0, -0.17),
      );
    },
    abacus() {
      const w = P('#7a4626', { roughness: 0.35 }),
        b = [P('#2e1c14', { roughness: 0.2 }), P('#8a3324', { roughness: 0.2 })],
        s = [
          M(new RB(0.46, 0.028, 0.035, 2, 0.006), w, 0, 0.12),
          M(new RB(0.46, 0.028, 0.035, 2, 0.006), w, 0, -0.12),
          M(new RB(0.028, 0.26, 0.035, 2, 0.006), w, -0.22, 0),
          M(new RB(0.028, 0.26, 0.035, 2, 0.006), w, 0.22, 0),
          M(new RB(0.42, 0.014, 0.028, 2, 0.004), w, 0, 0.05),
        ],
        g = (() => {
          const q = sph(0.021, 9, 5);
          q.scale(1, 0.58, 1);
          return q;
        })();
      for (let i = 0; i < 9; i++) {
        const x = -0.18 + i * 0.045;
        s.push(M(cyl(0.003, 0.003, 0.24, 5), P('#cfae72'), x, 0));
        const u = (i * 7) % 5;
        s.push(M(g, b[1], x, 0.07 + (i % 2) * 0.024));
        for (let k = 0; k < 4; k++) s.push(M(g, b[0], x, -0.092 + k * 0.0255 + (k >= u ? 0.026 : 0)));
      }
      return G(...s);
    },
    tin() {
      const t = tex(512, 360, (g, w, h) => {
          g.fillStyle = '#1f4f7f';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#e7c15a';
          g.lineWidth = 9;
          g.strokeRect(18, 18, w - 36, h - 36);
          g.lineWidth = 3;
          g.strokeRect(32, 32, w - 64, h - 64);
          g.fillStyle = '#f6ead0';
          g.beginPath();
          g.ellipse(w / 2, h / 2, 166, 104, 0, 0, 7);
          g.fill();
          g.fillStyle = '#b3261e';
          g.font = F(86);
          g.textAlign = 'center';
          g.fillText('喜 餅', w / 2, h / 2 + 30);
          for (const x of [70, w - 70])
            for (const y of [70, h - 70])
              for (let j = 0; j < 6; j++) {
                g.fillStyle = '#e0604c';
                g.beginPath();
                g.arc(x + Math.cos(j * 1.047) * 17, y + Math.sin(j * 1.047) * 17, 11, 0, 7);
                g.fill();
              }
        }),
        b = P('#1f4f7f', { metalness: 0.4, roughness: 0.28 }),
        y = P('#d9b04e', { metalness: 0.6, roughness: 0.28 }),
        f = P('#fff', { map: t, metalness: 0.25, roughness: 0.3 });
      return G(
        M(new RB(0.38, 0.11, 0.27, 4, 0.03), b, 0, -0.03),
        M(new RB(0.394, 0.045, 0.284, 4, 0.02), [y, y, f, y, y, y], 0, 0.04),
      );
    },
  };

  // 沒有貼圖的零件併成一件：顏色、粗糙度、金屬感寫進頂點，整件只要畫一次
  const plain = {},
    blend = (env, side) =>
      (plain[env + '|' + side] ??= (() => {
        const m = new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: 1,
          metalness: 1,
          envMapIntensity: env,
          side,
        });
        m.onBeforeCompile = (z) => {
          z.vertexShader = z.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec2 rm;varying vec2 vRM;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM=rm;');
          z.fragmentShader = z.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec2 vRM;')
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRM.x;')
            .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRM.y;');
        };
        return m;
      })());
  // 透明、發光的零件：看起來一樣就當同一種（例如彈珠汽水的一顆顆氣泡）
  const alike = (m) =>
    'k' +
    [
      m.type,
      m.color.getHex(),
      m.emissive?.getHex(),
      m.emissiveIntensity,
      m.emissiveMap?.uuid,
      m.opacity,
      m.transparent,
      m.roughness,
      m.metalness,
      m.envMapIntensity,
      m.side,
      m.depthWrite,
      m.blending,
      m.vertexColors,
    ];
  // 同材質的零件合併成一塊，減少繪製次數
  function bake(root, scale, keep) {
    root.updateMatrixWorld(true);
    const bins = {},
      out = new T.Group(),
      V = new T.Vector3();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const ms = [].concat(o.material),
        g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld),
        grs =
          g.groups.length && ms.length > 1
            ? g.groups
            : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }],
        flip = o.matrixWorld.determinant() < 0;
      for (const r of grs) {
        const m = ms[r.materialIndex] || ms[0],
          k = m.map
            ? m.uuid
            : m.transparent || (m.emissive && m.emissive.getHex())
              ? alike(m)
              : m.isMeshStandardMaterial
                ? 'v' + m.envMapIntensity + '|' + m.side
                : 'w' + m.side,
          b = (bins[k] ??= { m, p: [], n: [], u: [], c: [], r: [] }),
          A = g.attributes;
        for (let i = r.start; i < r.start + Math.min(r.count, A.position.count - r.start); i++) {
          const j = flip ? i - ((i - r.start) % 3) + [0, 2, 1][(i - r.start) % 3] : i;
          b.p.push(A.position.getX(j) * scale, A.position.getY(j) * scale, A.position.getZ(j) * scale);
          b.n.push(A.normal.getX(j), A.normal.getY(j), A.normal.getZ(j));
          b.u.push(A.uv ? A.uv.getX(j) : 0, A.uv ? A.uv.getY(j) : 0);
          const c = A.color ? [A.color.getX(j), A.color.getY(j), A.color.getZ(j)] : [1, 1, 1];
          if (/^[vw]/.test(k)) b.c.push(c[0] * m.color.r, c[1] * m.color.g, c[2] * m.color.b);
          if (k[0] == 'v') b.r.push(m.roughness, m.metalness);
        }
      }
    });
    const box = new T.Box3();
    for (const k in bins) {
      const b = bins[k],
        g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      let m = b.m;
      if (b.c.length) {
        g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
        if (b.r.length) {
          g.setAttribute('rm', new T.Float32BufferAttribute(b.r, 2));
          m = blend(m.envMapIntensity, m.side);
        } else {
          m = m.clone();
          m.color.set('#fff');
          m.vertexColors = true;
        }
      }
      g.computeBoundingBox();
      box.union(g.boundingBox);
      const o = new T.Mesh(g, m);
      o.castShadow = !m.transparent;
      o.receiveShadow = !m.transparent;
      out.add(o);
    }
    const c = box.getCenter(V.clone()),
      d = box.getSize(new T.Vector3());
    if (!keep) for (const o of out.children) o.geometry.translate(-c.x, -c.y, -c.z);
    out.userData.size = [d.x, d.y, d.z];
    return out;
  }

  return { goods, bake };
})();
const look = {};
for (const id in KINDS) {
  const k = KINDS[id],
    p = bake(goods[id](), k.sc);
  look[id] = () => {
    const g = p.clone();
    g.userData.keep = 1;
    return g;
  };
  k.box = p.userData.size.map((v) => Math.max(0.05, v * 0.92));
}
