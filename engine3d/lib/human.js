// Customisable humans on top of the Quaternius UAL mannequin (CC0): clothes painted by bone weights,
// stylised face, hair, headgear, and the 254 UAL animations.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
const T = THREE;
let BASE = null;
export async function loadHumans() {
  const L = new GLTFLoader();
  const [u1, u2, f] = await Promise.all(['/models/ual/UAL1.glb', '/models/ual/UAL2.glb', '/models/ual/Mannequin_F.glb'].map(u => L.loadAsync(u)));
  const clips = {}; [...u1.animations, ...u2.animations].forEach(a => clips[a.name] = a);
  BASE = { male: u1.scene, female: f.scene, clips }; return BASE;
}
const C = c => new T.Color(c);
// which outfit slot each bone paints
function slot(n) {
  if (/^Head|neck/.test(n)) return 'skin';
  if (/hand|thumb|index|middle|ring|pinky/.test(n)) return 'hands';
  if (/foot|ball/.test(n)) return 'boots';
  if (/calf/.test(n)) return 'calf';
  if (/thigh|pelvis|root/.test(n)) return 'pants';
  if (/lowerarm/.test(n)) return 'sleeve';
  return 'shirt';
}
function lathe(pts, seg = 28) { return new T.LatheGeometry(pts.slice().reverse().map(([x, y]) => new T.Vector2(x, y)), seg); }
const HELM = {
  ssh40: () => lathe([[0, .118], [.05, .114], [.09, .098], [.118, .07], [.13, .035], [.134, 0], [.137, -.022], [.142, -.03]]),
  stahl: () => lathe([[0, .118], [.055, .113], [.095, .094], [.12, .062], [.128, .025], [.13, 0], [.15, -.035], [.168, -.06]]),
};
export function makeHuman(o = {}) {
  const src = o.female ? BASE.female : BASE.male; const root = SU.clone(src);
  const cols = { skin: o.skin ?? 0xd9a882, hands: o.gloves ?? o.skin ?? 0xd9a882, boots: o.boots ?? 0x1c1712, calf: o.calf ?? o.boots ?? 0x1c1712,
    pants: o.pants ?? 0x5a5638, sleeve: o.sleeve ?? o.shirt ?? 0x6b6844, shirt: o.shirt ?? 0x6b6844 };
  let mesh; root.traverse(x => { if (x.isSkinnedMesh) mesh = x; });
  const bones = mesh.skeleton.bones, palette = bones.map(b => C(cols[slot(b.name)]));
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .78, metalness: 0 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.boneCols = { value: palette };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 boneCols[${palette.length}];\nvarying vec3 vBoneCol;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\nvBoneCol = boneCols[int(skinIndex.x)]*skinWeight.x + boneCols[int(skinIndex.y)]*skinWeight.y + boneCols[int(skinIndex.z)]*skinWeight.z + boneCols[int(skinIndex.w)]*skinWeight.w;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBoneCol;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse * vBoneCol, opacity );');
  };
  root.traverse(x => { if (x.isMesh) { x.material = mat; x.frustumCulled = false; x.castShadow = true; } });
  const B = {}; bones.forEach(b => B[b.name] = b); const head = B.Head; head.scale.set(1.08, .92, 1.0);
  // ---- face (in Head bone space: +Y up, +Z forward; bone sits at the base of the skull) ----
  const F = new T.Group(); head.add(F);
  const skinM = new T.MeshStandardMaterial({ color: cols.skin, roughness: .6 }), white = new T.MeshStandardMaterial({ color: 0xf6f1ea, roughness: .35 });
  const iris = new T.MeshStandardMaterial({ color: o.eyes ?? 0x3b2a1e, roughness: .25 }), dark = new T.MeshStandardMaterial({ color: 0x120d0a, roughness: .4 });
  const hairM = new T.MeshStandardMaterial({ color: o.hair ?? 0x1e140e, roughness: .55 });
  const ey = .138, ez = .097, ex = .034;
  const eyes = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * ex, ey, ez); F.add(g);
    const w = new T.Mesh(new T.SphereGeometry(.017, 16, 12), white); w.scale.set(1, 1, .7); g.add(w);
    const ir = new T.Mesh(new T.SphereGeometry(.0105, 14, 10), iris); ir.position.z = .011; g.add(ir);
    const pu = new T.Mesh(new T.SphereGeometry(.005, 10, 8), dark); pu.position.z = .0185; g.add(pu);
    const hl = new T.Mesh(new T.SphereGeometry(.0022, 6, 6), new T.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(.003, .004, .021); g.add(hl);
    const lid = new T.Mesh(new T.SphereGeometry(.0185, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), skinM); lid.scale.set(1.02, .15, .75); g.add(lid); g.userData.lid = lid; return g; });
  const brows = [-1, 1].map(s => { const b = new T.Mesh(new T.CapsuleGeometry(.0045, .022, 3, 6), hairM); b.rotation.z = Math.PI / 2 + s * .12; b.position.set(s * ex, ey + .027, ez + .006); F.add(b); return b; });
  const nose = new T.Mesh(new T.SphereGeometry(.014, 12, 10), skinM); nose.scale.set(.75, 1, 1); nose.position.set(0, .1, .112); F.add(nose);
  const mouth = new T.Mesh(new T.TorusGeometry(.016, .0042, 6, 14, Math.PI * .8), new T.MeshStandardMaterial({ color: 0x8a3b34, roughness: .5 })); mouth.rotation.z = Math.PI * 1.1; mouth.position.set(0, .066, .104); F.add(mouth);
  [-1, 1].forEach(s => { const ear = new T.Mesh(new T.SphereGeometry(.018, 10, 8), skinM); ear.scale.set(.45, 1, .8); ear.position.set(s * .087, .12, -.008); F.add(ear); });
  // ---- hair ----
  const hair = new T.Group(); F.add(hair);
  if (o.hairStyle !== 'none') {
    const cap = new T.Mesh(new T.SphereGeometry(.093, 24, 16, 0, Math.PI * 2, 0, Math.PI * .55), hairM); cap.position.set(0, .15, -.012); cap.scale.set(.92, 1.08, 1.22); cap.rotation.x = -.3; hair.add(cap);
    if (o.hairStyle === 'braid' || o.hairStyle === 'long') { const n = o.hairStyle === 'long' ? 1 : 6;
      for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.SphereGeometry(.024 - i * .002, 10, 8), hairM); b.position.set(0, .1 - i * .035, -.125 - i * .008); hair.add(b); }
      if (o.hairStyle === 'long') { const back = new T.Mesh(new T.CylinderGeometry(.08, .1, .2, 16, 1, true, Math.PI * .6, Math.PI * .8), hairM); back.position.set(0, .07, -.01); back.scale.set(.95, 1, 1.25); hair.add(back); } }
    if (o.hairStyle === 'bun') { const b = new T.Mesh(new T.SphereGeometry(.035, 12, 10), hairM); b.position.set(0, .2, -.1); hair.add(b); }
    if (o.beard) { const bd = new T.Mesh(new T.SphereGeometry(.06, 14, 10, 0, Math.PI * 2, Math.PI * .45, Math.PI * .4), hairM); bd.position.set(0, .095, .03); bd.scale.set(.95, 1, 1.25); bd.scale.set(1.05, 1, 1); F.add(bd); }
    if (o.mustache) { const m = new T.Mesh(new T.CapsuleGeometry(.006, .03, 3, 6), hairM); m.rotation.z = Math.PI / 2; m.position.set(0, .078, .108); F.add(m); }
  }
  // ---- headgear ----
  if (o.helmet) { const hm = new T.Mesh(HELM[o.helmet](), new T.MeshStandardMaterial({ color: o.helmetColor ?? 0x46512f, roughness: .55, metalness: .25 })); hm.position.set(0, .262, -.012); hm.scale.set(.93, .95, 1.12); F.add(hm); hair.visible = o.hairStyle === 'braid'; if (hair.children[0]) hair.children[0].visible = false; }
  if (o.cap === 'pilotka') { const p = new T.Mesh(new T.BoxGeometry(.07, .05, .2), new T.MeshStandardMaterial({ color: o.capColor ?? 0x6b6844 })); p.position.set(.01, .27, -.01); p.rotation.z = -.15; F.add(p); }
  if (o.cap === 'kalpak') { const k = new T.Mesh(new T.ConeGeometry(.11, .16, 20, 1, true), new T.MeshStandardMaterial({ color: o.capColor ?? 0xf1ece0, roughness: .8, side: T.DoubleSide })); k.position.set(0, .3, -.005); F.add(k);
    const brim = new T.Mesh(new T.CylinderGeometry(.118, .118, .035, 20, 1, true), new T.MeshStandardMaterial({ color: 0x111111, side: T.DoubleSide })); brim.position.set(0, .225, -.005); brim.scale.set(.85, 1, 1.15); F.add(brim); }
  if (o.cap === 'fur') { const k = new T.Mesh(new T.SphereGeometry(.115, 18, 12, 0, Math.PI * 2, 0, Math.PI * .55), new T.MeshStandardMaterial({ color: o.capColor ?? 0x6b4a2c, roughness: 1 })); k.position.set(0, .16, -.006); k.scale.set(.9, 1.15, 1.18); F.add(k);
    const top = new T.Mesh(new T.ConeGeometry(.07, .09, 12), new T.MeshStandardMaterial({ color: 0x9a1b1b })); top.position.set(0, .3, -.01); F.add(top); }
  const mixer = new T.AnimationMixer(root); const acts = {};
  const H = { root, mixer, bones: B, eyes, brows, mouth,
    play(name, time, speed = 1) { if (!acts[name]) acts[name] = mixer.clipAction(BASE.clips[name]); Object.entries(acts).forEach(([k, a]) => { a.enabled = k === name; });
      const a = acts[name], d = BASE.clips[name].duration; a.play(); a.setEffectiveWeight(1); a.time = /Loop/.test(name) ? (time * speed) % d : Math.min(time * speed, d - .001); mixer.update(0); },
    blend(n1, t1, n2, t2, w) { [n1, n2].forEach(n => { if (!acts[n]) acts[n] = mixer.clipAction(BASE.clips[n]); }); Object.entries(acts).forEach(([k, a]) => a.enabled = k === n1 || k === n2);
      const set = (n, t, wt) => { const a = acts[n]; a.play(); a.setEffectiveWeight(wt); const d = BASE.clips[n].duration; a.time = /Loop/.test(n) ? t % d : Math.min(t, d - .001); }; set(n1, t1, 1 - w); set(n2, t2, w); mixer.update(0); },
    blink(t) { const b = (t % 3.7) < .12 ? 1 : 0; eyes.forEach(e => e.userData.lid.scale.y = b ? 1 : .15); },
    look(x, y) { eyes.forEach(e => { e.children[1].position.set(x * .004, y * .003, .011); e.children[2].position.set(x * .005, y * .004, .0185); }); },
    mood(m) { brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = Math.PI / 2 + s * (m === 'angry' ? -.35 : m === 'sad' ? .35 : .12); b.position.y = ey + (m === 'surprised' ? .036 : .027); });
      mouth.rotation.z = m === 'sad' || m === 'angry' ? Math.PI * .1 : Math.PI * 1.1; mouth.position.y = m === 'sad' || m === 'angry' ? .056 : .066; mouth.scale.set(1, m === 'surprised' ? 2 : 1, 1); },
  };
  return H;
}
