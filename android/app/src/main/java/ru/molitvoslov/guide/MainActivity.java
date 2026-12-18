package ru.molitvoslov.guide;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(PrayerDndPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    public void onPause() {
        PrayerDndPlugin.restoreIfActive(this);
        super.onPause();
    }

    @Override
    public void onDestroy() {
        PrayerDndPlugin.restoreIfActive(this);
        super.onDestroy();
    }
}
