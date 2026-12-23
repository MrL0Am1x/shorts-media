"""python3 depth.py img1.png ... -> img1_depth.png (Depth Anything small)"""
import sys, numpy as np
from transformers import pipeline
from PIL import Image
p = pipeline('depth-estimation', model='/home/user/models/depth', device='cpu')
for f in sys.argv[1:]:
    d = np.array(p(Image.open(f).convert('RGB'))['depth'], dtype=np.float32); d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    Image.fromarray((d * 255).astype(np.uint8)).resize(Image.open(f).size).save(f.replace('.png', '_depth.png')); print('depth', f)
