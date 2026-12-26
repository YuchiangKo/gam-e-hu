/* ---------- 結尾 ---------- */
const wash = look.soda(0);
shade(wash);
const WX = 3.1,
  WS = 228.6;
function finale() {
  const t = S.t - S.end,
    n = left();
  if (!S.fin && t > 1.7) {
    S.fin = 1;
    S.n = n;
    if (n) {
      $('#fade').style.opacity = 1;
    } else {
      scene.add(wash);
      S.f0 = S.t;
    }
  }
  if (S.fin == 1 && S.n && t > 2.15) {
    S.fin = 2;
    $('#fade').style.opacity = 0;
    const y = gy(STALL.x, STALL.s);
    let k = 0;
    const order = items
        .filter((o) => o.in)
        .sort((a, b) => (a.k.lie ? 0.34 : a.k.box[1]) - (b.k.lie ? 0.34 : b.k.box[1])),
      per = Math.max(4, Math.ceil(order.length / 3));
    for (const o of order) {
      world.removeBody(o.body);
      scene.add(o.mesh);
      const r = order.length <= 6 ? 0 : Math.floor(k / per),
        c =
          order.length <= 6 ? k - (order.length - 1) / 2 : (k % per) - (Math.min(per, order.length - r * per) - 1) / 2,
        sp = Math.min(0.4, 1.86 / per),
        kd = o.k,
        flat = kd.lie,
        h = kd.ball || (flat ? kd.box[2] / 2 : kd.box[1] / 2);
      o.mesh.position.set(
        STALL.x + c * sp,
        y + 0.42 + r * 0.36 + 0.02 + h,
        -STALL.s + 0.45 - r * 0.43 + (per > 6 ? (k % 2 ? 0.1 : -0.09) : 0),
      );
      o.mesh.quaternion.identity();
      if (flat) o.mesh.rotation.set(1.25, 0, 0);
      else
        o.mesh.rotation.y =
          { gun: -0.35, pig: -0.5, kettle: 0.4, copter: 0.3, balloon: 0, malt: 1.57, jar: 1.57 }[o.id] || 0;
      k++;
    }
    scene.add(boss);
    boss.position.set(STALL.x + (crank ? -0.22 : 0.2), y + 0.78, -STALL.s - 1.05);
    boss.rotation.set(0, Math.PI, 0);
    // 有臉的模型：斗笠往後掀，露出笑臉；舊模型沒有五官，維持壓低
    bossHat.rotation.x = crank ? 0.3 : -0.62;
    if (crank) {
      bossHat.position.set(0, 1.035, 0.02);
      bossFace.emissiveIntensity = 0.32;
    } else bossHat.position.set(0, 0.95, -0.12);
    S.cut = 1;
    for (let q = 0; q < Math.min(12, S.n); q++)
      if (snd && AC && !mute) sfx('tick', q, AC.currentTime + 0.25 + q * 0.085);
    if (S.n == items.length) celebrate(order);
    else pop(S.n < 6 ? '勉強開店' : S.n < 12 ? '開店囉！' : '生意興隆！');
  }
  if (S.fin == 2 && t > (S.party ? 7 : 4.6)) bill(); // 完美開張多留一點時間慶祝;
  if (S.fin == 1 && !S.n) {
    const k = clamp((S.t - S.f0) / 4, 0, 1),
      e = 1 - (1 - k) ** 2,
      s = 246 - (246 - WS) * e + Math.sin((S.t - S.f0) * 2.1) * 0.7 * (1 - k);
    wash.position.set(
      WX + Math.sin(k * 5) * 0.25 * (1 - k),
      Math.max(gy(WX, s) + 0.07, SEA + 0.05 + Math.sin(S.t * 2.6) * 0.06 * (1 - k)),
      -s,
    );
    wash.rotation.set(0.15, 0.7 + k * 0.8, Math.PI / 2 + Math.sin(S.t * 2) * 0.2 * (1 - k));
    if (k == 1 && !S.p) {
      S.p = 1;
      pop('剩一瓶');
    }
    if (t > 6.9) bill();
  }
}
let money = 0;
try {
  money = +localStorage.getItem('gamadiam-cash') || 0;
} catch {}
const purse = () => {
  for (const e of document.querySelectorAll('.cash b')) e.textContent = '$' + money.toLocaleString('en-US');
  $('#title .cash').hidden = !money;
};
purse();
function bill() {
  if (S.mode == 'bill') return;
  $('#bill h2').textContent = HARD ? '行人地獄' : '簡單';
  $('#bill h2').className = HARD ? 'hell' : '';
  S.mode = 'bill';
  sfx(S.n ? 'cash' : 'sad');
  $('#hud').hidden = true;
  $('#ctl').className = 'idle';
  const n = S.n,
    row = (a, b, x) => {
      const li = document.createElement('li');
      if (x) li.className = 'x';
      for (const t of [a, b]) {
        const s = document.createElement('span');
        s.textContent = t;
        li.append(s);
      }
      return li;
    };
  let sum = 0;
  // 出發時的貨全部列出來：送到的在前，掉的在後、用紅筆槓掉
  const kept = [],
    lost = [];
  for (const id in KINDS) {
    const { name, price } = KINDS[id];
    for (const i of items) {
      if (i.id != id) continue;
      if (i.in) sum += price;
      (i.in ? kept : lost).push(row(name, '$' + price, !i.in));
    }
  }
  if (!n) {
    const gift = row('海浪送回：彈珠汽水', '$30');
    gift.className = 'gift';
    kept.unshift(gift);
  }
  {
    const d = new Date(),
      z = (v) => String(v).padStart(2, '0'),
      m = $('#bill .meta').children;
    m[0].textContent = `${d.getFullYear()}/${z(d.getMonth() + 1)}/${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
    m[1].textContent = '單號 ' + z((1 + R(98)) | 0) + z(R(99) | 0);
  }
  $('#bill ul').replaceChildren(...kept, ...lost);
  money += sum;
  try {
    localStorage.setItem('gamadiam-cash', money);
  } catch {}
  purse();
  let best = 0;
  try {
    best = +localStorage.getItem(HARD ? 'gamadiam-hell' : 'gamadiam') || 0;
    if (sum > best) localStorage.setItem(HARD ? 'gamadiam-hell' : 'gamadiam', sum);
  } catch {}
  $('#bill strong').textContent = n ? `${n} 件，共 $${sum}` : '0 件送達';
  $('#end').textContent = !n
    ? '喝完再回去撿。'
    : n == items.length
      ? '完美開張！'
      : sum > best
        ? '新紀錄！'
        : `最高紀錄 $${best}`;
  $('#bill').classList.toggle('all', n == items.length);
  if (S.party) {
    $('#win').className = 'up';
    cannon(calm ? 0 : 35);
  }
  $('#bill').hidden = false;
  // 直拿時大字貼著收據上緣，不蓋到店名
  if (S.party && innerWidth <= 600)
    $('#win').style.top = Math.max(8, $('#bill').offsetTop - $('#win b').offsetHeight - 6) + 'px';
  $('#again').focus({ preventScroll: true });
}
