// The resort's name, standing in the valley. The camera flies through it.
import * as THREE from 'three';
import { U, inAir } from './atmosphere.js';
import { PLACE, PORTRAIT } from './config.js';
import { riverX } from './noise.js';

export function makeTitle(font) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 640; const x = c.getContext('2d');
  x.font = `600px ${font}`; const w = x.measureText('Gateway').width; x.font = `${600 * 1980 / w}px ${font}`;
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.fillText('Gateway', 1024, 480); x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeText('Gateway', 1024, 480);
  const map = new THREE.CanvasTexture(c); map.anisotropy = 8;
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, map: { value: map }, uAlpha: { value: 1 } },
    vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=uv; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `varying vec2 u; varying vec3 w; uniform sampler2D map; uniform float uAlpha; uniform vec3 uSun,uHorizon;
      void main(){ float a=texture2D(map,u).a; float low=smoothstep(-1.,9.,w.y); gl_FragColor=vec4(mix(uHorizon,vec3(1.,.985,.95),.45+.55*low),a*uAlpha*mix(.35,1.,low)); }` });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 640 / 2048), mat);
  m.position.set(riverX(PLACE.title), 0, PLACE.title); m.renderOrder = 5;
  m.userData.fit = () => { const s = PORTRAIT() ? 47 : 84; m.scale.setScalar(s); m.position.y = PORTRAIT() ? 22 : 17; };
  m.userData.update = cam => { const d = cam.position.z - PLACE.title; mat.uniforms.uAlpha.value = Math.min(1, Math.max(0, (d - 24) / 44)); m.visible = d > 24; };
  m.userData.fit(); return m;
}
