// "Байконур: секрет имени" — AI-illustrated stills turned into 2.5D parallax shots + epic Kazakh music.
export const DUR = 42;
let T, S = {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// [start, end, image, camera move: [x0,y0,z0, x1,y1,z1], extra]
const SH = [
  [0, 5, 1, [-.25, .05, 2.6, .2, .12, 2.15]],
  [5, 10, 2, [0, -.15, 2.7, 0, .05, 2.05]],
  [10, 15, 3, [.15, -.2, 2.4, -.1, .25, 2.2], 'shake'],
  [15, 20, 4, [-.2, 0, 2.5, .15, .05, 2.1]],
  [20, 25, 5, [0, .25, 2.2, 0, -.1, 1.9]],
  [25, 30, 6, [.25, 0, 2.5, -.2, .05, 2.2]],
  [30, 35, 7, [-.3, .05, 2.6, .25, .05, 2.3]],
  [35, 42, 8, [0, -.25, 2.8, 0, .15, 2.1], 'sparkle'],
];
const VS = `uniform sampler2D depth; uniform float amt; varying vec2 vUv;
void main(){ vUv = uv; float d = texture2D(depth, uv).r; vec3 p = position; p.z += (d - .5) * amt; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const FS = `uniform sampler2D map; uniform float op; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb, op); }`;

export async function setup(C) {
  T = C.THREE; const { scene } = C; scene.background = new T.Color(0x000000);
  const L = new T.TextureLoader(); const load = u => new Promise(r => L.load(u, r));
  S.shots = [];
  for (const s of SH) {
    const [map, dep] = await Promise.all([load(`/baikonur/img/${s[2]}.png`), load(`/baikonur/img/${s[2]}_depth.png`)]);
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.ShaderMaterial({ uniforms: { map: { value: map }, depth: { value: dep }, amt: { value: .55 }, op: { value: 1 } }, vertexShader: VS, fragmentShader: FS, transparent: true });
    const mesh = new T.Mesh(new T.PlaneGeometry(1.08 * 1.6, 1.92 * 1.6, 220, 390), m); mesh.visible = false; scene.add(mesh); S.shots.push(mesh);
  }
}
function cur(t) { let i = 0; SH.forEach((s, k) => { if (t >= s[0]) i = k; }); return i; }
export function update(t, C) {
  const { camera, bloom } = C; bloom.strength = .35; bloom.threshold = .85;
  const i = cur(t), s = SH[i], k = clamp((t - s[0]) / (s[1] - s[0])), e = ease(k), c = s[3];
  S.shots.forEach((m, j) => m.visible = j === i);
  camera.fov = 50; camera.position.set(lerp(c[0], c[3], e), lerp(c[1], c[4], e), lerp(c[2], c[5], e));
  // punch-in at cut
  const punch = clamp(1 - (t - s[0]) / .25); camera.position.z -= punch * .18;
  if (s[4] === 'shake' && t > 11) { const a = clamp((t - 11) / .6) * (1 - clamp((t - 14) / 1)); camera.position.x += (hsh(Math.floor(t * 30)) - .5) * .05 * a; camera.position.y += (hsh(Math.floor(t * 30) + 9) - .5) * .05 * a; }
  camera.lookAt(camera.position.x * .3, camera.position.y * .3, 0); camera.updateProjectionMatrix();
}
const CAP = [
  [.6, 4.8, '12 АПРЕЛЯ 1961', ['КАЗАХСКАЯ СТЕПЬ']],
  [5.3, 9.8, '', ['ЮРИЙ ГАГАРИН', 'ИДЁТ К РАКЕТЕ']],
  [10.4, 14.8, 'ОТСЮДА ВЗЛЕТЕЛ', ['ПЕРВЫЙ ЧЕЛОВЕК', 'В КОСМОСЕ']],
  [15.3, 19.8, '', ['108 МИНУТ', 'ВОКРУГ ЗЕМЛИ']],
  [20.3, 24.8, 'СЕКРЕТНО', ['НО КОСМОДРОМ НАЗВАЛИ', 'ЧУЖИМ ИМЕНЕМ']],
  [25.2, 27.6, '', ['ИМЯ ВЗЯЛИ У ПОСЁЛКА', 'ЗА СОТНИ КМ ОТСЮДА']],
  [27.7, 29.9, '', ['ЧТОБЫ ЗАПУТАТЬ', 'РАЗВЕДКУ ЗАПАДА']],
  [30.3, 34.8, 'НА САМОМ ДЕЛЕ ЭТО БЫЛА', ['СТАНЦИЯ', 'ТЮРАТАМ']],
  [35.4, 41.4, 'ТАК ПОЯВИЛСЯ', ['БАЙКОНУР'], 'ПЕРВЫЙ КОСМОДРОМ МИРА'],
];
export function overlay(c, t) {
  let g = c.createRadialGradient(540, 960, 420, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  g = c.createLinearGradient(0, 1050, 0, 1700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 1050, 1080, 650);
  // launch glow flicker
  if (t > 10.6 && t < 15) { c.fillStyle = `rgba(255,150,60,${.08 + .06 * Math.sin(t * 40)})`; c.fillRect(0, 0, 1080, 1920); }
  if (t > 35) { for (let i = 0; i < 40; i++) { const x = hsh(i) * 1080, y = (hsh(i + 50) * 1920 - (t - 35) * 60 * (1 + hsh(i + 9))) % 1920; c.fillStyle = `rgba(255,240,200,${.5 * Math.abs(Math.sin(t * 3 + i))})`; c.beginPath(); c.arc(x, (y + 1920) % 1920, 2 + hsh(i + 3) * 2, 0, 6.28); c.fill(); } }
  for (const [a, b, small, big, tail] of CAP) {
    if (t < a - .05 || t > b) continue;
    const kin = clamp((t - a) / .3), kout = clamp((b - t) / .25), al = Math.min(kin, kout), sc = lerp(1.15, 1, ease(kin));
    c.save(); c.globalAlpha = al; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(540, 1330); c.scale(sc, sc); c.translate(-540, -1330);
    c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 16; c.lineJoin = 'round';
    let y = 1330;
    if (small) { c.font = '600 54px Osw'; c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.6)'; c.strokeText(small, 540, y - 95); c.fillStyle = '#fff'; c.fillText(small, 540, y - 95); }
    big.forEach((line, i) => { let sz = 116; c.font = `700 ${sz}px Osw`; const w = c.measureText(line).width; if (w > 990) { sz = Math.floor(sz * 990 / w); c.font = `700 ${sz}px Osw`; }
      const red = i === big.length - 1; c.lineWidth = sz * .12; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(line, 540, y + i * sz * 1.02);
      c.fillStyle = red ? '#ff3b30' : '#ffffff'; c.fillText(line, 540, y + i * sz * 1.02); });
    if (tail && t > a + 1.4) { c.globalAlpha = al * clamp((t - a - 1.4) / .4); c.font = '600 62px Osw'; c.fillStyle = '#ffd34d'; c.fillText(tail, 540, y + big.length * 120 + 10); }
    c.restore();
  }
  const fade = Math.max(1 - clamp(t / .5), clamp((t - (DUR - .8)) / .8)); if (fade > 0) { c.fillStyle = `rgba(0,0,0,${fade})`; c.fillRect(0, 0, 1080, 1920); }
}
