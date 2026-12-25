/* ---------- 車子的體積：撞到就擋住或推開，任何時候都不能穿過去 ---------- */
const SOLID = { bike: [0.92, 0.34, 1.5], mover: [0.8, 0.36, 1.4], fruit: [0.92, 0.6, 1.3] };
function block(b) {
  if (b.gone || (b.skip && !(b.k0 > 0.3))) return null;
  if (b.mv)
    return b.turn
      ? [b.x, b.hl, b.hw, b.t == 'bus' ? 3 : 1.5, 0]
      : [b.x, b.hw, b.hl, b.t == 'bus' ? 3 : b.t == 'rider' || b.t == 'cyclist' ? 1.7 : 1.5, b.v];
  if (b.gg)
    return b.k0 > 0.2 && (b.cr || 0) < 34 ? [b.mesh.position.x, b.hx, b.deep, b.t == 'busx' ? 3 : 1.5, 0] : null;
  const q = SOLID[b.t];
  return q && !b.hop && !b.tip ? [b.x, ...q, b.t == 'fruit' ? 1.4 : 0] : null;
}
const touch = (bx, hx, hl, bs, h) => {
  const z = bs - S.s,
    a = Math.abs(S.x - bx);
  return (
    S.mode == 'run' &&
    !(S.air && S.Y - height(bs) > h - 0.25) &&
    ((a < hx + 0.14 && z - hl < 2.5 && z + hl > 1) || (a < hx + 0.57 && z - hl < 0.86 && z + hl > -0.86))
  );
};
function ram(b, rel) {
  if (b.cool2 > S.t) return;
  if (rel < 2.2) {
    b.cool2 = S.t + 0.12;
    return;
  }
  b.cool2 = S.t + 1.1;
  if (b.mv) {
    S.shake = 1;
    S.hv += 1.2;
    sfx('toot', b.t, 0, 0.9);
    burst(v3.set(S.x, S.Y + BY + 0.1, -S.s - 0.6).clone(), chips, 16, 3.4, new T.Vector3(S.vx * 0.4, 0, -S.v * 0.75));
    b.pu = S.t + 1;
    b.lk = S.t + 1;
    kick(3, 0.6, 0.2, 6);
    for (const o of items) if (o.in) o.body.velocity.z -= R(4.5, 1.5);
  } else if (!b.hit) {
    b.hit = true;
    crash(b);
    if (b.gg) sfx('toot', b.t == 'scoot' ? 'rider' : b.t == 'busx' ? 'bus' : 'taxi', 0, 0.9);
  } else {
    S.shake = 0.5;
    kick(1.4, 0.3, 0.1, 3);
  }
}
function solid() {
  if (S.s > 189) return;
  for (const b of bumps) {
    const z = b.s - S.s;
    if (z < -6 || z > 8) continue;
    const q = block(b);
    if (!q) continue;
    const [bx, hx, hl, h, vs] = q;
    if (S.air && S.Y - height(b.s) > h - 0.25) continue;
    const dx = S.x - bx,
      a = Math.abs(dx),
      fr = a < hx + 0.16 && z - hl < 2.6 && z + hl > 0.9,
      re = a < hx + 0.6 && z - hl < 0.95 && z + hl > -0.95;
    if (!fr && !re) continue;
    const v0 = S.v;
    ram(b, Math.max(v0 - vs, Math.abs(S.vx)));
    const px = (re ? hx + 0.6 : hx + 0.16) - a + 0.02,
      pz = (fr ? 2.6 : 0.95) - (z - hl) + 0.02;
    if (z > 0 && pz < 1.3 && pz < px + 0.35) {
      S.s -= pz;
      S.v = Math.min(S.v, Math.max(vs + 0.3, v0 * 0.12));
      if (S.air && S.v < 6) S.VY = Math.min(S.VY, 0);
    } else if (b.gg && pz < 2.4 && z > 0) {
      S.s -= Math.min(pz, 0.05);
      S.v = Math.min(S.v, 0.2);
    } else {
      const e = b.who && a < hx * 0.6 ? b.d : Math.sign(dx) || 1,
        nx = S.x + e * ((re ? hx + 0.6 : hx + 0.16) - e * dx + 0.02);
      if (Math.abs(nx) <= LIMIT + 0.02) {
        S.x = nx;
        if (S.vx * e < 1) S.vx = e * 1.6;
      } else {
        if (b.mv && !b.turn) {
          b.x0 -= e * 0.05;
          b.x = b.x0;
        }
        S.s = b.s - hl - 2.62;
        S.v = Math.min(S.v, Math.max(0, vs));
      }
    }
  }
}
