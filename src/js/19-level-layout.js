const FOLK = [
  { shirt: '#b98a9c', pants: '#5d5f72', hair: '#c9c6c2', bag: 1, bun: 1, h: 0.92, v: 0.9 },
  { shirt: '#dfe3e0', pants: '#3d4350', hair: '#2d2623', h: 1, v: 1.4 },
  { shirt: '#c98f7c', pants: '#6d5a6f', hair: '#3a2c22', long: 1, skirt: 1, h: 0.94, v: 1.3 },
  { shirt: '#f1efe8', pants: '#3f5678', hair: '#2d2623', pack: '#b5543f', cap: '#e3b63c', shorts: 1, h: 0.8, v: 1.6 },
  { shirt: '#7d8f7a', pants: '#6b6258', hair: '#8a8580', straw: 1, h: 0.96, v: 1 },
  { shirt: '#5f7f8f', pants: '#44608a', hair: '#1f1b1a', apron: '#8f4433', h: 0.97, v: 1.2 },
  { shirt: '#d6b45e', pants: '#4b4a52', hair: '#5a4636', long: 1, h: 0.9, v: 1.3 },
  { shirt: '#8d7f9c', pants: '#55586a', hair: '#c9c6c2', bucket: '#c9bfa6', h: 0.95, v: 0.9 },
];
let folkBag = [];
const SIDE = { cones: 1, fence: 1, boxes: 1, pots: 1, chair: 1 };
walk.group = () => {
  const n = (R() < 0.45 ? 2 : 3) + (HARD ? 1 : 0),
    g = new T.Group(),
    P = [];
  for (let i = 0; i < n; i++) {
    if (!folkBag.length) folkBag = [...FOLK].sort(() => R() - 0.5);
    const p = person(folkBag.pop());
    p.position.set((i - (n - 1) / 2) * 0.78 + R(0.12, -0.12), 0, (i % 2 ? 0.42 : -0.3) + R(0.15, -0.15));
    p.x0 = p.position.x;
    P.push(p);
    g.add(p);
  }
  g.ppl = P;
  g.limbs = P[0].limbs;
  return [g, 0.35 + n * 0.33, 1.5];
};
walk.dog = () => {
  const [m] = obs.dog();
  m.rotation.y = Math.PI / 2;
  const g = grp(m);
  g.legs = m.legs;
  g.limbs = m.legs;
  return [g, 0.3, 4.6];
};
function cross(t, s) {
  const [m, w, v] = walk[t](),
    g = new T.Group(),
    d = R() < 0.5 ? -1 : 1;
  shade(m);
  if (d < 0) m.rotation.y = Math.PI;
  g.add(m);
  g.position.set(-d * 8.8, height(s), -s);
  scene.add(g);
  bumps.push({
    s,
    x: -d * 8.8,
    r: w,
    t,
    d,
    v: v * R(1.12, 0.92),
    vel: 0,
    ph: R(6),
    to: d * R(5, 1),
    mesh: g,
    body: m,
    who: m,
  });
}
let HARD = true,
  last14 = new Set();
function lay() {
  // 每局重抽：12 種障礙抽 8 種，一局內不重複；上一局出現過的排後面
  const kinds = ['cones', 'rough', 'water', 'chair', 'fence', 'boxes', 'tire', 'pots', 'dog', 'fruit', 'plate', 'mover']
    .map((k) => [R() + (last14.has(k) ? 0.55 : 0), k])
    .sort((a, b) => a[0] - b[0])
    .slice(0, HARD ? 12 : 6)
    .map((a) => a[1])
    .sort(() => R() - 0.5);
  last14 = new Set(kinds);
  let sg = R() < 0.5 ? -1 : 1;
  const WIN = [
      [-118, -91],
      [-47, -35],
      [8, 27],
      [69, 84],
      [124, 139],
      [168, 174],
    ],
    cnt = HARD ? [2, 2, 2, 2, 2, 2] : [1, 1, 1, 1, 1, 1],
    at = [];
  WIN.forEach(([a, b], i) => {
    const n = cnt[i],
      q = (b - a) / n;
    for (let k = 0; k < n; k++) at.push(a + q * (k + R(0.85, 0.15)));
  });
  at.forEach((s, i) => {
    const t = kinds[i];
    if (R() < 0.7) sg *= -1;
    if (t == 'mover' || t == 'dog') return cross(t, s);
    const x =
        sg *
        (SIDE[t]
          ? 6.25
          : t == 'rough'
            ? R(4.6, 1.2)
            : t == 'fruit'
              ? R(5.4, 4.6)
              : t == 'tire'
                ? R(4.8, 0.4)
                : R(5, 1)),
      [m, w] = obs[t](sg),
      g = new T.Group();
    shade(m);
    if (t == 'fruit') {
      const p = person({ shirt: '#7d9bb0', pants: '#5d5f72', hair: '#2d2623', straw: 1, h: 0.96 });
      p.position.set(0, 0, 1.02);
      p.rotation.y = Math.PI / 2;
      p.limbs[1].rotation.z = p.limbs[3].rotation.z = 1.15;
      shade(p);
      m.add(p);
      m.pu = p;
    } else if ('pots boxes chair'.includes(t)) m.rotation.y = R(0.6, -0.6);
    g.add(m);
    g.position.set(x, height(s) + (t == 'water' ? 0.025 : 0), -s);
    g.rotation.x = -slope(s);
    scene.add(g);
    bumps.push({ s, x, r: w, t, sg, mesh: g, body: m.fly || m, wk: m.wk, len: t == 'rough' ? 6.8 : 0 });
  });
  const vt = ['taxi', 'scoot', 'busx'].sort(() => R() - 0.5),
    jo = [0, 1, 2, 3, 4].sort(() => R() - 0.5),
    wk = (R() < 0.55 ? ['group', 'bike'] : ['group', 'group']).sort(() => R() - 0.5);
  jo.slice(0, HARD ? 5 : 4).forEach((j, i) =>
    i < (HARD ? 3 : 2)
      ? rush(vt[i], (JUNC[j][0] + JUNC[j][1]) / 2 + 0.3)
      : cross(HARD ? 'group' : wk[(i - 2) % 2], CROSSERS[j]),
  );
  if (HARD) cross(R() < 0.5 ? 'bike' : 'group', CROSSERS[jo[0]]);
  cross('group', R(181, 178));
  jk += R() < 0.5 ? 1 : 2;
  // 同方向車流：車種、顏色、車道、車速、出現時機每局獨立抽
  for (const k in fleet) fleet[k].sort(() => R() - 0.5);
  const used = {},
    bag = [
      'bus',
      'car',
      'car',
      'car',
      'car',
      'truck',
      'truck',
      'rider',
      'rider',
      'rider',
      'cyclist',
      'cyclist',
      'taxi2',
      R() < 0.5 ? 'bus' : 'car',
      ...(HARD ? ['bus', 'rider', 'car'] : []),
    ].sort(() => R() - 0.5),
    V = { bus: [7, 5.5], car: [12.5, 9], taxi2: [12, 9], truck: [9.5, 7], rider: [12.5, 8.5], cyclist: [4.6, 3.4] },
    n = HARD ? (MOB ? 13 : 17) : MOB ? 8 : 9 + ((R() * 2) | 0);
  let M0 = R(-92, -108),
    ll = 9;
  for (let i = 0; i < n && M0 < 184; i++) {
    const t = bag[i],
      k = (used[t] = (used[t] || 0) + 1),
      o = fleet[t][k - 1];
    if (!o) continue;
    const v = R(...V[t]);
    let l;
    do l = (R() * 4) | 0;
    while (l == ll);
    ll = l;
    if (t == 'bus') l = R() < 0.75 ? 3 : 2;
    const x =
      t == 'cyclist'
        ? R() < 0.8
          ? 6.1
          : -6.1
        : t == 'rider'
          ? LANE[l] + (R() < 0.6 ? 0 : l < 2 ? 1.65 : -1.65)
          : LANE[l];
    ride(o, t, M0 - v * ((M0 - BEGIN) / 17.5 + 1), x, v);
    M0 += (280 / n) * R(1.25, 0.78);
  }
  const mv = bumps.filter((b) => b.mv).sort((a, b) => a.s - b.s);
  for (let q = 0; q < 5; q++)
    for (const a of mv)
      for (const b of bumps)
        if (
          b !== a &&
          !b.who &&
          !b.gg &&
          !SIDE[b.t] &&
          Math.abs(a.x - b.x) < a.hw + (b.hw || HW[b.t] || 0) + 0.4 &&
          Math.abs(a.s - b.s) < a.hl + (b.hl || HL[b.t] || 0) + 2.5
        )
          a.s = b.s + (a.hl + (b.hl || HL[b.t] || 0) + 2.6);
  bumps.sort((a, b) => a.s - b.s);
  pits = [];
  const M = new T.Matrix4(),
    q = new T.Quaternion(),
    rc = { patch: 0, man: 0, pit: 0 };
  let ps = R(-104, -118);
  while (ps < 182) {
    if (!LIPS.some((l) => ps > l - 4 && ps < l + 3) && !inJ(ps)) {
      const t = ['patch', 'patch', 'man', 'man', 'pit'][R(5) | 0];
      if (rc[t] < RMAX) {
        const w = t == 'patch' ? R(1.15, 0.6) : t == 'man' ? 0.42 : R(0.4, 0.24),
          l = t == 'patch' ? R(1.6, 0.7) : w,
          x = R(5.8, -5.8);
        pits.push({ s: ps, x, w, t });
        RM[t].setMatrixAt(
          rc[t]++,
          M.compose(
            new T.Vector3(x, height(ps) + (t == 'pit' ? 0.018 : 0.004), -ps),
            q.setFromEuler(new T.Euler(-slope(ps), t == 'patch' ? R(0.12, -0.12) : R(3), 0, 'XYZ')),
            new T.Vector3(t == 'patch' ? w * 2 : w, 1, t == 'patch' ? l * 2 : w),
          ),
        );
      }
    }
    ps += R() < 0.25 ? R(5, 3) : R(24, 9);
  }
  for (const t in RM) {
    RM[t].count = rc[t];
    RM[t].instanceMatrix.needsUpdate = true;
  }
}
