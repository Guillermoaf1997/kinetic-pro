package com.guillermo.kineticpro;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Alarma de fin de descanso y botón «+15 s» de la notificación. */
public class DescansoReceiver extends BroadcastReceiver {
    static final String FIN = "com.guillermo.kineticpro.FIN", MAS = "com.guillermo.kineticpro.MAS";

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (FIN.equals(a)) Descanso.termina(c, i.getLongExtra("fin", 0));
        else if (MAS.equals(a)) Descanso.mueve(c, 15000);
    }
}
