package ru.molitvoslov.guide;

import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Нативный плагин «Не отвлекать во время молитвы» для Android.
 * Временно переводит NotificationManager в режим INTERRUPTION_FILTER_ALARMS
 * (оставляя будильники) и автоматически возвращает прежний режим при выходе
 * или сворачивании приложения.
 */
@CapacitorPlugin(name = "PrayerDnd")
public class PrayerDndPlugin extends Plugin {
    private static boolean activeByPrayer = false;
    private static int savedInterruptionFilter = NotificationManager.INTERRUPTION_FILTER_ALL;

    private NotificationManager getNotificationManager(Context context) {
        if (context == null) return null;
        return (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    @PluginMethod
    public void isAccessGranted(PluginCall call) {
        JSObject result = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            result.put("granted", false);
            call.resolve(result);
            return;
        }
        NotificationManager nm = getNotificationManager(getContext());
        boolean granted = nm != null && nm.isNotificationPolicyAccessGranted();
        result.put("granted", granted);
        call.resolve(result);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && getActivity() != null) {
            try {
                Intent intent = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().startActivity(intent);
            } catch (Exception ignored) {
                // Игнорируем, если системный экран недоступен на конкретной прошивке
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void enable(PluginCall call) {
        JSObject result = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            result.put("granted", false);
            result.put("enabled", false);
            call.resolve(result);
            return;
        }

        NotificationManager nm = getNotificationManager(getContext());
        if (nm == null || !nm.isNotificationPolicyAccessGranted()) {
            result.put("granted", false);
            result.put("enabled", false);
            call.resolve(result);
            return;
        }

        try {
            if (!activeByPrayer) {
                savedInterruptionFilter = nm.getCurrentInterruptionFilter();
            }
            nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS);
            activeByPrayer = true;
            result.put("granted", true);
            result.put("enabled", true);
        } catch (SecurityException e) {
            result.put("granted", false);
            result.put("enabled", false);
        }
        call.resolve(result);
    }

    @PluginMethod
    public void disable(PluginCall call) {
        restoreIfActive(getContext());
        JSObject result = new JSObject();
        result.put("enabled", false);
        call.resolve(result);
    }

    public static void restoreIfActive(Context context) {
        if (!activeByPrayer || context == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            return;
        }
        NotificationManager nm =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null && nm.isNotificationPolicyAccessGranted()) {
            try {
                int targetFilter =
                        savedInterruptionFilter == NotificationManager.INTERRUPTION_FILTER_UNKNOWN
                                ? NotificationManager.INTERRUPTION_FILTER_ALL
                                : savedInterruptionFilter;
                nm.setInterruptionFilter(targetFilter);
            } catch (SecurityException ignored) {
                // Если доступ был отозван пользователем в фоне
            }
        }
        activeByPrayer = false;
    }
}
