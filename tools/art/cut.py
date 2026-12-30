"""Cuts a sheet in art/ into the game's pictures: python tools/art/cut.py <sheet> <cols>x<rows> name:size name:size ...
("-" skips a cell). Magenta or green background, as hero.py says. Backgrounds: python tools/art/cut.py --bg <sheet> <name>"""
import sys, re, types
from PIL import Image
src = open("tools/art/hero.py").read(); m = types.ModuleType("k"); exec(src[:src.index("def put(")], m.__dict__)
if sys.argv[1] == "--bg":
    Image.open(f"art/{sys.argv[2]}.png").convert("RGB").resize((1280, 720), Image.LANCZOS).save(f"assets/img/{sys.argv[3]}.avif", quality=50, speed=2); raise SystemExit
cols, rows = map(int, sys.argv[2].split("x"))
for spec, (c, b) in zip(sys.argv[3:], m.cells(m.key(Image.open(f"art/{sys.argv[1]}.png"), True), cols, rows)):
    name, _, size = spec.partition(":")
    if name == "-": continue
    c = c.crop(b); c.thumbnail((int(size), int(size)), Image.LANCZOS); c.save(f"assets/img/{name}.avif", quality=52, speed=2); print(name, c.size, end="  ")
