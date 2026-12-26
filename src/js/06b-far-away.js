/* ---------- 遠處簡化：近的用精細版、遠的用低面數版，已經過去的不畫 ---------- */
// 零件依路程排好，鏡頭每前進幾公尺，就把「附近」和「遠方」兩段各自搬進一個 InstancedMesh
const FAR =
    /^(frame|awn|tank|pot|shut|util|xfmr|ac|mbody|mrest|leaf|flow|crown|tree|redlan|cage\d|rail|shirt|noren|glass|glow|meter)$/,
  CLOSE = MOB ? 38 : 62, // 幾公尺內用精細版
  STEP = 5,
  rolls = {},
  lite = {
    redlan: lanternG(6),
    rail: railG(5),
    ...Object.fromEntries([0, 1, 2, 3].map((k) => ['cage' + k, cage(k, 1)])),
  }, // 其他的由 28 載入 models/lite.glb 後補上
  copy = (kn, n) => {
    const o = new T.InstancedMesh(lotMesh[kn][0].geometry, lotMesh[kn][0].material, n);
    o.setColorAt(0, new T.Color());
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    o.instanceColor.setUsage(T.DynamicDrawUsage);
    o.frustumCulled = false;
    o.receiveShadow = lotMesh[kn][0].receiveShadow;
    o.name = kn;
    o.count = 0;
    scene.add(o);
    return o;
  };
let rolled = null; // 上次搬動時鏡頭的位置
// 讀進（或換模型後重讀）一種零件的位置、顏色和外觀
function enroll(kn) {
  const L = lotMesh[kn],
    all = [];
  for (const o of L) {
    o.removeFromParent(); // 原本的只留給影子用（06c）
    for (let i = 0; i < o.count; i++) all.push([-o.instanceMatrix.array[i * 16 + 14], o, i]);
  }
  all.sort((a, b) => a[0] - b[0]);
  const n = all.length,
    r = (rolls[kn] ??= { near: copy(kn, n), far: copy(kn, n) });
  r.s = Float32Array.from(all, (a) => a[0]);
  r.M = new Float32Array(n * 16);
  r.C = new Float32Array(n * 3);
  all.forEach(([, o, i], k) => {
    r.M.set(o.instanceMatrix.array.subarray(i * 16, i * 16 + 16), k * 16);
    r.C.set(o.instanceColor ? o.instanceColor.array.subarray(i * 3, i * 3 + 3) : [1, 1, 1], k * 3);
  });
  r.near.geometry = L[0].geometry;
  r.far.geometry = lite[kn] || L[0].geometry;
  r.near.material = r.far.material = L[0].material;
  rolled = null;
}
for (const kn in lotMesh)
  if (FAR.test(kn)) {
    enroll(kn);
    for (let i = tiny.length; i--;) if (lotMesh[kn].includes(tiny[i][1])) tiny.splice(i, 1);
  }
// 路程 a～b 之間的零件搬進 o
function haul(r, o, a, b) {
  let i = 0,
    n = r.s.length,
    j;
  while (i < n && r.s[i] < a) i++;
  for (j = i; j < n && r.s[j] < b;) j++;
  o.count = j - i;
  o.visible = j > i;
  if (j == i) return;
  for (const [at, src, k] of [
    [o.instanceMatrix, r.M, 16],
    [o.instanceColor, r.C, 3],
  ]) {
    at.array.set(src.subarray(i * k, j * k));
    at.clearUpdateRanges();
    at.addUpdateRange(0, (j - i) * k);
    at.needsUpdate = true;
  }
}
function roll(q, run) {
  const k = Math.floor(q / STEP) + (run ? 0 : 0.5);
  if (k === rolled) return;
  rolled = k;
  const a = run ? q - 6 : Math.min(q - 6, 165), // 停下來看海時，兩旁的植物也要在
    b = q + STEP + CLOSE;
  for (const kn in rolls) {
    const r = rolls[kn];
    haul(r, r.near, a, b);
    haul(r, r.far, b, TINY.test(kn) ? q + (MOB ? 105 : 135) : 1e4);
  }
}
