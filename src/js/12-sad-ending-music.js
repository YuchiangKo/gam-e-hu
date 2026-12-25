/* ---------- 掛零時的音樂：全部即時合成，沒有音檔。目前只用到 'zero' 這一段 ---------- */
function band(A, dest) {
  const lim = A.createDynamicsCompressor(),
    lp = A.createBiquadFilter(),
    vol = A.createGain(),
    hz = (m) => 440 * 2 ** ((m - 69) / 12);
  lim.threshold.value = -12;
  lim.ratio.value = 6;
  lim.attack.value = 0.004;
  lim.release.value = 0.14;
  lp.type = 'lowpass';
  lp.frequency.value = 16000;
  lp.Q.value = 0.8;
  vol.gain.value = 0.5;
  vol.connect(lp);
  lp.connect(lim);
  lim.connect(dest);
  const duck = A.createGain(),
    drm = A.createGain(),
    dly = A.createDelay(1),
    fb = A.createGain(),
    wet = A.createGain();
  duck.connect(vol);
  drm.connect(vol);
  dly.delayTime.value = 0.321;
  fb.gain.value = 0.28;
  wet.gain.value = 0.24;
  dly.connect(fb);
  fb.connect(dly);
  dly.connect(wet);
  wet.connect(duck);
  const N = A.createBuffer(1, A.sampleRate, A.sampleRate),
    d = N.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const env = (t, v, a, l, rel = 0.04) => {
      const g = A.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.setValueAtTime(v, Math.max(t + a, t + l - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + l + rel);
      return g;
    },
    dec = (t, v, l) => {
      const g = A.createGain();
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + l);
      return g;
    };
  const osc = (w, f, t, e, to) => {
      const o = A.createOscillator();
      o.type = w;
      o.frequency.setValueAtTime(f, t);
      o.start(t);
      o.stop(e);
      o.connect(to);
      return o;
    },
    flt = (k, f, q, to) => {
      const b = A.createBiquadFilter();
      b.type = k;
      b.frequency.value = f;
      b.Q.value = q;
      b.connect(to);
      return b;
    },
    nz = (t, l, to) => {
      const b = A.createBufferSource();
      b.buffer = N;
      b.loop = true;
      b.start(t, Math.random() * 0.8);
      b.stop(t + l);
      b.connect(to);
    };
  const I = {
    kick(t, v = 1) {
      const g = dec(t, v * 0.95, 0.24);
      g.connect(drm);
      const o = osc('sine', 165, t, t + 0.3, g);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
      const c = dec(t, v * 0.3, 0.02);
      c.connect(drm);
      nz(t, 0.03, flt('highpass', 2500, 0.7, c));
      duck.gain.cancelScheduledValues(t);
      duck.gain.setValueAtTime(0.42, t);
      duck.gain.linearRampToValueAtTime(1, t + 0.17);
    },
    clap(t, v = 1) {
      for (const q of [0, 0.012, 0.026]) {
        const g = dec(t + q, v * 0.34, q > 0.02 ? 0.15 : 0.02);
        g.connect(drm);
        nz(t + q, 0.18, flt('bandpass', 1500, 1.1, g));
      }
    },
    hat(t, v, l = 0.05) {
      const g = dec(t, v, l);
      g.connect(drm);
      nz(t, l + 0.02, flt('highpass', 8200, 0.8, g));
    },
    drum(t, v, f = 150) {
      const g = dec(t, v, 0.22);
      g.connect(drm);
      const o = osc('triangle', f * 1.5, t, t + 0.26, g);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.12);
      const c = dec(t, v * 0.3, 0.03);
      c.connect(drm);
      nz(t, 0.04, flt('bandpass', 900, 1, c));
    },
    gong(t, v) {
      for (const [k, a, l] of [
        [1, 1, 1.5],
        [1.47, 0.6, 1.1],
        [2.09, 0.5, 0.8],
        [2.94, 0.3, 0.5],
      ]) {
        const g = dec(t, v * a * 0.3, l);
        g.connect(drm);
        const o = osc('sine', 232 * k, t, t + l + 0.05, g);
        o.frequency.linearRampToValueAtTime(232 * k * 1.05, t + l * 0.5);
      }
    },
    cym(t, v, l = 0.12) {
      const g = dec(t, v, l);
      g.connect(drm);
      nz(t, l + 0.02, flt('bandpass', 5200, 0.6, g));
      for (const f of [1870, 2630, 3410]) {
        const h = dec(t, v * 0.12, l * 0.8);
        h.connect(drm);
        osc('square', f, t, t + l, flt('highpass', 1800, 0.7, h));
      }
    },
    bass(t, m, l, v = 0.4) {
      const g = env(t, v, 0.004, l, 0.02);
      g.connect(duck);
      const f = flt('lowpass', 900, 5, g);
      f.frequency.setValueAtTime(1300, t);
      f.frequency.exponentialRampToValueAtTime(260, t + l);
      osc('sawtooth', hz(m), t, t + l + 0.05, f);
      osc('square', hz(m - 12), t, t + l + 0.05, f);
    },
    stab(t, ms, l, v = 0.1) {
      const g = env(t, v, 0.004, l, 0.05);
      g.connect(duck);
      g.connect(dly);
      const f = flt('lowpass', 3600, 1.5, g);
      f.frequency.setValueAtTime(5200, t);
      f.frequency.exponentialRampToValueAtTime(1100, t + l);
      for (const m of ms) for (const c of [-7, 8]) osc('sawtooth', hz(m), t, t + l + 0.08, f).detune.value = c;
    },
    lead(t, m, l, v = 0.17, hi = 0) {
      const g = env(t, v, 0.012, l, 0.05);
      g.connect(duck);
      g.connect(dly);
      const f = flt('lowpass', 4300, 1.2, flt('peaking', 1500, 1.2, g));
      f.gain;
      const lfo = A.createOscillator(),
        lg = A.createGain();
      lfo.frequency.value = 6.2;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(l > 0.25 ? 20 : 5, t + Math.min(0.3, l));
      lfo.connect(lg);
      lfo.start(t);
      lfo.stop(t + l + 0.1);
      for (const [w, c] of [
        ['sawtooth', -9],
        ['sawtooth', 9],
        ['square', 0],
      ]) {
        const o = osc(w, hz(m - 1.6), t, t + l + 0.1, f);
        o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.045);
        o.detune.value = c;
        lg.connect(o.detune);
      }
      if (hi) {
        const h = env(t, v * 0.5, 0.015, l, 0.04);
        h.connect(duck);
        const b = flt('bandpass', 2300, 1.1, h),
          o = osc('sawtooth', hz(m + 12 - 1), t, t + l + 0.1, b);
        o.frequency.exponentialRampToValueAtTime(hz(m + 12), t + 0.06);
        lg.connect(o.detune);
      }
    },
    keys(t, m, l, v = 0.2) {
      const g = dec(t, v, Math.max(0.25, l * 1.5));
      g.connect(duck);
      g.connect(dly);
      osc('triangle', hz(m), t, t + l * 1.5 + 0.3, g);
      const h = dec(t, v * 0.22, 0.18);
      h.connect(duck);
      osc('sine', hz(m) * 3, t, t + 0.25, h);
    },
  };
  const _ = -1,
    L = [
      [69, _, 72, 74, 76, _, 74, 76],
      [79, _, 76, 74, 76, _, _, 0],
      [81, _, 79, 76, 74, _, 72, 74],
      [76, _, 74, 72, 74, _, _, 0],
      [69, _, 72, 74, 76, _, 79, 76],
      [81, _, 79, 81, 84, _, 81, _],
      [79, 76, 74, 76, 79, _, 76, 74],
      [69, _, _, 72, 69, _, 0, 0],
      [84, _, 81, _, 77, _, 81, 84],
      [83, _, 79, _, 74, _, 79, 83],
      [79, _, 76, _, 71, _, 74, 76],
      [81, _, _, 79, 81, _, _, 0],
      [84, _, 81, 84, 86, _, 84, 81],
      [83, _, 79, 83, 86, _, 83, 79],
      [80, _, 76, 80, 83, _, 86, 83],
      [81, _, _, 76, 81, _, 0, 0],
    ];
  const CH = {
      A: [45, 57, 60, 64],
      F: [41, 57, 60, 65],
      G: [43, 55, 59, 62],
      e: [40, 55, 59, 64],
      E: [40, 56, 59, 64],
    },
    PR = 'AAFGAFGAFGeAFGEA',
    SAD = [76, _, 74, _, 72, _, 71, _, 69, _, _, _, 64, _, _, _];
  let mode = '',
    step = 0,
    next = 0;
  const B = {
    I,
    vol,
    lp,
    drm,
    get step() {
      return step;
    },
    bar(m, i, t, dt, lvl) {
      const b = (i >> 4) % 16,
        k = i & 15,
        c = CH[PR[b]],
        ev = k % 2 == 0,
        n = ev ? L[b][k / 2] : 0,
        len = () => {
          let q = 1;
          for (let j = k / 2 + 1; j < 8 && L[b][j] == _; j++) q++;
          return q * 2 * dt;
        };
      if (m == 'run') {
        if (k % 4 == 0) I.kick(t);
        if (k == 4 || k == 12) I.clap(t, 0.9);
        if (k % 4 == 2) I.hat(t, 0.2, 0.09);
        if (lvl > 1 || b % 2) if (k % 2) I.hat(t, 0.07, 0.03);
        if (k % 4) I.bass(t, c[0] + (k % 4 == 3 ? 12 : 0), dt * 0.85, k % 4 == 2 ? 0.42 : 0.27);
        if (lvl > 0 && [0, 3, 6, 10, 13].includes(k)) I.stab(t, c.slice(1), dt * 1.1, 0.075);
        if (b % 8 == 0 && k == 0) {
          I.gong(t, 0.75);
          I.cym(t, 0.22, 0.7);
        }
        if (b % 4 == 3) {
          if ([8, 10, 12, 13, 14].includes(k)) {
            I.cym(t, 0.13, 0.07);
            I.drum(t, 0.42, k > 11 ? 125 : 165);
          }
        } else if (lvl > 0 && (k == 7 || k == 14)) I.drum(t, 0.24, 190);
        if (b % 4 == 1 && k == 12 && lvl) I.gong(t, 0.3);
        if (n > 0) I.lead(t, n, len() * 0.94, 0.16, lvl > 1 || b > 7);
      } else if (m == 'zero') {
        if (i < 32) {
          const q = SAD[i >> 1];
          if (ev && q > 0) I.keys(t, q, dt * 3.4, 0.34);
          if (m == 'zero' && ev && q > 0) I.lead(t, q - 12, dt * 3, 0.07);
          if (k == 0) I.stab(t, i < 16 ? CH.A.slice(1) : CH.E.slice(1), dt * 7, 0.035);
        } else if (i < 34 && k == 0) {
          I.keys(t, 57, 1, 0.24);
          I.keys(t, 45, 1.2, 0.22);
        }
      } else if (m == 'bill') {
        if (k == 0 || k == 6 || k == 8 || k == 12) I.bass(t, c[0] + (k == 12 ? 7 : 0), dt * 1.7, 0.3);
        if (k == 0 || k == 8) I.kick(t, 0.62);
        if (k == 4 || k == 12) I.clap(t, 0.42);
        if (k == 12 || k == 14) I.drum(t, 0.34, k == 12 ? 240 : 200);
        I.hat(t, k % 4 == 0 ? 0.1 : 0.05, 0.05);
        if ([2, 4, 7, 10, 12, 15].includes(k)) I.stab(t, c.slice(1), dt * 1.1, 0.05);
        if (b % 4 == 0 && k == 0) I.cym(t, 0.16, 0.6);
        if (b % 8 == 7 && k > 7 && k % 2 == 0) I.drum(t, 0.36, 260 - k * 8);
        if (n > 0) {
          I.lead(t, n, len() * 0.92, 0.13, 0);
          I.keys(t, n + 12, len(), 0.12);
        }
      } else {
        if (k % 8 == 0) I.keys(t, c[0], dt * 3, 0.24);
        if (k == 4 || k == 12 || k == 7 || k == 15) for (const q of c.slice(1)) I.keys(t, q, dt * 1.4, 0.055);
        if (m == 'bill') {
          I.hat(t, k % 4 == 2 ? 0.07 : 0.03, 0.04);
          if (k == 4 || k == 12) I.drum(t, 0.13, 230);
          if (k % 8 == 0) I.drum(t, 0.22, 110);
          if (n > 0) I.keys(t, n, len(), 0.21);
        } else if (ev && (b % 4 > 1 || k % 4 == 0)) I.keys(t, c[1 + ((k / 2) % 3)] + 12, dt * 2, 0.075);
      }
    },
    tick(m, lvl = 0) {
      const T = A.currentTime;
      if (m != mode) {
        mode = m;
        step = 0;
        next = Math.max(T + 0.06, m == 'run' ? T + 0.12 : T + 0.35);
      }
      if (next < T - 0.3) next = T + 0.05;
      const dt = 60 / ({ run: 140, bill: 126, zero: 88 }[mode] || 120) / 4;
      while (next < T + 0.2) {
        if (mode) B.bar(mode, step, next, dt, lvl);
        step++;
        next += dt;
      }
    },
    mute(f, g, k = 0.05) {
      lp.frequency.setTargetAtTime(f, A.currentTime, k);
      drm.gain.setTargetAtTime(g, A.currentTime, k);
    },
    hit() {
      const t = A.currentTime + 0.01;
      I.kick(t, 1.1);
      I.cym(t, 0.3, 0.9);
      I.drum(t, 0.6, 95);
    },
  };
  return B;
}
