import * as THREE from 'three';
import { U, HAZE, fog } from './atmosphere.js';
import { fbm, seeded } from './noise.js';

export function makeSky() {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 uZenith,uHorizon; uniform float uTime,uStars; ${HAZE}
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} 
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(uHorizon,uZenith,1.-exp(-y*3.6));
        vec2 p=v.xz/(y+.16)*1.5+uTime*.006; float k=n(p)*.5+n(p*2.1+3.)*.28+n(p*4.7)*.16+n(p*9.)*.06;
        float cl=smoothstep(.5,.86,k)*smoothstep(.03,.25,y)*(1.-uStars*.85);
        c=mix(c,mix(vec3(1.),uSun,.55)*mix(.55,1.,clamp(uGlow+.3,0.,1.)),cl*.55);
        c=hazeColor(c,v); float s=max(dot(v,uSunDir),0.); c+=uSun*smoothstep(.99955,.9998,s)*.8;
        c+=(h(gl_FragCoord.xy)-.5)/200.; gl_FragColor=vec4(c,1.); }` }));
  dome.renderOrder = -10; g.add(dome);

  const r = seeded(7), pos = [], size = [];
  for (let i = 0; i < 1700; i++) {
    const a = r() * 6.283, y = .06 + r() * .94, q = Math.sqrt(1 - y * y);
    pos.push(Math.cos(a) * q * 1400, y * 1400, Math.sin(a) * q * 1400); size.push(.7 + Math.pow(r(), 9) * 3.2);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float size; varying float b; uniform float uTime,uStars; void main(){ b=uStars*(.65+.35*sin(uTime*1.3+position.x)); gl_PointSize=1.4+size*2.8; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying float b; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.95,.97,1.)*b*1.2*smoothstep(.5,.08,d),1.); }` }));
  stars.renderOrder = -9; g.add(stars);

  // Three receding ridgelines that close the valley.
  [[-640, 300, 120, .5, 3], [-820, 520, 165, .66, 11], [-1050, 800, 235, .8, 29]].forEach(([z, half, top, haze, seed], i) => {
    const n = 220, v = [], ix = [];
    for (let k = 0; k <= n; k++) {
      const x = (k / n - .5) * 2 * half * 1.6, e = Math.abs(x) / half;
      const y = top * (.34 + .5 * Math.min(1, e * .9) + (fbm(k * .035 + seed, seed, 5) - .5) * 1.15);
      v.push(x, -10, z, x, y, z); if (k < n) { const b = k * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(ix);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { ...U, uHaze: { value: haze }, uTop: { value: top } },
      vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: `varying vec3 w; uniform vec3 uZenith,uHorizon; uniform float uHaze,uTop,uStars; ${HAZE}
        void main(){ vec3 dir=normalize(w-cameraPosition); vec3 rock=uZenith*vec3(.42,.58,.62);
        float f=uHaze+(1.-uHaze)*exp(-max(w.y,0.)/uTop*2.6); gl_FragColor=vec4(mix(rock,hazeColor(uHorizon,dir),clamp(f-.12*uStars,0.,1.)),1.); }` }));
    m.renderOrder = -5 + (2 - i) * -1; g.add(m);
  });
  return g;
}
