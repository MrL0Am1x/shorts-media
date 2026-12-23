// node cap.cjs <scene> <out.mp4> [t1 t2 ... for probe pngs]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const [S, out, ...probe] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); }); pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.goto(`http://127.0.0.1:8123/index.html?s=${S}`); await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });
  if (probe.length) { fs.mkdirSync(out, { recursive: true });
    for (const t of probe) { const d = await pg.evaluate(t => window.renderAt(+t), t); fs.writeFileSync(`${out}/t_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
    await b.close(); return; }
  const dur = await pg.evaluate(() => window.DUR), N = Math.round(dur * 30), st = Date.now();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) { const d = await pg.evaluate(t => window.renderAt(t), f / 30);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`${f}/${N} ${((Date.now() - st) / 1000) | 0}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', N);
})();
