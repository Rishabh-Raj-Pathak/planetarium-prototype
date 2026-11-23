"""Keep only one subtree (by node id) as the default export of a converted Figma JSX file.
Usage: python extract_body.py file.jsx NODEID ComponentName"""
import re, sys
f, node, name = sys.argv[1:4]
src = open(f, encoding='utf-8').read()
m = re.search(r'<div\b[^>]*data-node-id="%s"' % re.escape(node), src)
i = m.start(); depth = 0
tok = re.compile(r'<div\b(?:[^>"]|"[^"]*")*?(/?)>|</div>')
for t in tok.finditer(src, i):
    s = t.group(0)
    if s.startswith('</'): depth -= 1
    elif t.group(1) != '/': depth += 1
    if depth == 0: end = t.end(); break
body = src[i:end]
head = src[:src.index('export default function')]
out = head + 'export default function %s() {\n  return (\n    ' % name + body + '\n  );\n}\n'
open(f, 'w', encoding='utf-8').write(out)
print('ok', len(out))
