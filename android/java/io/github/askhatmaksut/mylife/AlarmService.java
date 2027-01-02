package io.github.askhatmaksut.mylife;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;

/** Воспроизводит звук будильника и вибрацию через STREAM_ALARM, пока пользователь не остановит. */
public class AlarmService extends Service {
    static final String CH_RING = "alarm_ring_v3";
    static final long MAX_RING_MS = 120_000L;
    static volatile String activeId;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private MediaPlayer mp;
    private Ringtone rt;
    private Vibrator vib;
    private PowerManager.WakeLock wl;
    private volatile boolean ringing;
    private Thread toneThread;
    private String curId, curTitle, curBody;

    private final Runnable autoStop = new Runnable() {
        @Override
        public void run() {
            String id = curId, t = curTitle, b = curBody;
            stopAudio();
            stopForeground(STOP_FOREGROUND_DETACH);
            if (id != null && t != null) {
                Reminders.showQuiet(getApplicationContext(), id, t, b == null ? "" : b);
            }
            stopSelf();
        }
    };

    static void start(Context c, String id, String t, String b) {
        Intent si = new Intent(c, AlarmService.class)
            .putExtra("id", id == null ? "alarm" : id)
            .putExtra("t", t == null ? "Будильник" : t)
            .putExtra("b", b == null ? "" : b);
        c.startForegroundService(si);
    }

    static void stop(Context c, String id) {
        String a = activeId;
        if (a != null && (id == null || id.equals(a))) {
            try { c.stopService(new Intent(c, AlarmService.class)); } catch (RuntimeException e) { }
        }
    }

    static NotificationChannel ensureSilentChannel(Context c) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel(CH_RING, "Звонящий будильник", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Показывает уведомление во время звонка будильника");
        ch.setSound(null, null);
        ch.enableVibration(false);
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        m.createNotificationChannel(ch);
        return ch;
    }

    static Notification buildNotification(Context c, String channelId, String id, String t, String b, boolean ongoing) {
        int n = id.hashCode();
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent open = PendingIntent.getActivity(c, n,
            new Intent(c, MainActivity.class)
                .putExtra("alarm_stop", id)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP), fl);
        PendingIntent later = PendingIntent.getBroadcast(c, n,
            new Intent(c, Reminders.class).setAction(Reminders.SNOOZE)
                .putExtra("id", id).putExtra("t", t).putExtra("b", b), fl);
        PendingIntent stop = PendingIntent.getBroadcast(c, n,
            new Intent(c, Reminders.class).setAction(Reminders.STOP)
                .putExtra("id", id), fl);
        Notification.Builder nb = new Notification.Builder(c, channelId)
            .setSmallIcon(R.drawable.bell).setColor(0xFF5A2FD0)
            .setContentTitle(t).setContentText(b).setStyle(new Notification.BigTextStyle().bigText(b))
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(ongoing)
            .setAutoCancel(!ongoing)
            .setContentIntent(open)
            .setDeleteIntent(stop)
            .addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.bell), "Через 10 мин", later).build())
            .addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.bell), "Стоп", stop).build());
        return nb.build();
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        ensureSilentChannel(this);
        String id = i != null ? i.getStringExtra("id") : null;
        String t = i != null ? i.getStringExtra("t") : null;
        String b = i != null ? i.getStringExtra("b") : null;
        if (id == null) id = "alarm";
        if (t == null) t = "Будильник";
        if (b == null) b = "";

        curId = id;
        curTitle = t;
        curBody = b;
        activeId = id;

        Notification note = buildNotification(this, CH_RING, id, t, b, true);
        int nid = id.hashCode();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(nid, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(nid, note);
        }

        stopAudio();
        acquireWakeLock();
        startAudio();
        startVibrate();
        handler.removeCallbacks(autoStop);
        handler.postDelayed(autoStop, MAX_RING_MS);
        return START_NOT_STICKY;
    }

    private void acquireWakeLock() {
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null) wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mylife:alarm");
            }
            if (wl != null && !wl.isHeld()) wl.acquire(MAX_RING_MS + 10_000L);
        } catch (RuntimeException e) { }
    }

    private void startAudio() {
        AudioAttributes aa = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build();
        // 1. Основной вариант: встроенный alarm.wav через USAGE_ALARM
        try {
            Uri uri = Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.alarm);
            MediaPlayer p = new MediaPlayer();
            p.setAudioAttributes(aa);
            p.setDataSource(this, uri);
            p.setLooping(true);
            p.prepare();
            p.start();
            mp = p;
            return;
        } catch (Exception e) {
            if (mp != null) { try { mp.release(); } catch (Exception ignored) { } mp = null; }
        }
        // 2. Резерв: системный Ringtone с USAGE_ALARM
        try {
            Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
            if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            if (u != null) {
                Ringtone r = RingtoneManager.getRingtone(this, u);
                if (r != null) {
                    r.setAudioAttributes(aa);
                    if (Build.VERSION.SDK_INT >= 28) r.setLooping(true);
                    r.play();
                    rt = r;
                    return;
                }
            }
        } catch (Exception e) { }
        // 3. Крайний резерв: ToneGenerator напрямую в STREAM_ALARM
        ringing = true;
        toneThread = new Thread(new Runnable() {
            @Override
            public void run() {
                ToneGenerator tg = null;
                try {
                    tg = new ToneGenerator(AudioManager.STREAM_ALARM, 100);
                    while (ringing) {
                        tg.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 600);
                        Thread.sleep(900);
                    }
                } catch (Exception e) { }
                finally { if (tg != null) try { tg.release(); } catch (Exception ignored) { } }
            }
        });
        toneThread.start();
    }

    private void startVibrate() {
        try {
            vib = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (vib != null && vib.hasVibrator()) {
                vib.vibrate(VibrationEffect.createWaveform(new long[]{0, 500, 300, 500, 300}, 0));
            }
        } catch (RuntimeException e) { }
    }

    private void stopAudio() {
        ringing = false;
        if (toneThread != null) { toneThread.interrupt(); toneThread = null; }
        if (mp != null) {
            try { mp.stop(); } catch (Exception e) { }
            try { mp.release(); } catch (Exception e) { }
            mp = null;
        }
        if (rt != null) {
            try { rt.stop(); } catch (Exception e) { }
            rt = null;
        }
        if (vib != null) {
            try { vib.cancel(); } catch (RuntimeException e) { }
            vib = null;
        }
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(autoStop);
        stopAudio();
        if (wl != null && wl.isHeld()) { try { wl.release(); } catch (RuntimeException e) { } }
        activeId = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
