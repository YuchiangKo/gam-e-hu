/* ---------- 物理：車斗固定，車的運動換算成慣性力 ---------- */
const world = new C.World();
world.solver.iterations = 8;
world.defaultContactMaterial.friction = 0.34;
world.defaultContactMaterial.restitution = 0.16;
const lid = new C.Body({ mass: 0 }),
  // 簡單模式的隱形圍欄：沒撞到東西時，貨不會自己翻出車斗
  fence = new C.Body({ mass: 0, collisionFilterGroup: 4, collisionFilterMask: 2 });
{
  const add = (b, x, y, z, px, py, pz) =>
      b.addShape(new C.Box(new C.Vec3(x / 2, y / 2, z / 2)), new C.Vec3(px, py, pz)),
    b = new C.Body({ mass: 0 });
  add(b, BW + 0.1, 0.4, BD + 0.1, 0, -0.2, 0);
  for (const s of [-1, 1]) add(b, 0.07, BH, BD + 0.1, s * (BW / 2 + 0.035), BH / 2, 0);
  for (const s of [-1, 1]) add(b, BW + 0.1, BH, 0.07, 0, BH / 2, s * (BD / 2 + 0.035));
  add(b, 0.4, 1.3, 0.4, 0, 0.9, -BD / 2 - 0.55);
  world.addBody(b);
  for (const s of [-1, 1]) {
    add(fence, 0.3, 9, BD + 0.8, s * (BW / 2 + 0.22), 4.5, 0);
    add(fence, BW + 0.8, 9, 0.3, 0, 4.5, s * (BD / 2 + 0.22));
  }
  world.addBody(fence);
  for (const s of [-1, 1])
    (add(lid, 0.2, 9, BD + 0.2, s * (BW / 2 + 0.1), 4.5, 0), add(lid, BW + 0.2, 9, 0.2, 0, 4.5, s * (BD / 2 + 0.1)));
}
let items = [],
  bumps = [],
  S;
const CROSSERS = [-83.9, -28.9, 32.1, 87.1, 143.1],
  SLOTS = [-51, -41, 8, 18, 70, 80, 125, 135, 177],
  POOL = ['cones', 'cones', 'rough', 'rough', 'water', 'water', 'chair', 'cones', 'rough'],
  EDGE = [-62, -36, 11, 22, 66, 76, 122, 132, 170],
  SEG = [
    [-19, 34],
    [42, 89],
    [97, 145],
  ];
const bagT = tex(64, 64, (c) => {
  let x = 0;
  for (const [k, w] of [
    ['#2f5f8f', 14],
    ['#e6e0d2', 4],
    ['#b23a35', 14],
    ['#e6e0d2', 4],
    ['#3f7f5a', 10],
    ['#e6e0d2', 4],
    ['#2f5f8f', 14],
  ]) {
    c.fillStyle = k;
    c.fillRect(x, 0, w, 64);
    x += w;
  }
});
