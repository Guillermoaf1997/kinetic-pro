package com.guillermo.kineticpro;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import java.util.Locale;

/**
 * Habla en español con el motor de voz de Android y baja la música mientras lo hace.
 * La música vuelve cuando termina la última frase pedida, no cuando se corta la anterior.
 * Todo pasa por el hilo principal, así que no hay carreras entre frases.
 */
final class Hablador {
    private static final AudioAttributes ATRIBUTOS = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build();

    private static final class Frase {
        final String texto; final float ritmo; final boolean corta; final long silencio; final Runnable alAcabar;
        final long pedida = SystemClock.elapsedRealtime();
        boolean repetida;
        Frase(String texto, float ritmo, boolean corta, long silencio, Runnable alAcabar) {
            this.texto = texto; this.ritmo = ritmo; this.corta = corta; this.silencio = silencio; this.alAcabar = alAcabar;
        }
    }

    private final Context ctx;
    private final AudioManager audio;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Runnable guardia = this::seAcabo;
    private TextToSpeech tts;
    private boolean lista;
    private boolean cerrado;
    private AudioFocusRequest foco;
    private Frase espera;      // pedida antes de que el motor de voz terminase de arrancar
    private Frase actual;
    private String ultimo;     // identificador de la última frase
    private int num;

    Hablador(Context c) {
        ctx = c.getApplicationContext();
        audio = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
        ui.post(this::arranca);
    }

    private void arranca() {
        if (cerrado) return;
        lista = false;
        final TextToSpeech[] yo = new TextToSpeech[1];
        yo[0] = new TextToSpeech(ctx, estado -> ui.post(() -> {
            if (cerrado || tts != yo[0]) return;
            if (estado != TextToSpeech.SUCCESS) { Frase f = espera; espera = null; if (f != null && f.alAcabar != null) f.alAcabar.run(); return; }
            int r = tts.setLanguage(Locale.forLanguageTag("es-ES"));
            if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) tts.setLanguage(Locale.forLanguageTag("es"));
            tts.setAudioAttributes(ATRIBUTOS);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) {}
                @Override public void onDone(String id) { acaba(id); }
                @Override public void onError(String id) { acaba(id); }
                @Override public void onError(String id, int codigo) { acaba(id); }
                @Override public void onStop(String id, boolean cortada) { acaba(id); }
            });
            lista = true;
            Frase f = espera; espera = null;
            if (f == null) return;
            if (SystemClock.elapsedRealtime() - f.pedida < 6000) habla(f);
            else if (f.alAcabar != null) f.alAcabar.run();
        }));
        tts = yo[0];
    }

    /** Dice un texto. {@code corta} interrumpe lo que esté diciendo; {@code silencio} son milisegundos de espera antes de hablar. */
    void di(String texto, float ritmo, boolean corta, long silencio, Runnable alAcabar) {
        final Frase f = new Frase(texto, ritmo, corta, silencio, alAcabar);
        ui.post(() -> { if (cerrado) return; if (lista) habla(f); else espera = f; });
    }

    private void habla(Frase f) {
        String id = "kp" + (++num);
        ultimo = id;
        actual = f;
        pideFoco();
        tts.setSpeechRate(f.ritmo);
        int modo = f.corta ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD;
        if (f.silencio > 0) { tts.playSilentUtterance(f.silencio, modo, "s" + num); modo = TextToSpeech.QUEUE_ADD; }
        Bundle b = new Bundle();
        b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1f);
        int r = tts.speak(f.texto, modo, b, id);
        ui.removeCallbacks(guardia);
        if (r == TextToSpeech.SUCCESS) { ui.postDelayed(guardia, 6000 + f.silencio + f.texto.length() * 140L); return; }
        /* El motor de voz se ha caído: se levanta otra vez y se repite la frase una vez */
        if (f.repetida) { seAcabo(); return; }
        f.repetida = true;
        ultimo = null; actual = null; sueltaFoco();
        espera = f;
        try { tts.shutdown(); } catch (RuntimeException ignorado) { /* ya estaba caído */ }
        arranca();
    }

    private void acaba(String id) { ui.post(() -> { if (id != null && id.equals(ultimo)) seAcabo(); }); }

    private void seAcabo() {
        ui.removeCallbacks(guardia);
        ultimo = null;
        sueltaFoco();
        Frase f = actual; actual = null;
        if (f != null && f.alAcabar != null) f.alAcabar.run();
    }

    void calla() { ui.post(() -> { espera = null; if (tts != null && lista) tts.stop(); seAcabo(); }); }

    void cierra() {
        ui.post(() -> {
            if (cerrado) return;
            cerrado = true;
            ui.removeCallbacks(guardia);
            ultimo = null; actual = null; espera = null;
            sueltaFoco();
            if (tts != null) { try { tts.stop(); tts.shutdown(); } catch (RuntimeException ignorado) { /* nada que cerrar */ } tts = null; }
        });
    }

    private void pideFoco() {
        if (audio == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (foco == null) foco = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(ATRIBUTOS).setWillPauseWhenDucked(false).setOnAudioFocusChangeListener(x -> {}).build();
            audio.requestAudioFocus(foco);
        } else audio.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
    }

    private void sueltaFoco() {
        if (audio == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) { if (foco != null) audio.abandonAudioFocusRequest(foco); }
        else audio.abandonAudioFocus(null);
    }
}
