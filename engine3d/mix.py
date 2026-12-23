"""python3 mix.py <dir> <dur> : music.mp3 + sfx events (events.json: [[t, name, gain_db, loop_dur?], ...]) -> mix.wav"""
import json, sys, subprocess, numpy as np
d, dur = sys.argv[1], float(sys.argv[2]); SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
N = int(SR * dur); out = np.zeros((N, 2), np.float32)
m = load(f'{d}/music.mp3')[:N]; m *= 10 ** (-3 / 20); out[:len(m)] += m
for ev in json.load(open(f'{d}/events.json')):
    t, name, g = ev[:3]; s = load(f'{d}/sfx/{name}.mp3') * 10 ** (g / 20)
    if len(ev) > 3:  # loop for a duration
        L = int(ev[3] * SR); reps = int(np.ceil(L / len(s))); s = np.tile(s, (reps, 1))[:L]
        fade = min(len(s), SR // 4); s[-fade:] *= np.linspace(1, 0, fade)[:, None]
    i = int(t * SR); n = min(len(s), N - i)
    if n > 0: out[i:i + n] += s[:n]
fo = int(SR * 1.2); out[-fo:] *= np.linspace(1, 0, fo)[:, None]
pk = np.abs(out).max(); out *= min(1, .95 / pk)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5', f'{d}/mix.wav'], input=out.tobytes(), check=True)
print('mix ok')
