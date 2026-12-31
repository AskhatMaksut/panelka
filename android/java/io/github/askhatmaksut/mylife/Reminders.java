package io.github.askhatmaksut.mylife;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.Icon;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Iterator;

/** Напоминания о делах из графика. Работают и при закрытом приложении. */
public class Reminders extends BroadcastReceiver {
    static final String FIRE = "io.github.askhatmaksut.mylife.FIRE", SNOOZE = "io.github.askhatmaksut.mylife.SNOOZE", CH = "remind";
    static final long LATE = 15 * 60000L;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("remind", Context.MODE_PRIVATE); }
    static JSONArray arr(Context c, String k) { try { return new JSONArray(prefs(c).getString(k, "[]")); } catch (Exception e) { return new JSONArray(); } }
    static JSONObject obj(Context c, String k) { try { return new JSONObject(prefs(c).getString(k, "{}")); } catch (Exception e) { return new JSONObject(); } }

    static boolean allowed(Context c) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (!m.areNotificationsEnabled()) return false;
        NotificationChannel ch = m.getNotificationChannel(CH);
        return ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    /** Новый список от игры. Уже наступившие, но ещё не показанные напоминания не теряются. */
    static synchronized void set(Context c, String json, boolean on) {
        try {
            fireDue(c);
            long now = System.currentTimeMillis();
            JSONArray in = new JSONArray(json), old = arr(c, "list"), out = new JSONArray();
            JSONObject fired = obj(c, "fired");
            if (on) {
                for (int i = 0; i < in.length(); i++) {
                    JSONObject o = in.getJSONObject(i);
                    String k = o.getString("k");
                    if (fired.has(k)) continue;
                    if (o.getLong("at") > now || has(old, k)) out.put(o);
                }
            }
            SharedPreferences.Editor e = prefs(c).edit().putString("list", out.toString());
            if (!on) e.putString("snooze", "[]");
            e.commit();
            arm(c);
        } catch (Exception e) { }
    }

    static boolean has(JSONArray a, String k) {
        for (int i = 0; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o != null && k.equals(o.optString("k"))) return true; }
        return false;
    }

    static synchronized void fireDue(Context c) {
        long now = System.currentTimeMillis();
        JSONObject fired = obj(c, "fired"), keep = new JSONObject();
        try {
            for (Iterator<String> it = fired.keys(); it.hasNext(); ) { String k = it.next(); long t = fired.optLong(k); if (now - t < 3 * 86400000L) keep.put(k, t); }
            SharedPreferences.Editor e = prefs(c).edit();
            for (String name : new String[]{"list", "snooze"}) {
                JSONArray a = arr(c, name), rest = new JSONArray();
                for (int i = 0; i < a.length(); i++) {
                    JSONObject o = a.getJSONObject(i);
                    long at = o.getLong("at");
                    if (at > now + 2000) { rest.put(o); continue; }
                    String k = o.getString("k");
                    if (keep.has(k)) continue;
                    keep.put(k, now);
                    if (now - at < LATE) show(c, o.optString("id", k), o.optString("t"), o.optString("b"));
                }
                e.putString(name, rest.toString());
            }
            e.putString("fired", keep.toString()).commit();
        } catch (Exception e) { }
    }

    static synchronized void arm(Context c) {
        long next = Long.MAX_VALUE;
        for (String name : new String[]{"list", "snooze"}) {
            JSONArray a = arr(c, name);
            for (int i = 0; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o != null) next = Math.min(next, o.optLong("at", Long.MAX_VALUE)); }
        }
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminders.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        if (next == Long.MAX_VALUE) return;
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi); return; }
        } catch (SecurityException e) { }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
    }

    static void show(Context c, String id, String t, String b) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = new NotificationChannel(CH, "Напоминания", NotificationManager.IMPORTANCE_HIGH);
        ch.enableVibration(true);
        m.createNotificationChannel(ch);
        int n = id.hashCode();
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent open = PendingIntent.getActivity(c, n, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), fl);
        PendingIntent later = PendingIntent.getBroadcast(c, n, new Intent(c, Reminders.class).setAction(SNOOZE).putExtra("id", id).putExtra("t", t).putExtra("b", b), fl);
        Notification.Builder nb = new Notification.Builder(c, CH)
            .setSmallIcon(R.drawable.bell).setColor(0xFF5A2FD0)
            .setContentTitle(t).setContentText(b).setStyle(new Notification.BigTextStyle().bigText(b))
            .setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(true).setContentIntent(open)
            .addAction(new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.bell), "Через 10 мин", later).build());
        try { m.notify(n, nb.build()); } catch (RuntimeException e) { }
    }

    static synchronized void drop(Context c, String id) {
        c.getSystemService(NotificationManager.class).cancel(id.hashCode());
        JSONArray a = arr(c, "snooze"), rest = new JSONArray();
        for (int i = 0; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o != null && !id.equals(o.optString("id"))) rest.put(o); }
        prefs(c).edit().putString("snooze", rest.toString()).commit();
        arm(c);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (SNOOZE.equals(i.getAction())) {
            synchronized (Reminders.class) {
                try {
                    String id = i.getStringExtra("id");
                    c.getSystemService(NotificationManager.class).cancel(id.hashCode());
                    long at = System.currentTimeMillis() + 600000L;
                    JSONArray a = arr(c, "snooze");
                    a.put(new JSONObject().put("k", id + ":z" + at).put("id", id).put("at", at).put("t", i.getStringExtra("t")).put("b", i.getStringExtra("b")));
                    prefs(c).edit().putString("snooze", a.toString()).commit();
                } catch (Exception e) { }
            }
        }
        fireDue(c);
        arm(c);
    }
}
