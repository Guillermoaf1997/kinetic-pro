"""Pone al día sw.js: lista de archivos sin conexión y versión (hash del contenido).
Uso: python3 herramientas/version.py          -> actualiza sw.js
     python3 herramientas/version.py --mira   -> solo comprueba (lo usa GitHub Actions)"""
import glob, hashlib, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
F = ['index.html', 'manifest.json', 'firebase-bundle.js', 'firebase-config.js']
for p in ['css/*.css', 'js/*.js', 'data/*.js', 'fonts/*.woff2', 'icons/*.png', 'atleta/*.bin']:
    F += sorted(glob.glob(p))
F = [f.replace(os.sep, '/') for f in F if 'maskable' not in f]
h = hashlib.sha256()
for f in F:
    h.update(f.encode()); h.update(open(f, 'rb').read())
s = open('sw.js', encoding='utf-8').read()
n = re.sub(r"var V='[0-9a-f]*'", "var V='%s'" % h.hexdigest()[:8], s)
n = re.sub(r"var FILES=\[.*?\];", "var FILES=['./','" + "','".join(F) + "'];", n)
if n != s and '--mira' in sys.argv:
    sys.exit('sw.js no está al día: ejecuta python3 herramientas/version.py y vuelve a subirlo.')
open('sw.js', 'w', encoding='utf-8').write(n)
print('sw.js al día ·', re.search(r"V='(\w+)'", n).group(1), '·', len(F), 'archivos')
