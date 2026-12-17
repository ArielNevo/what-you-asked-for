"""From the original logo artwork: transparent full logo, the word alone, and the letters of each tile. Also the round stills for the map."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
R = Path(__file__).resolve().parents[1]; D = R / "site/docs/media/img"
im = np.asarray(Image.open(R / "film/public/brand/ariel-nevo-logo.png").convert("RGB")).astype(float)
bg = np.median(im[:60, :60].reshape(-1, 3), axis=0); H, W = im.shape[:2]; k = W / 1254
a = np.clip((np.abs(im - bg).max(axis=2) - 10) / 60, 0, 1)
for x, y, w, h in ((655, 781, 265, 214), (920, 781, 247, 214)):  # white letters inside dark tiles stay opaque
    a[int((y + 14) * k):int((y + h - 14) * k), int((x + 14) * k):int((x + w - 14) * k)] = 1
A = a[..., None]; rgb = np.clip(np.where(A > .02, (im - bg * (1 - A)) / np.maximum(A, .02), im), 0, 255)
out = Image.fromarray(np.dstack([rgb, a * 255]).astype("uint8"), "RGBA")
cut = lambda p, *b: p.crop(tuple(int(v * k) for v in b))
def save(p, w, name): p.resize((w, round(w * p.height / p.width)), Image.LANCZOS).save(D / name, quality=92)
save(cut(out, 84, 190, 1170, 1092), 720, "logo.webp"); save(cut(out, 84, 690, 1170, 1040), 560, "logo-word.webp")
# letters only: distance from the tile's own colour, towards the letter's colour
for i, (x, w, letter) in enumerate(((86, 274, (0, 23, 56)), (360, 290, (0, 23, 56)), (655, 265, (255, 255, 255)), (920, 249, (255, 255, 255))), 1):
    box = im[int(812 * k):int(972 * k), int((x + 12) * k):int((x + w - 12) * k)]
    tile = np.median(box.reshape(-1, 3), axis=0); to = np.array(letter, float) - tile
    al = np.clip(((box - tile) @ to) / (to @ to), 0, 1); al = np.clip((al - .12) / .76, 0, 1)
    ys, xs = np.where(al > .3); s = np.dstack([np.full_like(box, 0) + letter, al * 255]).astype("uint8")
    p = Image.fromarray(s, "RGBA").crop((xs.min() - 2, 0, xs.max() + 3, s.shape[0])); p.resize((round(p.width * 120 / p.height), 120), Image.LANCZOS).save(D / f"tile-{i}.webp", quality=92)
    print(i, "#%02X%02X%02X" % tuple(int(v) for v in tile), p.size)
# round stills: film, centre x, centre y, size (parts of the frame height)
for n, cx, cy, s in ((1, .36, .62, .74), (2, .5, .46, .8), (3, .74, .42, .78), (4, .64, .5, .74), (5, .2, .46, .86), (6, .52, .5, .98), (7, .4, .36, .74)):
    p = Image.open(D / f"poster-{n}.webp").convert("RGB"); q = round(p.height * s); x = min(max(round(p.width * cx - q / 2), 0), p.width - q); y = min(max(round(p.height * cy - q / 2), 0), p.height - q)
    p.crop((x, y, x + q, y + q)).resize((420, 420), Image.LANCZOS).save(D / f"node-{n}.webp", quality=80)
if len(sys.argv) > 1:
    t = Image.new("RGB", (2940, 600), "#A6D2F4")
    for n in range(1, 8): t.paste(Image.open(D / f"node-{n}.webp"), ((n - 1) * 420, 0))
    for i in range(1, 5): l = Image.open(D / f"tile-{i}.webp"); t.paste(("#A6D2F4", "#ACEACF", "#006B62", "#C67440")[i - 1], ((i - 1) * 420, 430, i * 420, 600)); t.paste(l, ((i - 1) * 420 + 60, 450), l)
    t.save(sys.argv[1])
