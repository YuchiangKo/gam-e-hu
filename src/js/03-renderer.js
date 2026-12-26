/* ---------- 基本 ---------- */
// 出圖前的調整：陰影裡的紅、綠、木頭色保留濃度，偏藍的壓淡；明暗對比拉開一點
T.ShaderChunk.tonemapping_fragment +=
  '\n{vec3 c=clamp(gl_FragColor.rgb,0.,1.);float g=dot(c,vec3(.25,.65,.1)),b=smoothstep(.0,.3,g);c=max(vec3(0.),mix(vec3(g),c,mix(.98,1.2,b)*mix(mix(.51,1.,b),1.,smoothstep(-.01,.03,c.r-c.b))));vec3 p=sqrt(c);p=clamp(mix(p,p*p*(3.-2.*p),1.12),0.,1.);c=p*p*mix(vec3(.985,1.,1.02),vec3(1.025,1.,.965),smoothstep(.02,.55,g));gl_FragColor.rgb=c;}';
const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
document.body.prepend(ren.domElement);
ren.toneMapping = T.AgXToneMapping;
ren.toneMappingExposure = EXPO;
ren.shadowMap.enabled = true;
ren.shadowMap.type = MOB ? T.PCFShadowMap : T.PCFSoftShadowMap;
const scene = new T.Scene();
scene.fog = new T.Fog('#c3dae6', 60, 860);
const cam = new T.PerspectiveCamera(58, 1, 0.1, 1400);
const SUN = new T.Vector3(-0.5, 0.3, -0.8).normalize(),
  KEY = new T.Vector3(0.33, 0.62, 0.4).normalize();
scene.add(new T.HemisphereLight('#e2e0da', '#a8927a', 0.98));
const key = new T.DirectionalLight('#ffe3c0', 7.6);
key.castShadow = true;
key.shadow.mapSize.set(MOB ? 1024 : 2048, MOB ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -26, right: 26, top: 30, bottom: -30, near: 1, far: 120 });
key.shadow.bias = -0.0006;
key.shadow.normalBias = 0.05;
scene.add(key, key.target);
const back = new T.DirectionalLight('#e6e2da', 0.4);
back.position.set(0.3, 0.6, 1);
scene.add(back);
const SHARP = Math.min(devicePixelRatio, 1.5); // 最清楚的解析度，每局開始都回到這裡
let ratio = SHARP;
const size = () => {
  ren.setPixelRatio(ratio);
  ren.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = innerWidth < innerHeight ? 62 : 43;
  cam.updateProjectionMatrix();
};
addEventListener('resize', size);
size();
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
const tex = (w, h, f, rep) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};
const word = (w, h, bg, fg, s, px, vert) =>
  tex(w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '60,45,35'},${R(0.09)})`;
      g.fillRect(R(w), R(h), R(w * 0.5), R(5));
    }
    g.fillStyle = fg;
    g.font = `900 ${px}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    vert
      ? [...s].forEach((c, i) => g.fillText(c, w / 2, 18 + ((h - 36) * (i + 0.5)) / s.length))
      : g.fillText(s, w / 2, h / 2 + 2);
  });
const slope = (s) => {
  let a = ROUTE[0][1];
  for (const [at, v, w] of ROUTE) a += (v - a) * clamp((s - at) / w, 0, 1);
  return a;
};
const HS = [];
{
  let y = 0;
  for (let i = 0; i <= 4480; i++) {
    HS.push(y);
    y -= Math.tan(slope(i / 10 - 178)) / 10;
  }
}
const height = (s) => {
  const i = clamp((s + 178) * 10, 0, 4479),
    k = i | 0;
  return HS[k] + (HS[k + 1] - HS[k]) * (i - k);
};
const side = (x) => {
    const a = Math.abs(x);
    return a < 9 ? 0 : a < 60 ? ((a - 9) / 51) * 0.6 : 0.6 + ((a - 60) / 160) * 2.4;
  },
  SEA = height(231); // side：沙灘兩側微微翹起，圍成海灣
