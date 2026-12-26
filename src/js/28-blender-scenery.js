/* ---------- Blender 做的攤位、障礙物、街景：載入後換上（工具在 09b） ---------- */
upgrade('攤位', async () => {
  const p = await parts('stall', T.DoubleSide);
  const o = ['stall_main', 'stall_umbrella', 'stall_tarp'].map((n) => shaded(mesh(p[n].geometry, p[n].material)));
  o[2].castShadow = false;
  for (const x of stallG.old) x.removeFromParent();
  stallG.g.add(...o);
});
upgrade('障礙物', async () => {
  const p = await parts('obstacles', T.DoubleSide),
    use = (n, x = 0, y = 0, z = 0) => shaded(mesh(p['ob_' + n].geometry, p['ob_' + n].material, x, y, z));
  for (const n in p) p[n].geometry.userData.keep = 1; // 每局重用，重來時不釋放
  const old = { ...obs },
    ember = new T.CylinderGeometry(0.27, 0.27, 0.02, 18),
    emberM = new T.MeshBasicMaterial({ color: '#ff9a4a' }),
    lampG = new T.SphereGeometry(0.075, 12, 9),
    lampM = mat('#ff8a2b', { emissive: '#e85a10' });
  ember.userData.keep = lampG.userData.keep = 1;
  // 尺寸、碰撞半寬、可撞飛的部分都和原本相同，只換外觀
  const neu = {
    chair() {
      const g = grp(use('chair'));
      g.position.y = 0.22;
      return [g, 0.95];
    },
    cone() {
      const c = grp(use('cone'));
      c.position.set(0.2, 0, 0.55);
      const o = grp(grp(mesh(hole[0], hole[1]), mesh(hole[2], hole[3])), c);
      o.fly = c;
      return [o, 1.15];
    },
    cones() {
      const r = old.cones(),
        c = grp(use('cones'));
      r[0].remove(r[0].fly);
      r[0].add(c);
      r[0].fly = c;
      return r;
    },
    rough() {
      const g = new T.Group();
      for (let i = 0; i < 15; i++) {
        const q = use('slab' + (i % 3), R(1, -1), 0, -R(6.6, 0.2));
        q.scale.set(R(1.2, 0.6), R(0.18, 0.06), R(1.4, 0.8));
        q.rotation.set(R(0.05, -0.05), R(6.3), 0);
        g.add(q);
      }
      return [g, 1.35];
    },
    fish: () => [grp(use('trays'), use('fishes')), 1.25],
    dry: () => [grp(use('trays'), use('radish')), 1],
    fence() {
      const g = grp(use('fence'));
      for (const x of [-0.66, 0.66]) g.add(mesh(lampG, lampM, x, 1.1, 0.68));
      return [g, 0.9];
    },
    boxes: () => [grp(use('boxes')), 0.95],
    tire() {
      const g = grp(use('tire'));
      g.position.y = 0.46;
      return [g, 0.42];
    },
    pots: () => [grp(use('pots')), 0.85],
    dog() {
      const g = grp(use('dog'));
      g.legs = [];
      for (const x of [-0.085, 0.085])
        for (const z of [-0.2, 0.22]) {
          const l = grp(use('dogleg'));
          l.position.set(x, 0.36, z);
          g.add(l);
          g.legs.push(l);
        }
      g.scale.setScalar(1.15);
      return [g, 0];
    },
    fruit: () => [grp(use('fruit')), 1.1],
    plate() {
      const g = grp(use('plate'));
      g.children[0].rotation.y = 0.06;
      return [g, 1.0];
    },
    stove: () => [grp(use('stove'), mesh(ember, emberM, 0, 0.66)), 0.85],
  };
  for (const k in neu) neu[k](); // 少零件就在這裡跳到 catch，不會換一半
  Object.assign(obs, neu);
  for (const [t, g] of props) {
    const [n] = obs[t]();
    shade(n);
    g.clear().add(...n.children);
  }
  // 還在標題畫面就用新外觀重排一次；已經開跑則下一局才換
  if (S.mode != 'run' && S.mode != 'stop' && S.mode != 'bill' && !window.__hold) {
    reset();
    camera(0, true);
  }
});
upgrade('街景', async () => {
  const [p, lo] = await Promise.all([parts('street'), parts('lite').catch(() => ({}))]); // lite：遠處用的低面數版
  for (const k of [
    'ac',
    'grille',
    'frame',
    'balc',
    'awn',
    'tank',
    'pot',
    'shut',
    'util',
    'xfmr',
    'meter',
    'scoot',
    'scoot_rest',
  ])
    if (!p[k]) throw k;
  const swap = (k, g) => {
    for (const o of lotMesh[k] || []) {
      o.geometry = g.geometry;
      o.material = g.material;
      o.computeBoundingSphere();
    }
  };
  for (const k of ['ac', 'grille', 'frame', 'balc', 'awn', 'tank', 'pot', 'shut', 'util', 'xfmr', 'meter'])
    swap(k, p[k]);
  for (const o of lotMesh.shut) o.castShadow = false;
  swap('mbody', p.scoot);
  // 速克達的輪子、椅墊、把手併成一件，跟著車身擺放
  for (const o of lotMesh.mbody) {
    const r = new T.InstancedMesh(p.scoot_rest.geometry, p.scoot_rest.material, o.count);
    r.instanceMatrix = o.instanceMatrix;
    r.receiveShadow = true;
    r.computeBoundingSphere();
    if (!MOB) casts.add(r);
    (lotMesh.mrest ??= []).push(r);
  }
  for (const k in lo) if (p[k]) lite[{ scoot: 'mbody', scoot_rest: 'mrest' }[k] || k] = lo[k].geometry;
  for (const k in lotMesh) if (FAR.test(k)) enroll(k);
  stale = true;
  for (const k of ['wheel', 'hub', 'mseat'])
    for (const o of lotMesh[k] || []) {
      o.removeFromParent();
      casts.delete(o);
      const i = tiny.findIndex((t) => t[1] == o);
      if (i >= 0) tiny.splice(i, 1);
    }
});
upgrade('店面', async () => {
  const L = new T.TextureLoader(),
    t = await Promise.all([0, 1].map((i) => L.loadAsync(`models/shop${i}.webp`)));
  ['shop', 'shopb'].forEach((k, i) => {
    t[i].colorSpace = T.SRGBColorSpace;
    t[i].anisotropy = 8;
    for (const o of lotMesh[k] || []) o.material.map = o.material.emissiveMap = t[i];
  });
});
