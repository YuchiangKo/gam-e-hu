/* ---------- 過馬路：從一邊走到另一邊，中途不停 ---------- */
function people(b, dt) {
  const ds = b.s - S.s;
  if (S.mode != 'run' || ds > 175 || ds < -30) return;
  const V = Math.max(S.v, 9),
    w = b.r + 0.38 + 0.45;
  if (b.hop) {
    const P = b.t == 'group' ? b.who.ppl : [b.who];
    P.forEach((p, i) => {
      if (p.jy === undefined) {
        p.jy = R(5, 3.8);
        p.jx = b.d * R(3.6, 2.2);
      }
      if (p.jy > -90) {
        p.jy -= IG * dt;
        if (P.length > 1) p.position.x += Math.abs(p.jx) * dt;
        else b.x += p.jx * dt;
        p.position.y += p.jy * dt;
        if (p.position.y < 0) {
          p.position.y = 0;
          p.jy = -99;
        }
      } else if (Math.abs(b.x) < 11) b.x += (b.d * 3 * dt) / P.length;
      (p.limbs || []).forEach(
        (l, k) =>
          (l.rotation[b.t == 'dog' ? 'x' : 'z'] =
            b.t != 'dog' && p.limbs.length > 2 && k % 2
              ? 2.7 + Math.sin(S.t * 22 + i) * 0.3
              : Math.sin(S.t * 18 + k * 2) * 0.8),
      );
    });
    b.mesh.position.x = b.x;
    return;
  }
  if (!b.go) {
    if (b.skip && ds > -5) return;
    const px = S.px ? S.px(b.s) : 0;
    let to = px + b.d * (w + 0.15);
    if (to * b.d > 5.8) to = px - b.d * (w + 0.15);
    b.to = clamp(to, -6.8, 6.8);
    const need = Math.abs(b.to - b.x) / b.v,
      tt = (ds - 1.2) / V;
    if (ds > 0 && tt > need + 1) return;
    if (
      bumps.some(
        (o) => o.mv && !o.gone && !o.turn && o.s < b.s + o.hl + 1 && (b.s - o.s - o.hl) / Math.max(o.v, 3) < 1.5,
      )
    ) {
      if (tt < need * 0.32) b.skip = 1;
      return;
    }
    if (ds > 0 && tt < need * 0.32) {
      b.skip = 1;
      return;
    }
    b.go = 1;
    b.vel = b.v;
  }
  const near = ds > 0 && ds < 24;
  if (near && !b.sc && Math.abs(b.x) < 6.6) {
    b.sc = S.t;
    sfx(b.t == 'dog' ? 'bark' : b.t == 'group' ? 'gasp' : 'toot', 'rider', 0, b.t == 'group' || b.t == 'dog' ? 1 : 0);
  }
  let want = ds > 1.2 ? ((b.to - b.x) * b.d) / ((ds - 1.2) / V) : b.v * 1.2;
  want = clamp(want, b.v * (b.sc ? 0.75 : 0.6), Math.max(b.v * 1.2, b.t == 'group' || b.t == 'mover' ? 4.8 : 7));
  b.vel += (want - b.vel) * Math.min(1, 7 * dt);
  const nx = b.x + b.d * b.vel * dt;
  if (
    Math.abs(b.x) < 11.2 &&
    !bumps.some(
      (o) =>
        (o.mv || o.t == 'fruit' || o.t == 'tire') &&
        !o.gone &&
        Math.abs(o.s - b.s) < (o.mv && o.v < 0.9 ? o.hl * 0.85 : (o.hl || 0.7) + 0.75) &&
        Math.abs(o.x - nx) < (o.hw || HW[o.t]) + b.r &&
        Math.abs(o.x - nx) <= Math.abs(o.x - b.x),
    )
  )
    b.x = nx;
  const mv = Math.abs(b.x) < 11.2 ? b.vel : 0;
  b.ph += (b.t == 'dog' ? 5 : 3.6) * (0.6 + mv * 0.5) * dt * (mv ? 1 : 0);
  if (b.t == 'dog') b.who.limbs.forEach((l, i) => (l.rotation.x = mv ? Math.sin(b.ph + i * 2.1) * 0.85 : 0));
  else if (b.t == 'group') {
    const run = clamp((b.vel - 1.6) / 2, 0, 1);
    b.who.ppl.forEach((p, i) => {
      const L = p.limbs,
        q = b.ph * 1.15 + i * 1.3,
        a = b.sc ? S.t - b.sc - i * 0.06 : -1,
        A = 0.45 + run * 0.4;
      p.position.y = a > 0 && a < 0.28 ? Math.sin((a / 0.28) * Math.PI) * 0.2 : run * Math.abs(Math.sin(q)) * 0.05;
      p.rotation.z = -run * 0.14;
      L[0].rotation.z = Math.sin(q) * A;
      L[2].rotation.z = -Math.sin(q) * A;
      const u = a > 0 ? clamp(a * 8, 0, 1) * clamp(1.1 - a, 0, 1) : 0;
      L[1].rotation.z = -Math.sin(q) * A * (1 - u) + 2.2 * u;
      L[3].rotation.z = Math.sin(q) * A * (1 - u) + (i % 2 ? 2.4 : 1.6) * u;
    });
  } else {
    b.who.limbs.forEach((l, i) => (l.rotation.z = Math.sin(b.ph * 1.2 + i * Math.PI) * 0.7));
    if (b.who.wheels) for (const w of b.who.wheels) w.rotation.z -= b.d * mv * 3 * dt;
  }
  b.mesh.position.x = b.x;
}
