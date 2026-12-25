/* ---------- 留路：隨時往前看 66 公尺，從三輪車現在的位置找一條走得到的路；誰擋住這條路，誰讓開 ---------- */
const QN = 22,
  QS = 3,
  QC = 61,
  QX = (i) => (i - 30) * 0.3,
  JUMP = 15;
let pT = 0;
function plan() {
  const V = Math.max(S.v, 11),
    mar = HARD ? 0.12 : 0.34,
    rate = HARD ? 5 : 4.1,
    A = [];
  for (const b of bumps) {
    const q = b.s - S.s;
    if (b.gone || b.fly || (b.hit && !b.mv) || q < -12 || q > QN * QS + 14) continue;
    if (b.mv) {
      if (!b.turn)
        A.push({
          b,
          s: b.s,
          v: b.v,
          x: b.x0,
          tx: b.tx,
          w: b.hw + 0.54 + mar,
          lo: b.hl + 1.1,
          hi: b.hl + 2.8,
          c: b.v < 1.5 && q < 30 ? 45 : 12,
        });
    } else if (b.gg) {
      if (!b.skip && (b.cr || 0) < 12)
        A.push({
          b,
          s: b.s,
          v: 0,
          x: b.k0 >= 1 ? b.mesh.position.x + b.d * 0.5 : b.stop + b.d * 0.5,
          w: b.hx + 0.56 + mar,
          lo: b.deep + 1.1,
          hi: b.deep + 2.9,
          c: 40,
        });
    } else if (b.who) {
      if (b.go && Math.abs(b.x) < 9.6)
        A.push({ b, s: b.s, v: 0, x: b.x, to: b.to, vx: b.d * b.vel, w: b.r + 0.4 + mar, lo: 0.9, hi: 1.9, c: 14 });
    } else if (b.len)
      A.push({ b, s: b.s, v: 0, x: b.x, w: 1.75 + mar * 0.5, lo: 0.5, hi: b.len + 0.5, c: 3, rough: 1 });
    else if (b.t != 'stove' && b.t != 'fish' && b.t != 'dry')
      A.push({
        b,
        s: b.s,
        v: b.t == 'tire' ? 9 : b.t == 'fruit' ? 1.4 : 0,
        x: b.x,
        w: b.r + 0.4 + mar,
        lo: 0.9,
        hi: 1.9,
        c: 60,
      });
  }
  for (const w of walls)
    if (w.s > S.s - 3 && w.s < S.s + QN * QS + 4)
      A.push({ b: w, s: w.s, v: 0, x: w.x, w: w.r + 0.56 + mar * 0.6, lo: w.l + 0.6, hi: w.l + 2.2, c: 50 });
  const cost = [],
    air = (k, q = JUMP) => {
      const s = S.s + k * QS;
      return LIPS.some((l) => s > l + 0.5 && s < l + q);
    };
  const xa = (a, t) =>
    a.to !== undefined
      ? t > 0.05
        ? a.x + (a.to - a.x) * Math.min(1, t / Math.max(0.1, (a.s - S.s - 1.2) / V))
        : a.x
      : a.tx !== undefined
        ? a.x + clamp(a.tx - a.x, -2.6 * t, 2.6 * t)
        : a.x;
  const hits = (a, k) => {
    const t = (k * QS) / V,
      d = S.s + k * QS - (a.s + a.v * t);
    return a.rough ? d > -a.lo && d < a.hi : -d < a.hi && -d > -a.lo;
  };
  for (let k = 0; k <= QN; k++) {
    const c = new Float32Array(QC);
    for (const a of A)
      if ((a.b.mv || a.b.gg || !air(k, 8)) && hits(a, k)) {
        const x = xa(a, (k * QS) / V);
        for (let i = 0; i < QC; i++) if (Math.abs(QX(i) - x) < a.w) c[i] += a.c;
      }
    cost.push(c);
  }
  let cur = new Float32Array(QC).fill(1e9),
    i0 = clamp(Math.round(S.x / 0.3) + 30, 0, QC - 1);
  cur[i0] = 0;
  const from = [],
    mx = Math.max(1, Math.floor((rate * QS) / V / 0.3));
  for (let k = 1; k <= QN; k++) {
    const n = new Float32Array(QC).fill(1e9),
      f = new Int8Array(QC),
      m = air(k) || (S.air && k < 4) ? 0 : k < 2 ? 0 : k < 3 ? 1 : mx,
      o = S.px ? S.px(S.s + k * QS) : 0;
    for (let i = 0; i < QC; i++) {
      for (let j = Math.max(0, i - m); j <= Math.min(QC - 1, i + m); j++) {
        const q = cur[j] + Math.abs(i - j) * 0.12;
        if (q < n[i]) {
          n[i] = q;
          f[i] = j;
        }
      }
      n[i] += cost[k][i] + Math.abs(QX(i) - o) * 0.03 + Math.abs(QX(i)) * 0.008 + (Math.abs(QX(i)) > 6.7 ? 0.35 : 0);
    }
    cur = n;
    from.push(f);
  }
  let e = 0;
  for (let i = 1; i < QC; i++) if (cur[i] < cur[e]) e = i;
  const P = new Array(QN + 1);
  P[QN] = e;
  for (let k = QN; k > 0; k--) P[k - 1] = from[k - 1][P[k]];
  const s0 = S.s,
    xs = P.map(QX);
  S.px = (s) => {
    const q = clamp((s - s0) / QS, 0, QN),
      k = Math.min(QN - 1, q | 0);
    return xs[k] + (xs[k + 1] - xs[k]) * (q - k);
  };
  S.jam = 0;
  for (const a of A) {
    let lo = 9,
      hi = -9,
      k1 = 0,
      bad = 0;
    for (let k = 0; k <= QN; k++)
      if ((a.b.mv || a.b.gg || !air(k, 8)) && hits(a, k)) {
        lo = Math.min(lo, xs[k]);
        hi = Math.max(hi, xs[k]);
        k1 = k1 || k;
        if (Math.abs(xs[k] - xa(a, (k * QS) / V)) < a.w) bad = 1;
      }
    if (!bad) continue;
    const b = a.b,
      t = Math.max(0.05, (k1 * QS) / V);
    if (b.mv) {
      const m = 6.75 - b.hw,
        L = lo - a.w - 0.1,
        Q = hi + a.w + 0.1,
        okL = L >= -m,
        okR = Q <= m;
      b.yl = S.t + 0.5;
      if (okL && (!okR || Math.abs(L - b.x0) < Math.abs(Q - b.x0))) b.tx = L;
      else if (okR) b.tx = Q;
      else b.pu = S.t + 0.6;
      if (b.s > S.s + b.hl && Math.abs((b.tx - b.x0) / 4.6) > t - 0.25) b.pu = S.t + 0.6;
    } else if (b.who) {
      const f = (b.d > 0 ? hi : -lo) + a.w + 0.1,
        x = b.x * b.d,
        n = (b.d > 0 ? lo : -hi) - a.w - 0.1;
      b.to = b.d * ((f - x) / t < 4.8 || n < x ? f : n);
    } else if (b.gg) {
      if (!(b.k0 > 0.3)) b.skip = 1;
      else S.jam = 1;
    }
  }
}
