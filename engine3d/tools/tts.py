"""python3 tts.py <dir> [voice_id] — lines.txt (id|text) -> voice/<id>.mp3 + timeline.json (word timings, 0.5s lead, 0.55s gaps)"""
import json, sys, base64, urllib.request, subprocess
d = sys.argv[1]; VOICE = sys.argv[2] if len(sys.argv) > 2 else 'tBOzkShyCcs5RXfnYx2R'
lines = [l.split('|', 1) for l in open(f'{d}/lines.txt', encoding='utf-8').read().strip().splitlines()]
words, segs, t = [], [], .5
for i, (lid, txt) in enumerate(lines):
    body = {'text': txt, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': .45, 'similarity_boost': .8, 'style': .35, 'use_speaker_boost': True},
            'previous_text': lines[i - 1][1] if i else None, 'next_text': lines[i + 1][1] if i + 1 < len(lines) else None}
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    r = json.load(urllib.request.urlopen(req, timeout=180)); open(f'{d}/voice/{lid}.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
    al = r['alignment']; ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    cur, a0 = '', 0
    for c, a, b in zip(ch, st, en):
        if c.isspace():
            if cur: words.append({'w': cur, 's': round(t + a0, 3), 'e': round(t + pe, 3), 'line': lid}); cur = ''
            continue
        if not cur: a0 = a
        cur += c; pe = b
    if cur: words.append({'w': cur, 's': round(t + a0, 3), 'e': round(t + pe, 3), 'line': lid})
    segs.append({'id': lid, 'start': round(t, 3), 'end': round(t + en[-1], 3)}); t += en[-1] + .55
json.dump({'total': round(t + 2.2, 2), 'lines': segs, 'words': words}, open(f'{d}/timeline.json', 'w'), ensure_ascii=False, indent=1)
# voice track
args = []; flt = []
for i, s in enumerate(segs): args += ['-i', f"{d}/voice/{s['id']}.mp3"]; flt.append(f"[{i}]adelay={int(s['start']*1000)}|{int(s['start']*1000)}[a{i}]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', ';'.join(flt) + ';' + ''.join(f'[a{i}]' for i in range(len(segs))) + f'amix=inputs={len(segs)}:normalize=0', f'{d}/voice.wav'], check=True)
print('total', round(t + 2.2, 2), 'words', len(words))
