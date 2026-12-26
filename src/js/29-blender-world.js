/* ---------- Blender 做的遠景、植物、車輛、路人：載入後換上（工具在 09b） ---------- */
const tinted = (m, c, o = {}) => Object.assign(m.clone(), { color: new T.Color(c) }, o);
upgrade('遠景', async () => {
  const p = await parts('far', T.DoubleSide);
  const G = new T.Group(),
    use = (n, x, z, c, ry = 0) => {
      const o = mesh(p[n].geometry, c ? tinted(p[n].material, c) : p[n].material, x, SEA, z);
      o.rotation.y = ry;
      G.add(o);
      return o;
    };
  for (const h of hills) use('island', h.position.x, h.position.z, '#a3b594');
  use('ship', -34, -452);
  use('pier', 118, -470);
  use('breakwater', 27, -352);
  ['#dc8a3a', '#3b7cae', '#dc8a3a'].forEach((c, i) => use('crane', 62 + i * 36, -468, c));
  [
    [-34, -268, '#5b7f92', 0.6],
    [-14, -296, '#a9665a', -0.8],
    [30, -284, '#c2a672', 0.9],
    [62, -310, '#7c9a8c', -0.5],
  ].forEach(([x, z, c, r]) => {
    use('hull', x, z, c, r);
    use('boat', x, z, 0, r);
  });
  for (const h of hills) h.removeFromParent();
  for (const k in lotMesh) if (k.startsWith('far.')) for (const o of lotMesh[k]) o.removeFromParent();
  scene.add(G);
});
upgrade('植物', async () => {
  const [p, lo] = await Promise.all([parts('plants', T.DoubleSide), parts('lite').catch(() => ({}))]);
  for (const k of ['leaf', 'tree', 'crown', 'flow', 'palm']) if (!p[k]) throw k;
  for (const k of ['leaf', 'tree', 'crown', 'flow', 'palm'])
    for (const o of lotMesh[k] || []) {
      o.geometry = p[k].geometry;
      o.material = p[k].material;
      if (k == 'flow') {
        for (let i = 0; i < o.count; i++) o.setColorAt(i, new T.Color('#fff')); // 九重葛自帶顏色
        o.instanceColor.needsUpdate = true;
      }
      o.computeBoundingSphere();
    }
  for (const k in lo) if (p[k]) lite[k] = lo[k].geometry;
  for (const k in rolls) enroll(k);
  stale = true;
});
upgrade('車輛', async () => {
  const [p, st] = await Promise.all([parts('vehicles'), parts('street')]);
  const glass = new T.MeshStandardMaterial({
      color: '#1b262d',
      roughness: 0.05,
      metalness: 0.35,
      envMapIntensity: 2.4,
      transparent: true,
      opacity: 0.5,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    shiny = { envMapIntensity: 1.7 },
    painted = {},
    use = (n, c, from = p) => {
      const g = from[n].geometry;
      g.userData.keep = 1; // 每局重用，重來時不釋放
      return shaded(mesh(g, c ? (painted[n + c] ??= tinted(from[n].material, c, shiny)) : from[n].material));
    },
    pane = (n) => mesh(p[n + '_glass'].geometry, glass);
  for (const n in p) p[n].geometry.userData.keep = 1;
  const kit = {
    car(kind, c, taxi) {
      const o = grp(use(kind + '_paint', c), use(kind), pane(kind));
      if (taxi) o.add(taxiLamp(CARS[kind].roof[2]));
      o.children[1].castShadow = false; // 內裝和小零件不投影，車殼就夠
      return o;
    },
    scoot(k, c, box) {
      k.clear().add(use('scoot', c, st), use('scoot_rest', 0, st));
      if (box) {
        const b = use('topbox', box);
        b.position.set(0, 1.1, 0.86);
        k.add(b);
      }
    },
    bus(m) {
      const lamp = (t, w, x) =>
          mesh(
            new T.PlaneGeometry(w, 0.27),
            mat('#fff', { map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.5 }),
            x,
            2.71,
            4.032,
          ),
        stop = [-0.92, 0.92].map((x) => mesh(new RB(0.2, 0.36, 0.06, 2, 0.03), m.brake, x, 1.06, 4.03));
      m.clear().add(use('bus'), pane('bus'), ...stop, lamp(busSign, 1.26, -0.28), lamp(busNo, 0.45, 0.66));
    },
    bike(g) {
      for (const o of [...g.children]) if (o.isMesh) o.removeFromParent();
      for (const w of g.wheels) w.clear().add(use('bikewheel'));
      g.add(use('bike_paint', g.paint), use('bike'));
    },
    dolly(g) {
      for (const o of [...g.children]) if (o.isMesh) o.removeFromParent();
      g.add(use('dolly'));
    },
  };
  // 先試做一次，少零件就跳到 catch，不會換一半
  for (const k in CARS) kit.car(k, '#fff');
  for (const n of ['bus', 'truck', 'cargo0', 'cargo1', 'cargo2', 'topbox', 'bikewheel', 'bike', 'bike_paint', 'dolly'])
    use(n);
  (use('scoot', 0, st), use('scoot_rest', 0, st));
  rideKit = kit;
  fleet.car.forEach(([m], i) =>
    m.children[0].clear().add(...kit.car(['sedan', 'hatch', 'van'][i % 3], CC[i]).children),
  );
  for (const [m] of fleet.taxi2) m.children[0].clear().add(...kit.car('sedan', '#efb62c', 1).children);
  fleet.truck.forEach(([m], i) => m.clear().add(use('truck'), use('cargo' + i), pane('truck')));
  for (const [m] of fleet.bus) kit.bus(m);
  for (const [m] of fleet.rider) kit.scoot(m.old, m.paint, m.box);
  for (const [m] of fleet.cyclist) kit.bike(m.bk);
});
upgrade('路人', async () => {
  const p = await parts('people', T.DoubleSide),
    base = p.shirt.material,
    cloth = tinted(base, '#fff', { vertexColors: true }),
    printed = new Map(),
    C = new T.Color();
  // 把零件併成一塊，各自的顏色和關節編號寫進頂點（[零件, 顏色, 關節]，順序同 15 的 dress）
  const fuse = (...list) => {
      let nv = 0,
        ni = 0;
      const L = list.filter(Boolean).map(([n, c, b = 0]) => {
        const g = p[n].geometry; // 沒有這個零件就丟出錯誤
        nv += g.attributes.position.count;
        ni += g.index.count;
        return [g, c, b];
      });
      const P = new Float32Array(nv * 3),
        N = new Float32Array(nv * 3),
        U = new Float32Array(nv * 2),
        K = new Float32Array(nv * 3),
        B = new Uint8Array(nv * 4),
        W = new Float32Array(nv * 4),
        I = new Uint16Array(ni);
      let v = 0,
        i = 0;
      for (const [g, c, b] of L) {
        const a = g.attributes,
          n = a.position.count;
        C.set(c);
        for (let k = 0; k < n; k++) {
          const q = v + k;
          P.set([a.position.getX(k), a.position.getY(k), a.position.getZ(k)], q * 3);
          N.set([a.normal.getX(k), a.normal.getY(k), a.normal.getZ(k)], q * 3);
          U.set([a.uv.getX(k), a.uv.getY(k)], q * 2);
          K.set([C.r, C.g, C.b], q * 3);
          B[q * 4] = b;
          W[q * 4] = 1;
        }
        for (let k = 0; k < g.index.count; k++) I[i++] = g.index.getX(k) + v;
        v += n;
      }
      const o = new T.BufferGeometry();
      o.setAttribute('position', new T.BufferAttribute(P, 3));
      o.setAttribute('normal', new T.BufferAttribute(N, 3));
      o.setAttribute('uv', new T.BufferAttribute(U, 2));
      o.setAttribute('color', new T.BufferAttribute(K, 3));
      o.setIndex(new T.BufferAttribute(I, 1));
      o.setAttribute('skinIndex', new T.BufferAttribute(B, 4));
      o.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
      const m = new T.SkinnedMesh(o, cloth);
      m.boundingSphere = new T.Sphere(new T.Vector3(0, 0.85, 0), 1.3); // 手腳擺到最開也包得住
      return m;
    },
    // 花布：前後直接投影，背後才沒有接縫
    print = (n, t) => {
      if (!printed.has(t)) printed.set(t, mat('#fff', { map: t, roughness: 0.85, side: T.DoubleSide }));
      const g = p[n].geometry.clone(),
        a = g.attributes;
      for (let k = 0; k < a.position.count; k++) a.uv.setXY(k, a.position.getZ(k) * 1.2, a.position.getY(k) * 1.8);
      return mesh(g, printed.get(t));
    };
  const kit = (o) => {
    const sk = o.skin || '#d9a57c',
      shoe = o.shoe || '#4a4644',
      hat = o.helmet ? 'helmet' : o.bucket ? 'bucket' : o.cap ? 'cap' : o.straw ? 'straw' : '',
      hc = { helmet: o.cap, bucket: o.bucket, cap: o.cap, straw: '#fff' }[hat],
      bare = o.shorts || o.skirt,
      long = o.short === 0;
    return {
      one: fuse(
        ['hips', o.pants],
        !o.print && ['shirt', o.shirt],
        ['head', sk],
        [o.long ? 'long' : hat ? 'under' : o.bun ? 'bun' : 'hair', o.hair],
        hat && [hat, hc],
        hat == 'helmet' && ['visor', '#fff'],
        o.skirt && ['skirt', o.pants],
        o.apron && ['apron', o.apron],
        o.pack && ['pack', o.pack],
        // 左右各一組：大腿、小腿、上臂、前臂
        ...[1, 5].flatMap((k) => [
          bare ? ['thighB', sk, k] : ['thigh', o.pants, k],
          o.shorts && !o.skirt && ['thighS', o.pants, k],
          bare ? ['shinB', sk, k + 1] : ['shin', o.pants, k + 1],
          ['shoe', shoe, k + 1],
          ['sole', '#d8d2c6', k + 1],
          !o.print && [long ? 'sleeveL' : 'sleeve', o.shirt, k + 2],
          (o.print || !long) && ['upper', sk, k + 2],
          ['fore', sk, k + 3],
          long && ['foreL', o.shirt, k + 3],
        ]),
        o.bag && ['tote', '#b8483c', 8], // 袋子只提在一邊
      ),
      // 花布另外一件
      body: o.print ? [print('shirt', o.print)] : [],
      thigh: [],
      shin: [],
      upper: o.print ? [print('sleeve', o.print)] : [],
      fore: [],
    };
  };
  for (const o of [
    { skirt: 1, bag: 1, apron: '#fff', pack: '#fff' },
    { short: 0, bun: 1 },
    { long: 1 },
    { cap: '#fff' },
  ])
    kit({ shirt: '#fff', pants: '#fff', hair: '#fff', ...o });
  for (const n of ['straw', 'bucket', 'helmet', 'visor', 'thighS', 'hair']) if (!p[n]) throw n;
  folkKit = kit;
  for (const g of everyone) dress(g);
  everyone.clear();
});
