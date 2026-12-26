/* ---------- 路面與山坡 ---------- */
function strip(xs, ys, m, rep, s0, s1, sh = true) {
  const p = [],
    u = [],
    id = [],
    n = xs.length,
    N = Math.round(s1 - s0);
  for (let i = 0; i <= N; i++)
    xs.forEach((x, j) => {
      const s = s0 + i;
      p.push(x, height(s) + (inJ(s) ? 0 : ys[j]), -s);
      u.push(j / (n - 1), s / rep);
      if (i < N && j < n - 1) {
        const a = i * n + j;
        id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(id);
  g.computeVertexNormals();
  const o = new T.Mesh(g, m);
  o.receiveShadow = sh;
  scene.add(o);
}
const asphalt = tex(
  1024,
  1024,
  (g, w) => {
    g.fillStyle = '#85868b';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 60000; i++) {
      const v = R() < 0.5 ? R(150, 120) : R(95, 60);
      g.fillStyle = `rgba(${v},${v},${v + 3},${R(0.45)})`;
      g.fillRect(R(w), R(w), R(2.4, 1), R(2.4, 1));
    }
    for (const x of [160, 394, 630, 864])
      for (const d of [-1, 1]) {
        const q = g.createLinearGradient(x + d * 54 - 34, 0, x + d * 54 + 34, 0);
        q.addColorStop(0, 'rgba(40,40,46,0)');
        q.addColorStop(0.5, 'rgba(40,40,46,.2)');
        q.addColorStop(1, 'rgba(40,40,46,0)');
        g.fillStyle = q;
        g.fillRect(x + d * 54 - 34, 0, 68, w);
      }
    g.strokeStyle = 'rgba(38,38,42,.6)';
    g.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      let x = R(w),
        y = R(w);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 14; k++) g.lineTo((x += R(26, -26)), (y += R(30)));
      g.stroke();
    }
    const line = (x, b, c) => {
      g.fillStyle = c;
      g.fillRect(x, 0, b, w);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = 'rgba(112,113,118,.75)';
        g.fillRect(x + R(b, -1), R(w), R(3, 1), R(5, 1));
      }
    };
    for (const x of [277, 507, 737]) {
      g.save();
      g.beginPath();
      g.rect(0, 0, w, 430);
      g.clip();
      line(x, 10, '#dcd8cc');
      g.restore();
    }
    line(40, 10, '#d3cfc4');
    line(974, 10, '#d3cfc4');
  },
  true,
);
const sideT = tex(
  512,
  512,
  (g, w) => {
    g.fillStyle = '#828388';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 16000; i++) {
      const v = R() < 0.5 ? R(155, 130) : R(100, 70);
      g.fillStyle = `rgba(${v},${v},${v + 3},${R(0.4)})`;
      g.fillRect(R(w), R(w), 2, 2);
    }
  },
  true,
);
strip(
  [-ROAD, ROAD],
  [0, 0],
  mat('#a9aaad', { map: asphalt, bumpMap: MOB ? null : asphalt, bumpScale: 1.4, roughness: 0.88 }),
  10,
  -177,
  187,
);
const kerb = tex(
  64,
  64,
  (g) => {
    g.fillStyle = '#cfc9be';
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#a9857a';
    g.fillRect(0, 0, 64, 32);
  },
  true,
);
const pave = tex(
  128,
  128,
  (g) => {
    g.fillStyle = '#94695d';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#775349';
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.strokeRect(i * 32, 0, 32, 128);
      g.strokeRect(0, i * 32, 128, 32);
    }
  },
  true,
);
// 老街：石板收邊、水溝蓋、一階一階往下的石階
const slabT = tex(
  256,
  256,
  (g, w) => {
    g.fillStyle = '#5f5a52';
    g.fillRect(0, 0, w, w);
    for (let y = 0; y < 4; y++)
      for (let x = -1; x < 3; x++) {
        const v = R(178, 138) | 0,
          x0 = x * 96 + (y % 2) * 46;
        g.fillStyle = `rgb(${v},${v - 7},${v - 18})`;
        g.fillRect(x0 + 2, y * 64 + 2, 92, 60);
        g.fillStyle = 'rgba(255,250,235,.16)';
        g.fillRect(x0 + 2, y * 64 + 2, 92, 3);
      }
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '50,48,40'},${R(0.2)})`;
      g.fillRect(R(w), R(w), 2, 2);
    }
  },
  true,
);
const slabM = mat('#fff', { map: slabT, roughness: 0.92 }),
  stairM = mat('#fff', { map: slabT, roughness: 0.92, vertexColors: true }),
  kerbM = mat('#fff', { map: kerb }),
  paveM = mat('#b5aca5', { map: pave }),
  drainM = mat('#fff', {
    roughness: 0.6,
    map: tex(
      64,
      64,
      (g) => {
        g.fillStyle = '#77736b';
        g.fillRect(0, 0, 64, 64);
        g.fillStyle = '#23211f';
        for (let y = 4; y < 64; y += 12) g.fillRect(8, y, 48, 6);
      },
      true,
    ),
  });
function stairs(x0, x1, s0, s1) {
  const d = 0.5, // 一階半公尺，和原本的斜面最多差 8 公分，車輪不會陷下去
    p = [],
    n = [],
    u = [],
    c = [],
    // k0、k1：前緣、後緣的明暗。每階靠裡面暗、邊緣亮，從上坡看下去才分得出階梯
    quad = (v, nx, ny, nz, uv, k0 = 0.8, k1 = 0.8) => {
      for (const k of [0, 1, 2, 1, 3, 2]) {
        p.push(...v[k]);
        n.push(nx, ny, nz);
        u.push(...uv[k]);
        const q = k < 2 ? k0 : k1;
        c.push(q, q, q);
      }
    },
    L = Math.min(x0, x1),
    M = Math.max(x0, x1),
    top = (s) => height(s + d / 2) + 0.16;
  for (let s = s0; s < s1 - 0.01; s += d) {
    const y = top(s),
      yn = s + d < s1 - 0.01 ? top(s + d) : height(s1) + 0.16,
      e = s + d;
    quad(
      [
        [L, y, -s],
        [M, y, -s],
        [L, y, -e],
        [M, y, -e],
      ],
      0,
      1,
      0,
      [
        [L / 3, s / 2],
        [M / 3, s / 2],
        [L / 3, e / 2],
        [M / 3, e / 2],
      ],
      0.42,
      1.12,
    );
    quad(
      [
        [L, y, -e],
        [M, y, -e],
        [L, yn, -e],
        [M, yn, -e],
      ],
      0,
      0,
      -1,
      [
        [L / 3, 0],
        [M / 3, 0],
        [L / 3, 0.08],
        [M / 3, 0.08],
      ],
    );
    // 靠馬路的側面
    const x = L > 0 ? L : M,
      sg = L > 0 ? -1 : 1,
      q = [
        [x, y, -s],
        [x, y, -e],
        [x, height(s) - 0.02, -s],
        [x, height(e) - 0.02, -e],
      ];
    if (sg > 0) q.reverse();
    quad(q, sg, 0, 0, [
      [s / 3, 0.1],
      [e / 3, 0.1],
      [s / 3, 0],
      [e / 3, 0],
    ]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const o = new T.Mesh(g, stairM);
  o.receiveShadow = true;
  scene.add(o);
}
for (const s of [-1, 1]) {
  const ab = (x, y) => (s < 0 ? [-y, -x] : [x, y]);
  for (const [s0, s1, town] of spans(-177, 187)) {
    if (town) {
      stairs(s * 7.2, s * 12.4, s0, s1);
      strip(ab(6.78, 7.21), [0.016, 0.016], slabM, 2, s0, s1);
      for (let q = s0 + 5; q < s1 - 3; q += 9) strip(ab(6.8, 7.18), [0.03, 0.03], drainM, 0.5, q, q + 1);
      continue;
    }
    strip(ab(7.2, 7.38), [0.16, 0.16], kerbM, 2, s0, s1);
    strip(s < 0 ? [-7.2, -7.199] : [7.199, 7.2], s < 0 ? [0.16, 0] : [0, 0.16], kerbM, 2, s0, s1);
    strip(ab(7.38, 12.4), [0.16, 0.16], paveM, 3, s0, s1);
  }
  const xs = [12.4, 19.2, 33.2, 63.2, 133.2],
    ys = [0.1, 1.5, 9, 22, 34];
  s < 0
    ? strip(xs.map((x) => -x).reverse(), [...ys].reverse(), mat('#8b9a6c'), 9, -177, 186)
    : strip(xs, ys, mat('#8b9a6c'), 9, -177, 186);
}

const sandT = tex(
  256,
  256,
  (g, w) => {
    g.fillStyle = '#cfb68a';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(${R() < 0.5 ? '255,250,225' : '150,122,84'},${R(0.22)})`;
      g.fillRect(R(w), R(w), 2, 2);
    }
    g.strokeStyle = 'rgba(176,150,112,.2)';
    g.lineWidth = 3;
    for (let y = 8; y < w; y += 22) {
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin((x / w) * Math.PI * 4 + y) * 4);
      g.stroke();
    }
  },
  true,
);
{
  const X = [-220, -130, -60, -30, -9, 0, 9, 30, 60, 130, 220],
    p = [],
    u = [],
    id = [],
    n = X.length;
  for (let i = 0; i <= 84; i++)
    for (let j = 0; j < n; j++) {
      const s = 184 + i,
        x = X[j];
      p.push(x, height(s) + side(x) - 0.02, -s);
      u.push(x / 7, s / 7);
      if (i < 84 && j < n - 1) {
        const a = i * n + j;
        id.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(id);
  g.computeVertexNormals();
  const o = new T.Mesh(g, mat('#fff', { map: sandT }));
  o.receiveShadow = true;
  scene.add(o);
}
