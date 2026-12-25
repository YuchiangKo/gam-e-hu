const HL = { cones: 1.1, chair: 0.6, fence: 0.8, boxes: 0.7, pots: 0.8, fruit: 0.7, tire: 0.5, dog: 0.6 },
  HW = { cones: 1.1, chair: 0.75, fence: 0.75, boxes: 0.8, pots: 0.7, fruit: 1.1, tire: 0.25, dog: 0.3 };
const extent = (o) =>
  o.mv
    ? [o.hl, o.hw, o.x0, o.v]
    : o.gg
      ? !o.skip && o.k0 >= 0.3
        ? [o.deep, o.hx, o.k0 >= 1 ? o.mesh.position.x : o.stop, 0]
        : null
      : o.who
        ? Math.abs(o.x) < 6.9
          ? [0.7, Math.min(1.3, o.r), o.x, 0]
          : null
        : HL[o.t] && !o.fly
          ? [HL[o.t], HW[o.t] - (SIDE[o.t] ? 0.4 : 0), o.x, o.t == 'tire' ? 9 : o.t == 'fruit' ? 1.4 : 0]
          : null;
// 前方有東西：先看旁邊車道空不空，空就變換車道，不空就煞車
function pathOf(b, x, look) {
  let g = 99,
    vo = 0;
  for (const o of bumps) {
    if (o === b || o.gone) continue;
    const e = extent(o);
    if (!e) continue;
    const [l, w, ox, v] = e,
      dx = Math.min(Math.abs(x - ox), o.mv ? Math.abs(x - o.tx) : 99);
    if (dx > w + b.hw + 0.42) continue;
    const q = o.s - b.s;
    if (q > (o.who || (o.gg && o.k0 >= 1) ? b.hl * 0.85 : 0)) {
      const k = q - l - b.hl;
      if (k < g && k < look) {
        g = k;
        vo = v;
      }
    }
  }
  return [g, vo];
}
const clearBack = (b, x) =>
  !bumps.some((o) => {
    if (o === b || o.gone) return false;
    const e = extent(o);
    return (
      e &&
      Math.min(Math.abs(x - e[2]), o.mv ? Math.abs(x - o.tx) : 99) < e[1] + b.hw + 0.42 &&
      Math.abs(o.s - b.s) < e[0] + b.hl + 2.2
    );
  }) && !(Math.abs(S.x - x) < b.hw + 1.1 && b.s - S.s > -3 && b.s - S.s < b.hl + 13);
function traffic(b, dt) {
  const run = S.mode == 'run',
    gap = b.s - S.s;
  b.cool -= dt;
  if (b.gone) return;
  if (gap < -26 || (b.turn && Math.abs(b.x) > 60)) {
    b.gone = 1;
    b.mesh.visible = false;
    b.x0 = b.tx = 999;
    b.s = -999;
    return;
  }
  if (run && b.s < 186) {
    const look = (5 + b.v0 * 1.25) * (b.us ? 1.6 : 1),
      [g, vo] = pathOf(b, b.x0, look);
    if (b.wt) {
      if (b.yl > S.t || b.turn) b.wt = 0;
      else if (S.t > b.wt) {
        b.wt = 0;
        if (clearBack(b, b.wx)) b.tx = b.wx;
      }
    }
    if (!b.wt && !b.turn && !(b.yl > S.t) && (b.lc -= dt) < 0) {
      b.lc = R(8, 4);
      if (b.us && b.t != 'bus' && gap > 16 && gap < 75 && b.s < 165) {
        const i = LANE.reduce((m, x, k) => (Math.abs(x - b.x0) < Math.abs(LANE[m] - b.x0) ? k : m), 0),
          x = LANE[i + (R() < 0.5 ? -1 : 1)];
        if (x !== undefined && clearBack(b, x) && pathOf(b, x, 20)[0] > 14) {
          b.wt = S.t + 0.9;
          b.wx = x;
        }
      }
    }
    b.sgn =
      S.tn === b
        ? b.turn || b.td || 0
        : b.wt
          ? Math.sign(b.wx - b.x0)
          : Math.abs(b.tx - b.x0) > 0.2 && b.us
            ? Math.sign(b.tx - b.x0)
            : 0;
    if (!b.wt && !b.turn && !(b.yl > S.t) && Math.abs(b.tx - b.x0) < 0.05 && g < look && vo < b.v0 - 0.8) {
      let best = null,
        bg = g + 3;
      for (const x of b.t == 'rider' || b.t == 'cyclist' ? [-6.1, -4.95, -3.3, -1.65, 0, 1.65, 3.3, 4.95, 6.1] : LANE) {
        if (Math.abs(x - b.x0) > 3.7 || Math.abs(x - b.x0) < 0.6) continue;
        const [q] = pathOf(b, x, look + 7);
        if (q > bg && clearBack(b, x)) {
          bg = q - Math.abs(x - b.x0) * 0.4;
          best = x;
        }
      }
      if (best !== null) {
        if (b.us && g > 7) {
          b.wt = S.t + 0.7;
          b.wx = best;
        } else b.tx = best;
      }
    }
    {
      const L = (b.yl > S.t ? 4.6 : 2.6) * dt,
        m = clamp(b.tx - b.x0, -L, L);
      if (
        !bumps.some((o) => {
          if (o === b || o.gone) return false;
          const e = extent(o);
          return (
            e &&
            Math.abs(o.s - b.s) < e[0] + b.hl + 0.5 &&
            Math.abs(e[2] - b.x0) < e[1] + b.hw + 0.4 &&
            (e[2] - b.x0) * m > 0
          );
        }) &&
        !((S.x - b.x0) * m > 0 && touch(b.x0 + m, b.hw, b.hl, b.s, 1.5))
      )
        b.x0 += m;
    }
    const [g2, v2] = pathOf(b, b.x0, look + 3),
      lim0 = g2 < look + 3 ? Math.max(0, v2 + (g2 - 1.2) * 1.4) : 99,
      lim =
        (b.jam = b.v < 0.6 && gap > -2 && gap < 30 ? (b.jam || 0) + dt : Math.max(0, (b.jam || 0) - dt * 0.5)) > 1.1 &&
        g2 > 0.25
          ? Math.max(lim0, 2.5)
          : lim0,
      slow = b.t == 'bus' && Math.sin(S.t * 1.1 + b.ph) > 0.7;
    if (b.s > 124 && b.s < 136 && gap > 40 && !S.tn && b.us) {
      S.tn = b;
      b.td = b.x0 > 0 ? 1 : -1;
    }
    if (S.tn === b && b.s > 147.6 && b.s < 150 && !b.turn) {
      const q = bumps.find((o) => o.gg && Math.abs(o.s - 149) < 3);
      b.turn = q ? q.d : b.td;
    }
    if (b.turn) {
      const nx = b.x0 + b.turn * Math.min(7, b.v0) * dt;
      if (!((S.x - b.x0) * b.turn > 0 && touch(nx, b.hl, b.hw, b.s, 1.5))) b.x0 = nx;
      b.tx = b.x0;
      b.v = 0;
      b.yaw = (b.yaw || 0) + ((-b.turn * Math.PI) / 2 - (b.yaw || 0)) * Math.min(1, 4 * dt);
    } else {
      b.v +=
        ((b.pu > S.t ? Math.max(b.v0, S.v + 3.5) : slow ? b.v0 * 0.55 : b.v0) - b.v) *
        Math.min(1, (b.pu > S.t ? 6 : 3) * dt);
      b.v = Math.max(0, Math.min(b.v, lim, run && gap < -1 && gap > -14 ? Math.max(0, S.v - 5) : 99));
      if (b.s > 183) b.turn = b.x0 > 0 ? 1 : -1;
      b.s += Math.min(b.v * dt, Math.max(0, g2 - 0.12));
    }
    if (b.brake) b.brake.emissiveIntensity = slow || lim < b.v0 * 0.8 ? 2.4 : 0.25;
    b.x = b.x0 + (b.t == 'rider' ? Math.sin(S.t * 1.7 + b.ph) * 0.09 : 0);
    const near = Math.abs(gap);
    if (!b.heard && gap < 15 && gap > 0) {
      b.heard = 1;
      sfx('pass', b.t, clamp((b.x - S.x) / 4, -1, 1));
    }
    if ((b.honk -= dt) < 0 && near < 34) {
      b.honk = R(11, 4);
      if (R() < 0.6) sfx('toot', b.t, clamp((b.x - S.x) / 4, -1, 1), clamp(1 - near / 40, 0.25, 0.8));
    }
  }
  const f = height(b.s + b.hl * 0.6),
    k = height(b.s - b.hl * 0.6);
  b.mesh.position.set(b.x, b.t == 'rider' || b.t == 'cyclist' ? height(b.s) : (f + k) / 2 + 0.02, -b.s);
  b.mesh.rotation.set(
    b.turn ? 0 : -Math.atan2(k - f, b.hl * 1.2),
    (b.yaw || 0) - clamp(b.tx - b.x0, -1, 1) * 0.1 * (b.turn ? 0 : 1),
    b.t == 'rider' ? -Math.cos(S.t * 1.7 + b.ph) * 0.05 : 0,
    'YXZ',
  );
  b.mesh.visible =
    gap > -24 && gap < (MOB ? 85 : 125) && !(run && gap < -b.hl - 1.1 && Math.abs(b.x - S.x * 0.86) < b.hw + 1);
  for (let i = 0; i < b.sig.length; i++) b.sig[i].visible = b.sgn == (i ? 1 : -1) && (S.t + b.ph) % 0.7 < 0.4;
  if (b.t == 'cyclist' && b.mesh.visible) {
    const m = b.body.bk;
    m.limbs.forEach((l, i) => (l.rotation.z = 0.5 + Math.sin(S.t * 8 + i * Math.PI) * 0.5));
    for (const w of m.wheels) w.rotation.z -= b.v * 3 * dt;
  }
}
car.busx = () => {
  const [m] = own.bus();
  m.rotation.y = -Math.PI / 2;
  return [grp(m), 4];
};
function rush(t, s) {
  const [m, l] = car[t](),
    d = R() < 0.5 ? -1 : 1,
    g = new T.Group();
  shade(m);
  if (d < 0) m.rotation.y = Math.PI;
  g.add(m);
  g.position.set(-d * 34, height(s) + 0.04, -s);
  scene.add(g);
  bumps.push({
    s,
    x: -d * 3.6,
    r: 1.15,
    t,
    d,
    gg: 1,
    nose: 2.25,
    deep: t == 'taxi' ? 0.87 : t == 'busx' ? 1.1 : 0.3,
    hx: l,
    stop: -d * (2.25 + l),
    mesh: g,
    body: m,
  });
}
