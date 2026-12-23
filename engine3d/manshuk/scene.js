// "Маншук Маметова, Невель, 15 октября 1943" — music-driven 3D history short.
import { initChars, makeSoldier, poseRun, poseGunner, poseFallen } from './chars.js';
export const DUR = 46;
let T, S = {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const ease = k => k * k * (3 - 2 * k);
const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;

// shot list (seconds)
const SH = [['open', 0, 5.6], ['her', 5.6, 11.2], ['attack', 11.2, 17], ['lost', 17, 23], ['fire', 23, 31], ['held', 31, 36], ['star', 36, 46]];
const shot = t => SH.find(s => t >= s[1] && t < s[2]) || SH[SH.length - 1];

// ---------- textures ----------
function radialTex(stops, size = 128) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function smokeTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(9);
  for (let i = 0; i < 60; i++) { const x = 128 + (r() - .5) * 120, y = 128 + (r() - .5) * 120, rad = 30 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const t = new T.CanvasTexture(c); return t; }
function groundTex() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const r = rng(3);
  g.fillStyle = '#2a241c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) { const v = 20 + r() * 40; g.fillStyle = `rgba(${v + 10},${v + 4},${v - 6},.35)`; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(40, 40); t.colorSpace = T.SRGBColorSpace; return t; }

// ---------- props ----------
function sandbags(n, w, seed) { const g = new T.Group(), r = rng(seed); const geo = new T.CapsuleGeometry(.16, .42, 4, 8); geo.rotateZ(Math.PI / 2);
  const m = new T.MeshStandardMaterial({ color: 0x6b5a3e, roughness: 1 });
  for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) { const b = new T.Mesh(geo, m); b.position.set(-w / 2 + (i + (row % 2) * .5) * (w / n), .16 + row * .27, (r() - .5) * .08); b.rotation.y = (r() - .5) * .2; b.scale.set(1, .8, 1); g.add(b); }
  return g; }
function maxim() { const g = new T.Group(); const met = new T.MeshStandardMaterial({ color: 0x2f3a2a, metalness: .6, roughness: .45 }), dark = new T.MeshStandardMaterial({ color: 0x1a1d18, metalness: .7, roughness: .4 });
  const jacket = new T.Mesh(new T.CylinderGeometry(.11, .11, .9, 20), met); jacket.rotation.z = Math.PI / 2; jacket.position.set(.45, .55, 0); g.add(jacket);
  for (let i = 0; i < 9; i++) { const rib = new T.Mesh(new T.TorusGeometry(.112, .012, 6, 20), dark); rib.rotation.y = Math.PI / 2; rib.position.set(.05 + i * .1, .55, 0); g.add(rib); }
  const barrel = new T.Mesh(new T.CylinderGeometry(.03, .03, .35, 10), dark); barrel.rotation.z = Math.PI / 2; barrel.position.set(1.05, .55, 0); g.add(barrel);
  const box = new T.Mesh(new T.BoxGeometry(.55, .22, .2), met); box.position.set(-.2, .55, 0); g.add(box);
  const shield = new T.Mesh(new T.BoxGeometry(.04, .62, .6), met); shield.position.set(.12, .62, 0); g.add(shield);
  const h1 = new T.Mesh(new T.CylinderGeometry(.025, .025, .18, 8), dark); h1.position.set(-.52, .55, .07); g.add(h1); const h2 = h1.clone(); h2.position.z = -.07; g.add(h2);
  [-.25, .25].forEach(z => { const w = new T.Mesh(new T.TorusGeometry(.22, .04, 8, 20), dark); w.position.set(0, .22, z); g.add(w); });
  const flash = new T.Sprite(new T.SpriteMaterial({ map: radialTex([[0, 'rgba(255,255,230,1)'], [.25, 'rgba(255,190,80,.9)'], [1, 'rgba(255,90,0,0)']]), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
  flash.position.set(1.3, .55, 0); flash.scale.set(.9, .9, .9); g.add(flash); g.userData.flash = flash;
  const light = new T.PointLight(0xffb060, 0, 8, 1.6); light.position.set(1.3, .6, 0); g.add(light); g.userData.light = light;
  return g; }
function deadTree(seed) { const g = new T.Group(), r = rng(seed), m = new T.MeshStandardMaterial({ color: 0x15120f, roughness: 1 });
  const h = 3 + r() * 3, tr = new T.Mesh(new T.CylinderGeometry(.06, .16, h, 6), m); tr.position.y = h / 2; tr.rotation.z = (r() - .5) * .2; g.add(tr);
  for (let i = 0; i < 4; i++) { const l = .6 + r() * 1.2, b = new T.Mesh(new T.CylinderGeometry(.02, .05, l, 5), m); b.position.set(0, h * (.5 + r() * .45), 0); b.rotation.set(0, r() * 6, .6 + r() * .9); b.translateY(l / 2); g.add(b); }
  return g; }
function ruin(seed) { const g = new T.Group(), r = rng(seed), m = new T.MeshStandardMaterial({ color: 0x2a2622, roughness: 1 });
  const w = 4 + r() * 4, h = 3 + r() * 4; for (let i = 0; i < 8; i++) { const bw = w / 8, bh = h * (.3 + r() * .7); const b = new T.Mesh(new T.BoxGeometry(bw, bh, .4), m); b.position.set(-w / 2 + i * bw, bh / 2, 0); g.add(b); }
  return g; }
function star5(inner, outer, depth) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? inner : outer, x = Math.cos(a) * rad, y = Math.sin(a) * rad; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath();
  return new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * .6, bevelSize: outer * .06, bevelSegments: 3 }); }

// ---------- setup ----------
export async function setup(C) {
  T = C.THREE; const { scene, camera } = C;
  scene.background = new T.Color(0x070a10); scene.fog = new T.FogExp2(0x0b0f16, .045);
  S.hemi = new T.HemisphereLight(0x5d6f8e, 0x2a1e12, .55); scene.add(S.hemi);
  S.moon = new T.DirectionalLight(0x8fa6d0, .9); S.moon.position.set(-20, 30, -10); scene.add(S.moon);
  S.rim = new T.DirectionalLight(0xff8a3a, 1.0); S.rim.position.set(4, 3, -25); scene.add(S.rim);
  // ground
  const gg = new T.PlaneGeometry(400, 400, 160, 160); { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (Math.sin(x * .3) * Math.cos(y * .23) + Math.sin(x * .07 + y * .05) * 2) * .25); } gg.computeVertexNormals(); }
  const ground = new T.Mesh(gg, new T.MeshStandardMaterial({ map: groundTex(), roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  // trench line (sandbags) along x at z=0
  S.trench = new T.Group(); scene.add(S.trench);
  for (let i = -6; i <= 6; i++) { const sb = sandbags(5, 2.6, 10 + i); sb.position.set(i * 2.6, 0, 0); S.trench.add(sb); }
  // her gun nest at x=0, other nests at x=-8, x=9
  S.gun = maxim(); S.gun.position.set(0, .5, .25); S.gun.rotation.y = Math.PI / 2; scene.add(S.gun); // barrel points -z (towards enemy)
  S.gunL = maxim(); S.gunL.position.set(-8, .5, .25); S.gunL.rotation.y = Math.PI / 2; scene.add(S.gunL);
  S.gunR = maxim(); S.gunR.position.set(9, .5, .25); S.gunR.rotation.y = Math.PI / 2; scene.add(S.gunR);
  // scenery
  const r = rng(42);
  for (let i = 0; i < 40; i++) { const t = deadTree(i); t.position.set((r() - .5) * 120, 0, -8 - r() * 80); scene.add(t); }
  for (let i = 0; i < 8; i++) { const ru = ruin(100 + i); ru.position.set((r() - .5) * 140, 0, -45 - r() * 60); ru.rotation.y = (r() - .5) * .6; scene.add(ru); }
  // wire posts
  const wm = new T.MeshStandardMaterial({ color: 0x1c1a17 }); for (let i = -20; i <= 20; i++) { const p = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.1, 5), wm); p.position.set(i * 1.6, .55, -6 + Math.sin(i) * .3); p.rotation.z = (hsh(i) - .5) * .4; scene.add(p); }
  // fires on horizon
  S.fires = []; const fireTex = radialTex([[0, 'rgba(255,220,150,1)'], [.3, 'rgba(255,120,30,.8)'], [1, 'rgba(120,20,0,0)']]);
  for (let i = 0; i < 9; i++) { const x = (r() - .5) * 90, z = -25 - r() * 50; const sp = new T.Sprite(new T.SpriteMaterial({ map: fireTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    sp.position.set(x, 1.4, z); sp.scale.set(5, 6, 1); scene.add(sp); const l = new T.PointLight(0xff7a2a, 30, 30, 1.6); l.position.set(x, 2, z); scene.add(l); S.fires.push({ sp, l, ph: r() * 10 }); }
  // smoke billboards
  S.smoke = []; const sm = smokeTex();
  for (let i = 0; i < 46; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: sm, color: 0x6b6f78, transparent: true, opacity: .55, depthWrite: false }));
    const s = 8 + r() * 14; sp.scale.set(s, s, 1); sp.position.set((r() - .5) * 80, 2 + r() * 6, -6 - r() * 60); sp.userData.v = .2 + r() * .4; scene.add(sp); S.smoke.push(sp); }
  // flares
  S.flareTex = radialTex([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,240,200,.9)'], [1, 'rgba(255,200,120,0)']]);
  S.flares = [[3, -30, 1.5], [14, -40, 12.5], [-10, -35, 24], [6, -28, 33]].map(([x, z, t0]) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: S.flareTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    sp.scale.set(3, 3, 1); scene.add(sp); const l = new T.PointLight(0xfff0d0, 0, 120, 1.2); scene.add(l); return { sp, l, x, z, t0 }; });
  // characters
  initChars(T);
  S.her = makeSoldier({ coat: 0x6a6541, helmet: 0x45502f, skin: 0xd2a37c, braid: true }); S.her.root.position.set(0, 0, 1.05); S.her.root.rotation.y = Math.PI; scene.add(S.her.root);
  S.faceL = new T.PointLight(0xff9a4a, 6, 4, 1.5); S.faceL.position.set(.6, 1.4, .4); scene.add(S.faceL);
  S.mates = [-8, 9].map(x => { const m = makeSoldier({ coat: 0x5f5b3b }); m.root.position.set(x, 0, 1.05); m.root.rotation.y = Math.PI; scene.add(m.root); poseGunner(m, 0); return m; });
  S.fallen = [-8, 9].map((x, i) => { const m = makeSoldier({ coat: 0x5f5b3b }); poseFallen(m); m.root.position.set(x - .7, .18, 1.6); m.root.rotation.z = i ? .5 : -.4; m.root.visible = false; scene.add(m.root); return m; });
  S.enemies = []; const rr2 = rng(77);
  for (let i = 0; i < 22; i++) { const m = makeSoldier({ style: 'de', coat: 0x575d4e, helmet: 0x464b42, skin: 0xbfa088, rifle: true });
    m.ud = { x0: (rr2() - .5) * 26, z0: -30 - rr2() * 10, sp: 2.2 + rr2() * 1.2, ph: rr2() * 6 }; scene.add(m.root); S.enemies.push(m); }
  // explosions pool
  S.boomTex = radialTex([[0, 'rgba(255,255,220,1)'], [.25, 'rgba(255,170,60,.95)'], [.6, 'rgba(160,50,10,.6)'], [1, 'rgba(40,10,0,0)']]);
  S.booms = [[13.2, -14, -20], [14.6, 6, -16], [17.6, -8, -1.5], [19.4, 9, -1.2], [21, 3, -10], [25.6, 1.6, -3.2], [27.8, -3, -6], [29.4, 4, -8], [32, -5, -18]].map(([t0, x, z]) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: S.boomTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); sp.position.set(x, 1, z); scene.add(sp);
    const smk = new T.Sprite(new T.SpriteMaterial({ map: sm, color: 0x3a3632, transparent: true, depthWrite: false })); smk.position.set(x, 1.5, z); scene.add(smk);
    const l = new T.PointLight(0xffa050, 0, 40, 1.4); l.position.set(x, 2, z); scene.add(l); return { t0, x, z, sp, smk, l }; });
  // tracers
  S.tracers = []; const trM = new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, blending: T.AdditiveBlending, fog: false });
  for (let i = 0; i < 24; i++) { const m = new T.Mesh(new T.CylinderGeometry(.025, .025, 2.2, 5), trM); m.rotation.x = Math.PI / 2; m.visible = false; scene.add(m); S.tracers.push(m); }
  // hero star
  S.starG = new T.Group(); S.starG.position.set(0, 60, -6); scene.add(S.starG);
  const gold = new T.MeshStandardMaterial({ color: 0xe0a93a, metalness: 1, roughness: .35 });
  const st = new T.Mesh(star5(.55, 1.4, .18), gold); st.geometry.center(); S.starG.add(st);
  const rib = new T.Mesh(new T.BoxGeometry(1.4, .9, .1), new T.MeshStandardMaterial({ color: 0x7a0c12, roughness: .7 })); rib.position.set(0, 2.1, -.15); S.starG.add(rib);
  const bar = new T.Mesh(new T.BoxGeometry(1.5, .14, .14), gold); bar.position.set(0, 1.62, -.1); S.starG.add(bar);
  S.starL = new T.PointLight(0xffe2a0, 0, 20, 1.2); S.starL.position.set(2, 62, -2); scene.add(S.starL);
  S.starKey = new T.DirectionalLight(0xffffff, 0); S.starKey.position.set(3, 64, 4); scene.add(S.starKey);
  S.shake = 0;
}

// ---------- update ----------
export function update(t, C) {
  const { camera, bloom } = C; const [sh, a, b] = shot(t), k = (t - a) / (b - a); bloom.threshold = .9;
  // atmosphere
  S.fires.forEach(f => { const fl = .75 + .25 * Math.sin(t * 9 + f.ph) * Math.sin(t * 5.3 + f.ph * 2); f.l.intensity = 30 * fl; f.sp.scale.set(5 * fl, 6 * fl, 1); });
  S.smoke.forEach((s, i) => { s.position.x += 0; s.material.rotation = t * .02 * (i % 2 ? 1 : -1); s.position.y = 2 + (i % 7) + Math.sin(t * .1 + i) * .5; });
  S.flares.forEach(f => { const u = t - f.t0; const on = u > 0 && u < 9; f.sp.visible = on; f.l.intensity = on ? 120 * clamp(u / .4) * (1 - inv(7, 9, u)) * (.85 + .15 * Math.sin(t * 23)) : 0;
    const y = 26 - u * 1.6; f.sp.position.set(f.x + Math.sin(u) * .6, y, f.z); f.l.position.copy(f.sp.position); });
  // enemies advance during attack → fire; retreat in held
  S.enemies.forEach((m, i) => { const d = m.ud; let z = Math.min(d.z0 + clamp(t - 11.2, 0, 20) * d.sp * .55, -9 - (i % 5) * 1.3), dir = 0, run = 1;
    if (t > 31) { const u = t - 31; z = Math.min(d.z0 + 19.8 * d.sp * .55, -9 - (i % 5) * 1.3) - u * d.sp * .8; dir = Math.PI; }
    else if (z <= -9 - (i % 5) * 1.3 + .01 && t > 20) run = .25;
    m.root.position.set(d.x0 + Math.sin(t * .5 + i) * .4, 0, z); m.root.rotation.y = dir; poseRun(m, t * 9 * run + d.ph, run);
    m.root.visible = t > 11 && t < 36 && !(t > 28.5 && i % 3 === 0) && !(t > 22 && i % 4 === 1); });
  // fallen allies appear after hits
  S.fallen[0].root.visible = t > 17.8; S.fallen[1].root.visible = t > 19.6; S.mates[0].root.visible = t <= 17.8; S.mates[1].root.visible = t <= 19.6;
  S.mates.forEach((m, i) => poseGunner(m, t + i, 0));
  // guns firing
  const fireL = t > 12 && t < 17.6, fireR = t > 12.4 && t < 19.4, fireH = (t > 12.8 && t < 31) && !(t > 25.6 && t < 26.6);
  const flick = (on, s) => { const v = on ? (Math.sin(t * 70 + s) > .2 ? 1 : .25) : 0; return v; };
  [[S.gunL, fireL, 1], [S.gunR, fireR, 2], [S.gun, fireH, 3]].forEach(([g, on, s]) => { const v = flick(on, s); g.userData.flash.visible = v > 0; g.userData.flash.material.opacity = v; g.userData.flash.material.rotation = t * 40 + s; g.userData.light.intensity = 10 * v; });
  // tracers from her gun
  S.tracers.forEach((m, i) => { const ph = ((t * 3.2 + i / S.tracers.length) % 1); const on = fireH && i % 2 === 0 || (fireL && i % 5 === 1) || (fireR && i % 5 === 3);
    m.visible = on && t > 12.8; const ox = i % 5 === 1 ? -8 : i % 5 === 3 ? 9 : 0; const tx = ox + (hsh(i + Math.floor(t * 3.2)) - .5) * 14;
    m.position.set(lerp(ox + 0.05, tx, ph), lerp(.9, .6, ph), lerp(-1.4, -40, ph)); m.lookAt(tx, .6, -40); m.rotateX(Math.PI / 2); });
  // explosions
  S.shake = 0;
  S.booms.forEach(e => { const u = t - e.t0, on = u > 0 && u < 3; e.sp.visible = on && u < .9; e.smk.visible = on;
    if (on) { const s = 2 + u * 14, f = 1 - clamp(u / .9); e.sp.scale.set(s, s * .9, 1); e.sp.material.opacity = f; e.l.intensity = 500 * f * f;
      e.smk.scale.set(4 + u * 6, 4 + u * 6, 1); e.smk.material.opacity = .7 * (1 - u / 3); e.smk.position.y = 1.5 + u * 1.2;
      const d = camera.position.distanceTo(e.sp.position); S.shake = Math.max(S.shake, clamp(1 - u * 1.4) * clamp(14 / d)); } else e.l.intensity = 0; });
  S.faceL.intensity = 1.2 * (.7 + .3 * Math.sin(t * 13) * Math.sin(t * 7.7)) + (fireH ? 3 * flick(true, 3) : 0);
  poseGunner(S.her, t, fireH ? (Math.sin(t * 70) > .2 ? 1 : 0) : 0, t > 25.9 ? clamp((t - 25.9) / .5) * (t < 27 ? 1 : .6) : 0);
  S.her.root.visible = sh !== 'star';
  // camera per shot
  const sx = (hsh(Math.floor(t * 30)) - .5) * S.shake * .35, sy = (hsh(Math.floor(t * 30) + 7) - .5) * S.shake * .35;
  camera.fov = 40; bloom.strength = .7;
  if (sh === 'open') { camera.position.set(lerp(-3, -1, ease(k)), lerp(4.5, 3, ease(k)), lerp(9, 6, ease(k))); camera.lookAt(0, 1, -25); }
  else if (sh === 'her') { camera.fov = 30; camera.position.set(lerp(2.1, 1.8, k), 1.4, lerp(-.9, -.6, k)); camera.lookAt(0, 1.15, 1.0); }
  else if (sh === 'attack') { camera.fov = 40; camera.position.set(lerp(3, 2, k), 1.4, lerp(-37, -33, k)); camera.lookAt(0, .9, -6); }
  else if (sh === 'lost') { camera.position.set(lerp(-12, 10, ease(k)), 3.2, 7); camera.lookAt(lerp(-10, 8, ease(k)), .6, 0); }
  else if (sh === 'fire') { camera.fov = 34; const o = Math.sin(t * .6) * .15; camera.position.set(2.9 + o, 1.45, -2.0); camera.lookAt(0, 1.1, .9); }
  else if (sh === 'held') { camera.position.set(0, lerp(3, 6, ease(k)), lerp(5, 8, ease(k))); camera.lookAt(0, 0, -22); }
  else { camera.fov = 35; bloom.strength = .55; const a2 = (t - 36) * .45; camera.position.set(Math.sin(a2) * .4, 60.4, 5.6); camera.lookAt(0, 60.6, -6);
    S.starG.rotation.y = Math.sin((t - 36) * .9) * .55; S.starL.intensity = 6; S.starKey.intensity = .7; }
  if (sh !== 'star') { S.starL.intensity = 0; S.starKey.intensity = 0; }
  camera.position.x += sx; camera.position.y += sy; camera.updateProjectionMatrix();
}

// ---------- captions (Oswald, like history shorts) ----------
const CAP = [
  [0.8, 5.3, ['15 ОКТЯБРЯ 1943'], ['ФРОНТ ПОД НЕВЕЛЕМ']],
  [6.0, 8.6, ['МАНШУК МАМЕТОВА'], ['ПУЛЕМЁТЧИЦА', 'ИЗ КАЗАХСТАНА']],
  [8.7, 11.0, [''], ['ЕЙ БЫЛО', '20 ЛЕТ'], 1],
  [11.6, 16.8, ['УТРО'], ['ВРАГ ПОШЁЛ', 'В АТАКУ']],
  [17.6, 20.2, [''], ['СОСЕДНИЕ РАСЧЁТЫ', 'ПОГИБЛИ'], 1],
  [20.3, 22.9, [''], ['ОНА ОСТАЛАСЬ', 'ОДНА']],
  [23.3, 26.4, [''], ['ОНА СТРЕЛЯЛА', 'БЕЗ ОСТАНОВКИ']],
  [26.6, 30.8, ['РАНЕНА В ГОЛОВУ'], ['НО НЕ ОТПУСТИЛА', 'ПУЛЕМЁТ'], 1],
  [31.3, 35.8, [''], ['АТАКА БЫЛА', 'ОТБИТА'], 0, ['ЦЕНОЙ ЕЁ ЖИЗНИ']],
  [37.0, 41.0, ['1 МАРТА 1944'], ['ГЕРОЙ', 'СОВЕТСКОГО СОЮЗА'], 1],
  [41.2, 45.6, ['ПЕРВАЯ КАЗАШКА'], ['С ЭТИМ ЗВАНИЕМ'], 0, ['ПОМНИМ.']],
];
export function overlay(c, t) {
  // grade: vignette + letterbox-ish top/bottom shade
  let g = c.createRadialGradient(540, 960, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  g = c.createLinearGradient(0, 1000, 0, 1920); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.65)'); c.fillStyle = g; c.fillRect(0, 1000, 1080, 920);
  // flash on big explosions
  S.booms.forEach(e => { const u = t - e.t0; if (u > 0 && u < .25 && Math.abs(e.z) < 5) { c.fillStyle = `rgba(255,220,170,${.5 * (1 - u / .25)})`; c.fillRect(0, 0, 1080, 1920); } });
  if (t > 25.6 && t < 27.5) { const u = (t - 25.6) / 1.9; c.fillStyle = `rgba(120,0,0,${.35 * (1 - u)})`; c.fillRect(0, 0, 1080, 1920); }
  // captions
  for (const [a, b, small, big, redFirst, tail] of CAP) {
    if (t < a - .05 || t > b) continue;
    const kin = clamp((t - a) / .35), kout = clamp((b - t) / .3), al = Math.min(kin, kout), dy = (1 - ease(kin)) * 40;
    c.save(); c.globalAlpha = al; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 18;
    let y = 1300 + dy;
    if (small[0]) { c.font = '600 54px Osw'; c.fillStyle = '#fff'; c.fillText(small[0], 540, y - 92); }
    big.forEach((line, i) => { const red = redFirst ? i === big.length - 1 : i === big.length - 1 && big.length > 1;
      c.font = '700 112px Osw'; let w = c.measureText(line).width; let sz = 112; if (w > 980) { sz = Math.floor(112 * 980 / w); c.font = `700 ${sz}px Osw`; }
      c.fillStyle = red ? '#ff3b30' : '#ffffff'; c.fillText(line, 540, y + i * (sz * 1.02)); });
    if (tail && t > a + 1.6) { c.globalAlpha = al * clamp((t - a - 1.6) / .4); c.font = '600 60px Osw'; c.fillStyle = '#ffd34d'; c.fillText(tail[0], 540, y + big.length * 116 + 20); }
    c.restore();
  }
  // grain
  c.save(); c.globalAlpha = .05; for (let i = 0; i < 260; i++) { c.fillStyle = hsh(i + Math.floor(t * 30) * 13) > .5 ? '#fff' : '#000'; c.fillRect(hsh(i * 3 + t) * 1080, hsh(i * 7 + t * 2) * 1920, 2, 2); } c.restore();
  // fades
  const fade = Math.max(1 - clamp(t / .6), clamp((t - (DUR - .8)) / .8), (t > 35.6 && t < 36.4) ? 1 - Math.abs(t - 36) / .4 : 0);
  if (fade > 0) { c.fillStyle = `rgba(0,0,0,${fade})`; c.fillRect(0, 0, 1080, 1920); }
}
