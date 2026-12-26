function rattle(p) {
  for (const o of items)
    if (o.in) {
      const b = o.body,
        e = b.position.y > BH * 0.7 || Math.abs(b.position.x) > BW * 0.33;
      b.velocity.y += p * R(1.2, 0.3) * (e ? 1.25 : 0.6);
      if (e) b.velocity.x += Math.sign(b.position.x) * R(0.75, 0) * p * 0.5;
      b.angularVelocity.x += R(2, -2);
      b.angularVelocity.z += R(2, -2);
    }
}
function thud(h) {
  sfx('jumble');
  const up = [...items].filter((o) => o.in).sort(() => R() - 0.5);
  up.forEach((o, i) => {
    const b = o.body;
    b.velocity.y += R(1.5, 0.4);
    b.angularVelocity.set(R(5, -5), R(4, -4), R(5, -5));
    if (i < 7) {
      thru(o, 0.16);
      b.velocity.y += R(1.7, 0.9);
    }
  });
  for (let i = 0, n = R() < 0.75 ? 1 : 2; i < n; i++) pop1(1);
} // 落地：上下翻攪，再隨機抽一兩件彈高
const chips = ['#a87f58', '#8d6644', '#c79a68'];
function crash(b) {
  S.mess = S.t + 1.3;
  burst(v3.set(S.x, S.Y + BY + 0.1, -S.s - 0.6).clone(), chips, 14, 3.2, new T.Vector3(S.vx * 0.4, 0, -S.v * 0.75));
  if (b.t == 'water') sfx('splash');
  else if (b.t == 'plate') sfx('clang');
  else if (b.t == 'boxes') {
    sfx('drop', 'flop', 0.9);
    sfx('drop', 'wood', 0.7);
  } else if (b.t == 'pots') sfx('drop', 'smash', 0.6);
  else if (b.t == 'tire') sfx('drop', 'ball', 1);
  else if (b.t == 'fence') {
    sfx('drop', 'metal', 0.8);
    sfx('drop', 'wood', 0.6);
  } else if (!['chair', 'cones'].includes(b.t)) sfx('crash');
  else
    sfx(
      b.t == 'water' ? 'splash' : b.t == 'chair' || b.t == 'cones' || b.t == 'fish' || b.t == 'dry' ? 'drop' : 'crash',
      b.t == 'water'
        ? undefined
        : b.t == 'cones' || b.t == 'chair'
          ? 'plastic'
          : b.t == 'fish' || b.t == 'dry'
            ? 'wood'
            : undefined,
      0.8,
    );
  const v = new T.Vector3(b.x, height(b.s) + 0.5, -b.s),
    f = (x, y) => {
      b.fly = new T.Vector3((b.x - S.x) * x + R(1, -1), y, -S.v * 0.95);
      b.spin = new T.Vector3(R(9, -9), R(5, -5), R(9, -9));
    };
  if (b.gg) {
    S.v *= 0.5;
    S.vx = b.d * 3.4;
    S.shake = 1;
    S.hv += 1.2;
    kick(3, 0.6, 0.2, 6);
    for (const o of items) if (o.in) o.body.velocity.z -= R(4.5, 1.5);
  } else if (b.t == 'fence' || b.t == 'boxes' || b.t == 'pots' || b.t == 'tire') {
    f(3.5, 4.5);
    S.hv += 1;
    S.shake = 0.45;
    kick(3, 0.6, 0.4, 4);
    if (b.t != 'fence')
      burst(
        v,
        b.t == 'pots' ? ['#6f8a55', '#a2563c', '#d8607a'] : b.t == 'boxes' ? ['#c39a68', '#ddc394'] : ['#26272b'],
        20,
        3,
      );
  } else if (b.t == 'plate') {
    S.hv += 1.5;
    S.shake = 0.6;
    kick(3.4, 0.4, 0.3, 5);
  } else if (b.t == 'fruit') {
    b.tipT = S.t;
    b.tip = Math.sign(b.x - S.x || 1) * 0.25;
    S.v *= 0.6;
    S.vx -= Math.sign(b.tip) * 3;
    S.shake = 0.9;
    kick(2.8, 0.6, 0.2, 5);
    burst(v.setY(v.y + 0.6), ['#e88a2a', '#c9372c', '#8fb23f', '#f0c63f'], 50, 3.6);
  } else if (b.t == 'chair') {
    f(3.5, 4.5);
    S.hv += 0.8;
    S.shake = 0.35;
    kick(3.4, 0.8, 0.5, 4);
  } else if (b.t == 'cones') {
    f(4, 5);
    b.wj = [Math.sign(b.x - S.x || 1) * 3.6, 4.4];
    S.hv += 1.6;
    S.shake = 0.6;
    kick(4.4, 1, 0.6, 5);
  } else if (b.who) {
    b.hop = 1;
    b.jx = Math.sign(b.x - S.x || b.d) * 4.2;
    b.jy = 4.6;
    S.v *= 0.6;
    S.shake = 0.8;
    S.hv -= 0.8;
    kick(2.3, 0.35, 0.1, 5);
    for (const o of items) if (o.in) o.body.velocity.z -= R(3, 0.8);
  } // 對方跳開，老闆急煞
  else if (b.t == 'moto') {
    b.tip = Math.sign(b.x - S.x || 1);
    S.v *= 0.65;
    S.shake = 0.9;
    S.vx -= b.tip * 1.6;
    kick(3.2, 0.7, 0.3, 4);
    for (const o of items) if (o.in) o.body.velocity.z -= R(2.8, 1);
  } else if (b.t == 'fish' || b.t == 'dry') {
    f(2.5, 3.5);
    S.hv += 0.6;
    S.shake = 0.3;
    kick(3, 0.7, 0.4, 4);
    burst(v, b.t == 'dry' ? ['#e2c583', '#d2ab62'] : ['#c3c6c4', '#dfe2e0', '#a4aaaa'], 26, 4);
    for (let i = 0; i < 3; i++) {
      const m = mesh(fishG, fishM, R(0.4, -0.4), BY + 0.03, R(0.8, -0.8));
      m.rotation.y = R(6);
      truck.add(m);
      extra.push(m);
    }
  } else if (b.t == 'water') {
    S.slip = 1.1;
    S.vx += (R() < 0.5 ? -1 : 1) * R(2.4, 1.5);
    burst(v, ['#dfeaf0'], 34, 3.4);
  } else {
    f(3.5, 4.5);
    S.shake = 0.5;
    kick(3.6, 0.8, 0.5, 4);
    burst(v, ['#ffb04a', '#ff7a3a', '#ffe08a'], 36, 4);
  }
}
const hole = [
  new T.CircleGeometry(0.7, 16).rotateX(-Math.PI / 2),
  glowM('#3a3c42'),
  new T.RingGeometry(0.68, 0.82, 16).rotateX(-Math.PI / 2),
  mat('#b0aca6'),
];
const shape = (k) =>
  k.ball
    ? new C.Sphere(k.ball)
    : k.box
      ? new C.Box(new C.Vec3(...k.box.map((v) => v / 2)))
      : k.ball
        ? new C.Sphere(k.ball)
        : new C.Cylinder(k.cyl[0], k.cyl[0], k.cyl[1], 10);
const beyond = (p) => Math.abs(p.x) > BW / 2 + 0.06 || Math.abs(p.z) > BD / 2 + 0.06,
  out = (p) => (beyond(p) && p.y < 0.08) || p.y < -0.3 || Math.abs(p.x) > 4.5 || Math.abs(p.z) > 4.5;
const left = () => items.filter((i) => i.in).length;
function hud() {
  $('#lf b').textContent = left();
  $('#sp b').textContent = Math.round(S.v * 3.6);
}
// 簡單模式：每局先決定會自然掉幾件（0～3）和在哪裡掉；撞到東西或甩尾沒按準才會多掉
const natural = () => {
    const p = R(),
      n = p < 0.3 ? 0 : p < 0.6 ? 1 : p < 0.85 ? 2 : 3;
    return Array.from({ length: n }, () => R(176, BEGIN + 14)).sort((a, b) => a - b);
  },
  spill = () => HARD || S.mess > S.t || (S.q >= 0 && S.q < 2),
  safe = (o) => !spill() && !o.go && !o.over,
  guard = () => {
    if (HARD) return;
    const s = spill();
    for (const o of items)
      if (o.in) {
        if (s || o.over) o.over = beyond(o.body.position); // 已經翻出去的就讓它掉
        o.body.collisionFilterMask = (o.th > 0 ? 1 : 3) | (safe(o) ? 4 : 0);
      }
  };
function reset() {
  for (const i of items) {
    if (i.in) world.removeBody(i.body);
    i.mesh.removeFromParent();
  }
  for (const b of bumps) {
    b.mesh.removeFromParent();
    if (!b.mv)
      b.mesh.traverse((o) => {
        o.skeleton?.dispose();
        o.geometry?.userData.keep || o.geometry?.dispose();
      });
  }
  items = [];
  bumps = [];
  wash.removeFromParent();
  truck.add(boss);
  boss.position.set(0, 1.02, SZ + 0.04);
  boss.rotation.set(0, 0, 0);
  bossHat.rotation.set(0, 0, 0);
  bossHat.position.set(0, 1.03, -0.02);
  if (bossFace) bossFace.emissiveIntensity = 0;
  marks.count = 0;
  $('#fade').style.opacity = 0;
  $('#gauge').hidden = true;
  $('#stick').className = '';
  S = {
    mode: 'title',
    s: BEGIN,
    x: 0,
    v: 7,
    vx: 0,
    ax: 0,
    a: 0,
    steer: 0,
    Y: height(BEGIN),
    VY: -7 * Math.tan(slope(BEGIN)),
    air: false,
    ay: 0,
    pitch: -slope(BEGIN),
    st: 0,
    roll: 0,
    spin: 0,
    om: 0,
    q: -1,
    brk: 0,
    stop: 0,
    hop: 0,
    hv: 0,
    t: 0,
    shake: 0,
    end: 0,
    slow: 1,
    jumps: 0,
    fin: 0,
    deck: [],
    nx: 2,
    loose: R(1.3, 0.72),
    lean0: R(1, -1),
    plan: natural(),
    mess: 0,
  };
  for (const id in KINDS) for (let i = 0; i < KINDS[id].n; i++) items.push({ k: KINDS[id], id, i, in: true, o: R() });
  items.sort((a, b) => a.o - b.o);
  for (const o of items)
    o.pr =
      R() +
      ('tin soda bowl fish robot jar abacus pig'.includes(o.id)
        ? 0.62
        : 'malt tanghulu bean kumquat'.includes(o.id)
          ? 0.3
          : 0);
  S.deck = [...items].sort((a, b) => a.pr - b.pr);
  const way = [
    [0, 0, 0.5, 0.8],
    [0.2, 0, 0.3, 0.8],
    [-0.2, 0, 0.3, 0.8],
    [0, 0.35, 0.5, 0.45],
    [0, -0.3, 0.5, 0.5],
  ][R(5) | 0];
  world.addBody(lid);
  world.gravity.set(0, -IG, 0);
  items.forEach((o, n) => {
    o.mesh = look[o.id](o.i);
    shade(o.mesh);
    truck.add(o.mesh);
    o.body = new C.Body({
      collisionFilterGroup: 2,
      collisionFilterMask: 3,
      mass: Math.sqrt(o.k.m) * 0.7,
      shape: shape(o.k),
      linearDamping: 0.03,
      angularDamping: 0.25,
    });
    o.body.position.set(
      way[0] + R(way[2], -way[2]) * 0.5,
      0.25 + (n >> 1) * 0.26,
      way[1] + (n % 2 ? 1 : -1) * R(way[3], 0.1),
    );
    o.body.quaternion.setFromEuler(R(6), R(6), R(6));
    world.addBody(o.body);
  });
  for (let i = 0; i < 380; i++) world.step(1 / 120);
  world.removeBody(lid);
  for (let i = 0; i < 50; i++) world.step(1 / 120);
  for (const o of items) {
    if (beyond(o.body.position)) o.body.position.set(R(0.3, -0.3), 0.8, R(0.5, -0.5));
    o.body.velocity.setZero();
  }
  for (const m of extra) m.removeFromParent();
  extra = [];
  lay();
  $('#lost').textContent = '';
  hud();
  sync(1);
}
function kick(up, side, back, spin) {
  S.mess = S.t + 1.3;
  S.hits = (S.hits || 0) + 1;
  const w = (1 + Math.min(0.9, (S.hits - 1) * 0.2)) * (HARD ? 1 : 0.74);
  up *= w;
  side *= w * 1.1;
  back *= w;
  for (const o of items)
    if (o.in) {
      const b = o.body;
      b.velocity.y += up * (1.1 - Math.min(0.18, o.k.m * 0.15)) * R(1.15, 0.6);
      b.velocity.x += R(side, -side);
      b.velocity.z += R(back, -back);
      b.angularVelocity.set(R(spin, -spin), R(spin, -spin), R(spin, -spin));
    }
}
// 起跳：貨物與車同速上升；當下在橫移，貨就往那一側飛
const thru = (o, t) => {
    o.body.collisionFilterMask = 1;
    o.th = t;
  },
  next = () => {
    while (S.deck.length) {
      const o = S.deck.pop();
      if (o.in) return o;
    }
    S.deck = items.filter((o) => o.in).sort(() => R() - 0.5);
    return S.deck.pop();
  };
// 自然掉落：看當下排列，疊得高、靠邊的先掉
const edge = () => {
  let q = null,
    m = -9;
  for (const o of items)
    if (o.in && !(o.free > S.t)) {
      const p = o.body.position,
        k = p.y * 1.5 + Math.max(Math.abs(p.x) / (BW / 2), Math.abs(p.z) / (BD / 2)) * 0.55 + R(0.5);
      if (k > m) {
        m = k;
        q = o;
      }
    }
  return q;
};
function pop1(p, nat) {
  const calm = !spill();
  if (calm) {
    if (!(S.s >= S.plan[0])) return;
    S.plan.shift();
  }
  const o = nat || calm ? edge() : next();
  if (!o) return;
  if (calm) o.go = 1;
  const b = o.body,
    sd = b.position.x + S.lean0 * 0.25 + R(0.5, -0.5) > 0 ? 1 : -1;
  thru(o, 0.3);
  o.free = S.t + 0.7;
  if (o.k.m >= 0.6 && R() < 0.6) b.velocity.set(R(0.8, -0.8), R(4.6, 3.6) * p, R(3.6, 2.4));
  else b.velocity.set(sd * R(3.3, 1.8), R(5.6, 4.2) * p, R(1.4, -0.8));
  b.angularVelocity.set(R(9, -9), R(6, -6), R(9, -9));
} // 從整車裡抽一件彈出去
function lift() {
  sfx('fly');
  S.ft = 0.85;
  S.th = 0;
  S.vx *= 0.45;
  S.drift = 0;
  const j = 0.13 + S.jumps * 0.03;
  for (const o of items)
    if (o.in) {
      const b = o.body,
        l = 1.3 - o.k.g * 0.5;
      b.velocity.set(S.drift + R(j, -j), R(1.1, 0.2) * l, R(j, -j));
      b.angularVelocity.set(R(5, -5), R(4, -4), R(5, -5));
    }
}
const v3 = new T.Vector3(),
  q4 = new T.Quaternion();
function eject(o) {
  sfx('toss');
  o.in = false;
  world.removeBody(o.body);
  scene.attach(o.mesh);
  o.v = new T.Vector3(o.body.velocity.x, o.body.velocity.y, o.body.velocity.z)
    .applyQuaternion(truck.quaternion)
    .add(v3.set(S.vx, S.VY, -S.v));
  if (S.mode == 'run' && S.s < 186 && R() < 0.42) {
    const e = R() < 0.5 ? -1 : 1;
    o.v.set(S.vx * 0.5 + e * R(1.9, 0.5), S.VY + R(6.4, 4.4), -S.v + R(9.5, 6));
  }
  o.w = new T.Vector3(R(7, -7), R(4, -4), R(7, -7));
  o.r = o.k.ball || (o.k.cyl ? Math.min(0.2, 0.2) : Math.min(...o.k.box) / 2 + 0.03);
  const d = document.createElement('div');
  d.textContent = '−1 ' + o.k.name;
  $('#lost').append(d);
  while ($('#lost').children.length > 4) $('#lost').firstChild.remove();
  setTimeout(() => d.remove(), 2000);
  hud();
}
const BOXES = { taxi: [2.15, 0.87, 1.6], scoot: [1.05, 0.3, 1.7] };
function bounce(o) {
  const p = o.mesh.position,
    v = o.v;
  for (const b of bumps) {
    const q = b.mv && !b.gone ? [b.hw, b.hl, b.t == 'bus' ? 3 : 1.65] : BOXES[b.t];
    if (!q) continue;
    const bx = b.mesh.position.x,
      bz = -b.s,
      hw = q[0] + 0.12,
      hl = q[1] + 0.12,
      dx = p.x - bx,
      dz = p.z - bz;
    if (Math.abs(dx) < hw && Math.abs(dz) < hl && p.y < b.mesh.position.y + q[2]) {
      const vz = b.mv ? -b.v : 0;
      if (hw - Math.abs(dx) < hl - Math.abs(dz)) {
        p.x = bx + Math.sign(dx || 1) * hw;
        v.x = Math.sign(dx || 1) * (Math.abs(v.x) * 0.5 + 1.2);
      } else {
        p.z = bz + Math.sign(dz || 1) * hl;
        v.z = vz + Math.sign(dz || 1) * (Math.abs(v.z - vz) * 0.4 + 1);
      }
      v.y = Math.max(v.y, 2);
      o.w.set(R(9, -9), R(5, -5), R(9, -9));
    }
  }
}
function loose(o, dt) {
  if (o.dead) return;
  if (!o.sea && S.s < 190) bounce(o);
  const p = o.mesh.position,
    v = o.v,
    s = -p.z,
    g0 = gy(p.x, s);
  if (o.sea) {
    o.sea += dt;
    p.y += (SEA + 0.04 + Math.sin(o.sea * 1.7 + p.x * 9) * 0.08 - p.y) * Math.min(1, 3 * dt);
    v.multiplyScalar(Math.exp(-1.2 * dt));
    p.x += v.x * dt;
    p.z += (v.z - 0.06) * dt;
    o.w.multiplyScalar(Math.exp(-1.5 * dt));
  } else {
    v.y -= IG * (o.k.up || o.k.g) * dt;
    if (o.k.up) v.y = Math.min(v.y, 3.2);
    if (o.k.spin && v.y > -9) {
      o.mesh.rotation.y += 26 * dt;
      v.y += IG * 0.55 * dt;
    }
    v.z *= Math.exp(-(0.1 + o.k.air * 0.5) * dt);
    p.addScaledVector(v, dt);
    if (g0 < SEA - 0.05 && p.y < SEA + 0.05) {
      o.sea = 0.01;
      splash(p);
      near('drop', 'water', 0.4);
      return;
    }
    const g = g0 + o.r + (s < 188 && Math.abs(p.x) > ROAD ? 0.16 : 0),
      sand = s > 188;
    if (p.y < g) {
      const sl = slope(s),
        gv = v.z * Math.tan(sl),
        hit = v.y - gv;
      p.y = g;
      if (hit < -3 && !sand && s > S.s - 7) puff(p.x, g0 + 0.05, p.z, '#bdb7ac', 0.42);
      if (o.k.pop && hit < -3 && !sand) {
        near(
          'drop',
          o.id == 'fish' ? 'water' : o.id == 'kumquat' ? 'beads' : 'smash',
          clamp(1 - Math.abs(s - S.s) / 34, 0.12, 1) * 0.7,
        );
        burst(p, o.k.pop, 26, 3, v);
        o.dead = true;
        o.mesh.visible = false;
        return;
      }
      v.y = gv + (hit < -0.8 ? -hit * o.k.b * (sand ? 0.4 : 1) : 0);
      if (hit < -2)
        near(
          'drop',
          sand ? 'soft' : MAT[o.id],
          clamp(1 - Math.abs(s - S.s) / 34, 0.08, 1) * clamp(-hit / 9, 0.25, 0.8),
        );
      if (hit < -2) o.w.set(R(9, -9), R(5, -5), R(9, -9));
      const f = Math.exp(-(sand ? 5 : o.k.roll ? 0.25 : 1.7) * dt);
      v.x *= f;
      v.z *= f;
      if (!sand) v.z -= G * Math.sin(sl) * (o.k.roll ? 0.9 : 0.2) * dt;
      if (o.k.roll && hit > -1.5) o.w.set(v.z / o.r, 0, -v.x / o.r);
      else o.w.multiplyScalar(f);
    }
    if (s < 181 && Math.abs(p.x) > 8.4) {
      p.x = Math.sign(p.x) * 8.4;
      v.x *= -0.5;
    }
  }
  const w = o.w.length();
  if (w > 0.01) o.mesh.quaternion.premultiply(q4.setFromAxisAngle(v3.copy(o.w).divideScalar(w), w * dt));
}
