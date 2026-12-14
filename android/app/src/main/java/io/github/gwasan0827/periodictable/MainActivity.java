package io.github.gwasan0827.periodictable;

import android.content.res.Configuration;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GallerySavePlugin.class);   // 카드 이미지를 갤러리에 바로 저장
        super.onCreate(savedInstanceState);
        // 폰 설정에서 글자 크기를 키우면 웹뷰 글자만 커져서 원소 칸 번호·기호가 겹침 → 앱 안 글자 배율은 100%로 고정
        try { if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception ignored) {}
        applyBars();
    }

    /* 가로 화면에서는 상태 표시줄·내비게이션 바를 숨긴다 (화면 끝을 쓸어내리면 잠깐 나타남) */
    private void applyBars() {
        boolean land = getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (c == null) return;
        if (land) {
            c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsetsCompat.Type.systemBars());
        } else {
            c.show(WindowInsetsCompat.Type.systemBars());
        }
    }

    /* 키보드 (b1052): Capacitor SystemBars가 키보드 높이만큼 화면 아래를 띄워서 웹뷰가 줄어들었음
       → 화면이 가로로 넓어진 것처럼 바뀌어 레이아웃이 무너짐. 키보드는 웹뷰 위에 덮고(높이 그대로), 키보드 높이만 웹에 알려 줌 (window.__ptKb, 'ptkb' 이벤트) */
    private int lastKb = -1;
    private void installInsets() {
        final View decor = getWindow().getDecorView();
        ViewCompat.setOnApplyWindowInsetsListener(decor, (v, insets) -> {
            Insets sb = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            boolean kb = insets.isVisible(WindowInsetsCompat.Type.ime());
            v.setPadding(sb.left, sb.top, sb.right, sb.bottom);
            float d = getResources().getDisplayMetrics().density;
            int kbH = kb ? Math.max(0, Math.round((ime.bottom - sb.bottom) / d)) : 0;
            if (kbH != lastKb) {
                lastKb = kbH;
                try {
                    WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                    if (wv != null) wv.post(() -> wv.evaluateJavascript("window.__ptKb=" + kbH + ";try{window.dispatchEvent(new Event('ptkb'))}catch(e){}", null));
                } catch (Exception ignored) {}
            }
            return new WindowInsetsCompat.Builder(insets)
                .setInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(), Insets.of(0, 0, 0, 0))
                .build();
        });
        ViewCompat.requestApplyInsets(decor);
    }

    @Override
    public void onResume() {
        super.onResume();
        installInsets();
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applyBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyBars();
    }
}
