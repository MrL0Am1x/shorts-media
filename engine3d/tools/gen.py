"""python3 gen.py jobs.json — local DreamShaper XL Turbo (CPU). jobs: {style, neg, w, h, steps, cfg, jobs:[{out,prompt,seed}]}"""
import json, sys, time, torch
from diffusers import AutoPipelineForText2Image, DPMSolverMultistepScheduler
cfg = json.load(open(sys.argv[1])); torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained('/home/user/models/dsxl', torch_dtype=torch.bfloat16, variant='fp16', use_safetensors=True)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type='sde-dpmsolver++')
pipe.set_progress_bar_config(disable=True)
for j in cfg['jobs']:
    t = time.time(); g = torch.Generator().manual_seed(j.get('seed', 1))
    im = pipe(prompt=j['prompt'] + ', ' + cfg['style'], negative_prompt=cfg['neg'], width=cfg.get('w', 768), height=cfg.get('h', 1344),
              num_inference_steps=cfg.get('steps', 7), guidance_scale=cfg.get('cfg', 2.0), generator=g).images[0]
    im.save(j['out']); print('ok', j['out'], round(time.time() - t), 's', flush=True)
