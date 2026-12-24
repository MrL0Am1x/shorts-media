import * as F from '/lib/flat.js';
const { clamp, lerp, ease, W, H } = F;
export let DUR = 30; let TL, CH, K = {};
export async function setup() { TL = await (await fetch('/btc2/timeline.json')).json(); DUR = TL.total; await F.loadFont(); CH = F.buildCaps(TL);
  const L = id => TL.lines.find(l => l.id === id).start, w = (x, n = 0, l) => F.word(TL, x, n, l);
  K = { s: ['p1', 'p2', 'p3', 'p4', 'p5'].map(L), padaet: w('падает'), teryayut: w('теряют'), vibr: w('вибрирует'), molodets: w('молодец'), slushay: w('слушай'), nikomu: w('никому'), layk: w('лайк') }; }
export function update(t, C) { C.renderer.setClearColor(0, 1); }
export function overlay(c, t) {
  const S = K.s; let z = 1; if (t >= S[1] && t < S[2]) z = 1.15; if (t >= S[3] && t < S[4]) z = lerp(1.05, 1.25, clamp((t - S[3]) / 4));
  c.save(); c.translate(W / 2, 560); c.scale(z, z); c.translate(-W / 2, -560);
  F.room(c, t, true);
  const o = { mouth: 'flat', lookY: 8, wide: false };
  if (t > K.padaet - .2) { o.wide = true; o.mouth = 'o'; o.rim = '#ff3b5c'; }
  if (t >= S[2]) { o.wide = false; o.mouth = 'flat'; o.rim = undefined; o.brow = .5; }
  if (t > K.molodets) { o.mouth = 'smile'; }
  if (t > K.slushay) { o.mouth = 'flat'; o.brow = -.5; o.sweat = true; }
  if (t > K.nikomu - .2) { o.wide = true; o.mouth = 'o'; o.shake = true; }
  F.guy(c, t, o); c.restore();
  const clock = t < S[1] ? '14:07' : '14:08', bal = 5, risk = t < S[1] ? 99 : t < S[2] ? 99 : Math.round(lerp(99, 8, clamp((t - K.molodets) / 1.2)));
  F.hud(c, t, bal, risk, clock);
  F.crashChart(c, t, t >= S[1] && t < S[2] + .2 ? clamp((t - S[1]) / .3) * clamp((S[2] + .2 - t) / .3) : 0, (t - K.padaet + .2) / 2);
  F.chat(c, t, K.molodets - .3, 'Молодец. Ты прошёл проверку.', t >= K.vibr && t < S[3] ? clamp((t - K.vibr) / .3) : 0);
  F.chat(c, t, S[3] + .2, 'Через 3 дня к тебе придут. Не открывай дверь. Никому.', t >= S[3] - .1 && t < S[4] + 1.5 ? clamp((t - S[3] + .1) / .3) : 0);
  F.caps(c, t, CH); F.endCard(c, t, K.layk - .2, 'ЧАСТЬ 3?', '❤ = ДА');
  const g = Math.max(t > K.padaet - .2 && t < K.padaet + .4 ? 1 - (t - K.padaet + .2) / .6 : 0, t > K.nikomu - .2 && t < K.nikomu + .3 ? .7 : 0); F.glitch(c, g, t);
  if (t > K.padaet && t < S[2]) { c.fillStyle = `rgba(255,0,40,${.1 + .08 * Math.sin(t * 10)})`; c.fillRect(0, 0, W, H); }
  F.vignette(c, t, DUR);
}
