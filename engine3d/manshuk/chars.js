// Stylised procedural WWII soldiers (low-poly "toy" look), with simple rigs and poses.
let T;
export function initChars(three) { T = three; }
const mat = (c, r = .85, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

function lathe(pts, seg = 24) { return new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg); }
const SSH40 = () => lathe([[0, .17], [.06, .166], [.11, .15], [.145, .115], [.16, .07], [.165, .03], [.17, .0], [.175, -.01]]);
const STAHL = () => lathe([[0, .17], [.07, .165], [.12, .14], [.15, .1], [.158, .05], [.16, .02], [.19, -.02], [.205, -.05]]);

function limb(len, r, m) { const g = new T.CapsuleGeometry(r, len, 4, 10); g.translate(0, -len / 2, 0); return new T.Mesh(g, m); }

export function makeSoldier(o = {}) {
  const coat = mat(o.coat ?? 0x5b5a3c), dark = mat(o.boots ?? 0x1d1a16, .7), skin = mat(o.skin ?? 0xc99a78, .6), helm = mat(o.helmet ?? 0x3f4a33, .5, .35);
  const R = { root: new T.Group() };
  const hips = new T.Group(); hips.position.y = .95; R.root.add(hips); R.hips = hips;
  // torso (greatcoat): slightly flared skirt + chest
  const torso = new T.Group(); hips.add(torso); R.torso = torso;
  const chest = new T.Mesh(new T.CylinderGeometry(.17, .2, .55, 12), coat); chest.position.y = .3; chest.scale.z = .75; torso.add(chest);
  const skirt = new T.Mesh(new T.CylinderGeometry(.2, .27, .45, 12, 1, true), coat); skirt.position.y = -.18; skirt.scale.z = .8; hips.add(skirt); skirt.material = coat.clone(); skirt.material.side = T.DoubleSide;
  const belt = new T.Mesh(new T.CylinderGeometry(.205, .205, .05, 12), dark); belt.position.y = .06; belt.scale.z = .76; torso.add(belt);
  // head
  const neck = new T.Group(); neck.position.y = .6; torso.add(neck); R.neck = neck;
  const head = new T.Mesh(new T.SphereGeometry(.12, 16, 12), skin); head.position.y = .14; head.scale.set(.92, 1.05, .98); neck.add(head); R.head = head;
  const eyes = mat(0x1a1410); [-.04, .04].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(.013, 8, 6), eyes); e.position.set(x, .155, .108); neck.add(e); });
  const helmet = new T.Mesh(o.style === 'de' ? STAHL() : SSH40(), helm); helmet.position.y = .165; helmet.scale.setScalar(1.15); neck.add(helmet);
  if (o.braid) { const hair = mat(0x120c08, .6); const b = limb(.22, .035, hair); b.position.set(0, .16, -.11); b.rotation.x = .35; neck.add(b);
    const bun = new T.Mesh(new T.SphereGeometry(.05, 10, 8), hair); bun.position.set(0, .13, -.12); neck.add(bun); }
  // arms
  const arm = s => { const sh = new T.Group(); sh.position.set(s * .23, .52, 0); torso.add(sh); const up = limb(.26, .055, coat); sh.add(up);
    const el = new T.Group(); el.position.y = -.31; sh.add(el); const fo = limb(.24, .05, coat); el.add(fo); const hand = new T.Mesh(new T.SphereGeometry(.045, 8, 6), skin); hand.position.y = -.3; el.add(hand); return { sh, el }; };
  R.la = arm(-1); R.ra = arm(1);
  // legs
  const leg = s => { const hp = new T.Group(); hp.position.set(s * .1, -.05, 0); hips.add(hp); const th = limb(.36, .07, coat); hp.add(th);
    const kn = new T.Group(); kn.position.y = -.42; hp.add(kn); const sh = limb(.34, .06, dark); kn.add(sh); const boot = new T.Mesh(new T.BoxGeometry(.1, .08, .22), dark); boot.position.set(0, -.44, .05); kn.add(boot); return { hp, kn }; };
  R.ll = leg(-1); R.rl = leg(1);
  if (o.rifle) { const rf = new T.Group(); const wood = mat(0x4a2e1a, .7), steel = mat(0x222222, .4, .6);
    const stock = new T.Mesh(new T.BoxGeometry(.05, .08, .75), wood); rf.add(stock); const bar = new T.Mesh(new T.CylinderGeometry(.012, .012, .45, 6), steel); bar.rotation.x = Math.PI / 2; bar.position.z = .55; rf.add(bar);
    rf.position.set(-.03, -.3, .1); R.ra.el.add(rf); R.rifle = rf; }
  return R;
}
const rot = (g, x = 0, y = 0, z = 0) => g.rotation.set(x, y, z);
export function poseRun(R, ph, speed = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  R.hips.position.y = .95 + Math.abs(c) * .06 * speed; rot(R.torso, .25 * speed, 0, 0);
  rot(R.ll.hp, s * .8 * speed); rot(R.ll.kn, Math.max(0, -s) * 1.2 * speed + .1);
  rot(R.rl.hp, -s * .8 * speed); rot(R.rl.kn, Math.max(0, s) * 1.2 * speed + .1);
  if (R.rifle) { rot(R.ra.sh, -.9, 0, -.2); rot(R.ra.el, -.9); rot(R.la.sh, -1.1, 0, .5); rot(R.la.el, -.6); }
  else { rot(R.la.sh, -s * .7, 0, .1); rot(R.la.el, -.6); rot(R.ra.sh, s * .7, 0, -.1); rot(R.ra.el, -.6); }
}
export function poseGunner(R, t, recoil = 0, hurt = 0) {   // kneeling behind a machine gun, hands forward on the grips
  R.hips.position.y = .5; rot(R.torso, .35 + hurt * .15, 0, hurt * .08);
  rot(R.ll.hp, -1.5); rot(R.ll.kn, 1.55); rot(R.rl.hp, -.2); rot(R.rl.kn, 1.9);
  rot(R.la.sh, -1.25 + recoil * .05, .15, .15); rot(R.la.el, -.35); rot(R.ra.sh, -1.25 + recoil * .05, -.15, -.15); rot(R.ra.el, -.35);
  rot(R.neck, -.25 + Math.sin(t * .8) * .03 + hurt * .2, Math.sin(t * .5) * .06, hurt * .15);
  R.torso.position.z = -recoil * .015;
}
export function poseFallen(R) { R.root.rotation.x = -Math.PI / 2; R.hips.position.y = .95; rot(R.torso, .2, 0, .3); rot(R.la.sh, -2.4, 0, .4); rot(R.ra.sh, -.3, 0, -.6); rot(R.ll.hp, .3); rot(R.rl.hp, -.2); rot(R.rl.kn, .8); rot(R.neck, .4, .6); }
