"""Cut a painted portrait out of its background and save it for the game.

Usage (ComfyUI must be running on 127.0.0.1:8188; run with ComfyUI's Python,
which has Pillow and numpy):

    D:/AI/ComfyUI_windows_portable/python_embeded/python.exe \
        scripts/portraits/cutout.py <picture.png> <id> [--height 768]

Writes play/assets/portraits/<id>.webp: transparent background, trimmed to
the figure, the bottom edge kept flat so the bust can stand on the dialogue
card. The mask comes from ComfyUI's RemoveBackground node with BiRefNet (MIT).
"""
import json, os, shutil, sys, time, urllib.request, uuid
import numpy as np
from PIL import Image

API = 'http://127.0.0.1:8188'
COMFY = r'D:\AI\ComfyUI_windows_portable\ComfyUI'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'play', 'assets', 'portraits')


def post(path, body):
    req = urllib.request.Request(API + path, json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=30))


def mask_for(src):
    name = f'portrait_{uuid.uuid4().hex[:8]}.png'
    shutil.copy(src, os.path.join(COMFY, 'input', name))
    wf = {
        '1': {'class_type': 'LoadImage', 'inputs': {'image': name}},
        '2': {'class_type': 'LoadBackgroundRemovalModel', 'inputs': {'bg_removal_name': 'birefnet.safetensors'}},
        '3': {'class_type': 'RemoveBackground', 'inputs': {'bg_removal_model': ['2', 0], 'image': ['1', 0], 'resolution': 1024}},
        '4': {'class_type': 'MaskToImage', 'inputs': {'mask': ['3', 0]}},
        '5': {'class_type': 'SaveImage', 'inputs': {'images': ['4', 0], 'filename_prefix': 'portrait_mask'}},
    }
    pid = post('/prompt', {'prompt': wf})['prompt_id']
    for _ in range(180):
        time.sleep(1)
        h = json.load(urllib.request.urlopen(f'{API}/history/{pid}', timeout=30))
        if pid in h:
            st = h[pid].get('status', {})
            if st.get('status_str') == 'error':
                raise RuntimeError(json.dumps(st)[:800])
            img = h[pid]['outputs']['5']['images'][0]
            path = os.path.join(COMFY, 'output', img.get('subfolder', ''), img['filename'])
            m = Image.open(path).convert('L')
            os.remove(os.path.join(COMFY, 'input', name))
            return m
    raise TimeoutError('ComfyUI did not finish')


def main():
    src, cid = sys.argv[1], sys.argv[2]
    height = int(sys.argv[sys.argv.index('--height') + 1]) if '--height' in sys.argv else 768
    im = Image.open(src).convert('RGB')
    m = mask_for(src).resize(im.size, Image.LANCZOS)
    a = np.asarray(m).astype(np.float32) / 255.0
    a = np.clip((a - 0.04) / 0.92, 0, 1)          # drop the faint haze, keep soft hair edges
    ys, xs = np.where(a > 0.05)
    x0, x1, y0 = max(xs.min() - 6, 0), min(xs.max() + 7, im.width), max(ys.min() - 6, 0)
    y1 = min(ys.max() + 1, im.height)
    rgba = np.dstack([np.asarray(im), (a * 255).astype(np.uint8)])[y0:y1, x0:x1]
    out = Image.fromarray(rgba, 'RGBA')
    w = round(out.width * height / out.height)
    out = out.resize((w, height), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    dst = os.path.abspath(os.path.join(OUT, f'{cid}.webp'))
    out.save(dst, 'WEBP', quality=88, method=6)
    print(dst, out.size, os.path.getsize(dst), 'bytes', 'touches bottom:', bool(ys.max() >= im.height - 3))


if __name__ == '__main__':
    main()
