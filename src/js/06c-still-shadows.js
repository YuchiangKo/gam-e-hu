/* ---------- 街景的影子先算好：街景和太陽都不會動，算一次用二十幾公尺，不必每格重算 ---------- */
// still 是同方向的另一盞燈（不放進場景），影子圖比平常大一圈，只畫街景。
// 平常那張影子圖每格先把它貼上（plate），再畫三輪車、車子、路人。解析度和柔邊都和原本一樣。
const still = new T.DirectionalLight(),
  sunN = key.shadow.mapSize.x,
  sunP = Math.round(sunN * 0.16), // 四周多算的格數
  sunC = key.shadow.camera,
  texW = (sunC.right - sunC.left) / sunN,
  texH = (sunC.top - sunC.bottom) / sunN,
  sunR = new T.Vector3(0, 1, 0).cross(KEY).normalize(), // 影子圖的右方與上方
  sunU = KEY.clone().cross(sunR),
  sunA = new T.Vector3(0, 1e6, 0), // 算好的那張以哪裡為中心
  sunD = new T.Vector3(),
  plateU = { tS: { value: null }, shift: { value: new T.Vector2() }, off: { value: 0 } };
const casts = new Set(); // 街景裡會投影的零件：平常不投影，算 still 時才打開
let stale = true; // 換模型或離開範圍後要重算
{
  still.castShadow = true;
  still.shadow.mapSize.setScalar(sunN + sunP * 2);
  Object.assign(still.shadow.camera, {
    left: sunC.left - sunP * texW,
    right: sunC.right + sunP * texW,
    top: sunC.top + sunP * texH,
    bottom: sunC.bottom - sunP * texH,
    near: sunC.near,
    far: sunC.far,
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const plate = new T.Mesh(
    g,
    new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide, fog: false }),
  );
  plate.customDepthMaterial = new T.ShaderMaterial({
    uniforms: plateU,
    side: T.DoubleSide,
    blending: T.NoBlending,
    depthFunc: T.AlwaysDepth,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', // 蓋滿整張圖的大三角形
    fragmentShader: `#include <packing>
uniform highp sampler2D tS;uniform vec2 shift;uniform float off;
void main(){float d=unpackRGBAToDepth(texelFetch(tS,ivec2(gl_FragCoord.xy)+ivec2(shift),0));
d=d>.9999?1.:clamp(d+off,0.,.9999);gl_FragColor=packDepthToRGBA(d);gl_FragDepth=d;}`,
  });
  plate.castShadow = true;
  plate.frustumCulled = false;
  scene.add(plate);
  scene.children.unshift(scene.children.pop()); // 要最先貼
  const town = new T.Group();
  for (const kn in lotMesh)
    if (!kn.startsWith('far.'))
      for (const o of lotMesh[kn])
        if (o.castShadow) {
          casts.add(o);
          o.castShadow = false;
        }
  // 手機重置繪圖後，three 會換一個新的 shadowMap，所以要重新接上
  const hook = () => {
    const sm = ren.shadowMap,
      render = sm.render;
    stale = true;
    sm.render = function (lights, sc, cm) {
      if (stale && lights.includes(key)) {
        stale = false;
        still.position.copy(sunA).addScaledVector(KEY, 60);
        still.target.position.copy(sunA);
        still.updateMatrixWorld();
        still.target.updateMatrixWorld();
        const seen = [];
        for (const o of casts) {
          seen.push(o.visible);
          o.castShadow = o.visible = true;
        }
        town.children = [...casts];
        render.call(this, [still], town, cm);
        let i = 0;
        for (const o of casts) {
          o.castShadow = false;
          o.visible = seen[i++];
        }
        plateU.tS.value = still.shadow.map.texture;
      }
      render.call(this, lights, sc, cm);
    };
  };
  hook();
  ren.domElement.addEventListener('webglcontextrestored', hook);
}
// 每格把太陽對準三輪車前方，並對齊影子圖的格子，影子邊緣才不會抖
function sunAt(s, y) {
  const c = key.target.position.set(0, y, -s);
  let a = sunD.subVectors(c, sunA).dot(sunR) / texW,
    b = sunD.dot(sunU) / texH;
  if (Math.abs(a) > sunP - 1 || Math.abs(b) > sunP - 1) {
    sunA.set(0, y + height(s + 11) - height(s), -s - 11);
    stale = true;
    a = sunD.subVectors(c, sunA).dot(sunR) / texW;
    b = sunD.dot(sunU) / texH;
  }
  const i = Math.round(a),
    j = Math.round(b);
  c.addScaledVector(sunR, (i - a) * texW).addScaledVector(sunU, (j - b) * texH);
  plateU.shift.value.set(sunP + i, sunP + j);
  plateU.off.value = sunD.subVectors(c, sunA).dot(KEY) / (sunC.far - sunC.near);
  key.position.copy(c).addScaledVector(KEY, 60);
}
