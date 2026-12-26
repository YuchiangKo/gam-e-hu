/* ---------- 完美開張：30 件全到的慶祝 ---------- */
// S.party 是開始的時間；紙花畫在最上層的畫布，蓋得過收據，重來時自動收掉
const fest = $('#fest'),
  fx = fest.getContext('2d'),
  bits = [],
  GALA = ['#e0301c', '#ffc23d', '#fff3cf', '#1fa85a', '#f07a2e', '#3fa7dc'];
let rain = 0;
const paper = (x, y, vx, vy, spark) =>
    bits.length < 260 &&
    bits.push({
      x,
      y,
      vx,
      vy,
      spark,
      t: 0,
      life: spark ? R(1.1, 0.7) : R(5, 3.5),
      a: R(6.3),
      va: R(9, -9),
      w: spark ? R(3.4, 2) : R(11, 6),
      c: GALA[(R() * GALA.length) | 0],
    }),
  // 左右下角的拉炮
  cannon = (n) => {
    const h = innerHeight;
    for (let i = 0; i < n; i++)
      for (const e of [0, 1])
        paper(e ? innerWidth : 0, h * 0.8, (e ? -1 : 1) * R(innerWidth * 0.9, 40), -R(h * 1.25, h * 0.5));
  },
  firework = () => {
    const x = innerWidth * R(0.88, 0.12),
      y = innerHeight * R(0.34, 0.1),
      n = 30;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283,
        v = R(210, 150);
      paper(x, y, Math.cos(a) * v, Math.sin(a) * v, 1);
    }
  };
function celebrate(goods) {
  S.party = S.t;
  S.goods = goods.map((o) => [o.mesh, o.mesh.position.y]);
  S.shots = calm ? [] : [0.5, 1.1, 1.8, 2.5, 3.3, 4.3];
  fest.width = innerWidth * Math.min(devicePixelRatio, 1.5);
  fest.height = innerHeight * Math.min(devicePixelRatio, 1.5);
  fest.hidden = $('#win').hidden = false;
  $('#win').className = '';
  $('#win').style.top = '';
  $('#gauge').hidden = true;
  cannon(calm ? 12 : 55);
  sfx('party');
}
function party(dt) {
  if (!S.party) {
    if (!fest.hidden) {
      fest.hidden = $('#win').hidden = true;
      bits.length = 0;
    }
    return;
  }
  const t = S.t - S.party;
  // 老闆和架上的貨一起跳
  if (!calm) {
    const y = gy(STALL.x, STALL.s) + 0.78;
    boss.position.y = y + Math.abs(Math.sin(t * 6.5)) * 0.1;
    S.goods.forEach(([m, y0], i) => (m.position.y = y0 + Math.max(0, Math.sin(t * 7 - i * 0.5)) * 0.09));
  }
  if (S.shots[0] < t) {
    S.shots.shift();
    firework();
    for (const e of [-1.7, 1.7]) {
      v3.set(STALL.x + e, gy(STALL.x, STALL.s) + 1.2, -STALL.s + 0.6);
      burst(v3.clone(), ['#e0301c', '#ffc23d'], 14, 2.4, { x: 0, z: 0 });
    }
  }
  if (t < 9 && !calm) for (rain += dt * 24; rain > 1; rain--) paper(R(innerWidth), -12, R(30, -30), R(150, 70));
  const k = fest.width / innerWidth;
  fx.setTransform(k, 0, 0, k, 0, 0);
  fx.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = bits.length; i--;) {
    const p = bits[i];
    p.t += dt;
    if (p.t > p.life || p.y > innerHeight + 20) {
      bits[i] = bits[bits.length - 1];
      bits.pop();
      continue;
    }
    const d = Math.exp(-dt * (p.spark ? 1.9 : 1.5));
    p.vx *= d;
    p.vy = p.vy * d + (p.spark ? 110 : 230) * dt;
    p.x += p.vx * dt + (p.spark ? 0 : Math.sin(p.t * 4 + p.a) * 26 * dt);
    p.y += p.vy * dt;
    p.a += p.va * dt;
    fx.globalAlpha = Math.min(1, (p.life - p.t) * 2.5);
    fx.fillStyle = p.c;
    if (p.spark) {
      fx.beginPath();
      fx.arc(p.x, p.y, p.w, 0, 7);
      fx.fill();
    } else {
      // 紙片翻面：寬度跟著角度變
      const c = Math.cos(p.a),
        s = Math.sin(p.a);
      fx.setTransform(k * c, k * s, -k * s * s, k * c * s, p.x * k, p.y * k);
      fx.fillRect(-p.w / 2, -p.w * 0.35, p.w, p.w * 0.7);
      fx.setTransform(k, 0, 0, k, 0, 0);
    }
  }
  fx.globalAlpha = 1;
}
