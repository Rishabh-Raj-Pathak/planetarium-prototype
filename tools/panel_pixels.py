# Converts public/figma/panel-pixels.svg (Figma 3155:53344 pixel pattern, ~4000 2px squares)
# into src/components/panelPixels.json so the panel can draw it on a canvas at device resolution
# (crisp, one cheap draw) instead of rasterising a 4000-subpath SVG on the GPU.
import json, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'public/figma/panel-pixels.svg').read_text()
group = float(re.search(r'<g[^>]*opacity="([\d.]+)"', s).group(1))
pal, px = [], []
for m in re.finditer(r'<path ([^>]*)/?>', s):
    a = m.group(1)
    fill = re.search(r'fill="(#[0-9A-Fa-f]{6})"', a).group(1)
    op = float(re.search(r'fill-opacity="([\d.]+)"', a).group(1))
    pal.append([fill, round(op * group, 4)])
    for x, y in re.findall(r'M(-?[\d.]+) (-?[\d.]+)H', re.search(r'(?:^|\s)d="([^"]*)"', a).group(1)):
        px.append([int(float(x)), int(float(y)), len(pal) - 1])
w, h = [int(float(v)) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s).groups()]
(root / 'src/components/panelPixels.json').write_text(json.dumps({'w': w, 'h': h, 'size': 2, 'palette': pal, 'px': px}, separators=(',', ':')))
print(len(px), 'pixels', pal)
