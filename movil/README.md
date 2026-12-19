# Kinetic Pro para Android

App de Android de Kinetic Pro (Capacitor), solo para uso personal, no para Google Play.

- **Descarga directa desde el móvil:** https://github.com/Guillermoaf1997/kinetic-pro/releases/latest/download/kinetic-pro.apk
- La voz guía usa el motor de voz de Android y **baja tu música mientras habla** (plugin propio `VozPlugin.java`).
- La pantalla se queda encendida durante el entreno y el botón atrás cierra ventanas, sale de la sesión o vuelve a Hoy.
- GitHub compila el APK solo en cada cambio (pestaña **Actions → Android**).
- `preparar_www.py` copia la web de la raíz del repositorio a `www/` antes de compilar.

## Firma (una sola vez)

El APK se firma siempre con la misma clave (`android/kinetic.keystore`), así cada versión nueva se instala encima de la anterior sin perder nada.
La clave está cifrada con una contraseña larga que **no** está en el repositorio. Para que GitHub publique el APK hay que guardarla como secreto:

1. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
2. Nombre: `KINETIC_KEYSTORE_PASS` · Valor: la contraseña.
3. **Actions → Android → Run workflow** (o cualquier cambio en el repositorio).

Sin el secreto, el APK se compila igualmente para comprobar que todo funciona, pero no se publica.
