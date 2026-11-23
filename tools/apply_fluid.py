"""Apply fluid width swaps found at design width to a converted Figma JSX file.
Input JSON: [[nodeId, oldToken, newToken], ...] (found in the browser by measuring the page at 1280 wide:
a fixed width that equals its column parent's content width becomes w-full; fixed children that exactly
fill a flex row become proportional flex-[w_1_0] min-w-0).
Usage: python apply_fluid.py file.jsx swaps.json"""
import json, re, sys
f, j = sys.argv[1:3]
src = open(f, encoding='utf-8').read(); n = 0
for node, old, new in json.load(open(j, encoding='utf-8')):
    m = re.search(r'<[a-z]+\b(?:[^>"]|"[^"]*")*?data-node-id="%s"' % re.escape(node), src)
    if not m: print('miss', node); continue
    tag = m.group(0)
    if old not in tag: continue  # already applied
    src = src[:m.start()] + tag.replace(old, new, 1) + src[m.end():]; n += 1
open(f, 'w', encoding='utf-8').write(src); print('applied', n)
