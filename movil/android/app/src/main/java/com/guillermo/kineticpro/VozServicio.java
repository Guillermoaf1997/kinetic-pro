package com.guillermo.kineticpro;

import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

/** Dice «¡Vamos!» y la serie que toca con la app cerrada o el móvil bloqueado. Dura lo que dura la frase. */
public class VozServicio extends Service {
    private final Handler ui = new Handler(Looper.getMainLooper());
    private Hablador voz;

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(Descanso.ID_FIN, Descanso.notaFin(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_SHORT_SERVICE);
            else startForeground(Descanso.ID_FIN, Descanso.notaFin(this));
        } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
        String t = i == null ? null : i.getStringExtra("voz");
        if (t == null || t.isEmpty()) { acaba(); return START_NOT_STICKY; }
        if (voz == null) voz = new Hablador(this);
        voz.di(t, 1.05f, true, 900, this::acaba);   // primero la campana, después la voz
        ui.removeCallbacksAndMessages(null);
        ui.postDelayed(this::acaba, 25000);
        return START_NOT_STICKY;
    }

    private void acaba() {
        ui.removeCallbacksAndMessages(null);
        if (voz != null) { voz.cierra(); voz = null; }
        stopForeground(STOP_FOREGROUND_DETACH);   // la notificación se queda para poder tocarla
        if (Descanso.visible) Descanso.oculta(this);
        stopSelf();
    }

    @Override
    public void onTimeout(int id) { acaba(); }

    @Override
    public void onDestroy() { ui.removeCallbacksAndMessages(null); if (voz != null) { voz.cierra(); voz = null; } super.onDestroy(); }
}
