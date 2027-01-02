package io.github.askhatmaksut.mylife;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.security.SecureRandom;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** Показывает игру из файлов приложения. Интернет нужен только для топа игроков. */
public class MainActivity extends Activity {
    private WebView web;
    private String pending;
    private ValueCallback<Uri[]> chooser;
    private static final int B64 = Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING;

    private SharedPreferences prefs() { return getSharedPreferences("auth", MODE_PRIVATE); }

    private static String rnd(int n) { byte[] b = new byte[n]; new SecureRandom().nextBytes(b); return Base64.encodeToString(b, B64); }

    // Google не разрешает вход внутри WebView, поэтому вход идёт в браузере
    void openLogin() {
        String k = rnd(32), s = rnd(16);
        prefs().edit().putString("k", k).putString("s", s).putLong("t", System.currentTimeMillis()).apply();
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://askhatmaksut.github.io/panelka/login.html#k=" + k + "&s=" + s)));
        } catch (RuntimeException e) { prefs().edit().clear().apply(); }
    }

    private void receive(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null || !"mylifeauth".equals(u.getScheme())) return;
        i.setData(null);
        SharedPreferences p = prefs();
        try {
            String s = p.getString("s", null);
            if (s == null || !s.equals(u.getQueryParameter("s")) || System.currentTimeMillis() - p.getLong("t", 0) > 900000) return;
            byte[] all = Base64.decode(u.getQueryParameter("d"), B64);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(Base64.decode(p.getString("k", ""), B64), "AES"), new GCMParameterSpec(128, all, 0, 12));
            pending = new String(c.doFinal(all, 12, all.length - 12), "UTF-8");
            p.edit().clear().apply();
            web.evaluateJavascript("window.accBack&&accBack()", null);
        } catch (Exception e) { pending = null; }
    }

    void askNotify() {
        String perm = "android.permission.POST_NOTIFICATIONS";
        SharedPreferences p = Reminders.prefs(this);
        if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission(perm) != android.content.pm.PackageManager.PERMISSION_GRANTED
                && (!p.getBoolean("asked", false) || shouldShowRequestPermissionRationale(perm))) {
            p.edit().putBoolean("asked", true).apply();
            requestPermissions(new String[]{perm}, 7);
            return;
        }
        if (Reminders.allowed(this)) { notifyBack(); return; }
        try {
            startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getPackageName()));
        } catch (RuntimeException e) { notifyBack(); }
    }

    void notifyBack() { web.evaluateJavascript("window.ntBack&&ntBack(1)", null); }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == 7) notifyBack();
    }

    synchronized String take() { String t = pending; pending = null; return t; }

    private void handleAlarmIntent(Intent i) {
        if (i == null) return;
        String stopId = i.getStringExtra("alarm_stop");
        if (stopId != null) {
            i.removeExtra("alarm_stop");
            AlarmService.stop(this, stopId);
        }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        handleAlarmIntent(i);
        receive(i);
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFFFFD680);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowContentAccess(false);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setWebChromeClient(new android.webkit.WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*");
                try { startActivityForResult(i, 77); } catch (RuntimeException e) { chooser = null; return false; }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true; // наружу не ходим
            }
        });
        web.addJavascriptInterface(new Bridge(this), "Droid");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        handleAlarmIntent(getIntent());
        receive(getIntent());
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.goBack&&goBack())", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) moveTaskToBack(true);
            }
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != 77 || chooser == null) return;
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        chooser.onReceiveValue(u != null && "content".equals(u.getScheme()) ? new Uri[]{u} : null);
        chooser = null;
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.sndBg&&sndBg(true)", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.sndBg&&sndBg(false);window.ntBack&&ntBack()", null);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Копия записей в буфер обмена. */
    public static class Bridge {
        private final Context context;

        Bridge(Context c) {
            context = c;
        }

        @JavascriptInterface
        public void login() {
            final MainActivity a = (MainActivity) context;
            a.runOnUiThread(new Runnable() { @Override public void run() { a.openLogin(); } });
        }

        @JavascriptInterface
        public void open(String url) {
            if (url == null || !url.startsWith("https://console.firebase.google.com/")) return;
            try { context.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (RuntimeException e) { }
        }

        @JavascriptInterface
        public String take() { return ((MainActivity) context).take(); }

        @JavascriptInterface
        public void remind(String json, boolean on) { Reminders.set(context.getApplicationContext(), json, on); }

        @JavascriptInterface
        public void unremind(String id) { if (id != null) Reminders.drop(context.getApplicationContext(), id); }

        @JavascriptInterface
        public boolean canNotify() { return Reminders.allowed(context); }

        @JavascriptInterface
        public void askNotify() {
            final MainActivity a = (MainActivity) context;
            a.runOnUiThread(new Runnable() { @Override public void run() { a.askNotify(); } });
        }

        @JavascriptInterface
        public void testNotify(String t, String b) { Reminders.show(context.getApplicationContext(), "test", t, b); }

        @JavascriptInterface
        public int alarmVol() {
            android.media.AudioManager am = (android.media.AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
            return am == null ? -1 : am.getStreamVolume(android.media.AudioManager.STREAM_ALARM);
        }

        @JavascriptInterface
        public boolean copy(String text) {
            try {
                ClipboardManager m = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
                m.setPrimaryClip(ClipData.newPlainText("Моя жизнь", text));
                return true;
            } catch (RuntimeException e) { return false; } // слишком большой текст: страница покажет его для ручного копирования
        }
    }
}
