"""Turn flat material pictures into the tileable textures of play/world/surfaces.js.

Run with a Python that has Pillow and numpy (on the owner's PC:
D:/AI/ComfyUI_windows_portable/python_embeded/python.exe):

    python scripts/textures/make_tileable.py --src D:/AI/pictures --sheet <dir> [name ...]

Every entry of SET names its source picture (made with FLUX.1 schnell, Apache-2.0),
the colour it should average to, and a layout:
  plain   one seamless sheet
  tiles   n x n square tiles with a thin joint, cut from random places of the sheet
  planks  staggered boards, cut from a sheet whose grain runs top to bottom
  herringbone  boards of 1 x 4 cells in a zigzag, from the same kind of sheet
The number of metres one repeat covers is `scale` in play/world/surfaces.js: keep both in step.
"""
import argparse
import os

import numpy as np
from PIL import Image, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'play', 'assets', 'textures')
MAX_BYTES = 290_000

SET = {
    # 4 x 4 carpet tiles of 0.5 m = 2 m
    'carpet_tiles': dict(src='20261222-155449-seed4100.png', size=1024, color='#a8a094', contrast=0.62, sat=0.5,
                         layout='tiles', n=4, turn=True, joint=2, joint_dark=0.80, jitter=0.03, zoom=0.36),
    # 10 boards of 0.2 m = 2 m
    'walnut_planks': dict(src='20261222-155508-seed4100.png', size=1024, color='#85603f', contrast=0.62, sat=0.8,
                          layout='planks', rows=10, zoom=0.42, joint=2, joint_dark=0.5, jitter=0.10),
    # one 4 m sheet
    'polished_concrete': dict(src='20261222-155703-seed5201.png', crop=(0.55, 0.05, 0.98, 0.98), size=1024,
                              color='#aaa69f', contrast=1.5, sat=0.6, mottle=0.035),
    # 2 x 2 slabs of 1.2 m = 2.4 m
    'cream_stone': dict(src='20261222-155547-seed4101.png', crop=(0.02, 0.02, 0.97, 0.97), size=1024,
                        color='#d9ccb4', contrast=1.15, layout='tiles', n=2, turn=True, joint=3, joint_dark=0.80,
                        jitter=0.02, zoom=0.8, mottle=0.03),
    # 4 x 4 floor panels of 0.6 m = 2.4 m
    'raised_floor': dict(src='20261222-155555-seed4100.png', size=1024, color='#b3b0aa', contrast=1.4, sat=0.5,
                         layout='tiles', n=4, turn=True, joint=3, joint_dark=0.55, jitter=0.02, zoom=0.7),
    # boards of 0.1 x 0.4 m, 16 x 16 cells = 1.6 m
    'walnut_herringbone': dict(src='20261222-155508-seed4100.png', size=1024, color='#7f5a3e', contrast=0.62, sat=0.8,
                               layout='herringbone', cells=16, n=4, zoom=0.42, joint=2, joint_dark=0.5, jitter=0.11),
    # 4 x 4 light access tiles of 0.6 m = 2.4 m, one of them a vent
    'access_floor': dict(src='20261222-155555-seed4100.png', size=1024, color='#c9c8c3', contrast=1.2, sat=0.4,
                         layout='tiles', n=4, turn=True, joint=3, joint_dark=0.55, jitter=0.015, zoom=0.7,
                         vents=((1, 2),)),
    # one 1.2 m sheet of rug, near white so a room colour can tint it
    'rug_wool': dict(src='20261222-155458-seed4101.png', size=1024, color='#dcd8d2', contrast=0.42, sat=0.2, repeat=3,
                     mottle=0.05),
    # one 1.2 m sheet, grain vertical
    'walnut_panel': dict(src='20261222-155508-seed4100.png', size=1024, color='#7b5638', contrast=0.55, sat=0.8,
                         flatten=0.25),
    # 2 x 2 ceiling tiles of 0.6 m = 1.2 m
    'acoustic_ceiling': dict(src='20261222-155720-seed5201.png', size=512, color='#e6e2d9', contrast=0.42, sat=0.3,
                             layout='tiles', n=2, turn=True, joint=6, joint_dark=0.80, jitter=0.01, zoom=0.5),
    # one 3 m sheet, near white so a wall colour can tint it
    'wall_plaster': dict(src='20261222-155735-seed5201.png', crop=(0.18, 0.3, 0.8, 0.88), size=512, color='#efece6',
                         contrast=0.7, sat=0.3, mottle=0.025),
}


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def blur(a, r):
    """Wrap-around blur, so a flattened picture keeps tiling."""
    p = int(r * 2.5)
    h, w = a.shape[:2]
    p = min(p, h, w)
    pad = np.pad(a, ((p, p), (p, p), (0, 0)), 'wrap').clip(0, 255).astype(np.uint8)
    im = Image.fromarray(pad).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, np.float32)[p:p + h, p:p + w]


def flatten(a, amount):
    """Remove the soft light gradient of the source picture (it would repeat as blotches)."""
    base = blur(a, a.shape[0] / 10)
    return a * (1 - amount + amount * a.mean((0, 1)) / np.maximum(base, 1))


def seamless(a, band=0.16):
    """Offset and blend: near the border show the picture shifted by half, which is continuous there."""
    h, w = a.shape[:2]
    for ax, n in ((1, w), (0, h)):
        t = np.minimum(np.arange(n), n - 1 - np.arange(n)) / (band * n)
        k = np.clip((t - 0.25) / 0.75, 0, 1)
        k = k * k * (3 - 2 * k)
        k = k[None, :, None] if ax == 1 else k[:, None, None]
        b = np.roll(a, n // 2, ax)
        mean = a.mean((0, 1))
        # keep the contrast where the two pictures mix (a plain mix looks washed out)
        a = mean + ((a - mean) * k + (b - mean) * (1 - k)) / np.sqrt(k * k + (1 - k) ** 2)
    return a


def mottle(size, rng):
    """Seamless cloudy noise, mean 0, about +-1."""
    f = np.zeros((size, size), np.float32)
    for cells, amp in ((3, 1.0), (6, .6), (13, .35), (29, .2)):
        g = rng.normal(size=(cells, cells)).astype(np.float32)
        g = np.tile(g, (3, 3))
        im = Image.fromarray(g).resize((size * 3, size * 3), Image.BICUBIC)
        f += amp * np.asarray(im)[size:2 * size, size:2 * size]
    return (f - f.mean()) / f.std() / 2


def tone(a, cfg):
    m = a.mean((0, 1))
    d = (a - m) * cfg.get('contrast', 1)
    grey = d.mean(2, keepdims=True)
    d = grey + (d - grey) * cfg.get('sat', 1)
    return hexrgb(cfg['color']) + d


def crop_wrap(a, y, x, h, w):
    return a[np.arange(y, y + h) % a.shape[0]][:, np.arange(x, x + w) % a.shape[1]]


def resize(a, w, h):
    return np.asarray(Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS), np.float32)


def lay_tiles(a, cfg, rng):
    S, n = cfg['size'], cfg['n']
    t, src = S // n, int(S // n / cfg['zoom'])
    out = np.zeros((S, S, 3), np.float32)
    j = cfg['joint']
    for r in range(n):
        for c in range(n):
            p = resize(crop_wrap(a, rng.integers(a.shape[0]), rng.integers(a.shape[1]), src, src), t, t)
            if cfg.get('turn') and (r + c) % 2:
                p = np.rot90(p)
            p = p * (1 + rng.uniform(-1, 1) * cfg['jitter'])
            e = np.minimum(np.arange(t), t - 1 - np.arange(t))
            e = np.minimum(e[None, :], e[:, None])
            k = np.clip((e + 0.5) / j, 0, 1)[..., None]
            out[r * t:(r + 1) * t, c * t:(c + 1) * t] = p * (cfg['joint_dark'] + (1 - cfg['joint_dark']) * k)
    return out


def lay_planks(a, cfg, rng):
    S, rows = cfg['size'], cfg['rows']
    a = np.rot90(a)                     # grain along x
    edges = np.linspace(0, S, rows + 1).astype(int)
    out = np.zeros((S, S, 3), np.float32)
    j = cfg['joint']
    for r in range(rows):
        h = edges[r + 1] - edges[r]
        start = int((r * 0.382 % 1) * S)
        cut = int(S * rng.uniform(.42, .58))
        for x0, w in ((start, cut), (start + cut, S - cut)):
            src = crop_wrap(a, rng.integers(a.shape[0]), rng.integers(a.shape[1]),
                            int(h / cfg['zoom']), min(a.shape[1], int(w / cfg['zoom'] / 1.6)))
            p = resize(src, w, h) * (1 + rng.uniform(-1, 1) * cfg['jitter'])
            ex = np.minimum(np.arange(w), w - 1 - np.arange(w))[None, :]
            ey = np.minimum(np.arange(h), h - 1 - np.arange(h))[:, None]
            k = np.clip((np.minimum(ex, ey) + 0.5) / j, 0, 1)[..., None]
            out[edges[r]:edges[r + 1], np.arange(x0, x0 + w) % S] = p * (cfg['joint_dark'] + (1 - cfg['joint_dark']) * k)
    return out


def lay_herringbone(a, cfg, rng):
    S, N, n = cfg['size'], cfg['cells'], cfg['n']
    c, L, j = S // N, S // N * n, cfg['joint']
    a = np.rot90(a)                     # grain along x
    out = np.zeros((S, S, 3), np.float32)
    ex, ey = np.minimum(np.arange(L), L - 1 - np.arange(L))[None, :], np.minimum(np.arange(c), c - 1 - np.arange(c))[:, None]
    k = np.clip((np.minimum(ex, ey) + 0.5) / j, 0, 1)[..., None]
    for y in range(N):
        for x in range(N):
            d = (x - y) % (2 * n)       # 0: a lying board starts here; 2n - 1: a standing one
            if d not in (0, 2 * n - 1):
                continue
            src = crop_wrap(a, rng.integers(a.shape[0]), rng.integers(a.shape[1]), int(c / cfg['zoom']), int(L / cfg['zoom'] / 1.6))
            p = resize(src, L, c) * (1 + rng.uniform(-1, 1) * cfg['jitter'])
            p = p * (cfg['joint_dark'] + (1 - cfg['joint_dark']) * k)
            if d:
                p = np.rot90(p) * 0.96  # the two directions catch the light differently
            h, w = p.shape[:2]
            out[np.ix_(np.arange(y * c, y * c + h) % S, np.arange(x * c, x * c + w) % S)] = p
    return out


def cut_vents(a, cfg):
    t = cfg['size'] // cfg['n']
    yy, xx = np.mgrid[0:t, 0:t]
    m = t // 7
    inside = (xx > m) & (xx < t - m) & (yy > m) & (yy < t - m)
    step = 10
    hole = inside & (((xx % step) - step / 2) ** 2 + ((yy % step) - step / 2) ** 2 < 9.5)
    for r, c in cfg['vents']:
        p = a[r * t:(r + 1) * t, c * t:(c + 1) * t]
        p[inside] *= 0.93
        p[hole] *= 0.38
    return a


def build(name, cfg, srcdir):
    rng = np.random.default_rng(sum(map(ord, name)))
    im = Image.open(os.path.join(srcdir, cfg['src'])).convert('RGB')
    if 'crop' in cfg:
        l, t, r, b = cfg['crop']
        im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
        side = min(im.size)
        im = im.crop((0, 0, side, side)).resize((1024, 1024), Image.LANCZOS)
    a = np.asarray(im, np.float32)
    a = tone(seamless(flatten(a, cfg.get('flatten', 0.9))), cfg)
    S = cfg['size']
    layout = cfg.get('layout', 'plain')
    a = {'plain': lambda: resize(a, S, S), 'tiles': lambda: lay_tiles(a, cfg, rng),
         'planks': lambda: lay_planks(a, cfg, rng), 'herringbone': lambda: lay_herringbone(a, cfg, rng)}[layout]()
    if cfg.get('repeat'):               # finer grain: the sheet several times in one picture
        k = cfg['repeat']
        cell = resize(a, S // k + 1, S // k + 1)
        a = np.tile(cell, (k, k, 1))
        a = resize(a, S, S)
    if cfg.get('vents'):
        a = cut_vents(a, cfg)
    if cfg.get('mottle'):
        a = a * (1 + cfg['mottle'] * mottle(S, rng)[..., None])
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('names', nargs='*')
    ap.add_argument('--src', required=True, help='folder with the source pictures')
    ap.add_argument('--sheet', help='folder for a 3 x 3 repeat of each texture, to look for seams')
    o = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    for name in o.names or SET:
        im = build(name, SET[name], o.src)
        path = os.path.join(OUT, name + '.jpg')
        for q in range(88, 40, -4):
            im.save(path, quality=q, optimize=True, progressive=True)
            if os.path.getsize(path) <= MAX_BYTES:
                break
        print(f'{name}.jpg {im.width}px q{q} {os.path.getsize(path) // 1024} KB')
        if o.sheet:
            s = Image.new('RGB', (im.width * 3, im.height * 3))
            for i in range(9):
                s.paste(im, (i % 3 * im.width, i // 3 * im.height))
            s.resize((900, 900), Image.LANCZOS).save(os.path.join(o.sheet, name + '_3x3.jpg'), quality=90)


if __name__ == '__main__':
    main()
