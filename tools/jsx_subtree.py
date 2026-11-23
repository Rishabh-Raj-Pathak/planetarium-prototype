"""Find a JSX <div> subtree by data-node-id. Prints start/end line spans of the node and its siblings.
Usage: python jsx_subtree.py file.jsx NODEID"""
import re, sys
src = open(sys.argv[1], encoding='utf-8').read()
def span(node):
    m = re.search(r'<div\b[^>]*data-node-id="%s"' % re.escape(node), src)
    i = m.start(); depth = 0; pos = i
    tok = re.compile(r'<div\b(?:[^>"]|"[^"]*")*?(/?)>|</div>')
    for t in tok.finditer(src, i):
        if t.group(0).startswith('</'): depth -= 1
        elif t.group(1) == '/': pass
        else: depth += 1
        if depth == 0: return i, t.end()
if __name__ == '__main__':
    a, b = span(sys.argv[2])
    print(src.count('\n', 0, a) + 1, src.count('\n', 0, b) + 1)
    print('after:', repr(src[b:b+200]))

def children(node):
    a, b = span(node)
    tok = re.compile(r'<div\b(?:[^>"]|"[^"]*")*?(/?)>|</div>')
    depth = 0; out = []
    for t in tok.finditer(src, a, b):
        s = t.group(0)
        if s.startswith('</'): depth -= 1; continue
        if depth == 1:
            m = re.search(r'data-node-id="([^"]+)"(?: data-name="([^"]*)")?', s)
            out.append((m.group(1) if m else None, m.group(2) if m else None, src.count('\n', 0, t.start()) + 1))
        if t.group(1) != '/': depth += 1
    return out
