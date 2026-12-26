/* ---------- 天空與海 ---------- */
const SKY = `uniform vec3 sun;uniform float time;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 base(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(.72,.82,.88),vec3(.22,.47,.78),smoothstep(0.,.24,h));c=mix(c,vec3(.07,.26,.6),smoothstep(.2,.95,h));
float s=max(dot(d,sun),0.);return c+vec3(1.,.82,.6)*(pow(s,6.)*.22+pow(s,60.)*.3);}`;
const U = { sun: { value: SUN }, time: { value: 0 } };
const dome = new T.Mesh(
  new T.SphereGeometry(1100, 40, 24),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: U,
    vertexShader:
      'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;${SKY}
void main(){vec3 n=normalize(d);vec3 c=base(n);if(n.y>.0){vec2 p=n.xz/(n.y+.16)*vec2(1.1,2.3)+vec2(time*.012,0.);float f=ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3)*.15+ns(p*9.)*.08;float k=smoothstep(.52,.76,f)*smoothstep(.0,.09,n.y);float lit=smoothstep(.75,.45,f);vec3 cl=mix(vec3(.72,.82,.93),vec3(1.,1.,1.),lit);c=mix(c,mix(cl,vec3(1.,1.,1.),.6),k*.8);}
c+=vec3(1.,.85,.6)*smoothstep(.9988,.9994,dot(n,sun))*2.;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  }),
);
scene.add(dome);
{
  const pm = new T.PMREMGenerator(ren),
    es = new T.Scene(),
    d = dome.clone();
  es.add(d);
  const gr = new T.Mesh(
    new T.CircleGeometry(900, 24).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#8d857a', side: T.DoubleSide }),
  );
  gr.position.y = -30;
  es.add(gr);
  scene.environment = pm.fromScene(es, 0, 1, 2000).texture;
  scene.environmentIntensity = 0.36;
}
const sea = new T.Mesh(
  new T.PlaneGeometry(2200, 1400).rotateX(-Math.PI / 2),
  new T.ShaderMaterial({
    uniforms: U,
    vertexShader:
      'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;${SKY}
void main(){vec3 v=normalize(w-cameraPosition);float L=length(w-cameraPosition),k=1./(1.+L*.012);vec2 p=w.xz;
vec2 g=vec2(ns(p*.35+time*.5)-.5,ns(p*.35+7.-time*.4)-.5)*.5+vec2(ns(p*1.3-time)-.5,ns(p*1.3+time*.9+4.)-.5)*.45;g*=mix(.35,1.,k);
vec3 n=normalize(vec3(g.x,1.,g.y));vec3 r=reflect(v,n);r.y=abs(r.y);float f=.12+.88*pow(1.-max(dot(-v,n),0.),4.);
vec3 c=mix(vec3(0.,.2,.38),base(normalize(r+vec3(0.,.22,0.))),f*.72);c+=vec3(1.,.95,.82)*(pow(max(dot(r,sun),0.),220.)*2.4+pow(max(dot(r,sun),0.),24.)*.16*smoothstep(.55,.8,ns(p*2.2-time*.7))*2.);c+=vec3(.8)*smoothstep(.7,.8,ns(p*vec2(.5,1.4)+time*.6)*.55+ns(p*2.6)*.4)*k*.35;
float ax=abs(w.x),sy=ax<9.?0.:ax<60.?(ax-9.)/51.*.6:.6+(ax-60.)/160.*2.4,ds=-w.z-231.-sy/.04;c=mix(c,vec3(.12,.62,.66),exp(-max(ds,0.)*.055)*.62);
float nn=ns(p*.22+time*.12)*5.+ns(p*.9)*1.4,wv=smoothstep(.72,.98,sin(ds*.42+time*1.15+nn*.55))*exp(-max(ds,0.)*.045);wv*=.55+.45*ns(p*2.4+time*.5);wv=max(wv,1.-smoothstep(.3,2.6+sin(time*.9)*1.1,ds+nn*.25));c=mix(c,vec3(1.),clamp(wv,0.,1.)*.92);
c=mix(c,vec3(.5,.74,.9),smoothstep(260.,1100.,L)*.5);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  }),
);
sea.position.set(0, SEA, -880);
scene.add(sea);
// 遠山與海島：一層比一層淡，山腳有海面的水氣
function ridge(z, x0, x1, h, color, peak, sharp) {
  const p = [],
    id = [],
    cs = [],
    N = 260,
    M = 5,
    hi = new T.Color(color),
    lo = hi.clone().lerp(new T.Color('#dfe6e6'), 0.5),
    dk = hi.clone().multiplyScalar(0.93),
    c = new T.Color(),
    ns = (t) => {
      // 稜線起伏：大小不同的山頭疊起來
      let v = 0;
      for (let k = 0, a = 1, f = 7; k < 5; k++, a *= 0.52, f *= 2.13)
        v += a * (1 - Math.abs(Math.sin(t * f + z * (k + 1) * 0.7)) * 1.6);
      return v;
    };
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      e = Math.sin(Math.PI * t),
      y =
        e ** 0.7 * h * (0.55 + 0.45 * Math.exp(-(((t - peak) * sharp) ** 2))) +
        (Math.sin(t * 23 + z) + Math.sin(t * 51 + z) * 0.5) * h * 0.05 * e +
        ns(t) * h * 0.035 * Math.min(1, e * 4);
    for (let j = 0; j <= M; j++) {
      const v = j / M;
      p.push(x0 + (x1 - x0) * t, SEA - 3 + (Math.max(0, y) + 3) * v, z);
      c.copy(lo).lerp(hi, Math.min(1, v * 1.5));
      c.lerp(dk, clamp(ns(t * 1.7 + v * 0.13) * 0.5 + 0.1, 0, 1) * v);
      cs.push(c.r, c.g, c.b);
      if (i < N && j < M) {
        const a = i * (M + 1) + j;
        id.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cs, 3));
  g.setIndex(id);
  scene.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide })));
}
ridge(-1010, -760, -90, 120, '#bccfd9', 0.35, 3);
ridge(-960, 60, 800, 150, '#a9c1cd', 0.6, 3);
ridge(-820, 190, 760, 96, '#93b0b8', 0.4, 4);
ridge(-760, -720, -210, 84, '#86a6a8', 0.45, 4);
const hills = [], // 28 會換成 Blender 做的山
  hill = (cx, cz, w, d, h, f, cols) => {
    const n = 46,
      m = 30,
      g = new T.PlaneGeometry(w, d, n, m).rotateX(-Math.PI / 2),
      p = g.attributes.position,
      c = [],
      a = new T.Color(cols[0]),
      b = new T.Color(cols[1]),
      k = new T.Color(cols[2]),
      t = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) / w) * 2,
        v = (p.getZ(i) / d) * 2,
        y = Math.max(0, f(u, v)) * h;
      p.setY(i, y - 3);
    }
    g.computeVertexNormals();
    const N = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const y = (p.getY(i) + 3) / h,
        s = N.getY(i),
        x = p.getX(i),
        z = p.getZ(i),
        q = 0.5 + 0.5 * Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.27 - x * 0.11);
      t.copy(a).lerp(b, q);
      if (y < 0.1 || s < 0.42) t.lerp(k, y < 0.1 ? 0.85 : 0.55);
      c.push(t.r, t.g, t.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    o.position.set(cx, SEA, cz);
    scene.add(o);
    hills.push(o);
  };
const bump = (u, v, a, b, s) => Math.exp(-((u - a) ** 2 + (v - b) ** 2) * s);
hill(
  24,
  -610,
  190,
  120,
  74,
  (u, v) =>
    (bump(u, v, -0.12, 0, 7) ** 0.8 * 1.02 + bump(u, v, 0.32, 0.1, 9) * 0.6 + bump(u, v, -0.5, 0.05, 14) * 0.34) *
      (1 + 0.05 * Math.sin(u * 13 + v * 9) + 0.03 * Math.sin(u * 27 - v * 15) + 0.02 * Math.sin(u * 61 + v * 37)) -
    0.09,
  ['#2f5236', '#47683c', '#6b6554'],
);
