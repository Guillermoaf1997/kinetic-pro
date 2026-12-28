"""Copia la web de Kinetic Pro (la raíz del repositorio) a www/ para la app de Android.
Quita el service worker y el manifiesto, que en la app no hacen falta, y añade el puente de Capacitor."""
import os, re, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
W = 'www'
shutil.rmtree(W, ignore_errors=True); os.makedirs(W)
for f in ['index.html', 'firebase-bundle.js', 'firebase-config.js']:
    shutil.copy('../' + f, W + '/' + f)
for d in ['css', 'js', 'data', 'fonts', 'icons', 'ia']:
    shutil.copytree('../' + d, W + '/' + d)
shutil.copy('node_modules/@capacitor/core/dist/capacitor.js', W + '/capacitor.js')
s = open(W + '/index.html', encoding='utf-8').read()
s = re.sub(r"if\('serviceWorker' in navigator[^\n]*\n", '', s, count=1)
s = s.replace('<link rel="manifest" href="manifest.json">\n', '')
s = s.replace('<script src="firebase-bundle.js"></script>', '<script src="capacitor.js"></script>\n<script src="firebase-bundle.js"></script>', 1)
assert 'capacitor.js' in s and "serviceWorker' in navigator" not in s and 'manifest.json' not in s
open(W + '/index.html', 'w', encoding='utf-8').write(s)
print('www listo')
