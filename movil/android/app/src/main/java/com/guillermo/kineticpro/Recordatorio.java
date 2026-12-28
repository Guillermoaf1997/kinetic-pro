package com.guillermo.kineticpro;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Avisos de los días de entreno. La app deja apuntados los próximos (qué toca y a qué hora) y esta clase los muestra aunque esté cerrada.
 * Android borra las alarmas al reiniciar el móvil o al actualizar la app: por eso la lista se guarda y se vuelve a programar.
 */
public class Recordatorio extends BroadcastReceiver {
    static final String AVISO = "com.guillermo.kineticpro.AVISO";
    private static final String CANAL = "plan", CLAVE = "recordatorios";
    private static final int MAX = 14, CODIGO = 700, ID = 21;

    static void canal(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel n = new NotificationChannel(CANAL, "Días de entreno", NotificationManager.IMPORTANCE_DEFAULT);
        n.setShowBadge(false);
        avisos(c).createNotificationChannel(n);
    }

    private static NotificationManager avisos(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    /** lista: [{t: milisegundos, titulo, texto}] */
    static void guarda(Context c, String lista) {
        Descanso.datos(c).edit().putString(CLAVE, lista).apply();
        programa(c);
    }

    private static PendingIntent intento(Context c, int i, JSONObject o, int modo) {
        Intent x = new Intent(c, Recordatorio.class).setAction(AVISO);
        if (o != null) x.putExtra("titulo", o.optString("titulo")).putExtra("texto", o.optString("texto"));
        return PendingIntent.getBroadcast(c, CODIGO + i, x, modo | PendingIntent.FLAG_IMMUTABLE);
    }

    static void programa(Context c) {
        AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (m == null) return;
        for (int i = 0; i < MAX; i++) {
            PendingIntent v = intento(c, i, null, PendingIntent.FLAG_NO_CREATE);
            if (v != null) { m.cancel(v); v.cancel(); }
        }
        try {
            JSONArray l = new JSONArray(Descanso.datos(c).getString(CLAVE, "[]"));
            long ahora = System.currentTimeMillis();
            for (int i = 0, n = 0; i < l.length() && n < MAX; i++) {
                JSONObject o = l.optJSONObject(i);
                if (o == null || o.optLong("t") <= ahora) continue;
                /* No hace falta que sea al segundo: así Android lo agrupa y gasta menos batería */
                m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.optLong("t"), intento(c, n++, o, PendingIntent.FLAG_UPDATE_CURRENT));
            }
        } catch (JSONException e) { /* lista dañada: no se avisa */ }
    }

    static Notification nota(Context c, String titulo, String texto) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_aviso).setColor(0xFFEB4332).setContentTitle(titulo).setContentText(texto)
                .setStyle(new Notification.BigTextStyle().bigText(texto)).setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(Descanso.abre(c, "hoy", 5));
        if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(12 * 60 * 60 * 1000L);
        return b.build();
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (!AVISO.equals(i.getAction())) { programa(c); return; }   // reinicio, actualización o cambio de hora
        if (Descanso.visible || !Descanso.permitidos(c)) return;
        canal(c);
        String t = i.getStringExtra("titulo"), x = i.getStringExtra("texto");
        if (t == null || t.isEmpty()) return;
        avisos(c).notify(ID, nota(c, t, x == null ? "" : x));
    }

    static void quita(Context c) { avisos(c).cancel(ID); }
}
