/* ---------- 一步 ---------- */
let popT;
const pop = (t) => {
  const e = document.createElement('span');
  e.textContent = t;
  $('#pop').replaceChildren(e);
  clearTimeout(popT);
  popT = setTimeout(() => e.remove(), 900);
};
let gT;
function drift() {
  if (S.mode != 'run' || S.q >= 0 || S.s < ASK) return;
  const d = Math.abs(S.s - SWEET);
  S.q = d < 1.45 ? 2 : d < 3.4 ? 1 : 0;
  S.brk = S.s;
  $('#stick').className = 'off';
  S.stop = S.s + 20;
  S.v0 = S.v;
  sfx('bite', S.q);
  S.dir = S.x > 0 ? -1 : 1;
  S.hold = 0.5;
  $('#gauge').className = 'said'; // 結果的字比較長，縮一點
  $('#gauge span').textContent =
    S.q == 2
      ? '剛剛好，貨都穩住了'
      : S.q
        ? '差一點，掉了幾件'
        : S.s < SWEET
          ? '太早了，貨全甩出去'
          : '太晚了，貨全甩出去';
  clearTimeout(gT);
  gT = setTimeout(() => ($('#gauge').hidden = true), 1500);
}
function step(dt) {
  S.t += dt;
  const run = S.mode == 'run',
    th = slope(S.s),
    ds = S.q >= 0;
  let aT = 0;
  if (run && !ds && S.s < 187 && S.t >= (S.pt || 0)) {
    S.pt = S.t + 0.08;
    plan();
  }
  if (run) {
    S.a = G * Math.sin(th) * 0.6 + 4.4 - 0.01 * S.v * S.v;
    if (S.air || S.s > ASK - 4) S.a = 0;
    if (ds) S.a = (-S.v * S.v) / (2 * Math.max(0.25, S.stop + 1.5 - S.s));
    S.v = Math.max(0, S.v + S.a * dt);
    let st = S.air || S.ft > 0.3 ? 0 : S.steer;
    if (S.s > 185 && !ds) st = clamp(-S.x * 0.5, -1, 1);
    if (ds) {
      const p = clamp((S.s - S.brk) / (S.stop - S.brk), 0, 1),
        o = S.spin;
      S.spin = S.dir * 2.6 * (1 - (1 - p) ** 1.9);
      S.om = (S.spin - o) / dt;
      st = clamp((-1.6 - S.x) * 0.5, -1, 1);
    }
    if (S.slip > 0) S.slip -= dt;
    S.st += (st - S.st) * Math.min(1, (ds ? 9 : 10) * dt);
    S.ax = clamp((S.st * 7 - S.vx) * (S.slip > 0 ? 2 : 9), -22, 22);
    if (S.air || S.ft > 0.3) S.ax = 0;
    if (S.ft > 0) S.ft -= dt;
    S.vx += S.ax * dt;
    S.x += S.vx * dt;
    if (Math.abs(S.x) > LIMIT) {
      S.x = Math.sign(S.x) * LIMIT;
      S.ax = 0;
      if (Math.abs(S.vx) > 2.5) kick(1.6, 0.5, 0.2, 3);
      S.vx *= -0.2;
    }
    S.rt = 0;
    S.s += S.v * dt;
    const g = height(S.s),
      gv = -Math.tan(slope(S.s)) * S.v,
      old = S.VY;
    if (S.air) {
      const c = S.VY > 0 ? IG : CARG;
      S.VY -= c * dt;
      S.Y += S.VY * dt;
      aT = -c;
      if (S.Y <= g) {
        const hit = gv - S.VY;
        S.Y = g;
        S.VY = gv;
        S.air = false;
        aT = 0;
        S.hv -= hit * 0.3;
        S.shake = Math.min(1, hit / 16);
        S.th = 0.26;
        S.hit = hit;
        for (let i = 0; i < (MOB ? 6 : 12); i++)
          puff(S.x + (i % 2 ? 1 : -1) * R(0.95, 0.45), S.Y + 0.08, -S.s + R(1.4, -0.4), '#c3bdb2', 0.8);
        if (S.open) {
          S.open = 0;
          S.nx = 1.6;
          for (let i = 0, n = HARD ? 2 : 1; i < n; i++)
            setTimeout(() => S.mode == 'run' && pop1(R(1, 0.85), 1), 160 + i * 170);
        }
        sfx('land', Math.min(1, hit / 14));
        for (const o of items) if (o.in) o.body.velocity.y -= hit;
      } // 車先著地，貨物還在空中
    } else if (S.VY - G * dt > gv + 0.2 && S.v > 7 && S.s < 182) {
      S.air = true;
      S.jumps++;
      S.VY = Math.max(S.VY, 0.3) + 3.8;
      aT = -IG;
      pop(['接住！', '再接！', '接好！', '再來！', '最後一跳！'][S.jumps - 1] || '接住！');
      lift();
    } else {
      S.Y = g;
      S.VY = gv;
      aT = clamp((gv - old) / dt, -12, 14);
    }
    solid();
    if (!S.air) {
      for (const b of bumps)
        if (b.mv);
        else if (b.gg); // 前輪很細、車斗較寬，分開判定
        else if (b.len) {
          if (S.s > b.s && S.s < b.s + b.len && Math.abs(S.x - b.x) < 1.7) {
            b.on = 1;
            b.k = (b.k || 0) + dt;
            if (b.k > 0.13) {
              b.k = 0;
              S.hv += R(0.7, -0.2);
              S.shake = Math.max(S.shake, 0.3);
              rattle(1.3);
              sfx('knock', 0.6);
            }
            S.rt = Math.sign(S.x - b.x || 1) * 0.11;
          }
        } else if (SOLID[b.t]);
        else if (!b.hit && S.s > b.s - 1.2) {
          b.hit = true;
          if (Math.abs(b.x - S.x) < b.r + 0.38) crash(b);
        }
      for (const p of pits)
        if (!p.hit && S.s > p.s) {
          p.hit = true;
          if (Math.abs(p.x - S.x) < p.w + BW / 2 + 0.12) {
            S.hv += 0.75;
            S.shake = Math.max(S.shake, 0.26);
            rattle(0.9 + p.w * 0.8);
            sfx('knock', 0.9);
            if (p.t == 'man') sfx('drop', 'metal', 0.6);
            if (R() < 0.72) pop1(R(0.95, 0.78), 1);
          }
        }
    } else {
      for (const b of bumps) if (S.s > b.s && !b.gg && !b.mv) b.hit = true;
      for (const p of pits) if (S.s > p.s) p.hit = true;
    }
    {
      const up = Math.abs(S.x) > ROAD - 0.15 && !inJ(S.s) && S.s < 186.5;
      if (up != !!S.up) {
        S.up = up;
        S.hv += up ? 1.1 : 0.6;
        S.shake = Math.max(S.shake, 0.38);
        rattle(1.5);
        if (R() < (HARD ? 0.7 : 0.45)) pop1(R(1, 0.82), 1);
      }
      if (!(S.wc > S.t))
        for (const w of walls) {
          const z = w.s - S.s,
            dx = Math.abs(S.x - w.x);
          if ((Math.abs(z - 2.4) < w.l && dx < w.r + 0.12) || (Math.abs(z) < w.l + 0.8 && dx < w.r + 0.46)) {
            S.wc = S.t + 0.8;
            S.v *= 0.55;
            S.vx = (Math.abs(w.x) > 8.4 ? -Math.sign(w.x) : S.x < w.x ? -1 : 1) * 4.4;
            S.shake = 0.9;
            S.hv += 1;
            S.hits2 = (S.hits2 || 0) + 1;
            kick(2.4, 0.5, 0.2, 5);
            for (const o of items) if (o.in) o.body.velocity.z -= R(2.6, 0.8);
            break;
          }
        }
    }
    if (S.s > 188) skid();
    if (S.s > ASK && !ds) {
      $('#gauge').hidden = false;
      $('#stick').className = 'go';
      $('#gauge').className = '';
      if (S.q < 0) $('#gauge span').textContent = MOB ? '點搖桿：甩尾！' : '空白鍵：甩尾！';
      $('#gauge i').style.left = clamp((S.s - ASK) / (LATE - ASK), 0, 1) * 100 + '%';
      if (S.s > LATE) drift();
    }
    if (ds && (S.s >= S.stop || S.v < 0.6)) {
      const c = Math.cos(S.spin),
        n = Math.sin(S.spin),
        [u, f] = [
          [7, 9],
          [3.6, 2.6],
          [1, 0.3],
        ][S.q];
      for (const o of items)
        if (o.in) {
          const k = f * R(1.2, 0.6);
          o.body.velocity.x += n * k + R(f, -f) * 0.2;
          o.body.velocity.y += u * R(1.2, 0.6);
          o.body.velocity.z += -c * k;
        }
      S.shake = S.q ? 0.4 : 1;
      sfx('halt', S.q);
      S.v = S.a = S.ax = S.vx = S.VY = S.om = 0;
      S.mode = 'stop';
      S.end = S.t;
      hud();
    }
  } else S.a = S.ax = 0;
  const tp = S.air ? -Math.max(slope(S.s + 3), 0.1) + (S.VY > 0 ? 0.12 : 0) : -slope(S.s);
  S.pitch += (tp - S.pitch) * Math.min(1, (S.air ? 4 : 11) * dt);
  if (run && ds) {
    const m = [1.5, 0.75, 0.35][S.q],
      d = -S.a * m,
      w = S.om * S.om * 0.45 * m;
    world.gravity.set(Math.sin(S.spin) * d, -IG, -Math.cos(S.spin) * d + w);
  } else world.gravity.set(-S.ax * (S.ft > 0 ? 0 : 0.3) - S.roll * 24, -(IG + aT), 0);
  if (run && !S.air && !ds && !(S.ft > 0)) {
    const h = Math.abs(S.ax) - 15;
    if (h > 0)
      for (const o of items)
        if (o.in && o.body.position.y > BH * 0.35) {
          const e = clamp((o.body.position.y - BH * 0.35) / 0.25, 0, 1);
          o.body.velocity.x -= Math.sign(S.ax) * h * 0.5 * e * dt;
          o.body.velocity.y += (6 + h * 1.4) * e * dt;
        }
  } // 急轉：上層的貨被甩過欄杆
  for (const o of items) if (o.in) o.body.velocity.y -= IG * (o.k.g - 1) * dt * (S.air && S.VY > 0 ? 0 : 1);
  S.roll += ((S.air || S.ft > 0.1 ? 0 : S.rt || 0) - S.roll) * Math.min(1, 10 * dt);
  let hint = '';
  if ((S.sm = (S.sm || 0) + dt) > 0.22) {
    S.sm = 0;
    for (const [x, s] of stoves) if (Math.abs(s - S.s - 12) < 26) puff(x, height(s) + 0.85, -s, '#d9d7d2', 0.34);
  }
  for (const b of bumps)
    if (b.wk && b.s - S.s < 70) {
      const l = b.wk.limbs;
      if (b.wj) {
        if (b.wj[1] > -90) {
          b.wj[1] -= IG * dt;
          b.wk.position.x += b.wj[0] * dt;
          b.wk.position.y += b.wj[1] * dt;
          if (b.wk.position.y < 0) {
            b.wk.position.y = 0;
            b.wj[1] = -99;
          }
        }
        l[1].rotation.z = l[3].rotation.z = 2.7 + Math.sin(S.t * 22) * 0.3;
      } else {
        l[3].rotation.x = -1.5 + Math.sin(S.t * 5) * 0.55;
        l[1].rotation.z = 0.2;
      }
    }
  for (const b of bumps) {
    if (b.t == 'tire' && !b.fly) {
      if (S.mode == 'run' && b.s - S.s < 85 && Math.abs(b.x) < 9) {
        const bk =
          b.s < 184 &&
          bumps.find((o) => {
            if (o === b || o.gone || o.hit) return 0;
            const e = extent(o),
              q = o.s - b.s;
            return e && q > -e[0] && q < e[0] + 4.5 && Math.abs(e[2] - b.x) < e[1] + 0.6;
          });
        b.tv = (b.tv ?? 9) + ((bk ? 1.6 : 9) - (b.tv ?? 9)) * Math.min(1, 7 * dt);
        if (bk) b.x += (b.x < extent(bk)[2] ? -2.4 : 2.4) * dt;
        b.s += b.tv * dt;
        b.x = b.s > 184 ? b.x + (b.x < 0 ? -6 : 6) * dt : clamp(b.x + Math.sin(S.t * 1.3 + b.sg) * 0.8 * dt, -6, 6);
        b.body.rotation.x -= (9 / 0.46) * dt;
        b.body.position.y = 0.46 + Math.abs(Math.sin(S.t * 6)) * 0.12;
        b.mesh.position.set(b.x, height(b.s), -b.s);
      }
      continue;
    }
    if (b.t == 'fruit' && !b.hit && S.mode == 'run' && b.s < 196 && b.s - S.s < 80) {
      b.s += 1.4 * dt;
      b.mesh.position.set(b.x, height(b.s), -b.s);
      b.mesh.rotation.x = -slope(b.s);
      b.body.pu.limbs.forEach((l, i) => {
        if (i % 2 == 0) l.rotation.z = Math.sin(S.t * 7 + i * 1.57) * 0.45;
      });
    }
    if (b.mv) {
      traffic(b, dt);
      const q = b.s - S.s;
      if (b.t == 'bus' && S.mode == 'run' && q < 46 && q > 9) hint = '公車！';
      continue;
    }
    if (b.gg) {
      const ds = b.s - S.s;
      if (S.mode == 'run' && ds < 66 && (b.cr || 0) < 34) {
        const wait = bumps.some(
          (o) => o.mv && !o.gone && !o.turn && o.x * -b.d > -0.4 && o.s - b.s < o.hl + 1.6 && o.s - b.s > -o.hl - 5,
        );
        b.k0 = b.k0 || 0;
        if (!(b.skip || (wait && b.k0 < 0.3))) {
          if (b.k0 < 0.31 && ds < 20) b.skip = 1;
          else {
            const q0 = b.k0,
              nk = Math.max(b.k0, Math.min(clamp((60 - ds) / 33, 0, 1), b.k0 + dt * 1.6)),
              ee = nk < 0.78 ? nk * 1.13 : 0.8814 + 0.1186 * (1 - (1 - (nk - 0.78) / 0.22) ** 2.6);
            if (!(ds < 7 && ds > -4 && touch(-b.d * 34 + (b.stop + b.d * 34) * ee, b.hx, b.deep, b.s, 1.5))) b.k0 = nk;
          }
        }
        const k = b.k0,
          e = k < 0.78 ? k * 1.13 : 0.8814 + 0.1186 * (1 - (1 - (k - 0.78) / 0.22) ** 2.6);
        if (k > 0.72 && k < 1 && !wait) {
          if (!b.sq) {
            b.sq = 1;
            sfx('screech', b.t == 'busx' ? 0.8 : 1);
          }
          b.pf = (b.pf || 0) + dt;
          if (b.pf > 0.022) {
            b.pf = 0;
            const L = b.hx - (b.t == 'scoot' ? 0.4 : 0.85);
            for (const e of [-1, 1]) {
              const px = b.mesh.position.x + e * L;
              for (const z of b.t == 'scoot' ? [0] : [-b.deep * 0.85, b.deep * 0.85])
                puff(px - b.d * 0.3, b.mesh.position.y + 0.05, -b.s + z, '#f4f4f2', b.t == 'scoot' ? 0.95 : 1.5);
            }
          }
          if (marks.count < KN - 4)
            for (const z of b.t == 'scoot' ? [0] : [-b.deep * 0.8, b.deep * 0.8]) {
              marks.setColorAt(marks.count, pc.set('#3b3d43'));
              marks.instanceColor.needsUpdate = true;
              marks.setMatrixAt(
                marks.count++,
                new T.Matrix4().compose(
                  new T.Vector3(b.mesh.position.x - b.d * b.hx * 0.6, height(b.s) + 0.06, -b.s + z),
                  q4.setFromEuler(E.set(0, Math.PI / 2, 0)),
                  ONE,
                ),
              );
              marks.instanceMatrix.needsUpdate = true;
            }
        }
        if ((k >= 1 && !b.hit && (b.tm = (b.tm || 0) + dt) > 0.5) || (b.hit && (b.tm = (b.tm || 0) + dt) > 0.35)) {
          b.vv =
            (b.vv || 0) +
            ((b.hit ? 7.5 : ds < -2 ? 7 : ds < 16 ? 0.9 : 3) - (b.vv || 0)) * Math.min(1, (b.hit ? 6 : 3) * dt);
          const nc = (b.cr || 0) + b.vv * dt;
          if (
            ds < 7 &&
            ds > -4 &&
            touch(b.stop + b.d * nc, b.hx, b.deep, b.s, 1.5) &&
            Math.sign(S.x - b.mesh.position.x) == b.d
          )
            b.vv = 0;
          else b.cr = nc;
        }
        b.mesh.position.x = -b.d * 34 + (b.stop + b.d * 34) * e + b.d * (b.cr || 0);
        b.dv =
          (b.dv || 0) +
          ((k > 0.76 && k < 0.995 ? 1 : 0) * (b.t == 'scoot' ? 0.16 : 0.045) - (b.dv || 0)) * Math.min(1, 14 * dt);
        b.body.rotation.z = -b.dv;
        if (ds > 8 && ds < 62 && !b.skip) hint = b.d > 0 ? '→ 叭！' : '叭！ ←';
      }
      continue;
    }
    if (b.who) {
      people(b, dt);
      if (b.t == 'bike' && b.go && b.s - S.s > 6 && b.s - S.s < 46 && Math.abs(b.x) < 6.8)
        hint = b.d > 0 ? '→ 叮鈴鈴' : '叮鈴鈴 ←';
      continue;
    }
    if (b.fly) {
      b.fly.y -= IG * dt;
      b.body.position.addScaledVector(b.fly, dt);
      b.body.rotation.x += b.spin.x * dt;
      b.body.rotation.z += b.spin.z * dt;
      const z = b.s - b.body.position.z,
        gd = height(z) - height(b.s) + 0.15;
      if (b.body.position.y < gd) {
        b.body.position.y = gd;
        b.fly.y = Math.abs(b.fly.y) * 0.4;
        b.fly.x *= 0.8;
        b.fly.z *= 0.8;
        b.spin.multiplyScalar(0.7);
      }
    }
    if (b.tipT && S.t - b.tipT < 0.7) {
      b.x += Math.sign(b.tip) * 3.4 * dt;
      b.mesh.position.x = b.x;
    }
    if (b.tip) b.body.rotation.z += (-b.tip * 1.35 - b.body.rotation.z) * Math.min(1, 6 * dt);
    if (b.t == 'stove' && !b.hit && b.s - S.s < 45 && (b.k = (b.k || 0) + dt) > 0.2) {
      b.k = 0;
      puff(b.x, height(b.s) + 0.75, -b.s, '#dedcd6', 0.3);
    }
  }
  if (hint != S.hint) {
    S.hint = hint;
    if (hint.includes('叭'))
      sfx(bumps.some((b) => b.gg && b.t == 'scoot' && b.s - S.s < 62 && b.s > S.s) ? 'beep' : 'horn');
    else if (hint.includes('叮')) sfx('bell');
    else if (hint) sfx('bus');
    const e = $('#hint');
    if (hint) e.textContent = hint;
    e.className = hint ? 'on' : '';
  }
  if (S.ft > 0)
    for (const o of items)
      if (o.in && o.body.position.y > 0.3 && !(o.free > S.t)) {
        const b = o.body;
        b.velocity.x -= (b.velocity.x * 8 + b.position.x * 9) * dt;
        b.velocity.z -= (b.velocity.z * 5 + b.position.z * 9) * dt;
      }
  if (S.th > 0 && (S.th -= dt) <= 0) {
    S.hv -= 1.6;
    S.shake = 0.55;
    thud(S.hit);
  } // 貨落回車斗的那一震 // 接貨輔助：稍微往車斗中間靠
  for (const o of items) if (o.th > 0 && (o.th -= dt) <= 0) o.body.collisionFilterMask = 3;
  guard();
  if (run && !S.air && !ds && !(S.ft > 0) && S.s < 184 && (S.nx = !HARD && S.s >= S.plan[0] ? 0 : S.nx - dt) <= 0) {
    S.nx = (HARD ? R(2.4, 1.2) : R(3, 1.5)) * S.loose;
    S.hv += 0.45;
    pop1(R(1, 0.8), 1);
  } // 路面顛簸：不管怎麼騎，隔一陣子就有東西掉
  world.step(dt);
  S.hv += (-S.hop * 190 - S.hv * 11) * dt;
  S.hop += S.hv * dt;
  S.shake *= Math.exp(-4.5 * dt);
  for (const o of items)
    if (o.in) {
      if (S.mode != 'title' && out(o.body.position) && !S.fin) {
        if (safe(o)) {
          o.body.position.set(R(0.3, -0.3), 0.7, R(0.5, -0.5));
          o.body.velocity.setZero();
        } else eject(o);
      }
    } else loose(o, dt);
}
let lean = 0,
  yaw = 0,
  fly = 0;
function sync(f = 0.18) {
  const fl = S.air || S.ft > 0.1;
  lean += ((fl ? 0 : -S.ax * 0.022) - lean) * f;
  if (!fl) yaw += (-S.vx * 0.05 - yaw) * f;
  S.cy = (S.cy || 0) + ((S.up && !S.air ? 0.16 : 0) - (S.cy || 0)) * Math.min(1, f * 1.6);
  truck.position.set(S.x, S.Y + S.cy + Math.max(-0.1, S.hop * 0.5), -S.s);
  truck.rotation.set(S.pitch + S.hop * 0.2, yaw + S.spin, lean + S.roll + clamp(S.om * 0.045, -0.16, 0.16), 'YXZ');
  for (const w of tyres) w.rotation.x -= S.v * 0.05;
  fly += ((S.air ? 1 : 0) - fly) * 0.25;
  const c = S.s * 1.1;
  if (S.fin < 2) {
    legs.forEach((l, i) =>
      l.rotation.set(
        (S.mode == 'run' ? Math.sin(c + i * Math.PI) * 0.35 : 0) * (1 - fly) + fly * 0.7,
        0,
        (i ? 1 : -1) * fly * 0.95,
      ),
    );
    boss.position.y = 1.02 + fly * 0.16;
    if (crank && S.mode == 'run') crank.rotation.x = Math.PI / 2 - c;
  }
  if (S.fin < 2)
    for (const o of items)
      if (o.in) {
        const b = o.body;
        o.mesh.position.set(b.position.x, b.position.y + BY, b.position.z);
        o.mesh.quaternion.copy(b.quaternion);
      }
  truck.updateMatrixWorld(true);
  key.target.position.set(0, S.Y, -S.s - 12);
  key.position.copy(key.target.position).addScaledVector(KEY, 60);
}
