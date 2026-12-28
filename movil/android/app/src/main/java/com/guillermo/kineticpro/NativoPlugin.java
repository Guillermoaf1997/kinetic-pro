package com.guillermo.kineticpro;

import android.appwidget.AppWidgetManager;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.File;
import java.io.FileOutputStream;

/** Lo que la web no puede hacer sola: vibrar, avisar con la app cerrada, el widget, compartir archivos y girar la pantalla con la cámara. */
@CapacitorPlugin(name = "Nativo", permissions = @Permission(alias = "avisos", strings = { "android.permission.POST_NOTIFICATIONS" }))
public class NativoPlugin extends Plugin {

    @Override
    public void load() { Descanso.canales(getContext()); Recordatorio.canal(getContext()); }

    @Override
    protected void handleOnStart() { Descanso.visible = true; Descanso.oculta(getContext()); Recordatorio.quita(getContext()); }

    @Override
    protected void handleOnStop() { Descanso.visible = false; Descanso.muestra(getContext()); }

    /** patron: [vibra, para, vibra…] en milisegundos */
    @PluginMethod
    public void vibra(PluginCall call) {
        JSArray a = call.getArray("patron", new JSArray());
        long[] p = new long[a.length() + 1];
        for (int i = 0; i < a.length(); i++) p[i + 1] = Math.max(0, Math.min(3000, a.optLong(i, 0)));
        try { Descanso.vibra(getContext(), p); } catch (RuntimeException e) { /* un móvil sin motor de vibración no es un error */ }
        call.resolve();
    }

    /* ---------- Descanso ---------- */
    @PluginMethod
    public void descanso(PluginCall call) {
        Long fin = call.getLong("fin"), total = call.getLong("total");
        if (fin == null || fin <= System.currentTimeMillis()) { Descanso.cancela(getContext()); call.resolve(); return; }
        Descanso.programa(getContext(), fin, total == null ? 0 : total, call.getString("texto", ""), call.getString("finTitulo", "¡Vamos!"), call.getString("finTexto", ""), call.getString("voz", ""));
        call.resolve();
    }

    @PluginMethod
    public void cancelaDescanso(PluginCall call) { Descanso.cancela(getContext()); call.resolve(); }

    /** Si se ha alargado el descanso desde la notificación, la app lo recoge al volver */
    @PluginMethod
    public void descansoActual(PluginCall call) {
        SharedPreferences d = Descanso.datos(getContext());
        JSObject r = new JSObject();
        r.put("fin", d.getLong("fin", 0));
        r.put("total", d.getLong("total", 0));
        r.put("movido", d.getBoolean("movido", false));
        d.edit().putBoolean("movido", false).apply();
        call.resolve(r);
    }

    /** Próximos días de entreno: sustituye a los que hubiera. Lista vacía = sin avisos */
    @PluginMethod
    public void recordatorios(PluginCall call) {
        JSArray l = call.getArray("lista", new JSArray());
        Recordatorio.guarda(getContext(), l == null ? "[]" : l.toString());
        call.resolve();
    }

    /* ---------- Permiso de notificaciones ---------- */
    private JSObject permiso() { JSObject r = new JSObject(); r.put("ok", Descanso.permitidos(getContext())); return r; }

    @PluginMethod
    public void estadoAvisos(PluginCall call) { call.resolve(permiso()); }

    @PluginMethod
    public void pideAvisos(PluginCall call) {
        if (Descanso.permitidos(getContext())) { call.resolve(permiso()); return; }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("avisos") != PermissionState.DENIED) { requestPermissionForAlias("avisos", call, "trasPermiso"); return; }
        Intent i = Build.VERSION.SDK_INT >= 26
                ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
                : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null));
        try { getActivity().startActivity(i); } catch (RuntimeException e) { /* sin pantalla de ajustes */ }
        call.resolve(permiso());
    }

    @PermissionCallback
    private void trasPermiso(PluginCall call) { call.resolve(permiso()); }

    /* ---------- Widget ---------- */
    @PluginMethod
    public void widget(PluginCall call) {
        SemanaWidget.guarda(getContext(), call.getData().toString());
        call.resolve();
    }

    private ComponentName nombreWidget() { return new ComponentName(getContext(), SemanaWidget.class); }

    @PluginMethod
    public void estadoWidget(PluginCall call) {
        AppWidgetManager m = (AppWidgetManager) getContext().getSystemService(Context.APPWIDGET_SERVICE);
        JSObject r = new JSObject();
        r.put("puesto", m != null && m.getAppWidgetIds(nombreWidget()).length > 0);
        r.put("puede", m != null && Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported());
        call.resolve(r);
    }

    @PluginMethod
    public void ponWidget(PluginCall call) {
        AppWidgetManager m = (AppWidgetManager) getContext().getSystemService(Context.APPWIDGET_SERVICE);
        boolean ok = false;
        try { ok = m != null && Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(nombreWidget(), null, null); }
        catch (RuntimeException e) { /* el lanzador no lo admite */ }
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }

    /* ---------- Compartir una imagen o la copia de seguridad ---------- */
    @PluginMethod
    public void comparte(PluginCall call) {
        String nombre = call.getString("nombre", "kinetic-pro"), mime = call.getString("mime", "application/octet-stream"), datos = call.getString("datos"), texto = call.getString("texto");
        if (datos == null) { call.reject("No hay nada que compartir"); return; }
        try {
            File dir = new File(getContext().getCacheDir(), "compartir");
            dir.mkdirs();
            File[] viejos = dir.listFiles();
            if (viejos != null) for (File v : viejos) v.delete();
            File f = new File(dir, nombre.replaceAll("[^A-Za-z0-9._-]", "-"));
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(datos, Base64.DEFAULT)); }
            Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent s = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (texto != null && !texto.isEmpty()) s.putExtra(Intent.EXTRA_TEXT, texto);
            s.setClipData(ClipData.newRawUri("", u));
            getActivity().startActivity(Intent.createChooser(s, null));
            call.resolve();
        } catch (Exception e) { call.reject("No se pudo compartir: " + e.getMessage()); }
    }

    /* ---------- La pantalla gira sola mientras está abierta la cámara, aunque el giro esté bloqueado ---------- */
    @PluginMethod
    public void gira(PluginCall call) {
        boolean libre = Boolean.TRUE.equals(call.getBoolean("libre", false));
        getActivity().runOnUiThread(() -> getActivity().setRequestedOrientation(libre ? ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        call.resolve();
    }
}
