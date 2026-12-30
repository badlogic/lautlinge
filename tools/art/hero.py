"""Cuts a hero's two sheets into the game's pictures: python tools/art/hero.py <id>   (needs pillow with AVIF, numpy, scipy)
art/heroes/<id>-walk.png: 4x3, front / side (facing right) / back, each stride, pass, stride, pass.
art/heroes/<id>-poses.png: 2x2, throwing from behind, cheering, slimed, sitting (side, facing right).
Both on flat magenta, or on flat green (#00FF00) for clothes in pink or purple. Writes assets/img/<id>_*.avif. Then add the id to HEROES in src/js/01-content.js."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, label

def key(im, slime=False):
    if im.mode == "RGBA" and np.asarray(im)[..., 3].min() == 0: return im
    a = np.asarray(im.convert("RGB")).astype(float)
    if a[2, 2, 1] > 180 and a[2, 2, 0] < 90:  # the green one: nothing on the figure is green
        m = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); alpha = np.clip(1 - (m - 25) / 170, 0, 1); alpha[m > 170] = 0
        a[..., 1] = np.where(m > 0, np.maximum(a[..., 0], a[..., 2]), a[..., 1]); return Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8))
    dist = abs(a[..., 0] - 255) + a[..., 1] + abs(a[..., 2] - 255)
    bg = dist < 90; lab, _ = label(bg); size = np.bincount(lab.ravel()); mean = np.bincount(lab.ravel(), dist.ravel()) / size
    bg &= (size[lab] > 300) | ((mean[lab] < 45) & (size[lab] > 12))
    edge = binary_dilation(bg, iterations=3) & ~bg; m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    if not slime: edge |= ~bg & (m > 45)  # nothing on a hero is purple but the slime
    alpha = np.where(bg, 0, 1.0); alpha = np.where(edge, np.clip(1 - (m - 40) / 170, 0, 1), alpha)
    for c in (0, 2): a[..., c] = np.where(edge, np.minimum(a[..., c], a[..., 1] + 30), a[..., c])
    return Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8))

def cells(im, cols, rows):
    W, H = im.size
    for k in range(cols * rows):
        c = im.crop((k % cols * W // cols, k // cols * H // rows, (k % cols + 1) * W // cols, (k // cols + 1) * H // rows))
        a = np.asarray(c).copy(); lab, _ = label(a[..., 3] > 40); size = np.bincount(lab.ravel()); size[0] = 0
        edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); stray = [e for e in edge if e and size[e] < size.max() * .05]  # a neighbour's tip
        a[..., 3] = np.where((lab > 0) & ((size[lab] < 60) | np.isin(lab, stray)), 0, a[..., 3]); c = Image.fromarray(a)
        yield c, c.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()

def put(name, im): im.save(f"assets/img/{who}_{name}.avif", quality=52, speed=2)

who = sys.argv[1]; W, H = 170, 230
if who == "--letter":  # python tools/art/hero.py --letter h: one letter creature, art/<x>.png
    c = key(Image.open(f"art/{sys.argv[2]}.png")); c = c.crop(c.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()); c.thumbnail((340, 340), Image.LANCZOS)
    c.save(f"assets/img/{sys.argv[2]}.avif", quality=52, speed=2); raise SystemExit
frames = list(cells(key(Image.open(f"art/heroes/{who}-walk.png")), 4, 3))
scale = 216 / np.median([b[3] - b[1] for _, b in frames])  # every hero as tall as Fabian
for k, (c, b) in enumerate(frames):
    if k in (3, 11): continue  # the second pass of front and back is the first one again
    a = np.asarray(c)[..., 3]; row = k // 4
    # centred on the body, not the hair: a bun or a tail must not shift him
    band = a[b[1] + int((b[3] - b[1]) * .50):b[1] + int((b[3] - b[1]) * .66)]; xs = np.where(band.max(0) > 40)[0]; cx = (xs.min() + xs.max()) / 2
    f = c.resize((round(c.width * scale), round(c.height * scale)), Image.LANCZOS); o = Image.new("RGBA", (W, H))
    o.paste(f.crop((0, 0, f.width, round(b[3] * scale))), (round(W / 2 - cx * scale), H - round(b[3] * scale))); put(f"w{row}{k % 4}", o)
poses = Image.open(f"art/heroes/{who}-poses.png"); clean, slimy = list(cells(key(poses), 2, 2)), list(cells(key(poses, True), 2, 2))
for name, size, (c, b) in zip(["back", "cheer", "slimed", "sit"], [300, 300, 300, 190], [clean[0], clean[1], slimy[2], clean[3]]):
    c = c.crop(b); c.thumbnail((size, size), Image.LANCZOS); put(name, c)
