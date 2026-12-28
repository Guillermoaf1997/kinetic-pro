package com.guillermo.kineticpro;

import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(VozPlugin.class);
        registerPlugin(NativoPlugin.class);
        super.onCreate(savedInstanceState);
    }

    /**
     * Si Android recrea la pantalla antes de llegar a mostrarla (por ejemplo, al registrarse la SIM nada más encender),
     * Capacitor deja viva la página anterior, invisible y con los mismos datos. Aquí se cierra.
     */
    @Override
    public void onDestroy() {
        super.onDestroy();
        WebView v = getBridge() == null ? null : getBridge().getWebView();
        if (v != null && !v.isAttachedToWindow()) v.destroy();
    }
}
