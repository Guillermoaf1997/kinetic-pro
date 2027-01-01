package com.guillermo.kineticpro;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.widget.RemoteViews;

/**
 * El descanso fuera de la app: cuenta atrás en la notificación y aviso exacto al terminar, aunque el móvil esté bloqueado.
 * Con la app en pantalla no hace nada: ahí avisa ella misma con la campana y la voz.
 */
final class Descanso {
    static final int ID_CUENTA = 11, ID_FIN = 12;
    private static final String CANAL_CUENTA = "cuenta", CANAL_FIN = "fin";
    static final long[] PATRON = {0, 200, 100, 200, 100, 400};
    /** Lo pone NativoPlugin: true entre onStart y onStop de la pantalla */
    static volatile boolean visible = false;

    private Descanso() {}

    static SharedPreferences datos(Context c) { return c.getSharedPreferences("nativo", Context.MODE_PRIVATE); }
    private static NotificationManager avisos(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }

    static boolean permitidos(Context c) { return avisos(c).areNotificationsEnabled(); }

    static void canales(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel a = new NotificationChannel(CANAL_CUENTA, "Cuenta atrás del descanso", NotificationManager.IMPORTANCE_LOW);
        a.setShowBadge(false);
        a.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        NotificationChannel b = new NotificationChannel(CANAL_FIN, "Fin del descanso", NotificationManager.IMPORTANCE_HIGH);
        b.setShowBadge(false);
        b.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        b.enableVibration(true);
        b.setVibrationPattern(PATRON);
        /* Suena por donde suena la música (auriculares incluidos) y la baja un momento */
        b.setSound(sonido(c), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        avisos(c).createNotificationChannel(a);
        avisos(c).createNotificationChannel(b);
    }

    private static Uri sonido(Context c) { return Uri.parse("android.resource://" + c.getPackageName() + "/" + R.raw.campana); }

    /* ---------- Lo que pide la app ---------- */
    static void programa(Context c, long fin, long total, String texto, String finTitulo, String finTexto, String voz) {
        datos(c).edit().putLong("fin", fin).putLong("total", total).putString("texto", texto).putString("finTitulo", finTitulo)
                .putString("finTexto", finTexto).putString("voz", voz).putBoolean("movido", false).apply();
        alarma(c, fin);
        if (!visible) muestra(c);
    }

    static void cancela(Context c) {
        datos(c).edit().putLong("fin", 0).putBoolean("movido", false).apply();
        alarmas(c).cancel(intentFin(c, 0));
        oculta(c);
    }

    /** Botón «+15 s» de la notificación */
    static void mueve(Context c, long ms) {
        SharedPreferences d = datos(c);
        long fin = d.getLong("fin", 0);
        if (fin <= System.currentTimeMillis()) return;
        fin += ms;
        d.edit().putLong("fin", fin).putLong("total", d.getLong("total", 0) + ms).putBoolean("movido", true).apply();
        alarma(c, fin);
        if (!visible) muestra(c);
    }

    /* ---------- Alarma exacta ---------- */
    private static AlarmManager alarmas(Context c) { return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); }

    private static PendingIntent intentFin(Context c, long fin) {
        Intent i = new Intent(c, DescansoReceiver.class).setAction(DescansoReceiver.FIN).putExtra("fin", fin).addFlags(Intent.FLAG_RECEIVER_FOREGROUND);
        return PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void alarma(Context c, long fin) { exacta(alarmas(c), fin, intentFin(c, fin)); }

    /** A su hora justa si Android lo permite; si no, lo más cerca que deje */
    static void exacta(AlarmManager m, long t, PendingIntent p) {
        try {
            if (Build.VERSION.SDK_INT < 31 || m.canScheduleExactAlarms()) m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
            else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
        } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
    }

    /** Ha terminado el descanso */
    static void termina(Context c, long fin) {
        SharedPreferences d = datos(c);
        if (d.getLong("fin", 0) != fin) return;   // alarma de un descanso que ya no existe
        d.edit().putLong("fin", 0).apply();
        avisos(c).cancel(ID_CUENTA);
        if (visible) return;
        if (permitidos(c)) avisos(c).notify(ID_FIN, notaFin(c));
        else vibra(c, PATRON);
        String voz = d.getString("voz", "");
        if (voz == null || voz.isEmpty()) return;
        /* La voz necesita un servicio breve en primer plano: sin él, Android puede congelar la app a media frase */
        Intent s = new Intent(c, VozServicio.class).putExtra("voz", voz);
        try { if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s); }
        catch (RuntimeException e) { /* sin voz: queda la notificación con su campana */ }
    }

    static void vibra(Context c, long[] patron) {
        Vibrator v = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null || !v.hasVibrator() || patron.length < 2) return;
        /* Los avisos largos vibran como una alarma, también con el móvil en silencio; los toques cortos, como un toque normal */
        AudioAttributes a = new AudioAttributes.Builder().setUsage(patron.length > 2 ? AudioAttributes.USAGE_ALARM : AudioAttributes.USAGE_ASSISTANCE_SONIFICATION).build();
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(patron, -1), a);
        else v.vibrate(patron, -1, a);
    }

    /* ---------- Notificaciones ---------- */
    private static Notification.Builder nota(Context c, String canal) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, canal) : new Notification.Builder(c);
        return b.setSmallIcon(R.drawable.ic_aviso).setColor(0xFFEB4332).setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(abre(c, "sesion", 2));
    }

    static PendingIntent abre(Context c, String destino, int codigo) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("kinetic://" + destino), c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, codigo, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Cuenta atrás visible desde cualquier app y con el móvil bloqueado */
    static void muestra(Context c) {
        SharedPreferences d = datos(c);
        long fin = d.getLong("fin", 0), falta = fin - System.currentTimeMillis();
        if (falta < 1500 || !permitidos(c)) return;
        String texto = d.getString("texto", "");
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.nota_descanso);
        v.setChronometer(R.id.crono, SystemClock.elapsedRealtime() + falta, null, true);
        v.setChronometerCountDown(R.id.crono, true);
        v.setTextViewText(R.id.texto, texto);
        PendingIntent mas = PendingIntent.getBroadcast(c, 3, new Intent(c, DescansoReceiver.class).setAction(DescansoReceiver.MAS).addFlags(Intent.FLAG_RECEIVER_FOREGROUND), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = nota(c, CANAL_CUENTA).setContentTitle("Descanso").setContentText(texto).setOngoing(true).setOnlyAlertOnce(true)
                .setShowWhen(false).setCategory(Notification.CATEGORY_PROGRESS).setCustomContentView(v).setStyle(new Notification.DecoratedCustomViewStyle())
                .addAction(new Notification.Action.Builder((Icon) null, "+15 s", mas).build())
                .addAction(new Notification.Action.Builder((Icon) null, "Saltar", abre(c, "salta", 4)).build());
        if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(falta + 2000);
        else b.setPriority(Notification.PRIORITY_LOW);
        avisos(c).cancel(ID_FIN);
        avisos(c).notify(ID_CUENTA, b.build());
    }

    static Notification notaFin(Context c) {
        SharedPreferences d = datos(c);
        Notification.Builder b = nota(c, CANAL_FIN).setContentTitle(d.getString("finTitulo", "¡Vamos!")).setContentText(d.getString("finTexto", "Se acabó el descanso"))
                .setAutoCancel(true).setOnlyAlertOnce(true).setCategory(Notification.CATEGORY_ALARM).setWhen(System.currentTimeMillis()).setShowWhen(true);
        if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(10 * 60 * 1000L);
        else b.setPriority(Notification.PRIORITY_HIGH).setSound(sonido(c)).setVibrate(PATRON);
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    static void oculta(Context c) { avisos(c).cancel(ID_CUENTA); avisos(c).cancel(ID_FIN); }
}
