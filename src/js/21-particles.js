// 水花、糖果、花瓣、揚沙、胎痕
const M4 = new T.Matrix4(),
  E = new T.Euler(),
  ONE = new T.Vector3(1, 1, 1),
  inst = (g, m, n) => {
    const o = new T.InstancedMesh(g, m, n);
    o.frustumCulled = false;
    scene.add(o);
    return o;
  };
const DN = 230,
  drops = inst(new T.SphereGeometry(0.05, 7, 5), mat('#fff', { roughness: 0.4 }), DN),
  dp = Array.from({ length: DN }, (_, i) => {
    drops.setColorAt(i, new T.Color('#fff'));
    return { p: new T.Vector3(0, -999, 0), v: new T.Vector3() };
  });
let dn = 0;
const pc = new T.Color();
function burst(p, cs, n, k, b, sea) {
  for (let i = 0; i < n; i++) {
    const j = dn++ % DN,
      d = dp[j];
    d.sea = sea;
    d.p.copy(p);
    d.v.set((b ? b.x : 0) + R(k, -k), R(k * 1.5, k * 0.4), (b ? b.z * 0.8 : -S.v * 0.55) + R(k, -k));
    drops.setColorAt(j, pc.set(cs[i % cs.length]));
  }
  drops.instanceColor.needsUpdate = true;
}
function splash(p) {
  burst(v3.set(p.x, SEA, p.z).clone(), ['#fff'], 14, 2.6, { x: 0, z: 0 }, 1);
}
function candy(p, v) {
  burst(p, CANDY, 30, 3, v);
}
const LN = MOB ? 5 : 12,
  leaves = inst(new T.PlaneGeometry(0.15, 0.09), new T.MeshLambertMaterial({ side: T.DoubleSide }), LN),
  lp = Array.from({ length: LN }, (_, i) => {
    leaves.setColorAt(i, new T.Color(['#ffb3cf', '#ffffff', '#ffd84d'][i % 3]));
    return [R(9, -9), R(7), R(4, -24), R(9)];
  });
const PN = 90,
  puffs = inst(new T.IcosahedronGeometry(1, 1), mat('#fff', { transparent: true, opacity: 0.62, roughness: 1 }), PN),
  pp = Array.from({ length: PN }, () => ({ p: new T.Vector3(0, -999, 0), t: 9, x: 0 }));
const KN = 500,
  marks = inst(new T.PlaneGeometry(0.13, 0.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff' }), KN);
marks.count = 0;
for (let i = 0; i < KN; i++) marks.setColorAt(i, new T.Color('#b8a078'));
let pn = 0,
  sk = 0;
function dust(dt) {
  lp.forEach((l, i) => {
    l[0] += 1.2 * dt;
    l[1] += (Math.sin(S.t * 2 + l[3]) * 0.8 - 0.5) * dt;
    l[2] += (S.mode == 'run' ? S.v : 0.4) * dt;
    l[3] += dt * 4;
    if (l[0] > 9) l[0] -= 18;
    if (l[1] < 0) l[1] += 7;
    if (l[2] > 4) l[2] -= 28;
    leaves.setMatrixAt(
      i,
      M4.compose(
        v3.set(cam.position.x + l[0], cam.position.y - 2.6 + l[1], cam.position.z + l[2]),
        q4.setFromEuler(E.set(l[3], l[3] * 0.7, l[3] * 0.4)),
        ONE,
      ),
    );
  });
  leaves.instanceMatrix.needsUpdate = true;
  pp.forEach((d, i) => {
    d.t += dt;
    d.p.y += dt * 0.8;
    d.p.x += d.x * dt;
    const k = d.t < 0.9 ? Math.sin(Math.PI * Math.min(1, d.t / 0.9 + 0.12)) * 0.5 * (d.k || 1) : 0;
    puffs.setMatrixAt(i, M4.makeScale(k, k, k).setPosition(d.p));
  });
  puffs.instanceMatrix.needsUpdate = true;
  dp.forEach((d, i) => {
    d.v.y -= G * dt;
    d.p.addScaledVector(d.v, dt);
    if (d.sea) {
      if (d.p.y < SEA - 0.3) d.p.y = -999;
    } else if (d.p.y > -900) {
      const g = gy(d.p.x, -d.p.z) + 0.06;
      if (d.p.y < g) {
        d.p.y = g;
        d.v.y = Math.abs(d.v.y) * 0.45;
        d.v.x *= 0.97;
        d.v.z *= 0.985;
      }
    }
    drops.setMatrixAt(i, M4.makeTranslation(d.p.x, d.p.y, d.p.z));
  });
  drops.instanceMatrix.needsUpdate = true;
}
function puff(x, y, z, c = '#dcc9a2', k = 1) {
  pp[pn % PN].k = k;
  puffs.setColorAt(pn % PN, pc.set(c));
  puffs.instanceColor.needsUpdate = true;
  const d = pp[pn++ % PN];
  d.p.set(x + R(0.2, -0.2), y + 0.15, z);
  d.t = 0;
  d.x = R(1, -1);
}
function skid() {
  if (++sk % 3) return;
  for (const w of tyres) {
    w.getWorldPosition(v3);
    const y = gy(v3.x, -v3.z);
    if (marks.count < KN) {
      marks.setColorAt(marks.count, pc.set('#b8a078'));
      marks.instanceColor.needsUpdate = true;
      marks.setMatrixAt(
        marks.count++,
        new T.Matrix4().compose(new T.Vector3(v3.x, y + 0.03, v3.z), q4.setFromEuler(E.set(-slope(S.s), 0, 0)), ONE),
      );
      marks.instanceMatrix.needsUpdate = true;
    }
    if (S.spin || sk % 2) puff(v3.x, y, v3.z);
  }
}
