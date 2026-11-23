"""Convert a Figma MCP get_design_context dump into a local JSX component.
Usage: python figma2jsx.py <dump.txt|json> <out.jsx> <asset-subdir> <ComponentName>
Downloads every asset to public/figma/<asset-subdir>/ and rewrites URLs."""
import json, re, sys, os, subprocess
src, out, sub, name = sys.argv[1:5]
raw = open(src, encoding='utf-8').read()
try:
    parts = json.loads(raw); code = next(p['text'] for p in parts if 'assetPathPrefix' in p.get('text','') or 'export default' in p.get('text',''))
except Exception:
    code = raw.split('=====PART=====')[0]
root = os.path.join(os.path.dirname(__file__), '..')
adir = os.path.join(root, 'public', 'figma', sub); os.makedirs(adir, exist_ok=True)
m = re.search(r'const assetPathPrefix = "([^"]+)";', code)
prefix = m.group(1) if m else None
consts = dict(re.findall(r'const (\w+) = `\$\{assetPathPrefix\}/([^`]+)`;', code))
for var, fn in consts.items():
    dest = os.path.join(adir, fn)
    if not os.path.exists(dest) or os.path.getsize(dest) == 0:
        r = subprocess.run(['curl', '-sfL', '-o', dest, prefix + '/' + fn])
        if r.returncode or os.path.getsize(dest) == 0: print('FAIL', fn)
    code = code.replace('const %s = `${assetPathPrefix}/%s`;' % (var, fn), 'const %s = "/figma/%s/%s";' % (var, sub, fn))
code = re.sub(r'const assetPathPrefix = "[^"]+";\n', '', code)
# TS -> JS
code = re.sub(r'\(\{ (\w+) \}: \{ \w+\?: string \}\)', r'({ \1 })', code)
code = re.sub(r'\(\{ ([\w, ]+) \}: \{[^}]*\}\)', r'({ \1 })', code)
# fonts
code = re.sub(r"font-\['Geist:[^']+'\]", "font-['Geist']", code)
code = re.sub(r"font-\['Inter:[^']+'\]", "font-['Inter']", code)
code = re.sub(r"font-\['Archivo[^']*'\]", "font-['Archivo']", code)
code = code.replace('export default function', 'export function ' + name + 'Raw_UNUSED_') if False else code
code = re.sub(r'export default function \w+', 'export default function ' + name, code, count=1)
open(out, 'w', encoding='utf-8').write(code)
print('ok', out, len(code), 'chars,', len(consts), 'assets')
