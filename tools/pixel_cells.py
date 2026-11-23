"""pixel_cells.py -> src/components/pixelCells.json
Precomputes where the lit pixels are in the raster pixel skies (panel + stage), so the live
twinkle doesn't have to read every image pixel at runtime (that cost ~90ms on the Setup switch).
Same rule as the old in-browser scan: 2x images, 2px squares on a 4px grid (8 source px),
a cell is lit when the pixel is brighter than the gap beside it; pick the grid phase with most hits.
Re-run after re-exporting public/figma/panel-atmosphere.webp or stage-pixels.png."""
import json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
SRCS = ['/figma/panel-atmosphere.webp', '/figma/stage-pixels.png']

def scan(path):
    im = Image.open(os.path.join(ROOT, 'public', path.lstrip('/'))).convert('RGBA')
    iw, ih = im.size
    px = im.load()
    def lum(x, y):
        r, g, b, a = px[x, y]
        return (0.3 * r + 0.59 * g + 0.11 * b) * (a / 255)
    best = []
    for ox, oy in [(0, 0), (4, 0), (0, 4), (4, 4)]:
        cells = []
        for y in range(oy, ih - 6, 8):
            for x in range(ox, iw - 6, 8):
                d = lum(x + 1, y + 1) - lum(x + 5, y + 5)
                if d > 14:
                    cells.append([x, y, round(min(1, d / 120), 2)])
        if len(cells) > len(best):
            best = cells
    return {'iw': iw, 'ih': ih, 'cells': best}

out = {s: scan(s) for s in SRCS}
dest = os.path.join(ROOT, 'src', 'components', 'pixelCells.json')
with open(dest, 'w') as f:
    json.dump(out, f, separators=(',', ':'))
print({k: len(v['cells']) for k, v in out.items()}, os.path.getsize(dest), 'bytes')
