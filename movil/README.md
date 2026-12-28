# Kinetic Pro para Android

App de Android de Kinetic Pro (Capacitor), solo para uso personal, no para Google Play.

- **Descarga directa desde el móvil:** https://github.com/Guillermoaf1997/kinetic-pro/releases/latest/download/kinetic-pro.apk
- La web de la raíz va dentro de la app, así que abre al instante y funciona sin conexión, cámara incluida.
- GitHub compila el APK solo en cada cambio de `main` (pestaña **Actions → Android**). La app avisa cuando hay versión nueva. El número visible sale de la compilación: la 4 es la 3.0, la 5 la 3.1.
- `preparar_www.py` copia la web a `www/` antes de compilar.

## Parte nativa (`android/app/src/main/java/com/guillermo/kineticpro/`)

| Archivo | Qué hace |
|---|---|
| `Hablador.java`, `VozPlugin.java` | Voz de Android en español. Baja la música mientras habla y la devuelve al acabar la última frase. |
| `Descanso.java`, `DescansoReceiver.java` | Cuenta atrás en la notificación y alarma exacta de fin de descanso, con la app cerrada o el móvil bloqueado. |
| `VozServicio.java` | Dice «¡Vamos!» y la serie que toca cuando la app no está en pantalla. |
| `Recordatorio.java` | Aviso de los días de entreno con lo que toca. Se vuelve a programar al reiniciar el móvil o actualizar la app. |
| `SemanaWidget.java` | Widget: qué toca hoy, la semana, la racha y el Índice Kinetic. |
| `NativoPlugin.java` | Puente con la web: vibración, avisos, widget, compartir y giro de pantalla con la cámara. |

Enlaces internos (icono, widget y notificación): `kinetic://hoy`, `kinetic://rapido`, `kinetic://camara`, `kinetic://sesion`, `kinetic://salta`.

En móviles Xiaomi, si el aviso del descanso no llega con la pantalla apagada: Ajustes → Aplicaciones → Kinetic Pro → activa **Inicio automático** y pon el ahorro de batería en **Sin restricciones**.

## Firma (una sola vez)

El APK se firma siempre con la misma clave (`android/kinetic.keystore`), así cada versión nueva se instala encima de la anterior sin perder nada.
La clave está cifrada con una contraseña larga que **no** está en el repositorio. Para que GitHub publique el APK hay que guardarla como secreto:

1. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
2. Nombre: `KINETIC_KEYSTORE_PASS` · Valor: la contraseña.
3. **Actions → Android → Run workflow** (o cualquier cambio en el repositorio).

Sin el secreto, el APK se compila igualmente para comprobar que todo funciona, pero no se publica.

### Sacar la clave del repositorio (opcional)

La clave está en un repositorio público, cifrada. Si prefieres no tenerla ahí:

1. En tu ordenador, dentro del repositorio: `base64 -w0 movil/android/kinetic.keystore`
2. Guarda el resultado como secreto `KINETIC_KEYSTORE_B64` (mismo sitio que la contraseña).
3. Lanza **Actions → Android → Run workflow**. Si publica el APK, ya puedes borrar `movil/android/kinetic.keystore`. Guarda antes una copia: sin esa clave no se puede actualizar la app instalada.
