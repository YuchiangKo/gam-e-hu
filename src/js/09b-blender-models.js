/* ---------- Blender 做的模型：載入後換掉程式做的樣子，載入失敗就維持原樣 ---------- */
// 原始檔與產生方式在 blender/。零件原點就是遊戲的轉軸，所以動作都沿用原本的群組。
let crank = null,
  bossFace = null; // 結尾在傘下時幫臉補一點光
const shaded = (o) => {
    o.castShadow = o.receiveShadow = true;
    return o;
  },
  // 讀 models/ 裡的模型，回傳 { 零件名: Mesh }
  parts = (() => {
    const cdn = 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/',
      ready = Promise.all([import(cdn + 'loaders/GLTFLoader.js'), import(cdn + 'loaders/DRACOLoader.js')]).then(
        ([{ GLTFLoader }, { DRACOLoader }]) =>
          new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(cdn + 'libs/draco/gltf/')),
      );
    // 手機：貼圖縮小並改存成畫布。原尺寸全部約 250 MB，手機會重置繪圖，而且圖片補不回來、整台車變黑
    const FULL = /^(trike|boss)$/, // 一直在畫面正中間，顏色保留 2048
      slim = (t, max) => {
        const i = t.image,
          k = Math.min(1, max / i.width),
          c = document.createElement('canvas');
        c.width = i.width * k;
        c.height = i.height * k;
        const g = c.getContext('2d', { willReadFrequently: true }); // 放在一般記憶體，重置後還在
        g.imageSmoothingQuality = 'high';
        g.drawImage(i, 0, 0, c.width, c.height);
        t.image = c;
        t.needsUpdate = true;
        i.close?.();
      };
    let turn = Promise.resolve(); // 一次只解一個檔，記憶體才不會瞬間衝高
    const load = async (name, side) => {
      const out = {},
        file = fetch(`models/${name}.glb`).then((r) => {
          if (!r.ok) throw r.status;
          return r.arrayBuffer();
        }),
        job = turn.then(async () => {
          const s = (await (await ready).parseAsync(await file, 'models/')).scene;
          const seen = new Set();
          if (MOB)
            s.traverse((o) => {
              for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) {
                const t = o.material?.[k];
                if (!t || seen.has(t.source)) continue;
                seen.add(t.source);
                slim(t, k == 'map' ? (FULL.test(name) ? 2048 : 1024) : 512);
              }
            });
          return s;
        });
      turn = job.catch(() => {});
      (await job).traverse((o) => {
        if (!o.isMesh) return;
        out[o.name] = o;
        const m = o.material;
        m.side = side;
        for (const k of ['map', 'normalMap', 'roughnessMap'])
          if (m[k]) {
            m[k].anisotropy = 8;
            ren.initTexture(m[k]);
          }
      });
      return out;
    };
    const seen = {}; // 同一個檔只讀一次
    return (name, side = T.FrontSide) => (seen[name] ??= load(name, side));
  })(),
  // 載入失敗就維持程式做的樣子
  upgrade = (what, fn) => fn().catch((e) => console.warn(`Blender 模型沒載入，${what}維持原樣`, e));
upgrade('三輪車', async () => {
  const part = Object.assign({}, ...(await Promise.all([parts('trike'), parts('boss')])));
  const use = (n) => shaded(mesh(part[n].geometry, part[n].material));
  part.frame.material.color.set('#d9d2c8'); // 遊戲陽光較強，木頭和綠漆壓暗一點
  // 先全部備妥再一次換上，少一個零件就會跳到 catch，不會換一半
  const body = [use('cargo_bed'), use('frame')],
    wheels = tyres.map(() => use('wheel')),
    leg = legs.map(() => use('boss_leg')),
    owner = [use('boss_body'), use('boss_head')],
    face = (owner[1].material = owner[1].material.clone()),
    hat = part.boss_hat,
    pedals = use('crank'),
    red = new T.MeshBasicMaterial({ color: '#ff4a30' });
  for (const x of [-0.36, 0.36])
    body.push(mesh(new RB(0.127, 0.082, 0.034, 2, 0.012), red, x, BY - 0.115, BD / 2 + 0.028));
  leg[1].scale.x = -1;
  for (const o of truckFixed) o.removeFromParent();
  truck.add(...body, pedals);
  pedals.position.set(0, 0.46, SZ - 0.2);
  crank = pedals;
  face.emissive.set('#fff');
  face.emissiveMap = face.map;
  face.emissiveIntensity = 0;
  bossFace = face;
  tyres.forEach((t, i) => t.clear().add(wheels[i]));
  legs.forEach((l, i) => l.clear().add(leg[i]));
  for (const o of [...boss.children]) if (o != bossHat && !legs.includes(o)) o.removeFromParent();
  boss.add(...owner);
  bossHat.geometry = hat.geometry;
  bossHat.material = hat.material;
});
