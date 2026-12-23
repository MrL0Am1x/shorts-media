import json, sys, urllib.request, os
d=sys.argv[1]; os.makedirs(d, exist_ok=True)
for a in sys.argv[2:]:
    name, rest = a.split('=',1); dur, prompt = rest.split('|',1)
    body=json.dumps({'text':prompt,'duration_seconds':float(dur),'prompt_influence':0.5,'model_id':'eleven_text_to_sound_v2'}).encode()
    req=urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation',data=body,headers={'xi-api-key':'proxy-injected','Content-Type':'application/json','Accept':'audio/mpeg'})
    open(f'{d}/{name}.mp3','wb').write(urllib.request.urlopen(req,timeout=180).read()); print('ok',name)
