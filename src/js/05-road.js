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
for (const s of [-1, 1]) {
  const a = s < 0 ? [-7.38, -7.2] : [7.2, 7.38];
  strip(a, [0.16, 0.16], mat('#fff', { map: kerb }), 2, -177, 187);
  strip(s < 0 ? [-7.2, -7.199] : [7.199, 7.2], s < 0 ? [0.16, 0] : [0, 0.16], mat('#fff', { map: kerb }), 2, -177, 187);
  strip(s < 0 ? [-12.4, -7.38] : [7.38, 12.4], [0.16, 0.16], mat('#b5aca5', { map: pave }), 3, -177, 187);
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
