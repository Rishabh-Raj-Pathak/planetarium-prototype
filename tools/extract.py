"""extract.py <file.jsx> <node-id> [replacement]  -> prints the balanced <div> block; with replacement, rewrites file."""
import sys, re
f, nid = sys.argv[1], sys.argv[2]
s = open(f, encoding='utf-8').read()
i = s.find('data-node-id="%s"' % nid); assert i >= 0, 'not found'
start = s.rfind('<div', 0, i)
depth, j = 0, start
for m in re.finditer(r'<div\b[^>]*?(/?)>|</div>', s[start:]):
    tok = m.group(0)
    if tok.startswith('</'): depth -= 1
    elif m.group(1) == '/': pass
    else: depth += 1
    if depth == 0: j = start + m.end(); break
block = s[start:j]
if len(sys.argv) > 3:
    open(f, 'w', encoding='utf-8').write(s[:start] + sys.argv[3] + s[j:])
    print('replaced', len(block), 'chars')
else:
    print(block)
