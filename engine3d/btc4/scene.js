import * as F from '/lib/flat.js';
const { clamp, lerp, ease, eOut, W, H } = F;
export let DUR = 30; let TL, CH, K = {};
export async function setup() { TL = await (await fetch('/btc4/timeline.json')).json(); DUR = TL.total; await F.loadFont(); CH = F.buildCaps(TL);
  const L = id => TL.lines.find(l => l.id === id).start, w = (x, n = 0, l) => F.word(TL, x, n, l);
  K = { s: ['p1', 'p2', 'p3', 'p4', 'p5'].map(L), obryv: w('обрывается'), fleshka: w('флешка'), zapiska: w('записка'), video: w('видео'), plata: w('плата'), menya: w('меня'), gasnet: w('гаснет'), desyat: w('десять'), dalshe: w('дальше') }; }
export function update(t, C) { C.renderer.setClearColor(0, 1); }
const future = (c, t) => { F.room(c, t, false); c.fillStyle = 'rgba(80,0,30,.35)'; c.fillRect(0, 0, W, H); F.guy(c, t, { old: true, mouth: Math.sin(t * 13) > 0 ? 'o' : 'flat', lookY: 4, brow: .6, rim: '#ff3b5c' }); };
export function overlay(c, t) {
  const S = K.s;
  if (t < S[1] - .1) { F.door(c, t, t < K.obryv ? (Math.sin(t * 7) > .6 ? .7 : 0) : 0); }
  else if (t < S[2] - .1) { F.door(c, t, 0); c.fillStyle = 'rgba(255,220,170,.12)'; c.fillRect(0, 0, W, H); F.flashdrive(c, clamp((t - K.fleshka + .2) / .4), 1500);
    if (t > K.zapiska) { c.save(); c.globalAlpha = clamp((t - K.zapiska) / .3); c.fillStyle = 'rgba(10,8,14,.9)'; F.rr(c, 90, 420, 900, 220, 26); c.fill(); c.textAlign = 'center'; c.font = 'italic 700 48px Mont'; c.fillStyle = '#f3ecd8'; c.fillText('«Ты потерял ключ', W / 2, 510); c.fillText('не случайно»', W / 2, 580); c.restore(); } }
  else { F.room(c, t, true); F.guy(c, t, { mouth: 'o', wide: t > K.plata, lookY: 12 }); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H);
    if (t < K.gasnet) F.screen(c, t, clamp((t - S[2] - .2) / .5), future, 'REC  2031');
    else { const k = clamp((t - K.gasnet) / .4); c.fillStyle = `rgba(0,0,0,${k * .7})`; c.fillRect(0, 0, W, H); } }
  const bal = t < K.desyat - .2 ? 5 : lerp(5, 10, clamp((t - K.desyat + .2) / 1)); F.hud(c, t, bal, t < S[3] ? 60 : t < K.gasnet ? 99 : 0, t < S[1] ? '03:12' : '09:40', t < S[1] ? 'НОЧЬ' : 'УТРО');
  if (t > K.desyat - .3 && t < K.dalshe) F.bigText(c, '10.00 BTC', clamp((t - K.desyat + .3) / .3), 760, '#f7a72a', 150);
  F.caps(c, t, CH); F.endCard(c, t, K.dalshe - .2, 'КОНЕЦ', 'какую историю дальше? 👇', '#ffd23d');
  const g = Math.max(t > K.menya - .1 && t < K.menya + .4 ? .9 : 0, t > K.gasnet - .1 && t < K.gasnet + .3 ? 1 : 0); F.glitch(c, g, t);
  F.vignette(c, t, DUR);
}
