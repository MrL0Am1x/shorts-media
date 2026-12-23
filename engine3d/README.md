# engine3d — 3D-истории под музыку (three.js r160, рендер через Playwright)
- `python3 -m http.server 8123 --bind 127.0.0.1` в этой папке, затем `node cap.cjs <сцена> <out.mp4>` (или `node cap.cjs <сцена> <папка> t1 t2…` для пробных кадров).
- `python3 sfx.py <сцена>/sfx name=dur|prompt …` — звуки ElevenLabs; музыка — POST /v1/music.
- `python3 mix.py <сцена> <длительность>` — музыка + events.json → mix.wav.
- Персонажи: `manshuk/chars.js` (процедурные солдаты, позы бега/пулемётчика/павшего).
