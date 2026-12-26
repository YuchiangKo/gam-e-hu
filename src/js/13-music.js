/* ---------- 背景音樂：三首原創輕快小曲，從出發播到結算，玩一局換一首 ---------- */
function tune(A, dest, id) {
  const hz = (m) => 440 * 2 ** ((m - 69) / 12),
    lim = A.createDynamicsCompressor(),
    out = A.createGain();
  lim.threshold.value = -20;
  lim.ratio.value = 9;
  lim.attack.value = 0.002;
  lim.release.value = 0.12;
  const post = A.createGain();
  out.gain.value = { A: 1.1, B: 1.9, C: 1.9 }[id];
  const sat = A.createWaveShaper(),
    cv = new Float32Array(513);
  for (let i = 0; i < 513; i++) cv[i] = Math.tanh((i / 256 - 1) * 2) * 0.92;
  sat.curve = cv;
  post.gain.value = 0.5;
  out.connect(lim);
  lim.connect(post);
  post.connect(sat);
  sat.connect(dest);
  const N = A.createBuffer(1, A.sampleRate, A.sampleRate),
    nd = N.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const dly = A.createDelay(1),
    wet = A.createGain(),
    fb = A.createGain();
  dly.delayTime.value = 0.17;
  wet.gain.value = 0.16;
  fb.gain.value = 0.2;
  dly.connect(fb);
  fb.connect(dly);
  dly.connect(wet);
  wet.connect(out);
  const dec = (t, v, l, a = 0.002) => {
      const g = A.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + l);
      g.connect(out);
      return g;
    },
    osc = (w, f, t, e, to) => {
      const o = A.createOscillator();
      o.type = w;
      o.frequency.setValueAtTime(f, t);
      o.connect(to);
      o.start(t);
      o.stop(e);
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
      b.connect(to);
      b.start(t, Math.random() * 0.7);
      b.stop(t + l);
    };
  const I = {
    whistle(t, m, l) {
      const g = A.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.03);
      g.gain.setValueAtTime(0.24, t + Math.max(0.04, l - 0.05));
      g.gain.linearRampToValueAtTime(0.0001, t + l + 0.03);
      g.connect(out);
      g.connect(dly);
      const o = osc('sine', hz(m + 12) * 0.965, t, t + l + 0.06, g);
      o.frequency.exponentialRampToValueAtTime(hz(m + 12), t + 0.05);
      const v = A.createOscillator(),
        k = A.createGain();
      v.frequency.value = 5.6;
      k.gain.setValueAtTime(0, t);
      k.gain.linearRampToValueAtTime(l > 0.25 ? hz(m + 12) * 0.011 : 0, t + l * 0.7);
      v.connect(k);
      k.connect(o.frequency);
      v.start(t);
      v.stop(t + l + 0.06);
      const h = A.createGain();
      h.gain.value = 0.05;
      h.connect(g);
      nz(t, l + 0.05, flt('bandpass', hz(m + 12), 14, h));
    },
    uke(t, ms, v, up) {
      (up ? [...ms].reverse() : ms).forEach((m, i) => {
        const u = t + i * 0.011,
          g = dec(u, v, 0.24);
        g.connect(dly);
        const f = flt('lowpass', 2600, 0.8, g);
        osc('triangle', hz(m), u, u + 0.3, f);
        osc(
          'sawtooth',
          hz(m) * 1.002,
          u,
          u + 0.3,
          flt(
            'lowpass',
            1500,
            0.7,
            (() => {
              const q = dec(u, v * 0.35, 0.09);
              return q;
            })(),
          ),
        );
      });
    },
    marimba(t, m, v, l = 0.32) {
      const g = dec(t, v, l);
      g.connect(dly);
      osc('sine', hz(m), t, t + l + 0.05, g);
      const h = dec(t, v * 0.32, 0.07);
      osc('sine', hz(m) * 3.93, t, t + 0.12, h);
      const c = dec(t, v * 0.25, 0.012);
      nz(t, 0.02, flt('bandpass', 2400, 1, c));
    },
    bell(t, m, v) {
      for (const [k, a, l] of [
        [1, 1, 0.55],
        [2.76, 0.32, 0.22],
        [5.4, 0.14, 0.1],
      ]) {
        const g = dec(t, v * a, l);
        if (k == 1) g.connect(dly);
        osc('sine', hz(m) * k, t, t + l + 0.05, g);
      }
    },
    bass(t, m, l, v) {
      const g = dec(t, v, l, 0.004);
      osc('triangle', hz(m), t, t + l + 0.05, g);
      osc('sine', hz(m), t, t + l + 0.05, g);
    },
    tuba(t, m, l, v) {
      const g = dec(t, v, l, 0.018);
      osc('sawtooth', hz(m), t, t + l + 0.06, flt('lowpass', 420, 1.4, g));
      osc('sine', hz(m), t, t + l + 0.06, g);
    },
    shake(t, v) {
      const g = dec(t, v, 0.045, 0.006);
      nz(t, 0.08, flt('highpass', 6500, 0.7, g));
    },
    wood(t, v, f = 880) {
      const g = dec(t, v, 0.05);
      osc('sine', f, t, t + 0.09, g);
      const c = dec(t, v * 0.4, 0.01);
      nz(t, 0.02, flt('bandpass', 2200, 2, c));
    },
    clap(t, v) {
      for (const q of [0, 0.011]) {
        const g = dec(t + q, v, q ? 0.1 : 0.02);
        nz(t + q, 0.13, flt('bandpass', 1700, 1.2, g));
      }
    },
    kick(t, v) {
      const g = dec(t, v, 0.13);
      const o = osc('sine', 130, t, t + 0.18, g);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.06);
    },
  };
  const _ = -1,
    T = {
      A: {
        bpm: 128,
        sw: 0.16,
        ch: [
          [48, 60, 64, 67, 72],
          [48, 60, 64, 67, 72],
          [53, 60, 65, 69, 72],
          [55, 59, 62, 67, 74],
          [48, 60, 64, 67, 72],
          [45, 60, 64, 69, 72],
          [50, 62, 65, 69, 74],
          [48, 60, 64, 67, 72],
        ],
        L: [
          [76, _, 79, 81, _, 79, 76, _],
          [72, _, 74, 76, _, _, 0, 74],
          [77, _, 76, 74, _, 72, 69, _],
          [71, _, 74, 79, _, _, 0, 0],
          [76, _, 79, 81, _, 79, 84, _],
          [81, _, 79, 76, _, _, 0, 72],
          [74, _, 77, 76, _, 74, 71, _],
          [72, _, _, 79, 84, _, 0, 0],
        ],
      },
      B: {
        bpm: 150,
        sw: 0,
        ch: [
          [43, 59, 62, 67],
          [48, 60, 64, 67],
          [50, 57, 62, 66],
          [43, 59, 62, 67],
          [40, 59, 64, 67],
          [48, 60, 64, 67],
          [50, 57, 62, 66],
          [43, 59, 62, 67],
        ],
        L: [
          [79, 83, 86, 83, 79, _, 74, _],
          [76, 79, 84, 79, 76, _, 72, _],
          [78, 81, 86, 81, 78, _, 74, _],
          [79, _, 83, _, 86, _, 0, 0],
          [88, 86, 83, 79, 76, _, 79, _],
          [84, 83, 81, 79, 76, _, 72, _],
          [74, 78, 81, 84, 83, _, 81, _],
          [79, _, 74, _, 79, _, 0, 0],
        ],
      },
      C: {
        bpm: 138,
        sw: 0.1,
        ch: [
          [41, 60, 65, 69],
          [41, 60, 65, 69],
          [46, 58, 62, 65],
          [48, 58, 64, 67],
          [41, 60, 65, 69],
          [38, 57, 62, 65],
          [43, 58, 62, 67],
          [41, 60, 65, 69],
        ],
        L: [
          [77, _, 81, 84, _, 81, 77, _],
          [84, _, 86, 84, _, _, 81, _],
          [82, _, 86, 89, _, 86, 82, _],
          [79, _, 82, 84, _, _, 0, 0],
          [89, _, 88, 86, 84, _, 81, _],
          [86, _, 84, 81, 77, _, 74, _],
          [79, 81, 82, 84, _, 82, 79, _],
          [77, _, 84, _, 77, _, 0, 0],
        ],
      },
    }[id],
    e8 = 60 / T.bpm / 2;
  return {
    e8,
    bars: 8,
    step(i, t0) {
      const p = (i >> 6) % 3,
        b = (i >> 3) % 8,
        k = i & 7,
        t = t0 + (k % 2 ? e8 * T.sw : 0),
        c = T.ch[b],
        n = T.L[b][k];
      let q = 1;
      for (let j = k + 1; j < 8 && T.L[b][j] == _; j++) q++;
      const l = q * e8 * 0.92;
      if (id == 'A') {
        if (k == 0 || k == 4) I.bass(t, c[0] - (k ? 5 : 0), 0.3, 0.34);
        if (k % 2 || k == 2 || k == 6) I.uke(t, c.slice(1), k == 2 || k == 6 ? 0.1 : 0.06, k % 2);
        I.shake(t, k % 2 ? 0.05 : 0.09);
        if (k == 3 || k == 6) I.wood(t, 0.1, k == 3 ? 980 : 760);
        if (n > 0) {
          if (p == 1) {
            I.marimba(t, n, 0.3, Math.max(0.25, l));
            I.bell(t, n + 12, 0.07);
          } else I.whistle(t, n, l);
          if (p == 2) I.marimba(t, n - (k % 4 ? 5 : 3), 0.12);
        }
        if (p && k % 4 == 0) I.kick(t, 0.24);
      } else if (id == 'B') {
        if (k % 4 == 0) I.bass(t, c[0] + (k == 4 ? 7 : 0), 0.2, 0.4);
        if (k % 4 == 2) {
          I.uke(t, c.slice(1), 0.08);
          I.clap(t, 0.16);
        }
        if (k % 4 == 0) I.kick(t, 0.34);
        I.shake(t, k % 2 ? 0.06 : 0.035);
        if (b % 4 == 3 && k > 4) I.wood(t, 0.14, 700 + k * 90);
        if (p == 2 && k % 2) I.uke(t, c.slice(1), 0.045, 1);
        if (n > 0) {
          if (p == 1) {
            I.whistle(t, n - 12, l);
            I.marimba(t, n, 0.13);
          } else I.marimba(t, n, 0.34, Math.max(0.22, l));
          if (b > 3 || p == 2) I.marimba(t, n - (b % 2 ? 5 : 3) - 12, 0.13);
        }
      } else {
        if (k % 4 == 0) I.tuba(t, c[0] + (k == 4 ? (b % 2 ? -5 : 7) : 0), 0.2, 0.4);
        if (k % 4 == 2) for (const m of c.slice(1)) I.marimba(t, m, 0.1, 0.14);
        if (k == 2 || k == 6) I.clap(t, 0.09);
        I.shake(t, k % 2 ? 0.03 : 0.05);
        if (k == 7 && b % 2) I.wood(t, 0.12, 1200);
        if (p && k % 4 == 0) I.kick(t, 0.2);
        if (n > 0) {
          if (p == 1) {
            I.whistle(t, n - 12, l);
            I.bell(t, n + 12, 0.08);
          } else {
            I.bell(t, n + 12, 0.2);
            I.marimba(t, n, 0.16);
          }
          if (p == 2) I.marimba(t, n - 12, 0.12);
        }
      }
    },
  };
}

function jukebox(A, dest) {
  const bus = A.createGain();
  bus.gain.value = 0;
  bus.connect(dest);
  const L = ['A', 'B', 'C'].map((k) => tune(A, bus, k));
  let nx = 0,
    cur = 0,
    i = 0,
    next = 0,
    key = null;
  try {
    nx = (+localStorage.getItem('gamtune') || 0) % 3;
  } catch {}
  return {
    tick(v, k, g) {
      const T = A.currentTime;
      bus.gain.setTargetAtTime(v ? g : 0, T, 0.09);
      if (!v) return;
      if (k !== key) {
        key = k;
        cur = nx;
        nx = (cur + 1) % 3;
        i = 0;
        next = T + 0.08;
        try {
          localStorage.setItem('gamtune', nx);
        } catch {}
      }
      const t = L[cur];
      if (next < T - 0.3) next = T + 0.05;
      while (next < T + 0.25) {
        t.step(i++, next);
        next += t.e8;
      }
    },
    get cur() {
      return cur;
    },
    // 煞車聲收尾的音：C 大調和 G 大調用 G，F 大調用 F
    get brake() {
      return [1568, 1568, 1397][cur];
    },
  };
}
let AC = null,
  snd = null,
  song = null,
  juke = null,
  mute = false,
  quiet = false,
  vol = 1, // 音量 0–1，音樂和音效一起
  master = null;
const setGain = () => master?.gain.setTargetAtTime(vol * vol, AC.currentTime, 0.02); // 平方：聽起來比較平均
try {
  mute = localStorage.getItem('gamsnd') == '0';
  quiet = mute;
  vol = clamp(+(localStorage.getItem('gamvol') ?? 1), 0, 1) || 1;
} catch {}
// iPhone 開靜音模式時，網頁聲音預設會被擋掉；宣告成「播放」就和影片一樣有聲音。
// 舊版 iOS 沒有這個設定，改放一段無聲的音檔，效果相同
let tape = null;
const loud = () => {
  const on = !(mute && quiet) && !paused,
    as = navigator.audioSession;
  if (as) {
    as.type = on ? 'playback' : 'auto';
    return;
  }
  if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;
  if (!tape && on) {
    const n = 8000,
      b = new Uint8Array(44 + n).fill(128),
      d = new DataView(b.buffer),
      w = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
    w(0, 'RIFF');
    d.setUint32(4, 36 + n, true);
    w(8, 'WAVEfmt ');
    d.setUint32(16, 16, true);
    d.setUint16(20, 1, true);
    d.setUint16(22, 1, true);
    d.setUint32(24, 8000, true);
    d.setUint32(28, 8000, true);
    d.setUint16(32, 1, true);
    d.setUint16(34, 8, true);
    w(36, 'data');
    d.setUint32(40, n, true);
    tape = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
    tape.loop = true;
  }
  if (on) tape.play().catch(() => {});
  else tape?.pause();
};
const wake = () => {
    loud();
    if (!AC) {
      const K = window.AudioContext || window.webkitAudioContext;
      if (!K) return;
      try {
        AC = new K();
        master = AC.createGain();
        master.gain.value = vol * vol;
        master.connect(AC.destination);
        snd = synth(AC, master);
        song = band(AC, master);
        juke = jukebox(AC, master);
      } catch {
        AC = null;
        return;
      }
    }
    if (!(mute && quiet) && AC.state != 'running') AC.resume();
  },
  KEEP = new Set(['bite', 'halt', 'drop', 'screech', 'skid', 'toot', 'horn', 'beep', 'bus', 'giggle', 'party']),
  sfx = (n, ...a) => {
    if (KEEP.has(n) && snd && !mute && AC.state == 'running') {
      try {
        snd[n](...a);
      } catch {}
    }
  },
  paint = (id, v) => {
    $(id).className = v ? 'mute' : '';
    $(id).setAttribute('aria-pressed', String(!v));
  },
  keep = (k, v) => {
    try {
      localStorage.setItem(k, v ? '0' : '1');
    } catch {}
    if (mute && quiet) {
      AC?.suspend();
      loud();
    } else if (!paused) wake();
  },
  setMute = (v) => {
    mute = quiet = v;
    paint('#bs', v);
    keep('gamsnd', v);
    bar.value = v ? 0 : vol * 100;
    fillBar();
  },
  bar = $('#vol input'),
  fillBar = () => bar.style.setProperty('--v', bar.value + '%');
paint('#bs', mute);
// 點喇叭開關拉桿；拉到底就是靜音，下次開啟會記得
bar.value = mute ? 0 : vol * 100;
fillBar();
let volT = 0;
const showVol = (v) => {
  $('#vol').hidden = !v;
  $('#bs').setAttribute('aria-expanded', String(v));
  clearTimeout(volT);
  if (v) volT = setTimeout(showVol, 4000, false);
};
$('#bs').onclick = () => {
  showVol($('#vol').hidden);
  document.activeElement?.blur();
};
bar.oninput = () => {
  const v = bar.value / 100;
  showVol(true);
  fillBar();
  if (v) {
    vol = v;
    setGain();
  }
  if (!v != mute) setMute(!v);
};
let lastVol = vol;
bar.onchange = () => {
  // 拉到底靜音時，記住原本的音量，按 M 才會回到原來的大小
  if (+bar.value) lastVol = vol;
  else vol = lastVol;
  setGain();
  try {
    localStorage.setItem('gamvol', lastVol);
  } catch {}
  bar.blur(); // 放開後方向鍵還給三輪車
};
let hush = 0;
const near = (n, k, v) => {
  const t = performance.now();
  if (t - hush > 30) {
    hush = t;
    sfx(n, k, v);
  }
};
let gig = 0,
  turn = 0,
  clickT = 0,
  creakT = 0;
function hum() {
  if (!snd || AC.state != 'running') return;
  const t = AC.currentTime,
    W = clamp((S.s - 100) / 90, 0, 1);
  const end = S.mode == 'stop' || S.mode == 'bill',
    dr = S.mode == 'run' && S.q >= 0 && !mute ? 1 : 0,
    vv = S.v / 22;
  snd.wave.g.setTargetAtTime(
    mute || S.mode == 'title'
      ? 0
      : W * W * (0.13 + 0.08 * Math.sin(t * 0.85) + 0.05 * Math.sin(t * 2.1)) * (end ? 0.3 : dr ? 0.45 : 1),
    t,
    0.25,
  );
  {
    // 失敗時煞車一頓一頓的，剛剛好時平穩
    const spin = 0.5 + 0.5 * Math.sin((turn += dr * S.v * 0.035)),
      w = S.q == 2 ? 0.75 + 0.25 * spin : S.q == 1 ? 0.45 + 0.55 * spin : 0.25 + 0.75 * spin * spin,
      go = dr * Math.min(1, vv * 1.4);
    snd.rub.g.setTargetAtTime(go * w * 1.1, t, dr ? 0.02 : 0.05);
    snd.rub.f.setTargetAtTime(430 + vv * 420, t, 0.05);
    snd.groan.g.setTargetAtTime(go * w * (S.q == 2 ? 0.07 : 0.13), t, 0.04);
    for (const [o, k] of snd.groan.os) o.setTargetAtTime((170 + vv * 170) * k, t, 0.05);
    {
      // 「嘰——」從高四度往下滑到曲子的音；剛剛好只有短短一聲，失敗會拖長、斷斷續續
      const p = clamp((S.s - S.brk) / 20, 0, 1),
        lv = S.q == 2 ? clamp((0.62 - p) * 5, 0, 1) : spin > 0.3 ? 1 : 0.12,
        f = juke.brake * (4 / 3) ** clamp(1 - p * 1.25, 0, 1);
      snd.shriek.g.setTargetAtTime(dr * Math.min(1, vv * 3) * lv * (S.q == 2 ? 0.38 : 0.44), t, dr ? 0.025 : 0.04);
      for (const [o, k] of snd.shriek.os) o.setTargetAtTime(f * k, t, 0.02);
      snd.shriek.b.setTargetAtTime(f * 1.15, t, 0.02);
      snd.shriek.nb.setTargetAtTime(f, t, 0.02);
    }
    if (dr) {
      // 鏈條空轉：車越慢，喀喀聲越稀疏
      if (clickT < t - 0.2) clickT = t + 0.05;
      while (clickT < t + 0.06) {
        snd.click(clickT, 0.3);
        clickT += clamp(0.5 / Math.max(S.v, 0.5), 0.03, 0.22);
      }
      if (t > creakT) {
        snd.creak(t + 0.01, S.q == 2 ? 0.12 : 0.24);
        creakT = t + (S.q == 2 ? R(0.7, 0.45) : R(0.4, 0.22));
      }
    }
    snd.sand.g.setTargetAtTime(dr * Math.min(1, vv * 1.2) * 0.34, t, dr ? 0.04 : 0.12);
    snd.sand.f.setTargetAtTime(1000 + vv * 1000, t, 0.05);
    snd.grind.g.setTargetAtTime(dr * Math.min(1, vv * 1.2) * 0.75, t, 0.04);
  }
  snd.wave.f.setTargetAtTime(430 + 260 * Math.sin(t * 0.85), t, 0.3);
  if (S.fin == 2 || (S.mode == 'bill' && S.n)) {
    if (!S.gg) {
      S.gg = 1;
      gig = t + 0.5;
    }
    if (gig && t > gig && S.gg < 5) {
      S.gg++;
      gig = t + R(5.5, 3.2);
      sfx('giggle');
    }
  }
  const sad = end && !quiet && !left() && S.t - S.end > 0.45,
    on = (S.mode == 'run' || end) && !quiet && !sad;
  juke.tick(on, S, end ? 1 : S.q >= 0 ? 0.2 : S.air ? 0.5 : 0.62);
  song.vol.gain.setTargetAtTime(sad ? 1.5 : 0, t, sad ? 0.04 : 0.12);
  song.tick(sad ? 'zero' : '', 2);
}
