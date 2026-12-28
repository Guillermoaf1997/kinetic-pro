package com.guillermo.kineticpro;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.TextPaint;
import android.text.TextUtils;
import android.view.View;
import android.widget.RemoteViews;

import androidx.core.content.res.ResourcesCompat;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/** Widget de la pantalla de inicio: qué toca hoy, la semana, la racha y el Índice Kinetic. Se dibuja como una imagen para usar las letras de la app. */
public class SemanaWidget extends AppWidgetProvider {
    private static final int FONDO = 0xFF131211, TINTA = 0xFFEDE6D8, SUAVE = 0xFFA39C91, ROJO = 0xFFEB4332, ORO = 0xFFE3B341, HUECO = 0xFF2B2927;

    static void guarda(Context c, String json) {
        Descanso.datos(c).edit().putString("widget", json).apply();
        pinta(c);
    }

    static void pinta(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        for (int id : m.getAppWidgetIds(new ComponentName(c, SemanaWidget.class))) pon(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) pon(c, m, id); medianoche(c); }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { pon(c, m, id); }

    /** Al cambiar de día se repinta en cuanto se encienda la pantalla, sin despertar el móvil */
    private static void medianoche(Context c) {
        Calendar k = Calendar.getInstance();
        k.add(Calendar.DAY_OF_YEAR, 1); k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 1); k.set(Calendar.SECOND, 0);
        int[] ids = AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, SemanaWidget.class));
        Intent i = new Intent(c, SemanaWidget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (a != null) a.set(AlarmManager.RTC, k.getTimeInMillis(), PendingIntent.getBroadcast(c, 9, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    private static void pon(Context c, AppWidgetManager m, int id) {
        Bundle o = m.getAppWidgetOptions(id);
        boolean tumbado = c.getResources().getConfiguration().orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE;
        int w = o.getInt(tumbado ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        int h = o.getInt(tumbado ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        if (w < 60 || h < 60) { w = 320; h = 160; }
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONObject d = datos(c);
        v.setImageViewBitmap(R.id.dibujo, dibuja(c, d, w, h));
        v.setContentDescription(R.id.dibujo, "Kinetic Pro. " + d.optString("titulo", "Abre la app"));
        v.setOnClickPendingIntent(R.id.dibujo, Descanso.abre(c, "hoy", 5));
        v.setViewVisibility(R.id.camara, w >= 230 && h >= 120 ? View.VISIBLE : View.GONE);
        v.setOnClickPendingIntent(R.id.camara, Descanso.abre(c, "camara", 6));
        m.updateAppWidget(id, v);
    }

    private static JSONObject datos(Context c) {
        try { return new JSONObject(Descanso.datos(c).getString("widget", "{}")); } catch (JSONException e) { return new JSONObject(); }
    }

    /* ---------- Dibujo ---------- */
    private static TextPaint letra(Typeface t, float tam, int color) {
        TextPaint p = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        p.setTypeface(t); p.setTextSize(tam); p.setColor(color);
        return p;
    }

    /** Parte un título en las líneas que caben, como mucho {@code max}; null si no cabe */
    private static List<String> parte(String s, TextPaint p, float ancho, int max) {
        List<String> l = new ArrayList<>();
        StringBuilder a = new StringBuilder();
        for (String x : s.trim().split("\\s+")) {
            String n = a.length() == 0 ? x : a + " " + x;
            if (p.measureText(n) <= ancho) { a.setLength(0); a.append(n); continue; }
            if (a.length() == 0 || l.size() == max - 1) return null;
            l.add(a.toString()); a.setLength(0); a.append(x);
            if (p.measureText(x) > ancho) return null;
        }
        if (a.length() > 0) l.add(a.toString());
        return l;
    }

    /** Con dos líneas, busca el corte que las deja más parecidas */
    private static List<String> equilibra(List<String> l, TextPaint p, float ancho) {
        if (l.size() != 2) return l;
        String[] w = (l.get(0) + " " + l.get(1)).split(" ");
        float mejor = Float.MAX_VALUE;
        List<String> r = l;
        for (int i = 1; i < w.length; i++) {
            String a = TextUtils.join(" ", java.util.Arrays.copyOfRange(w, 0, i)), b = TextUtils.join(" ", java.util.Arrays.copyOfRange(w, i, w.length));
            float m = Math.max(p.measureText(a), p.measureText(b));
            if (m <= ancho && m < mejor) { mejor = m; r = java.util.Arrays.asList(a, b); }
        }
        return r;
    }

    static Bitmap dibuja(Context c, JSONObject d, int wdp, int hdp) {
        float e = Math.min(3f, c.getResources().getDisplayMetrics().density);
        int W = Math.round(wdp * e), H = Math.round(hdp * e);
        Bitmap b = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(b);
        Typeface anton = ResourcesCompat.getFont(c, R.font.anton), oswald = ResourcesCompat.getFont(c, R.font.oswald);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        RectF r = new RectF(0, 0, W, H);
        float rad = 22 * e, m = 14 * e;
        p.setShader(new LinearGradient(0, 0, W * .7f, H, 0xFF2A1210, FONDO, Shader.TileMode.CLAMP));
        g.drawRoundRect(r, rad, rad, p);
        p.setShader(null);

        long lunes = d.optLong("lunes", 0), ahora = System.currentTimeMillis();
        boolean hay = d.has("titulo"), actual = lunes > 0 && ahora < lunes + 7 * 864e5 + 36e5, pasada = lunes > 0 && ahora < lunes + 14 * 864e5;
        String dias = actual ? d.optString("dias", "0000000") : "0000000";
        int racha = pasada ? d.optInt("racha", 0) : 0, indice = d.optInt("indice", 0);
        int hoy = (Calendar.getInstance().get(Calendar.DAY_OF_WEEK) + 5) % 7;
        boolean ancho = wdp >= 230;

        /* Días de la semana, abajo */
        float hueco = 4 * e, util = W - 2 * m - (ancho && hdp >= 120 ? 58 * e : 0), lado = Math.min(24 * e, (util - 6 * hueco) / 7), y = H - m - lado;
        TextPaint tl = letra(oswald, lado * .56f, SUAVE);
        tl.setTextAlign(Paint.Align.CENTER);
        for (int i = 0; i < 7; i++) {
            float x = m + i * (lado + hueco);
            RectF q = new RectF(x, y, x + lado, y + lado);
            boolean si = i < dias.length() && dias.charAt(i) == '1';
            p.setStyle(Paint.Style.FILL); p.setColor(si ? ROJO : HUECO);
            g.drawRoundRect(q, 3 * e, 3 * e, p);
            if (i == hoy && !si) { p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.6f * e); p.setColor(ROJO); q.inset(.8f * e, .8f * e); g.drawRoundRect(q, 3 * e, 3 * e, p); }
            tl.setColor(si ? 0xFF0C0C0C : i == hoy ? TINTA : SUAVE);
            g.drawText("LMXJVSD".substring(i, i + 1), x + lado / 2, y + lado / 2 - (tl.descent() + tl.ascent()) / 2, tl);
        }

        /* Aro del Índice Kinetic */
        float aro = ancho ? Math.min(58 * e, (H - 3 * m - lado)) : Math.min(60 * e, H - 3 * m - lado), ax = ancho ? W - m - aro : m, ay = m, derecha = W - m;
        if (indice > 0 && aro > 34 * e) {
            float gr = 5 * e;
            RectF q = new RectF(ax + gr / 2, ay + gr / 2, ax + aro - gr / 2, ay + aro - gr / 2);
            p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(gr); p.setColor(HUECO); p.setStrokeCap(Paint.Cap.ROUND);
            g.drawArc(q, 0, 360, false, p);
            p.setColor(ORO);
            g.drawArc(q, -90, 360 * Math.min(1f, indice / 1000f), false, p);
            TextPaint n = letra(anton, aro * .36f, TINTA);
            n.setTextAlign(Paint.Align.CENTER);
            g.drawText(String.valueOf(indice), ax + aro / 2, ay + aro / 2 - (n.descent() + n.ascent()) / 2, n);
            if (ancho) derecha = ax - 10 * e;
        }
        p.setStyle(Paint.Style.FILL);

        if (!ancho) {   /* Tamaño pequeño: aro, rango y racha */
            float x = m + (indice > 0 && aro > 34 * e ? aro + 10 * e : 0), cy = m + aro / 2;
            TextPaint a = letra(anton, 17 * e, ORO), s = letra(oswald, 11.5f * e, SUAVE);
            String rango = d.optString("rango", "");
            while (a.measureText(rango.toUpperCase(Locale.ROOT)) > W - m - x && a.getTextSize() > 9 * e) a.setTextSize(a.getTextSize() - e);
            g.drawText(hay ? rango.toUpperCase(Locale.ROOT) : "KINETIC", x, cy - 1 * e, a);
            g.drawText(racha > 1 ? "RACHA " + racha : "HOY TOCA", x, cy + 16 * e, s);
            return b;
        }

        /* Cabecera: logo, marca y racha */
        float ly = m + 8 * e, lx = m;
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.7f * e); p.setColor(ROJO); p.setStrokeCap(Paint.Cap.SQUARE);
        Path l = new Path();
        l.moveTo(lx, ly - 6 * e); l.lineTo(lx + 16 * e, ly - 6 * e); l.moveTo(lx + 3.5f * e, ly - 6 * e); l.lineTo(lx + 3.5f * e, ly - 1.5f * e); l.moveTo(lx + 12.5f * e, ly - 6 * e); l.lineTo(lx + 12.5f * e, ly - 1.5f * e);
        l.addCircle(lx + 3.5f * e, ly + 1.8f * e, 2.7f * e, Path.Direction.CW); l.addCircle(lx + 12.5f * e, ly + 1.8f * e, 2.7f * e, Path.Direction.CW);
        g.drawPath(l, p);
        p.setStyle(Paint.Style.FILL);
        TextPaint cab = letra(oswald, 11.5f * e, SUAVE);
        cab.setLetterSpacing(.06f);
        g.drawText(racha > 1 ? "HOY TOCA · RACHA DE " + racha + " DÍAS" : "HOY TOCA", lx + 23 * e, ly + 4 * e, cab);

        /* Título: lo más grande que quepa en una o dos líneas */
        String tit = (hay ? d.optString("titulo") : "Abre Kinetic Pro").toUpperCase(Locale.ROOT);
        float y0 = m + 20 * e, alto = y - 8 * e - y0;
        float an = derecha - m;
        TextPaint t = letra(anton, 34 * e, TINTA);
        List<String> ls = null;
        for (float tam = 34 * e; tam >= 13 * e; tam -= e) {
            t.setTextSize(tam);
            int max = Math.max(1, Math.min(2, (int) (alto / (tam * 1.16f))));
            if (tam * 1.16f > alto) continue;
            ls = parte(tit, t, an, max);
            if (ls != null) { ls = equilibra(ls, t, an); break; }
        }
        if (ls == null) { ls = new ArrayList<>(); ls.add(TextUtils.ellipsize(tit, t, an, TextUtils.TruncateAt.END).toString()); }
        float inter = t.getTextSize() * 1.16f, ty = y0 + (alto - inter * ls.size()) / 2 + t.getTextSize() * .98f;
        for (String x : ls) { g.drawText(x, m, ty, t); ty += inter; }
        return b;
    }
}
