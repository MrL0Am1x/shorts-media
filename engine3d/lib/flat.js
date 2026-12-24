export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => k * k * (3 - 2 * k);
export const eOut = k => 1 - (1 - k) ** 3;
export const eBack = k => { const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const W = 1080, H = 1920;
export function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export const word = (TL, w, n = 0, line) => { const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]/gu, ''); const h = TL.words.filter(x => norm(x.w) === norm(w) && (!line || x.line === line)); return h[n] ? h[n].s : 0; };

// ---------------- room ----------------
export function room(c, t, day, closed = false) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, day ? '#3a2a3c' : '#1a0f22'); g.addColorStop(1, day ? '#4a3040' : '#2b1430'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // window with blinds (right)
  c.save(); const bx = 640, by = 260, bw = 520, bh = 700;
  c.fillStyle = day ? '#ffb38a' : '#2a0f2a'; c.fillRect(bx, by, bw, bh);
  for (let i = 0; i < 17; i++) { const y = by + 18 + i * 40; c.fillStyle = closed ? '#3a1a3a' : day ? '#ffd9b8' : '#ff4f8b'; c.shadowColor = closed ? 'transparent' : day ? '#ffcf9a' : '#ff4f8b'; c.shadowBlur = closed ? 0 : 22; c.fillRect(bx, y, bw, 16); }
  if (closed) { c.fillStyle = '#2a1030'; c.fillRect(bx - 20, by - 20, 120, bh + 60); c.fillRect(bx + bw - 140, by - 20, 160, bh + 60); }
  c.restore();
  // diagonal light from blinds onto wall
  c.save(); c.globalAlpha = closed ? .03 : .12; c.fillStyle = day ? '#ffd0a0' : '#ff4f8b'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(640, 300 + i * 80); c.lineTo(640, 330 + i * 80); c.lineTo(80, 700 + i * 110); c.lineTo(80, 650 + i * 110); c.fill(); } c.restore();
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
export function guy(c, t, o) {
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
  if (o.old) { c.fillStyle = 'rgba(60,50,45,.55)'; for (let i = 0; i < 70; i++) { const a = .3 + hsh(i) * 2.5, r = 120 + hsh(i + 9) * 28; c.beginPath(); c.arc(Math.cos(a) * r * .85, 30 + Math.sin(a) * r * .75, 3, 0, 6.28); c.fill(); }
    c.strokeStyle = '#b0503c'; c.lineWidth = 7; c.beginPath(); c.moveTo(-110, -10); c.lineTo(-40, 110); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const u = k / 5; c.beginPath(); c.moveTo(-110 + 70 * u - 8, -10 + 120 * u); c.lineTo(-110 + 70 * u + 8, -10 + 120 * u - 4); c.stroke(); }
    c.fillStyle = '#8a8a90'; c.fillRect(-150, -30, 18, 50); c.fillRect(132, -30, 18, 50); }
  if (o.sweat) { c.fillStyle = '#8fd0ff'; const sy = 20 + ((t * 60) % 80); c.beginPath(); c.moveTo(140, sy - 16); c.quadraticCurveTo(156, sy + 6, 140, sy + 10); c.quadraticCurveTo(124, sy + 6, 140, sy - 16); c.fill(); }
  c.restore(); c.restore();
}
// ---------------- UI ----------------
export function hud(c, t, bal, risk, time, lab = 'ВРЕМЯ') {
  c.save(); c.fillStyle = 'rgba(10,8,14,.82)'; c.fillRect(0, 170, W, 150); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 318, W, 2);
  const col = (x, lab, val, colr) => { c.font = '800 26px Mont'; c.fillStyle = 'rgba(255,255,255,.55)'; c.textAlign = 'left'; c.fillText(lab, x, 222); c.font = '900 58px Mont'; c.fillStyle = colr; c.fillText(val, x, 288); };
  col(50, lab, time, '#ffffff'); col(400, 'БАЛАНС', bal.toFixed(2) + ' BTC', '#f7a72a'); col(810, 'РИСК', risk + '%', risk > 50 ? '#ff3b5c' : '#ff4fa0'); c.restore();
}
export function notif(c, t, a, y = 520) {
  if (a <= 0) return; const k = eBack(clamp(a)); c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, y - (1 - k) * 160);
  c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.fillStyle = '#f6f4f8'; rr(c, -340, -85, 680, 170, 36); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#f7931a'; c.beginPath(); c.arc(-250, 0, 56, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.font = '900 64px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('B', -250, 4);
  c.textAlign = 'left'; c.font = '700 34px Mont'; c.fillStyle = '#6a6a78'; c.fillText('Входящий перевод', -170, -34); c.font = '600 26px Mont'; c.fillText('сейчас', 220, -36);
  c.font = '900 50px Mont'; c.fillStyle = '#16121c'; c.fillText('+5.00000000 BTC', -170, 30); c.restore();
}
export function card(c, title, lines, a, y, accent = '#ff4fa0') {
  if (a <= 0) return; const k = eOut(clamp(a)); c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, y + (1 - k) * 60);
  c.fillStyle = 'rgba(14,10,20,.9)'; rr(c, -420, -40, 840, 80 + lines.length * 64, 28); c.fill(); c.strokeStyle = accent; c.lineWidth = 4; c.shadowColor = accent; c.shadowBlur = 24; c.stroke(); c.shadowBlur = 0;
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 28px Mont'; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillText(title, -380, 0);
  lines.forEach((l, i) => { c.font = (l.f ?? '900 46px Mont'); c.fillStyle = l.c ?? '#fff'; c.fillText(l.t, -380, 62 + i * 64); }); c.restore();
}
export function chat(c, t, t0, text, a) {
  if (a <= 0) return; const n = Math.floor(clamp((t - t0) / 2.2) * text.length); const shown = text.slice(0, n);
  c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, 470);
  c.fillStyle = 'rgba(16,14,24,.94)'; rr(c, -440, -120, 880, 380, 34); c.fill(); c.strokeStyle = '#3a8bff'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#3a8bff'; c.beginPath(); c.arc(-370, -60, 34, 0, 6.28); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -370, -58);
  c.textAlign = 'left'; c.font = '800 34px Mont'; c.fillStyle = '#fff'; c.fillText('Неизвестный', -315, -72); c.font = '600 24px Mont'; c.fillStyle = '#7d8aa8'; c.fillText('в сети', -315, -38);
  c.fillStyle = '#2b5fd9'; rr(c, -400, 10, 800, 160, 26); c.fill(); c.fillStyle = '#fff'; c.font = '700 38px Mont';
  const words = shown.split(' '); let line = '', y = 60; for (const w of words) { const test = line ? line + ' ' + w : w; if (c.measureText(test).width > 740) { c.fillText(line, -375, y); line = w; y += 48; } else line = test; } c.fillText(line + ((t * 2) % 1 < .5 && n < text.length ? '|' : ''), -375, y);
  c.restore();
}
export function caps(c, t, CH) {
  const ch = CH.find(x => t >= x.a - .05 && t < x.b2); if (!ch) return;
  const txt = ch.ws.map(w => w.w).join(' ').replace(/[«»]/g, '').toLowerCase(), pop = eBack(clamp((t - ch.a + .05) / .16));
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; let size = 86; c.font = `900 ${size}px Mont`; const w = c.measureText(txt).width; if (w > 980) { size = Math.floor(size * 980 / w); c.font = `900 ${size}px Mont`; }
  c.translate(W / 2, 1380); c.scale(lerp(.75, 1, pop), lerp(.75, 1, pop));
  c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = '#1a0d00'; c.strokeText(txt, 0, 6); c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(255,200,40,.6)'; c.shadowBlur = 20; c.fillStyle = '#ffd23d'; c.fillText(txt, 0, 0); c.restore();
}
export function glitch(c, amt, t) {
  if (amt <= 0) return; const img = c.getImageData(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const y = Math.floor(hsh(i + Math.floor(t * 20)) * H), h = 20 + hsh(i * 3 + Math.floor(t * 20)) * 80, dx = (hsh(i * 7 + t) - .5) * 120 * amt;
    c.putImageData(img, dx, 0, 0, y, W, h); }
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .25 * amt; c.fillStyle = '#ff004c'; c.fillRect(0, 0, W, H); c.restore();
}


export async function loadFont() { const f = new FontFace('Mont', 'url(/fonts/Montserrat.ttf)', { weight: '100 900' }); await f.load(); document.fonts.add(f); await document.fonts.load('900 80px Mont', 'АБВ'); }
export function buildCaps(TL) { const CH = []; let cur = []; const flush = () => { if (cur.length) CH.push({ ws: cur, a: cur[0].s, b: cur[cur.length - 1].e }); cur = []; };
  TL.words.forEach(w => { if (cur.length && cur[0].line !== w.line) flush(); cur.push(w); if (cur.length >= 3 || cur.map(x => x.w).join(' ').length > 15 || /[.,!?:;»…]$/.test(w.w)) flush(); });
  flush(); CH.forEach((ch, i) => { ch.b2 = CH[i + 1] && CH[i + 1].a - ch.b < .6 ? CH[i + 1].a : ch.b + .35; }); return CH; }
export function vignette(c, t, DUR) { const v = c.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  const fade = Math.max(1 - clamp(t / .4), clamp((t - (DUR - .7)) / .7)); if (fade > 0) { c.fillStyle = `rgba(0,0,0,${fade})`; c.fillRect(0, 0, W, H); } }
export function endCard(c, t, t0, big, small, col = '#ff4f8b') { const a = clamp((t - t0) / .4); if (a <= 0) return; c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = '900 92px Mont'; c.lineWidth = 16; c.strokeStyle = '#120a18'; c.strokeText(big, W / 2, 1600); c.fillStyle = '#fff'; c.fillText(big, W / 2, 1600); c.font = '900 60px Mont'; c.fillStyle = col; c.fillText(small, W / 2, 1700); c.restore(); }
export function bigText(c, txt, a, y, col = '#ff3b5c', size = 200) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = `900 ${size}px Mont`; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 50; c.fillText(txt, W / 2, y); c.restore(); }

export function door(c, t, knock) {
  const sh = knock ? Math.sin(t * 60) * 6 * knock : 0;
  c.fillStyle = '#1b1220'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a1c2e'; c.fillRect(0, 1650, W, 270);
  c.save(); c.translate(sh, 0); c.fillStyle = '#4a2c20'; rr(c, 190, 360, 700, 1300, 14); c.fill(); c.strokeStyle = '#2a170f'; c.lineWidth = 14; c.stroke();
  [[250, 430, 580, 520], [250, 1010, 580, 560]].forEach(([x, y, w, h]) => { c.strokeStyle = '#3a2216'; c.lineWidth = 10; rr(c, x, y, w, h, 10); c.stroke(); });
  c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(800, 1040, 26, 0, 6.28); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(540, 700, 22, 0, 6.28); c.fill(); c.strokeStyle = '#c9a24a'; c.lineWidth = 6; c.stroke();
  c.strokeStyle = '#9a9aa2'; c.lineWidth = 5; c.beginPath(); c.moveTo(860, 900); c.quadraticCurveTo(900, 980, 860, 1060); c.stroke();
  const g = c.createLinearGradient(0, 1600, 0, 1660); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,.35)'); c.fillStyle = g; c.fillRect(190, 1600, 700, 60); c.restore();
}
export function peephole(c, t, a, draw) {
  if (a <= 0) return; c.save(); c.globalAlpha = clamp(a * 2); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const r = lerp(60, 470, eOut(clamp(a))); c.beginPath(); c.arc(W / 2, 900, r, 0, 6.28); c.clip(); c.translate(W / 2, 900); c.scale(1.12, 1.12); c.translate(-W / 2, -900); draw(c, t); c.restore();
  c.save(); c.globalAlpha = clamp(a * 2); const g = c.createRadialGradient(W / 2, 900, r * .55, W / 2, 900, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); c.fillStyle = g; c.beginPath(); c.arc(W / 2, 900, r, 0, 6.28); c.fill(); c.restore();
}
export function crashChart(c, t, a, k) {
  if (a <= 0) return; c.save(); c.globalAlpha = clamp(a * 2); c.translate(W / 2, 640);
  c.fillStyle = 'rgba(10,8,14,.92)'; rr(c, -440, -230, 880, 470, 30); c.fill(); c.strokeStyle = '#ff3b5c'; c.lineWidth = 4; c.stroke();
  c.textAlign = 'left'; c.font = '800 30px Mont'; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText('BTC / USD', -400, -180); c.textAlign = 'right'; c.font = '900 64px Mont'; c.fillStyle = '#ff3b5c'; c.fillText('−' + Math.round(90 * clamp(k)) + '%', 400, -170);
  c.beginPath(); const N = 60; for (let i = 0; i <= N; i++) { const u = i / N; if (u > .3 + .7 * clamp(k)) break; let y = -40 + Math.sin(i * .9) * 18 - u * 40; if (u > .55) y += (u - .55) / .45 * 300; const x = -400 + u * 800; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.strokeStyle = '#ff3b5c'; c.lineWidth = 8; c.shadowColor = '#ff3b5c'; c.shadowBlur = 20; c.stroke(); c.restore();
}
export function flashdrive(c, a, y = 1500) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(W / 2 - 120, y); c.rotate(-.2);
  c.fillStyle = '#1e1e26'; rr(c, -90, -36, 180, 72, 14); c.fill(); c.fillStyle = '#c8ccd6'; c.fillRect(90, -22, 50, 44); c.fillStyle = '#ff3b5c'; c.beginPath(); c.arc(-50, 0, 10, 0, 6.28); c.fill(); c.restore();
  c.save(); c.globalAlpha = a; c.translate(W / 2 + 170, y - 10); c.rotate(.12); c.fillStyle = '#f3ecd8'; c.fillRect(-120, -80, 240, 160); c.strokeStyle = '#2a2a30'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-90, -40 + i * 28); c.lineTo(80 - i * 20, -40 + i * 28); c.stroke(); } c.restore(); }
export function screen(c, t, a, draw, label) {
  if (a <= 0) return; c.save(); c.globalAlpha = clamp(a * 2); const k = eOut(clamp(a)); c.translate(W / 2, 900); c.scale(lerp(.6, 1, k), lerp(.6, 1, k));
  c.fillStyle = '#0b0b10'; rr(c, -470, -620, 940, 1180, 40); c.fill(); c.save(); rr(c, -440, -590, 880, 1120, 26); c.clip(); c.translate(-W / 2, -900 + 40); draw(c, t); c.restore();
  c.fillStyle = 'rgba(0,0,0,.25)'; for (let y = -590; y < 530; y += 6) c.fillRect(-440, y, 880, 2);
  c.fillStyle = '#ff3b5c'; c.beginPath(); c.arc(-380, -540, 12, 0, 6.28); c.fill(); c.font = '800 30px Mont'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(label, -355, -530); c.restore();
}
