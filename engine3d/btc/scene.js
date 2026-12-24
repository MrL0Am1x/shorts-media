// "5 биткоинов от самого себя" — flat 2D neon story (FISHER-like), drawn on canvas.
export let DUR = 36;
let TL, K = {}, CH = [];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);
const eOut = k => 1 - (1 - k) ** 3;
const eBack = k => { const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const W = 1080, H = 1920;
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const word = (w, n = 0, line) => { const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]/gu, ''); const h = TL.words.filter(x => norm(x.w) === norm(w) && (!line || x.line === line)); return h[n] ? h[n].s : 0; };

export async function setup(C) {
  TL = await (await fetch('/btc/timeline.json')).json(); DUR = TL.total;
  const f = new FontFace('Mont', 'url(/fonts/Montserrat.ttf)', { weight: '100 900' }); await f.load(); document.fonts.add(f);
  await document.fonts.load('900 80px Mont', 'АБВ');
  const L = id => TL.lines.find(l => l.id === id);
  K = { s: ['s1', 's2', 's3', 's4', 's5', 's6'].map(i => L(i).start), e: ['s1', 's2', 's3', 's4', 's5', 's6'].map(i => L(i).end),
    perevod: word('перевод'), pyat: word('пять', 0, 's1'), btc: word('биткоинов'), zamir: word('замираешь'), tvoy: word('твой', 0, 's3'), poteryal: word('потерял'),
    msg: word('сообщение'), podpis: word('подпись'), ty: word('ты', 0, 's5'), smeesh: word('смеешься'), rovno: word('ровно'), layk: word('лайк') };
  let cur = []; const flush = () => { if (cur.length) CH.push({ ws: cur, a: cur[0].s, b: cur[cur.length - 1].e }); cur = []; };
  TL.words.forEach(w => { if (cur.length && cur[0].line !== w.line) flush(); cur.push(w); if (cur.length >= 3 || cur.map(x => x.w).join(' ').length > 15 || /[.,!?:;»…]$/.test(w.w)) flush(); });
  flush(); CH.forEach((ch, i) => { ch.b2 = CH[i + 1] && CH[i + 1].a - ch.b < .6 ? CH[i + 1].a : ch.b + .35; });
}
export function update(t, C) { C.renderer.setClearColor(0, 1); }

// ---------------- room ----------------
function room(c, t, day) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, day ? '#3a2a3c' : '#1a0f22'); g.addColorStop(1, day ? '#4a3040' : '#2b1430'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // window with blinds (right)
  c.save(); const bx = 640, by = 260, bw = 520, bh = 700;
  c.fillStyle = day ? '#ffb38a' : '#2a0f2a'; c.fillRect(bx, by, bw, bh);
  for (let i = 0; i < 17; i++) { const y = by + 18 + i * 40; c.fillStyle = day ? '#ffd9b8' : '#ff4f8b'; c.shadowColor = day ? '#ffcf9a' : '#ff4f8b'; c.shadowBlur = 22; c.fillRect(bx, y, bw, 16); }
  c.restore();
  // diagonal light from blinds onto wall
  c.save(); c.globalAlpha = .12; c.fillStyle = day ? '#ffd0a0' : '#ff4f8b'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(640, 300 + i * 80); c.lineTo(640, 330 + i * 80); c.lineTo(80, 700 + i * 110); c.lineTo(80, 650 + i * 110); c.fill(); } c.restore();
  // shelf + books + plant (left)
  c.fillStyle = '#120a18'; c.fillRect(0, 760, 330, 18);
  [['#2f6fb0', 40, 70], ['#e0a23a', 84, 90], ['#8a3a7a', 132, 60], ['#3a9a6a', 170, 80]].forEach(([col, x, h]) => { c.fillStyle = col; c.fillRect(x, 760 - h, 34, h); });
  c.fillStyle = '#2f8a5a'; c.beginPath(); c.arc(270, 700, 48, 0, 6.28); c.fill(); c.fillStyle = '#5a3a2a'; c.fillRect(248, 730, 44, 30);
  // poster frame
  c.strokeStyle = '#3a2440'; c.lineWidth = 10; c.strokeRect(-20, 300, 260, 320);
  // couch
  c.fillStyle = '#3b2550'; rr(c, -40, 1330, W + 80, 380, 60); c.fill(); c.fillStyle = '#2f1d42'; rr(c, -40, 1520, W + 80, 420, 50); c.fill();
  // floor
  c.fillStyle = '#140a18'; c.fillRect(0, 1800, W, 120);
}
// ---------------- character ----------------
function guy(c, t, o) {
  const cx = 540, by = 1700, br = Math.sin(t * 2.2) * 4;
  c.save(); c.translate(cx, by + br * .3);
  // neon rim glow
  c.shadowColor = o.rim ?? '#9a6bff'; c.shadowBlur = 40;
  // legs
  c.fillStyle = '#16121c'; c.fillRect(-105, -260, 80, 260); c.fillRect(25, -260, 80, 260);
  // jacket
  c.fillStyle = '#2b2a22'; rr(c, -230, -760 - br, 460, 520, 90); c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(140,120,255,.7)'; c.lineWidth = 5; rr(c, -230, -760 - br, 460, 520, 90); c.stroke();
  c.strokeStyle = 'rgba(255,80,150,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(225, -690 - br); c.lineTo(225, -300); c.stroke();
  // hoodie collar + zipper
  c.fillStyle = '#4a4a52'; rr(c, -110, -790 - br, 220, 80, 36); c.fill(); c.fillStyle = '#7a7a86'; c.fillRect(-4, -740 - br, 8, 420);
  c.fillStyle = '#d8d8e0'; c.fillRect(-60, -760 - br, 8, 40); c.fillRect(52, -760 - br, 8, 40);
  // phone in hands
  const ph = o.phone ?? 1;
  c.save(); c.translate(0, -470 - br); c.fillStyle = '#121216'; rr(c, -60, -110, 120, 220, 18); c.fill();
  c.fillStyle = `rgba(120,180,255,${.35 + .3 * ph})`; rr(c, -50, -100, 100, 190, 12); c.fill();
  c.fillStyle = '#e8c4a4'; c.beginPath(); c.arc(-70, 30, 36, 0, 6.28); c.fill(); c.beginPath(); c.arc(70, 40, 36, 0, 6.28); c.fill(); c.restore();
  // phone glow on face
  // head
  const hx = Math.sin(t * .7) * 6 + (o.shake ? Math.sin(t * 40) * 3 : 0), hy = -1000 - br;
  c.save(); c.translate(hx, hy);
  c.fillStyle = '#e8c4a4'; c.beginPath(); c.ellipse(0, 0, 150, 160, 0, 0, 6.28); c.fill();
  const fg = c.createRadialGradient(0, 120, 10, 0, 80, 200); fg.addColorStop(0, 'rgba(120,180,255,.35)'); fg.addColorStop(1, 'rgba(120,180,255,0)'); c.fillStyle = fg; c.beginPath(); c.ellipse(0, 0, 150, 160, 0, 0, 6.28); c.fill();
  // beanie
  c.fillStyle = '#1c1b22'; c.beginPath(); c.ellipse(0, -60, 168, 140, 0, Math.PI, 0); c.fill(); rr(c, -172, -90, 344, 70, 26); c.fill();
  c.strokeStyle = '#2c2b34'; c.lineWidth = 6; for (let i = -150; i <= 150; i += 26) { c.beginPath(); c.moveTo(i, -88); c.lineTo(i, -26); c.stroke(); }
  c.strokeStyle = 'rgba(140,120,255,.6)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -60, 168, 140, 0, Math.PI, 0); c.stroke();
  // eyes
  const blink = (t % 3.3) < .1 ? .1 : 1, er = (o.wide ? 34 : 28), ex = 58, ey = 20;
  [-1, 1].forEach(s => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * ex, ey, er, er * blink, 0, 0, 6.28); c.fill(); c.strokeStyle = '#1a1420'; c.lineWidth = 5; c.stroke();
    if (blink > .5) { c.fillStyle = '#1a1420'; c.beginPath(); c.arc(s * ex + (o.lookX ?? 0) * 10, ey + (o.lookY ?? 6), o.wide ? 11 : 13, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * ex + (o.lookX ?? 0) * 10 + 4, ey + (o.lookY ?? 6) - 4, 4, 0, 6.28); c.fill(); } });
  // brows
  c.strokeStyle = '#2a1c14'; c.lineWidth = 9; c.lineCap = 'round'; const bu = o.wide ? -22 : 0, ang = o.brow ?? 0;
  [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 34, -26 + bu + ang * s * -8); c.lineTo(s * 86, -30 + bu - ang * s * -6); c.stroke(); });
  // nose + mouth
  c.strokeStyle = '#b4876a'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, 40); c.quadraticCurveTo(18, 70, 2, 78); c.stroke();
  c.fillStyle = '#3a1414'; if (o.mouth === 'o') { c.beginPath(); c.ellipse(0, 110, 18, 24, 0, 0, 6.28); c.fill(); }
  else if (o.mouth === 'smile') { c.strokeStyle = '#3a1414'; c.lineWidth = 7; c.beginPath(); c.arc(0, 92, 30, .2, Math.PI - .2); c.stroke(); }
  else { c.fillRect(-22, 106, 44, 7); }
  if (o.sweat) { c.fillStyle = '#8fd0ff'; const sy = 20 + ((t * 60) % 80); c.beginPath(); c.moveTo(140, sy - 16); c.quadraticCurveTo(156, sy + 6, 140, sy + 10); c.quadraticCurveTo(124, sy + 6, 140, sy - 16); c.fill(); }
  c.restore(); c.restore();
}
// ---------------- UI ----------------
function hud(c, t, bal, risk, time) {
  c.save(); c.fillStyle = 'rgba(10,8,14,.82)'; c.fillRect(0, 170, W, 150); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 318, W, 2);
  const col = (x, lab, val, colr) => { c.font = '800 26px Mont'; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'left'; c.fillText(lab, x, 222); c.font = '900 58px Mont'; c.fillStyle = colr; c.fillText(val, x, 288); };
  col(50, 'ВРЕМЯ', time, '#ffffff'); col(400, 'БАЛАНС', bal.toFixed(2) + ' BTC', '#f7a72a'); col(810, 'РИСК', risk + '%', risk > 50 ? '#ff3b5c' : '#ff4fa0'); c.restore();
}
function notif(c, t, a, y = 520) {
  if (a <= 0) return; const k = eBack(clamp(a)); c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, y - (1 - k) * 160);
  c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.fillStyle = '#f6f4f8'; rr(c, -340, -85, 680, 170, 36); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#f7931a'; c.beginPath(); c.arc(-250, 0, 56, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.font = '900 64px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', -250, 4);
  c.textAlign = 'left'; c.font = '700 34px Mont'; c.fillStyle = '#6a6a78'; c.fillText('Входящий перевод', -170, -34); c.font = '600 26px Mont'; c.fillText('сейчас', 220, -36);
  c.font = '900 50px Mont'; c.fillStyle = '#16121c'; c.fillText('+5.00000000 BTC', -170, 30); c.restore();
}
function card(c, title, lines, a, y, accent = '#ff4fa0') {
  if (a <= 0) return; const k = eOut(clamp(a)); c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, y + (1 - k) * 60);
  c.fillStyle = 'rgba(14,10,20,.9)'; rr(c, -420, -40, 840, 80 + lines.length * 64, 28); c.fill(); c.strokeStyle = accent; c.lineWidth = 4; c.shadowColor = accent; c.shadowBlur = 24; c.stroke(); c.shadowBlur = 0;
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 28px Mont'; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillText(title, -380, 0);
  lines.forEach((l, i) => { c.font = (l.f ?? '900 46px Mont'); c.fillStyle = l.c ?? '#fff'; c.fillText(l.t, -380, 62 + i * 64); }); c.restore();
}
function chat(c, t, t0, text, a) {
  if (a <= 0) return; const n = Math.floor(clamp((t - t0) / 2.2) * text.length); const shown = text.slice(0, n);
  c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, 470);
  c.fillStyle = 'rgba(16,14,24,.94)'; rr(c, -440, -120, 880, 380, 34); c.fill(); c.strokeStyle = '#3a8bff'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#3a8bff'; c.beginPath(); c.arc(-370, -60, 34, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -370, -58);
  c.textAlign = 'left'; c.font = '800 34px Mont'; c.fillStyle = '#fff'; c.fillText('Неизвестный', -315, -72); c.font = '600 24px Mont'; c.fillStyle = '#7d8aa8'; c.fillText('в сети', -315, -38);
  c.fillStyle = '#2b5fd9'; rr(c, -400, 10, 800, 160, 26); c.fill(); c.fillStyle = '#fff'; c.font = '700 38px Mont';
  const words = shown.split(' '); let line = '', y = 60; for (const w of words) { const test = line ? line + ' ' + w : w; if (c.measureText(test).width > 740) { c.fillText(line, -375, y); line = w; y += 48; } else line = test; } c.fillText(line + ((t * 2) % 1 < .5 && n < text.length ? '|' : ''), -375, y);
  c.restore();
}
function caps(c, t) {
  const ch = CH.find(x => t >= x.a - .05 && t < x.b2); if (!ch) return;
  const txt = ch.ws.map(w => w.w).join(' ').replace(/[«»]/g, '').toLowerCase(), pop = eBack(clamp((t - ch.a + .05) / .16));
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; let size = 86; c.font = `900 ${size}px Mont`; const w = c.measureText(txt).width; if (w > 980) { size = Math.floor(size * 980 / w); c.font = `900 ${size}px Mont`; }
  c.translate(W / 2, 1380); c.scale(lerp(.75, 1, pop), lerp(.75, 1, pop));
  c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = '#1a0d00'; c.strokeText(txt, 0, 6); c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(255,200,40,.6)'; c.shadowBlur = 20; c.fillStyle = '#ffd23d'; c.fillText(txt, 0, 0); c.restore();
}
function glitch(c, amt, t) {
  if (amt <= 0) return; const img = c.getImageData(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const y = Math.floor(hsh(i + Math.floor(t * 20)) * H), h = 20 + hsh(i * 3 + Math.floor(t * 20)) * 80, dx = (hsh(i * 7 + t) - .5) * 120 * amt;
    c.putImageData(img, dx, 0, 0, y, W, h); }
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .25 * amt; c.fillStyle = '#ff004c'; c.fillRect(0, 0, W, H); c.restore();
}

export function overlay(c, t) {
  const S = K.s, day = t >= S[5] + .2;
  // camera zoom per beat
  let z = 1, fy = 560;
  if (t >= S[1] && t < S[2]) z = lerp(1, 1.3, ease(clamp((t - S[1]) / 1.2)));
  if (t >= S[2] && t < S[3]) z = 1.2;
  if (t >= S[4] && t < S[5]) z = lerp(1.05, 1.25, clamp((t - S[4]) / 3));
  if (day) z = lerp(1.25, 1.0, ease(clamp((t - S[5]) / .8)));
  c.save(); c.translate(W / 2, fy); c.scale(z, z); c.translate(-W / 2, -fy);
  room(c, t, day);
  const o = { mouth: 'flat', lookY: 8 };
  if (t > K.perevod - .2) { o.mouth = 'o'; o.wide = true; }
  if (t > S[1] + 1.5) { o.mouth = 'flat'; o.wide = false; o.brow = .6; }
  if (t > K.zamir - .2) { o.wide = true; o.mouth = 'o'; }
  if (t >= S[2]) { o.sweat = true; o.brow = -.6; }
  if (t >= S[3]) { o.sweat = false; o.brow = .4; o.mouth = 'flat'; o.wide = false; }
  if (t >= K.ty - .2) { o.wide = true; o.mouth = 'o'; o.shake = true; }
  if (t >= S[5]) { o.mouth = 'smile'; o.wide = false; o.shake = false; o.lookY = 6; }
  if (t >= K.rovno - .3) { o.mouth = 'o'; o.wide = true; o.shake = true; o.rim = '#ff3b5c'; }
  guy(c, t, o);
  c.restore();
  // HUD
  const bal = lerp(0, 5, clamp((t - K.btc + .3) / 1.2)), risk = t < S[2] ? 0 : t < S[5] ? Math.round(lerp(0, 37, clamp((t - S[2]) / 6))) : Math.round(lerp(37, 99, clamp((t - K.rovno + .3) / 1.2)));
  const clock = day ? (t < K.rovno - .3 ? '14:06' : '14:07') : '03:0' + Math.min(9, Math.floor(t / 5));
  hud(c, t, bal, risk, clock);
  // beats
  notif(c, t, (t < S[1] + .3) ? clamp((t - K.perevod + .2) / .35) * clamp((S[1] + .3 - t) / .3) : 0);
  card(c, 'ДАННЫЕ ОТПРАВИТЕЛЯ', [{ t: 'bc1q…7f3a' }, { t: t > K.zamir - .3 ? 'ПРОВЕРКА…  ⚠' : 'ПРОВЕРКА…', c: '#ffd23d', f: '800 38px Mont' }], t >= S[1] + 1.2 && t < S[2] ? clamp((t - S[1] - 1.2) / .3) : 0, 430, '#ffd23d');
  card(c, 'КОШЕЛЁК ОТПРАВИТЕЛЯ', [{ t: 'ТВОЙ', c: '#ff3b5c', f: '900 64px Mont' }, { t: 'утерян 5 лет назад', c: 'rgba(255,255,255,.7)', f: '700 34px Mont' }], t >= K.tvoy - .2 && t < S[3] ? clamp((t - K.tvoy + .2) / .3) : 0, 430, '#ff3b5c');
  chat(c, t, K.msg + .2, 'Не трать их. Завтра в 14:07 ничего не покупай.', t >= K.msg - .1 && t < S[5] ? clamp((t - K.msg + .1) / .3) : 0);
  if (t >= K.podpis && t < S[5]) { const a = clamp((t - K.podpis) / .3); c.save(); c.globalAlpha = a; c.textAlign = 'right'; c.font = '900 52px Mont'; c.fillStyle = '#ff3b5c'; c.shadowColor = '#ff3b5c'; c.shadowBlur = 20; c.fillText('— Ты. 2031', 960, 715); c.restore(); }
  if (day) { const a = clamp((t - K.rovno + .3) / .3); if (a > 0) { c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = '900 210px Mont'; c.fillStyle = '#ff3b5c'; c.shadowColor = '#ff3b5c'; c.shadowBlur = 50; c.fillText('14:07', W / 2, 640); c.restore(); } }
  if (t > K.layk - .2) { const a = clamp((t - K.layk + .2) / .4); c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = '900 92px Mont'; c.lineWidth = 16; c.strokeStyle = '#120a18'; c.strokeText('ЧАСТЬ 2?', W / 2, 1600); c.fillStyle = '#fff'; c.fillText('ЧАСТЬ 2?', W / 2, 1600); c.font = '900 64px Mont'; c.fillStyle = '#ff4f8b'; c.fillText('❤ = ДА', W / 2, 1700); c.restore(); }
  caps(c, t);
  // glitch moments
  const g = Math.max(t > K.ty - .1 && t < K.ty + .5 ? 1 - (t - K.ty + .1) / .6 : 0, t > K.rovno - .3 && t < K.rovno + .4 ? 1 - (t - K.rovno + .3) / .7 : 0, t > K.tvoy - .2 && t < K.tvoy + .2 ? .6 : 0);
  glitch(c, g, t);
  // red pulse at end
  if (t > K.rovno) { c.fillStyle = `rgba(255,0,40,${.12 + .1 * Math.sin(t * 8)})`; c.fillRect(0, 0, W, H); }
  // vignette
  const v = c.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  const fade = Math.max(1 - clamp(t / .4), clamp((t - (DUR - .7)) / .7)); if (fade > 0) { c.fillStyle = `rgba(0,0,0,${fade})`; c.fillRect(0, 0, W, H); }
}
