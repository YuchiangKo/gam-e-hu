/* ---------- 音效：不用任何音檔，全部用振盪器和雜訊合成 ---------- */
const MAT = {
  jar: 'glass',
  soda: 'glass',
  bowl: 'glass',
  pig: 'glass',
  fish: 'water',
  kettle: 'metal',
  robot: 'metal',
  tin: 'metal',
  malt: 'metal',
  top: 'wood',
  copter: 'wood',
  abacus: 'beads',
  poke: 'wood',
  card: 'wood',
  duster: 'soft',
  ball: 'ball',
  balloon: 'soft',
  cotton: 'soft',
  puppet: 'soft',
  bag: 'soft',
  bean: 'beads',
  snack: 'crisp',
  kumquat: 'beads',
  slipper: 'flop',
  stool: 'plastic',
  gun: 'plastic',
  pinwheel: 'crisp',
  fan: 'crisp',
  corn: 'flop',
  tanghulu: 'wood',
};
function synth(A, dest) {
  const lim = A.createDynamicsCompressor();
  lim.threshold.value = -14;
  lim.ratio.value = 8;
  lim.attack.value = 0.003;
  lim.release.value = 0.18;
  const out = A.createGain();
  out.gain.value = 0.9;
  out.connect(lim);
  lim.connect(dest);
  let dst = out;
  const N = A.createBuffer(1, A.sampleRate * 2, A.sampleRate),
    nd = N.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const env = (g, t, v, a, d) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };
  const tone = (f, t, d, v, o = {}) => {
    const s = A.createOscillator(),
      g = A.createGain();
    s.type = o.w || 'sine';
    s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.dt || d));
    env(g, t, v, o.a || 0.003, d);
    let n = s;
    if (o.lp) {
      const l = A.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = o.lp;
      s.connect(l);
      n = l;
    }
    n.connect(g);
    g.connect(dst);
    s.start(t);
    s.stop(t + d + 0.08);
  };
  const hiss = (t, d, v, f, q = 1, o = {}) => {
    const s = A.createBufferSource(),
      b = A.createBiquadFilter(),
      g = A.createGain();
    s.buffer = N;
    s.loop = true;
    b.type = o.w || 'bandpass';
    b.frequency.setValueAtTime(f, t);
    if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d);
    b.Q.value = q;
    env(g, t, v, o.a || 0.002, d);
    s.connect(b);
    b.connect(g);
    g.connect(dst);
    s.start(t, Math.random() * 1.5);
    s.stop(t + d + 0.1);
  };
  const r = (a, b) => a + Math.random() * (b - a),
    part = (f, t, d, v, rs) => rs.forEach((k, i) => tone(f * k, t, d / (1 + i * 0.45), v / (1 + i * 0.8)));
  const pan = (p, fn) => {
      if (!A.createStereoPanner || !p) return fn();
      const q = A.createStereoPanner(),
        k = A.createGain();
      q.pan.value = p;
      k.connect(q);
      q.connect(lim);
      const o = dst;
      dst = k;
      fn();
      dst = o;
    },
    any = (...a) => a[(Math.random() * a.length) | 0];
  const M = {
    glass(t, v) {
      const f = r(1500, 2300);
      part(f, t, 0.34, v * 0.32, [1, 2.32, 3.9]);
      hiss(t, 0.05, v * 0.3, 6200, 1);
    },
    smash(t, v) {
      hiss(t, 0.16, v * 0.8, 5200, 0.7);
      for (let i = 0; i < 8; i++) part(r(2200, 5200), t + r(0, 0.2), r(0.08, 0.22), v * 0.17, [1, 1.52]);
    },
    metal(t, v) {
      const f = r(420, 680);
      part(f, t, 0.5, v * 0.34, [1, 2.76, 5.4, 8.1]);
      hiss(t, 0.03, v * 0.4, 3200, 1);
    },
    wood(t, v) {
      tone(r(300, 460), t, 0.07, v * 0.7, { to: 200 });
      hiss(t, 0.03, v * 0.5, 1500, 2);
    },
    plastic(t, v) {
      tone(r(230, 310), t, 0.09, v * 0.6, { w: 'triangle', to: 150 });
      hiss(t, 0.04, v * 0.4, 1000, 1.6);
    },
    ball(t, v) {
      tone(170, t, 0.18, v * 0.9, { to: 88 });
      tone(420, t, 0.05, v * 0.2);
    },
    soft(t, v) {
      hiss(t, 0.1, v * 1.5, 420, 0.7);
      tone(120, t, 0.07, v * 0.3, { to: 70 });
    },
    flop(t, v) {
      hiss(t, 0.05, v * 0.8, 760, 1.1);
      tone(150, t, 0.07, v * 0.4, { to: 90 });
    },
    crisp(t, v) {
      for (let i = 0; i < 5; i++) hiss(t + i * 0.018 + r(0, 0.01), 0.025, v * 0.45, r(3000, 6000), 1.2);
    },
    beads(t, v) {
      for (let i = 0; i < 6; i++) {
        const q = t + i * 0.028 + r(0, 0.012);
        tone(r(900, 1500), q, 0.03, v * 0.26);
        hiss(q, 0.012, v * 0.3, 3800, 2);
      }
    },
    water(t, v) {
      hiss(t, 0.3, v * 0.7, 900, 0.7, { to: 2600 });
      for (let i = 0; i < 5; i++) tone(r(500, 900), t + r(0.02, 0.25), 0.06, v * 0.2, { to: r(1000, 1700) });
    },
  };
  const loop = (f, q, w = 'bandpass') => {
    const s = A.createBufferSource(),
      b = A.createBiquadFilter(),
      g = A.createGain();
    s.buffer = N;
    s.loop = true;
    b.type = w;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b);
    b.connect(g);
    g.connect(out);
    s.start();
    return { f: b.frequency, g: g.gain };
  };
  const X = {
    M,
    wave: loop(520, 0.35, 'lowpass'),
    sand: loop(2300, 0.5),
    grind: loop(170, 0.9, 'lowpass'),
    // 三輪車的煞車：來令片摩擦（隨輪子轉動忽大忽小）＋低低的「嗚——」
    rub: loop(640, 1.6),
    groan: (() => {
      const g = A.createGain(),
        b = A.createBiquadFilter(),
        os = [];
      g.gain.value = 0;
      b.type = 'lowpass';
      b.frequency.value = 950;
      for (const [k, v] of [
        [1, 0.6],
        [1.012, 0.4],
        [2.02, 0.16],
      ]) {
        const o = A.createOscillator(),
          q = A.createGain();
        o.type = 'triangle';
        o.frequency.value = 300 * k;
        q.gain.value = v;
        o.connect(q);
        q.connect(b);
        o.start();
        os.push([o.frequency, k]);
      }
      b.connect(g);
      g.connect(out);
      return { g: g.gain, os };
    })(),
    // 老腳踏車煞車皮的「嘰——」：音高由 13 依當下的曲子決定
    shriek: (() => {
      const g = A.createGain(),
        am = A.createGain(),
        b = A.createBiquadFilter(),
        nb = A.createBiquadFilter(),
        ng = A.createGain(),
        n = A.createBufferSource(),
        lf = A.createBufferSource(),
        lp = A.createBiquadFilter(),
        ld = A.createGain(),
        os = [];
      g.gain.value = 0;
      am.gain.value = 0.7;
      b.type = nb.type = 'bandpass';
      b.Q.value = 3;
      nb.Q.value = 14;
      ng.gain.value = 1.6;
      n.buffer = lf.buffer = N;
      n.loop = lf.loop = true;
      lp.type = 'lowpass';
      lp.frequency.value = 34; // 煞車皮一黏一滑的抖動
      ld.gain.value = 5;
      lf.connect(lp);
      lp.connect(ld);
      ld.connect(am.gain);
      n.connect(nb);
      nb.connect(ng);
      ng.connect(am);
      for (const [k, v, w] of [
        [1, 0.5, 'sawtooth'],
        [1.006, 0.35, 'triangle'],
        [2.01, 0.12, 'triangle'],
      ]) {
        const o = A.createOscillator(),
          q = A.createGain();
        o.type = w;
        o.frequency.value = 1568 * k;
        q.gain.value = v;
        o.connect(q);
        q.connect(b);
        o.start();
        os.push([o.frequency, k]);
      }
      n.start();
      lf.start();
      b.connect(am);
      am.connect(g);
      g.connect(out);
      return { g: g.gain, b: b.frequency, nb: nb.frequency, os };
    })(),
    // 鏈條空轉的一聲「喀」
    click(t, v) {
      tone(r(1350, 1600), t, 0.012, v * 0.5, { w: 'triangle', to: 900, a: 0.001 });
      hiss(t, 0.014, v, 3400, 2.4, { a: 0.001 });
    },
    // 木頭車斗受力的嘎吱
    creak(t, v) {
      const f = r(150, 210),
        n = 7 + ((Math.random() * 5) | 0);
      for (let i = 0; i < n; i++)
        tone(f * (1 + i * 0.035), t + i * r(0.015, 0.024), 0.03, v * (0.5 + 0.5 * Math.sin((i / n) * 3.1)), {
          w: 'sawtooth',
          lp: 1100,
          a: 0.002,
        });
    },
    bite(q, t = A.currentTime) {
      // 捏下煞車把手、來令片咬住、車斗往前頓
      X.click(t, 0.5);
      M.metal(t + 0.015, 0.16);
      hiss(t + 0.02, 0.2, 0.7, 760, 1.1, { to: 420, a: 0.015 });
      tone(82, t + 0.04, 0.16, 0.6, { to: 44 });
      M.wood(t + 0.06, 0.45);
      X.creak(t + 0.1, 0.22);
    },
    halt(q, t = A.currentTime) {
      hiss(t, q == 2 ? 0.18 : 0.3, 0.6, 1100, 0.7, { to: 420, a: 0.01 }); // 輪子推起一堆沙
      if (q == 2) {
        tone(92, t + 0.08, 0.2, 0.85, { to: 42 });
        M.wood(t + 0.1, 0.55);
        X.creak(t + 0.16, 0.2);
        for (let i = 0; i < 4; i++) X.click(t + 0.12 + i * (0.05 + i * 0.022), 0.34 - i * 0.06);
        for (const [d, f] of [
          [0.42, 1568],
          [0.54, 2093],
        ])
          part(f, t + d, 0.9, 0.2, [1, 2.01, 3.02]);
      } else {
        const n = q ? 2 : 4;
        for (let i = 0; i < n; i++) {
          // 後輪彈跳：悶響、木板撞擊、鐵架晃動
          const u = t + i * (q ? 0.2 : 0.15);
          tone(96, u + 0.04, 0.15, 0.7, { to: 44 });
          M.wood(u + 0.05, 0.6);
          hiss(u + 0.05, 0.09, 0.4, 900, 0.8, { to: 500 });
          if (i % 2 == 0) M.metal(u + 0.07, 0.2);
        }
        X.creak(t + 0.3, 0.26);
        const k = ['metal', 'wood', 'glass', 'plastic', 'beads', 'ball', 'metal', 'crisp'];
        for (let i = 0; i < (q ? 5 : 16); i++) M[any(...k)](t + 0.12 + i * r(0.05, 0.09), r(0.2, 0.5));
        if (!q) tone(240, t + 0.5, 0.7, 0.16, { w: 'triangle', to: 120 });
      }
    },
    drop(k, v, t = A.currentTime) {
      (M[k] || M.wood)(t, v);
      const z = Math.random();
      if (z < 0.3) M[any('wood', 'plastic', 'flop')](t + r(0.09, 0.16), v * 0.55);
      else if (z < 0.5) for (let i = 1; i < 4; i++) (M[k] || M.wood)(t + i * r(0.1, 0.15), v * 0.55 ** i);
      else if (z < 0.62) tone(r(500, 900), t + 0.02, 0.16, v * 0.2, { to: r(180, 320), w: 'triangle' });
      else if (z < 0.72) M.beads(t + 0.06, v * 0.6);
    },
    toss(t = A.currentTime) {
      const z = Math.random();
      if (z < 0.4) tone(r(260, 480), t, 0.13, 0.16, { to: r(620, 1100), w: any('sine', 'triangle') });
      else if (z < 0.7) hiss(t, 0.14, 0.22, r(700, 1600), 1.4, { to: r(1800, 3600) });
      else {
        tone(r(180, 260), t, 0.06, 0.3, { to: 120 });
        hiss(t, 0.04, 0.25, 1300, 2);
      }
    },
    toot(k, p = 0, v = 0.6, t = A.currentTime) {
      pan(p, () => {
        if (k == 'cyclist') {
          for (const q of [0, 0.12]) part(r(2200, 2600), t + q, 0.3, 0.2 * v, [1, 1.51]);
        } else if (k == 'rider') {
          const n = any(1, 2, 2, 3),
            f = r(560, 680);
          for (let i = 0; i < n; i++) tone(f, t + i * 0.13, 0.09, 0.3 * v, { w: 'square', lp: 2500, a: 0.006 });
        } else if (k == 'bus' || k == 'truck') {
          const d = any(0.25, 0.45);
          for (const f of [220, 277, 330]) tone(f, t, d, 0.2 * v, { w: 'sawtooth', lp: 1300, a: 0.02 });
        } else {
          const n = any(1, 2),
            f = r(0.9, 1.12);
          for (let i = 0; i < n; i++)
            for (const q of [415, 523])
              tone(q * f, t + i * 0.2, n > 1 ? 0.12 : 0.34, 0.22 * v, { w: 'sawtooth', lp: 2100, a: 0.008 });
        }
      });
    },
    pass(k, p = 0, t = A.currentTime) {
      pan(p, () => {
        if (k == 'cyclist') {
          for (let i = 0; i < 9; i++) hiss(t + i * 0.07, 0.02, 0.14, 4200, 3);
        } else if (k == 'rider') {
          for (let i = 0; i < 16; i++)
            tone(92 + i * 0.8, t + i * 0.055, 0.045, 0.3 * Math.sin(((i + 1) / 17) * 3.1), { w: 'sawtooth', lp: 520 });
          hiss(t, 0.9, 0.12, 900, 0.7, { a: 0.3, to: 500 });
        } else {
          const g = k == 'bus' ? [62, 0.5, 1.5] : k == 'truck' ? [78, 0.42, 1.2] : [105, 0.3, 0.95];
          tone(g[0] * 1.15, t, g[2], g[1], { w: 'sawtooth', lp: 260, a: 0.32, to: g[0] * 0.86 });
          hiss(t, g[2], 0.36, 760, 0.6, { a: 0.34, to: 330 });
          if (k == 'bus') hiss(t + 0.9, 0.35, 0.24, 3600, 0.7, { a: 0.03 });
        }
      });
    },
    screech(v = 1, t = A.currentTime) {
      for (const f of [1180, 1420, 1760]) {
        const q = r(0.96, 1.05);
        tone(f * q, t, 0.62, 0.12 * v, { w: 'sawtooth', to: f * q * 0.8, lp: 3400, a: 0.02 });
      }
      hiss(t, 0.7, 0.5 * v, 2300, 2.5, { to: 1500, a: 0.02 });
      tone(90, t + 0.55, 0.16, 0.35 * v, { to: 52 });
    },
    gasp(t = A.currentTime) {
      for (let i = 0; i < 3; i++) {
        const f = r(420, 760),
          q = t + r(0, 0.1);
        tone(f, q, 0.24, 0.13, { w: 'sawtooth', to: f * 1.35, lp: 1500, a: 0.02 });
      }
    },
    bark(t = A.currentTime) {
      for (const q of [0, 0.2, 0.48]) {
        tone(430, t + q, 0.11, 0.42, { w: 'sawtooth', to: 210, lp: 1500, a: 0.012 });
        hiss(t + q, 0.08, 0.2, 900, 1);
      }
    },
    clang(t = A.currentTime) {
      part(196, t, 0.6, 0.5, [1, 2.41, 3.87, 5.2]);
      hiss(t, 0.07, 0.6, 1800, 0.8);
      part(170, t + 0.12, 0.5, 0.35, [1, 2.41, 3.87]);
    },
    temple(t = A.currentTime) {
      part(262, t, 2.4, 0.22, [1, 2.0, 3.01, 4.2]);
    },
    horn(t = A.currentTime) {
      for (const q of [0, 0.17, 0.42])
        for (const f of [415, 523]) tone(f, t + q, q > 0.3 ? 0.34 : 0.13, 0.32, { w: 'sawtooth', lp: 2100, a: 0.008 });
    },
    beep(t = A.currentTime) {
      for (const q of [0, 0.14]) tone(610, t + q, 0.1, 0.36, { w: 'square', lp: 2600, a: 0.006 });
    },
    bus(t = A.currentTime) {
      for (const f of [233, 294, 349]) tone(f, t, 0.55, 0.26, { w: 'sawtooth', lp: 1300, a: 0.02 });
      hiss(t + 0.5, 0.45, 0.16, 3400, 0.6, { a: 0.04 });
    },
    bell(t = A.currentTime) {
      for (const q of [0, 0.11, 0.3, 0.41]) part(2350, t + q, 0.38, 0.27, [1, 1.51, 2.63]);
    },
    fly(t = A.currentTime) {
      hiss(t, 0.42, 0.34, 500, 1, { to: 1900, a: 0.12 });
      tone(260, t, 0.3, 0.1, { to: 620 });
    },
    land(p, t = A.currentTime) {
      tone(105, t, 0.2, 0.75 * p, { to: 46 });
      hiss(t, 0.1, 0.5 * p, 300, 0.8);
      for (let i = 0; i < 4; i++) M.wood(t + 0.02 + i * 0.035 + r(0, 0.015), 0.2 * p);
    },
    jumble(t = A.currentTime) {
      const k = ['wood', 'metal', 'glass', 'plastic', 'beads', 'metal', 'wood'];
      for (let i = 0; i < 7; i++) M[k[i]](t + r(0, 0.17), r(0.12, 0.26));
    },
    knock(p, t = A.currentTime) {
      tone(125, t, 0.07, 0.35 * p, { to: 75 });
      M.wood(t + 0.015, 0.22 * p);
    },
    crash(t = A.currentTime) {
      tone(88, t, 0.28, 0.85, { to: 36 });
      hiss(t, 0.2, 0.75, 900, 0.6, { to: 260 });
      M.metal(t + 0.02, 0.6);
      M.plastic(t + 0.07, 0.5);
      X.squeal(t);
    },
    squeal(t = A.currentTime) {
      tone(1250, t + 0.03, 0.26, 0.07, { w: 'sawtooth', to: 820, lp: 3200, a: 0.02 });
    },
    skid(t = A.currentTime) {
      hiss(t, 1.15, 0.6, 1500, 0.6, { to: 480, a: 0.05 });
    },
    giggle(t = A.currentTime) {
      for (const [f0, p, q0] of [
        [560, 0.25, 0],
        [690, -0.2, 0.16],
      ]) {
        let q = t + q0;
        pan(p, () => {
          for (let i = 0, n = any(5, 6, 7); i < n; i++) {
            const f = f0 * (1.18 - i * 0.045) * r(0.96, 1.05),
              d = 0.085,
              s = A.createOscillator(),
              g = A.createGain();
            s.type = 'sawtooth';
            s.frequency.setValueAtTime(f * 1.12, q);
            s.frequency.exponentialRampToValueAtTime(f * 0.84, q + d);
            env(g, q, 1 * (1 - i * 0.07), 0.012, d);
            for (const [F, Q, v] of [
              [980, 5, 1],
              [1750, 7, 0.55],
              [3300, 8, 0.22],
            ]) {
              const b = A.createBiquadFilter(),
                k = A.createGain();
              b.type = 'bandpass';
              b.frequency.value = F * r(0.97, 1.03);
              b.Q.value = Q;
              k.gain.value = v;
              s.connect(b);
              b.connect(k);
              k.connect(g);
            }
            g.connect(dst);
            s.start(q);
            s.stop(q + d + 0.1);
            hiss(q - 0.015, 0.04, 0.07, 2600, 1);
            q += r(0.125, 0.16);
          }
        });
      }
    },
    splash(t = A.currentTime) {
      M.water(t, 0.6);
    },
    tick(i = 0, t = A.currentTime) {
      part(880 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12), t, 0.22, 0.15, [1, 2]);
    },
    cash(t = A.currentTime) {
      M.metal(t, 0.3);
      part(1568, t + 0.08, 0.7, 0.2, [1, 1.5, 2.01]);
      part(2093, t + 0.2, 0.9, 0.2, [1, 1.5, 2.01]);
    },
    // 完美開張：小號、鞭炮、歡呼
    party(t = A.currentTime) {
      [392, 523, 659].forEach((f, i) => tone(f, t + i * 0.13, 0.13, 0.26, { w: 'sawtooth', lp: 2400, a: 0.012 }));
      for (const f of [523, 659, 784, 1047]) {
        tone(f, t + 0.42, 0.24, 0.15, { w: 'sawtooth', lp: 2600, a: 0.012 });
        tone(f, t + 0.76, 1.3, 0.16, { w: 'sawtooth', lp: 2600, a: 0.015 });
      }
      part(2093, t + 0.76, 1.6, 0.18, [1, 1.5, 2.01]);
      for (let i = 0; i < 54; i++) {
        const q = t + 0.9 + i * 0.05 + r(0, 0.03);
        hiss(q, 0.035, r(0.14, 0.34), r(1100, 3600), 0.7);
        if (i % 3 == 0) tone(r(130, 190), q, 0.05, 0.2, { to: 60 });
      }
      for (const [f, v] of [
        [850, 0.2],
        [1500, 0.13],
        [2600, 0.06],
      ])
        hiss(t + 0.5, 2.6, v, f, 1.3, { a: 0.5 });
    },
    sad(t = A.currentTime) {
      [392, 370, 349, 294].forEach((f, i) => tone(f, t + i * 0.24, i > 2 ? 0.7 : 0.22, 0.2, { w: 'triangle' }));
    },
  };
  return X;
}
