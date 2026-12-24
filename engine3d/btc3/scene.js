import * as F from '/lib/flat.js';
const { clamp, lerp, ease, eOut, W, H } = F;
export let DUR = 32; let TL, CH, K = {};
export async function setup() { TL = await (await fetch('/btc3/timeline.json')).json(); DUR = TL.total; await F.loadFont(); CH = F.buildCaps(TL);
  const L = id => TL.lines.find(l => l.id === id).start, w = (x, n = 0, l) => F.word(TL, x, n, l);
  K = { s: ['p1', 'p2', 'p3', 'p4', 'p5'].map(L), stuk: w('стук'), glazok: w('глазок'), ty: w('ты', 0, 'p3'), shram: w('шрамом'), shepchet: w('шепчет'), soobsch: w('сообщение'), poveril: w('поверил') }; }
export function update(t, C) { C.renderer.setClearColor(0, 1); }
const older = (c, t) => { F.room(c, t, false, true); c.fillStyle = 'rgba(30,20,60,.35)'; c.fillRect(0, 0, W, H); F.guy(c, t, { old: true, mouth: t > K.shepchet ? (Math.sin(t * 14) > 0 ? 'o' : 'flat') : 'flat', lookY: 4, brow: .7, rim: '#7a5bff' }); };
export function overlay(c, t) {
  const S = K.s, atDoor = t >= S[1] - .1, peep = t >= K.glazok - .1 && t < K.soobsch + .6;
  if (!atDoor) { c.save(); F.room(c, t, false, true); c.fillStyle = 'rgba(20,10,40,.35)'; c.fillRect(0, 0, W, H); F.guy(c, t, { mouth: 'flat', lookY: 10, brow: .3 }); c.restore(); }
  else if (!peep) { const k = t - K.stuk; const knock = (k > 0 && k < 2.6) ? (Math.sin(k * 7) > .6 ? 1 : 0) * (k < 1 || k > 1.5 ? 1 : 0) : 0; F.door(c, t, knock);
    if (knock) { c.save(); c.textAlign = 'center'; c.font = '900 110px Mont'; c.fillStyle = '#ffd23d'; c.lineWidth = 16; c.strokeStyle = '#120a18'; c.strokeText('ТУК', W / 2 + Math.sin(t * 50) * 10, 560); c.fillText('ТУК', W / 2 + Math.sin(t * 50) * 10, 560); c.restore(); } }
  if (peep) F.peephole(c, t, clamp((t - K.glazok + .1) / .6), older);
  if (t >= K.soobsch - .2) { c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, 0, W, H); c.restore(); F.chat(c, t, K.soobsch + .2, 'Не открывай. Это не я.', clamp((t - K.soobsch + .2) / .3)); }
  const day = t < S[1] ? 'ДЕНЬ ' + Math.min(3, 1 + Math.floor((t - .5) / 2.2)) : 'ДЕНЬ 3';
  F.hud(c, t, 5, t < S[1] ? 40 : t < K.soobsch ? 75 : 99, day, 'НОЧЬ');
  F.caps(c, t, CH); F.endCard(c, t, K.poveril - .2, 'КОМУ ВЕРИШЬ?', 'пиши в комментах 👇', '#ffd23d');
  const g = Math.max(t > K.ty - .1 && t < K.ty + .4 ? .9 : 0, t > K.soobsch - .2 && t < K.soobsch + .3 ? .8 : 0, t > K.shram && t < K.shram + .25 ? .5 : 0); F.glitch(c, g, t);
  F.vignette(c, t, DUR);
}
