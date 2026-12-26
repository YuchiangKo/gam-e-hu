/* ---------- 鏡頭與操作 ---------- */
const eye = new T.Vector3(),
  aim = new T.Vector3(),
  lk = new T.Vector3();
function camera(dt, snap) {
  const since = S.t - S.end,
    wide = innerWidth > 700,
    y = S.Y,
    done = S.mode == 'bill';
  let k = 9,
    ky = 6;
  if (S.cut) {
    S.cut = 0;
    snap = true;
  }
  if (S.mode == 'title') {
    eye.set(wide ? -1.7 : -0.3, y + 2.6, -S.s + (wide ? 4.8 : 6.2));
    aim.set(wide ? -1.3 : 0, y + (wide ? 0.7 : 0.2), -S.s - 4);
    k = ky = 5;
  } else if (S.fin == 2) {
    const b = gy(STALL.x, STALL.s);
    eye.set(STALL.x - 0.5 + (wide && done ? 0.3 : 0), b + 1.72, -STALL.s + (wide ? 5.7 : 7.4));
    aim.set(STALL.x + (wide && done ? 1.05 : 0), b + (wide ? 1.05 : done ? -0.1 : 1), -STALL.s);
    k = ky = 3;
  } else if (S.fin == 1 && !S.n) {
    eye.set(WX - 0.9, SEA + 1.35, -WS + (wide ? 4.7 : 5.8));
    aim.set(WX + (wide && done ? 0.9 : 0), SEA + (wide ? 0.3 : done ? -0.6 : 0.2), -WS - 1.2);
    k = ky = 1.9;
  } else if (S.mode != 'run' && since > 0.3) {
    eye.set(1.6, y + 3.7, -S.s + 9.5);
    aim.set(1.8, y + 0.1, -S.s - 6);
    k = ky = 2.6;
  } else {
    S.pull = (S.pull || 0) + (((S.air && !S.open) || S.ft > 0.1 ? 1.5 : 0) - (S.pull || 0)) * Math.min(1, dt * 4.5);
    S.lead = (S.lead || 0) + (clamp(S.vx * 0.2 + S.steer * 0.7, -1.9, 1.9) - (S.lead || 0)) * Math.min(1, dt * 5);
    const tall = innerWidth < innerHeight ? 1 : 0,
      b = S.s - 5.5 - S.pull - tall * 1.7 - 3.4 * clamp((S.s - (S.brk || 999)) / 20, 0, 1);
    eye.set(
      clamp(S.x * 0.86 + S.lead * 0.25, -6.7, 6.7),
      Math.max(height(b) + 1.75, (S.air ? y * 0.5 + height(S.s) * 0.5 : y) + 2.25 + tall * 0.9),
      -b,
    );
    aim.set(
      clamp(S.x * 0.92 + S.lead, -8, 8),
      (S.air ? y * 0.35 + height(S.s) * 0.25 : y * 0.6) + height(S.s + 9) * 0.4 - 0.12,
      -S.s - 7,
    );
    ky = S.air ? 3.6 : 7;
  }
  const f = snap ? 1 : 1 - Math.exp(-k * dt),
    fy = snap ? 1 : 1 - Math.exp(-ky * dt),
    r = S.mode == 'run' && S.t > 0.9;
  cam.position.x += (eye.x - cam.position.x) * f;
  cam.position.y += (eye.y - cam.position.y) * fy;
  cam.position.z = r ? eye.z : cam.position.z + (eye.z - cam.position.z) * f;
  cam.position.y = Math.max(cam.position.y, gy(cam.position.x, -cam.position.z) + 0.8);
  lk.x += (aim.x - lk.x) * f;
  lk.y += (aim.y - lk.y) * fy;
  lk.z = r ? aim.z : lk.z + (aim.z - lk.z) * f;
  if (!calm && S.shake > 0.02) {
    cam.position.x += R(0.07, -0.07) * S.shake;
    cam.position.y += R(0.08, -0.08) * S.shake;
  }
  cam.lookAt(lk);
  {
    const q = -cam.position.z;
    for (const [z, o] of tiny) o.visible = z + 36 > q - 6 && (z < q + (MOB ? 70 : 100) || (S.mode != 'run' && z > 170));
    roll(q, S.mode == 'run');
  }
  dome.position.copy(cam.position);
  if (S.sand != (S.sand = S.s > 184)) document.documentElement.classList.toggle('sand', S.sand); // 底部顏色跟著換
  if (S.mode == 'stop') finale();
  party(dt);
}
function start() {
  wake();
  if (S.mode == 'run' || S.mode == 'stop') return;
  if (S.mode == 'bill') {
    reset();
    camera(0, true);
  }
  S.mode = 'run';
  sharpen();
  S.t = 0;
  S.Y = height(S.s) + 1.5;
  S.VY = 0;
  S.air = true;
  S.shake = 0;
  S.open = 1;
  letGo();
  $('#title').hidden = $('#bill').hidden = true;
  $('#hud').hidden = false;
  $('#ctl').className = '';
  document.activeElement?.blur();
}
let paused = false;
const pause = (v) => {
    if (v && S.mode != 'run' && S.mode != 'stop') return;
    paused = v;
    $('#pause').hidden = !v;
    if (v) {
      AC?.suspend();
      loud();
    } else if (AC) wake();
    letGo();
    if (v) $('#res').focus({ preventScroll: true });
    else document.activeElement?.blur();
  },
  again = () => {
    pause(false);
    reset();
    camera(0, true);
    $('#hint').className = '';
    start();
  };
$('#bp').onclick = () => pause(!paused);
$('#res').onclick = () => pause(false);
$('#br').onclick = $('#re2').onclick = again;
addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true);
});
// 接完電話、切回來後聲音可能停住：點一下就恢復
for (const n of ['touchend', 'click'])
  addEventListener(n, () => {
    if (AC && !paused && AC.state != 'running') wake();
  });
if (MOB) $('#ph').hidden = true;
const held = new Map(),
  steer = () => {
    S.steer = clamp(
      [...held.values()].reduce((a, b) => a + b, 0),
      -1,
      1,
    );
  },
  // 手機的虛擬搖桿：左右推，推越多轉越快；到沙灘變成甩尾按鈕
  stick = $('#stick'),
  letGo = () => {
    stick.pid = null;
    stick.style.setProperty('--x', 0);
    held.clear();
    S.steer = 0;
  },
  push = (e) => {
    const b = stick.getBoundingClientRect(),
      v = clamp((e.clientX - b.left - b.width / 2) / (b.width * 0.36), -1, 1);
    stick.style.setProperty('--x', v);
    held.set('stick', Math.abs(v) < 0.12 ? 0 : v);
    steer();
  },
  keys = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
addEventListener('keydown', (e) => {
  if (!e.repeat && (e.code == 'KeyP' || e.code == 'Escape')) return pause(!paused);
  if (!e.repeat && e.code == 'KeyM') return setMute(!mute);
  if (!e.repeat && e.code == 'KeyR' && S.mode != 'title') return again();
  if (paused) return;
  if (e.code == 'Space' && S.mode == 'run') {
    e.preventDefault();
    if (!e.repeat) drift();
  }
  if (keys[e.code]) {
    held.set(e.code, keys[e.code]);
    steer();
    e.preventDefault();
  }
});
addEventListener('keyup', (e) => {
  held.delete(e.code);
  steer();
});
addEventListener('blur', () => {
  held.clear();
  steer();
});
addEventListener('pointerdown', (e) => {
  if (e.target.closest('#ctl')) return;
  if (!$('#vol').hidden) showVol(false);
  if (e.target.closest('button') || MOB) return;
  if (S.mode == 'run' && S.s >= ASK) return drift();
  held.set(e.pointerId, e.clientX < innerWidth / 2 ? -1 : 1);
  steer();
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, (e) => {
    held.delete(e.pointerId);
    steer();
  });
stick.hidden = !MOB;
stick.onpointerdown = (e) => {
  e.preventDefault();
  if (paused || S.mode != 'run') return;
  if (stick.className == 'go') return drift();
  if (stick.pid != null) return;
  stick.pid = e.pointerId;
  try {
    stick.setPointerCapture(e.pointerId);
  } catch {}
  push(e);
};
stick.onpointermove = (e) => e.pointerId === stick.pid && push(e);
stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = (e) => e.pointerId === stick.pid && letGo();
if (MOB) $('#how span').textContent = '推搖桿幫老闆閃人閃車，到沙灘點一下搖桿，甩尾停好就能開店。';
$('#go').onclick = () => {
  HARD = false;
  reset();
  camera(0, true);
  start();
};
$('#go2').onclick = () => {
  HARD = true;
  reset();
  camera(0, true);
  start();
};
$('#again').onclick = start;
$('#menu').onclick = $('#menu2').onclick = () => {
  pause(false);
  reset();
  camera(0, true);
  $('#hint').className = '';
  $('#bill').hidden = $('#hud').hidden = true;
  $('#title').hidden = false;
  $('#ctl').className = 'idle';
};
const D = 1 / 120;
let last = 0,
  acc = 0,
  fn = 0,
  ft = 0;
function advance(dt) {
  if (S.hold > 0) S.hold -= dt;
  const want =
    S.hold > 0
      ? 0.04
      : S.mode == 'run' && S.s > ASK && S.q < 0
        ? 0.68
        : S.mode == 'stop' && S.t - S.end < 0.35
          ? 0.5
          : 1;
  S.slow += (want - S.slow) * Math.min(1, dt * 12);
  acc += dt * S.slow;
  while (acc >= D) {
    step(D);
    acc -= D;
  }
  sync();
  hum();
  camera(dt * S.slow);
  U.time.value += dt;
  sea.position.y = SEA + Math.sin(U.time.value * 0.9) * 0.045;
  dust(dt * S.slow);
  beach(U.time.value);
  street(U.time.value);
  soar(U.time.value);
  if (S.mode == 'run') hud();
}
// 連續三秒太慢才降一點解析度，最低 1.2 倍（再低就糊了）；
// 降了也沒變快（例如省電模式固定 30 fps），就調回最清楚，不再降
const clarity = { slow: 0, from: 0, off: false };
function easeOff(f) {
  if (clarity.off || S.mode != 'run') return (clarity.slow = 0);
  if (clarity.from) {
    if (++clarity.slow < 3) return;
    if (f < clarity.from + 3) {
      clarity.off = true;
      sharpen();
    }
    clarity.from = clarity.slow = 0;
    return;
  }
  clarity.slow = f < 48 ? clarity.slow + 1 : 0;
  if (clarity.slow < 3 || ratio <= Math.min(1.2, SHARP)) return;
  clarity.from = f;
  clarity.slow = 0;
  ratio = Math.max(Math.min(1.2, SHARP), ratio - 0.15);
  size();
}
function sharpen() {
  clarity.slow = clarity.from = 0;
  if (ratio == SHARP) return;
  ratio = SHARP;
  size();
}
function frame(t) {
  requestAnimationFrame(frame);
  const raw = (t - last) / 1000 || 0;
  last = t;
  if (window.__hold || paused) return;
  advance(Math.min(0.05, raw));
  ren.render(scene, cam);
  fn++;
  ft += raw;
  if (raw > 0.5 || t < 4000) fn = ft = 0;
  if (ft >= 1) {
    const f = fn / ft;
    $('#fps').textContent = Math.round(f) + ' fps';
    easeOff(f);
    fn = ft = 0;
  }
}
const crowd = [],
  folk = (p, x, s, o = {}) => {
    const m = person(p),
      g = new T.Group();
    shade(m);
    g.add(m);
    g.position.set(x, gy(x, s), -s);
    scene.add(g);
    crowd.push({ g, m, x, s, ...o });
    return m;
  },
  SH = ['#efe9dc', '#c98f7c', '#7d9bb0', '#d6b45e', '#8fa889', '#b98a9c'],
  PT = ['#5d5f72', '#44608a', '#7a6a58', '#4b4a52'];
[
  [-14, 227, 0.75, 1],
  [-13.2, 227.5, 0.75, 1],
  [16, 226.6, 0.6, -1],
  [24, 227.4, 1.9, -1],
  [-26, 226.4, 1.8, 1],
].forEach(([x, s, v, d], i) =>
  folk(
    {
      shirt: SH[i],
      pants: PT[i % 4],
      hair: ['#2d2623', '#5a4636', '#c9c6c2', '#2d2623', '#2d2623'][i],
      shorts: i > 2,
      h: 0.95,
    },
    x,
    s,
    { v, d, walk: 1 },
  ),
);
folk({ shirt: SH[3], pants: PT[1], hair: '#2d2623', shorts: 1, h: 0.68 }, -9.6, 215.5, { face: 1, toss: 0 });
folk({ shirt: SH[1], pants: PT[2], hair: '#3a2c22', shorts: 1, h: 0.66 }, -5.9, 217, { face: -1, toss: 1 });
folk({ shirt: SH[4], pants: PT[0], hair: '#2d2623', shorts: 1, h: 0.6 }, -12.6, 221.5, { sit: 1, face: 1 });
folk({ shirt: SH[5], pants: PT[2], hair: '#2d2623', shorts: 1, h: 0.62 }, -11.5, 221.9, { sit: 1, face: -1 });
folk({ shirt: SH[2], pants: PT[3], hair: '#5a4636', shorts: 1, h: 0.93 }, -11.6, 210.2, { sit: 1, face: 1 });
folk({ shirt: SH[0], pants: PT[1], hair: '#2d2623', cap: '#d6b45e', shorts: 1, h: 0.72 }, 12.5, 220, {
  face: 1,
  kite: 1,
});
const castle = grp(
  ...[
    [0, 0, 0.3, 0.34],
    [0.42, 0.1, 0.2, 0.26],
    [-0.38, 0.16, 0.19, 0.24],
    [0.05, 0.4, 0.17, 0.2],
  ].map(([x, z, q, h]) => mesh(new T.CylinderGeometry(q * 0.72, q, h, 12), mat('#c9ad7c'), x, h / 2, z)),
);
castle.position.set(-12.05, gy(-12, 221.2), -221.1);
shade(castle);
scene.add(castle);
const bb = mesh(new T.SphereGeometry(0.2, 16, 12), mat('#e9e2d2'));
bb.add(
  mesh(new T.TorusGeometry(0.2, 0.03, 6, 20), mat('#c8564a')),
  mesh(new T.TorusGeometry(0.2, 0.03, 6, 20).rotateY(1.57), mat('#4f7f95')),
);
shade(bb);
const kite = mesh(new T.CircleGeometry(0.75, 4), mat('#d0624f', { side: T.DoubleSide })),
  kl = new T.Line(
    new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
    new T.LineBasicMaterial({ color: '#efe9dc' }),
  );
kl.frustumCulled = false;
scene.add(bb, kite, kl);
const ama = folk(
    {
      shirt: '#b06a7c',
      print: tex(
        256,
        256,
        (g, w) => {
          g.fillStyle = '#8e4a63';
          g.fillRect(0, 0, w, w);
          for (let i = 0; i < 34; i++) {
            const x = (i * 97) % 256,
              y = (i * 61) % 256,
              q = 10 + (i % 3) * 4;
            for (const [a, b] of [
              [0, 0],
              [256, 0],
              [-256, 0],
              [0, 256],
              [0, -256],
            ]) {
              for (let k = 0; k < 5; k++) {
                g.fillStyle = ['#f1d9cf', '#e6a7a0', '#e8c98a'][i % 3];
                g.beginPath();
                g.arc(x + a + Math.cos(k * 1.257) * q * 0.6, y + b + Math.sin(k * 1.257) * q * 0.6, q * 0.48, 0, 7);
                g.fill();
              }
              g.fillStyle = '#d9a13a';
              g.beginPath();
              g.arc(x + a, y + b, q * 0.3, 0, 7);
              g.fill();
            }
          }
        },
        true,
      ),
      pants: '#3f4256',
      hair: '#d5d2cc',
      bun: 1,
      h: 0.93,
    },
    STALL.x - 1.62,
    STALL.s - 1.75,
    { fam: 1 },
  ),
  kid = folk(
    { shirt: '#e3b63c', pants: '#3f6f94', hair: '#2d2623', shorts: 1, cap: '#c8564a', h: 0.6 },
    STALL.x - 0.84,
    STALL.s - 1.83,
    { fam: 2 },
  );
ama.limbs[1].fore.add(
  (() => {
    const b = look.bag(0);
    b.scale.multiplyScalar(0.72);
    b.position.set(0.03, -0.45, 0);
    b.rotation.y = Math.PI / 2;
    return b;
  })(),
);
function beach(t) {
  const on = S.s > 95;
  for (const c of crowd) {
    c.g.visible = on;
    if (!on) continue;
    const L = c.m.limbs;
    if (c.walk) {
      let x = c.x + c.d * c.v * t;
      x = ((((x + 32) % 64) + 64) % 64) - 32;
      c.g.position.set(x, gy(x, c.s), -c.s);
      c.m.rotation.y = c.d > 0 ? 0 : Math.PI;
      const p = t * c.v * 5.2,
        a = c.v > 1.2 ? 0.8 : 0.42;
      L.forEach((l, i) => (l.rotation.z = Math.sin(p + [0, Math.PI, Math.PI, 0][i]) * a));
    } else if (c.fam) {
      const p = Math.sin(t * 5.5);
      c.m.rotation.y = Math.PI / 2 + (c.fam == 1 ? 0.05 : -0.1);
      if (c.fam == 1) {
        L[3].rotation.set(-0.5, 0, 0.12);
        L[1].rotation.set(0, 0, 0.15 + Math.sin(t * 1.4) * 0.06);
      } else {
        L[1].rotation.set(1.62, 0, 0);
        L[3].rotation.set(-0.25, 0, 1.75 + p * 0.14);
        c.m.position.y = Math.max(0, Math.sin(t * 7)) * (Math.sin(t * 0.9) > 0 ? 0.09 : 0);
        L[0].rotation.z = p * 0.08;
        L[2].rotation.z = -p * 0.08;
      }
      if (S.party) {
        // 完美開張：阿嬤舉手，小孩舉雙手一起跳
        L[3].rotation.set(0, 0, 2.7 + p * 0.2);
        if (c.fam == 2) L[1].rotation.set(0, 0, 2.7 - p * 0.2);
        c.m.position.y = calm ? 0 : Math.abs(p) * (c.fam == 2 ? 0.2 : 0.05);
      } else if (c.fam == 1) c.m.position.y = 0;
    } else {
      c.m.rotation.y = c.face > 0 ? 0 : Math.PI;
      if (c.sit) {
        c.m.position.y = -0.62 * c.m.scale.y;
        L[0].rotation.z = L[2].rotation.z = 1.45;
        L[1].rotation.z = 0.9 + Math.sin(t * 3 + c.x) * 0.35;
        L[3].rotation.z = 0.9 + Math.sin(t * 3 + c.x + 2) * 0.35;
      } else if (c.kite) {
        L[1].rotation.z = L[3].rotation.z = 1.9 + Math.sin(t * 1.3) * 0.15;
      } else {
        const k = (t * 0.55 + c.toss * 0.5) % 1,
          q = Math.max(0, 1 - Math.min(k, 1 - k) * 7);
        L[1].rotation.z = L[3].rotation.z = 1.1 + q * 1.5;
        c.m.position.y = q * 0.16;
      }
    }
  }
  bb.visible = kite.visible = kl.visible = castle.visible = on;
  if (!on) return;
  const k = (t * 1.1) % 2,
    e = k < 1 ? k : 2 - k;
  bb.position.set(-9.3 + 3.1 * e, gy(-8, 216) + 1.35 + Math.sin(Math.PI * (k % 1)) * 1.7, -215.5 - 1.5 * e);
  bb.rotation.z = t * 4;
  const kx = 17 + Math.sin(t * 0.7) * 1.6,
    ky = SEA + 9 + Math.sin(t * 1.1) * 0.7;
  kite.position.set(kx, ky, -229);
  kite.rotation.set(-0.35, 0.3, Math.sin(t * 1.6) * 0.25);
  const a = kl.geometry.attributes.position;
  a.setXYZ(0, 12.95, gy(12.5, 220) + 1.5, -220);
  a.setXYZ(1, kx, ky, -229);
  a.needsUpdate = true;
}
const town = [];
{
  const HR = ['#2d2623', '#3a2c22', '#5a4636', '#c9c6c2', '#1f1b1a'],
    PN = ['#5d5f72', '#44608a', '#7a6a58', '#4b4a52', '#6d7a68', '#8c7a86'];
  let n = 0;
  const mk = (x, s, face, o, ex = {}) => {
    const m = person({
        shirt: SHIRT[(n * 5) % 12],
        pants: PN[(n * 7) % 6],
        hair: HR[(n * 3) % 5],
        long: n % 4 == 1,
        bun: n % 5 == 3,
        skirt: n % 4 == 1,
        shorts: n % 3 == 0,
        h: 0.86 + ((n * 37) % 14) / 100,
        ...ex,
      }),
      g = new T.Group();
    n++;
    m.rotation.y = face;
    shade(m);
    g.add(m);
    g.position.set(x, height(s) + 0.16, -s);
    scene.add(g);
    town.push({ g, m, x, s, ph: n * 1.7, ...o });
    return g;
  };
  const kinds = ['walk', 'sit', 'walk', 'chat', 'call', 'walk', 'bag', 'chat', 'walk', 'sit', 'call', 'walk'];
  let i = 0;
  for (let s = -153; s < 174; s += 16.5) {
    if (inJ(s) || inJ(s - 3) || inJ(s + 3)) {
      continue;
    }
    const e = i % 2 ? -1 : 1,
      k = kinds[i % 12],
      x = e * 11.3;
    i++;
    if (k == 'walk') mk(x, s, 0, { walk: 1, v: 0.8 + (i % 3) * 0.25, span: 5 });
    else if (k == 'bag') mk(e * 11.2, s, 0, { walk: 1, v: 0.7, span: 5 }, { bag: 1, bun: 1, long: 0, hair: '#c9c6c2' });
    else if (k == 'chat') {
      mk(x - 0.05, s + 0.42, -Math.PI / 2, { talk: 1 });
      mk(x, s - 0.42, Math.PI / 2, { talk: 2 });
    } else if (k == 'sit') {
      const g = mk(e * 11.4, s, e > 0 ? Math.PI : 0, { sit: 1 }, { skirt: 0, long: 0, hair: '#c9c6c2', shorts: 1 });
      const st = look.stool(0);
      st.position.y = 0.19;
      g.add(st);
      const f = look.fan(0);
      f.position.set(0.04, -0.4, 0.02);
      town.at(-1).m.limbs[3].fore.add(f);
    } else
      mk(e * 11.4, s, e > 0 ? Math.PI : 0, { call: 1 }, { apron: ['#8f4433', '#3f5f52'][i % 2], skirt: 0, long: 0 });
  }
}
function street(t) {
  for (const c of town) {
    const q = c.s - S.s;
    c.g.visible = q > -9 && q < 58;
    const nr = q < 26;
    if (nr !== c.nr) {
      c.nr = nr;
      c.g.traverse((o) => {
        if (o.isMesh) o.castShadow = nr;
      });
    }
    if (!c.g.visible) continue;
    const L = c.m.limbs;
    if (c.walk) {
      const T2 = (c.span * 2) / c.v,
        u = ((t + c.ph * 3) % (T2 * 2)) / T2,
        f = u < 1 ? u : 2 - u,
        s = c.s - c.span + c.span * 2 * f;
      c.g.position.set(c.x, height(s) + 0.16, -s);
      c.m.rotation.y = u < 1 ? Math.PI / 2 : -Math.PI / 2;
      const p = t * c.v * 5.4 + c.ph;
      L.forEach((l, i) => (l.rotation.z = Math.sin(p + [0, Math.PI, Math.PI, 0][i]) * 0.42));
    } else if (c.sit) {
      c.m.position.y = -0.38 * c.m.scale.y;
      L[0].rotation.z = L[2].rotation.z = 1.4;
      L[1].rotation.z = 0.7;
      L[3].rotation.z = 1.5 + Math.sin(t * 7 + c.ph) * 0.22;
    } else if (c.call) {
      L[3].rotation.z = 2.5 + Math.sin(t * 6 + c.ph) * 0.35;
      L[1].rotation.z = 0.3;
    } else {
      L[1].rotation.z = 0.35 + Math.max(0, Math.sin(t * 1.9 + c.ph)) * 0.9;
      L[3].rotation.z = 0.2 + Math.max(0, Math.sin(t * 1.3 + c.ph + 2)) * 0.6;
    }
  }
}
const stoves = [];
{
  const flower = tex(
      256,
      256,
      (g, w) => {
        g.fillStyle = '#b8322f';
        g.fillRect(0, 0, w, w);
        for (let i = 0; i < 13; i++) {
          const x = (i * 83) % 256,
            y = (i * 137) % 256,
            q = 26 + (i % 3) * 7;
          for (const [dx, dy] of [
            [0, 0],
            [256, 0],
            [-256, 0],
            [0, 256],
            [0, -256],
          ]) {
            g.fillStyle = i % 2 ? '#f3b9c4' : '#f7ead8';
            for (let k = 0; k < 6; k++) {
              g.beginPath();
              g.ellipse(
                x + dx + Math.cos(k * 1.047) * q * 0.55,
                y + dy + Math.sin(k * 1.047) * q * 0.55,
                q * 0.5,
                q * 0.36,
                k * 1.047,
                0,
                7,
              );
              g.fill();
            }
            g.fillStyle = '#e8b23f';
            g.beginPath();
            g.arc(x + dx, y + dy, q * 0.24, 0, 7);
            g.fill();
            g.fillStyle = '#3f7f5a';
            for (const a of [0.5, 2.6]) {
              g.beginPath();
              g.ellipse(x + dx + Math.cos(a) * q * 1.25, y + dy + Math.sin(a) * q * 1.25, q * 0.42, q * 0.17, a, 0, 7);
              g.fill();
            }
          }
        }
      },
      true,
    ),
    bamb = mat('#c2a468');
  const quilt = (k) => {
    const g = new T.Group();
    for (const e of [-1, 1])
      g.add(
        tube(bamb, 0.025, [-0.25, 0, e * 0.95], [0.05, 1.65, e * 0.95]),
        tube(bamb, 0.025, [0.25, 0, e * 0.95], [-0.05, 1.65, e * 0.95]),
      );
    g.add(tube(bamb, 0.022, [0, 1.56, -1.25], [0, 1.56, 1.25]));
    if (k) {
      const q = new T.PlaneGeometry(1.7, 2.1, 14, 20),
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const z = p.getX(i),
          v = p.getY(i),
          a = v > 0 ? 1 : -1;
        p.setXYZ(
          i,
          a * (0.05 + Math.min(0.06, Math.abs(v) * 0.2)) + Math.sin(z * 7) * 0.018 * Math.abs(v),
          1.6 - Math.max(0, Math.abs(v) - 0.05) * 1.05,
          z,
        );
      }
      q.computeVertexNormals();
      g.add(mesh(q, mat('#fff', { map: flower, side: T.DoubleSide, roughness: 0.9 })));
    } else
      ['#efe9dc', '#7d9bb0', '#d6b45e', '#c98f7c'].forEach((c, i) => {
        const m = mat(c, { side: T.DoubleSide }),
          z = -0.78 + i * 0.52;
        g.add(
          mesh(new RB(0.03, 0.52, 0.34, 2, 0.012), m, 0, 1.24, z),
          mesh(new RB(0.03, 0.16, 0.52, 2, 0.012), m, 0, 1.42, z),
        );
      });
    return grp(...bake(g, 1, 1).children);
  };
  const near = (s) => scoots.some((z) => Math.abs(z - s) < 1.7),
    L = [
      'stove',
      'quilt',
      'fish',
      'cloth',
      'dry',
      'stove',
      'quilt',
      'dry',
      'cloth',
      'fish',
      'stove',
      'quilt',
      'cloth',
      'dry',
      'quilt',
      'cloth',
      'stove',
      'quilt',
    ];
  let s = -148;
  L.forEach((t, i) => {
    const e = i % 2 ? -1 : 1;
    let k = 0;
    while ((near(s * 1) || inJ(s) || inJ(s + 2) || inJ(s - 2)) && k++ < 30) s += 1.3;
    if (s > 174) return;
    const g = t == 'quilt' ? quilt(1) : t == 'cloth' ? quilt(0) : obs[t]()[0];
    if (t == 'stove') g.scale.setScalar(0.85);
    if (t == 'fish' || t == 'dry') {
      g.scale.setScalar(0.62);
      g.rotation.y = 1.57;
    }
    const h = new T.Group();
    h.add(g);
    if (obs[t]) props.push([t, g]);
    if (t == 'stove') {
      const p = person({
        shirt: ['#b98a9c', '#7d8f7a', '#c9b489'][i % 3],
        pants: '#55586a',
        hair: '#8a8580',
        bun: 1,
        h: 0.92,
      });
      p.position.set(e * 0.95, 0, 0.1);
      p.rotation.y = e > 0 ? Math.PI : 0;
      p.limbs[1].rotation.z = p.limbs[3].rotation.z = 1.25;
      h.add(p);
      stoves.push([e * 9.3, s]);
    }
    shade(h);
    walls.push({
      x: e * 9.35,
      s,
      r: t == 'quilt' || t == 'cloth' ? 0.32 : 0.5,
      l: t == 'quilt' || t == 'cloth' ? 1.2 : 0.5,
      t,
    });
    h.position.set(e * (t == 'quilt' || t == 'cloth' ? 9.4 : 9.3), height(s) + 0.16, -s);
    h.traverse((o) => {
      if (o.isMesh) o.frustumCulled = true;
    });
    scene.add(h);
    s += R(20, 15);
  });
}

reset();
camera(0, true);
{
  const g = new T.Group();
  for (const k in obs) g.add(obs[k](1)[0]);
  for (const k in walk) g.add(walk[k]()[0]);
  for (const k in fleet) for (const [m] of fleet[k]) g.add(m.clone());
  for (const k in car) g.add(car[k]()[0]);
  scene.add(g);
  ren.compile(scene, cam);
  scene.traverse((o) => {
    for (const m of [].concat(o.material || []))
      for (const k of ['map', 'emissiveMap', 'bumpMap']) if (m[k]) ren.initTexture(m[k]);
  });
  g.removeFromParent();
}
requestAnimationFrame(frame);
window.__game = {
  hard(v) {
    HARD = v;
  },
  tune,
  jukebox,
  block,
  scene,
  cam,
  truck,
  synth,
  band,
  walls,
  get S() {
    return S;
  },
  get items() {
    return items;
  },
  get bumps() {
    return bumps;
  },
  advance,
  reset,
  start,
  left,
  drift,
  draw: () => ren.render(scene, cam),
  ren,
};
