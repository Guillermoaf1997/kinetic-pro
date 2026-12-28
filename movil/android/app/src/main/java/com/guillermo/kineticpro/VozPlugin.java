package com.guillermo.kineticpro;

import android.view.WindowManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Voz guía durante el entreno (ver {@link Hablador}) y pantalla encendida mientras entrenas. */
@CapacitorPlugin(name = "Voz")
public class VozPlugin extends Plugin {
    private Hablador voz;

    @Override
    public void load() { voz = new Hablador(getContext()); }

    @PluginMethod
    public void speak(PluginCall call) {
        String texto = call.getString("text", "");
        Float ritmo = call.getFloat("rate", 1.05f);
        if (texto != null && !texto.trim().isEmpty()) voz.di(texto, ritmo == null ? 1.05f : ritmo, Boolean.TRUE.equals(call.getBoolean("flush", false)), 0, null);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) { voz.calla(); call.resolve(); }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", true));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        JSObject r = new JSObject();
        r.put("on", on);
        call.resolve(r);
    }

    @Override
    protected void handleOnDestroy() { if (voz != null) voz.cierra(); }
}
