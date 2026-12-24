"""python3 mixstory.py <dir> <music.mp3> '<events json>'  events: [[word|time, sfx, gain_db, nth, line]]"""
import json, sys, subprocess, numpy as np
d, music, evs = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); T = json.load(open(f'{d}/timeline.json')); SR = 48000; N = int(SR * T['total'])
norm = lambda s: ''.join(ch for ch in s.lower().replace('ё', 'е') if ch.isalnum())
def wt(x, n=0, line=None):
    if isinstance(x, (int, float)): return x
    if x.startswith('@'): return next(l['start'] for l in T['lines'] if l['id'] == x[1:])
    return [a for a in T['words'] if norm(a['w']) == norm(x) and (line is None or a['line'] == line)][n]['s']
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
out = np.zeros((N, 2), np.float32); v = load(f'{d}/voice.wav')[:N]; out[:len(v)] += v
m = load(music); m = np.tile(m, (int(np.ceil(N / len(m))), 1))[:N]; out += m * 10 ** (-15 / 20)
for e in evs:
    t = wt(e[0], e[3] if len(e) > 3 else 0, e[4] if len(e) > 4 else None) + (e[5] if len(e) > 5 else 0)
    s = load(f'{d}/sfx/{e[1]}.mp3') * 10 ** (e[2] / 20); i = max(0, int(t * SR)); k = min(len(s), N - i); out[i:i + k] += s[:k]
fo = int(SR * .8); out[-fo:] *= np.linspace(1, 0, fo)[:, None]; out *= min(1, .95 / np.abs(out).max())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5', f'{d}/mix.wav'], input=out.tobytes(), check=True); print('mix ok', d)
