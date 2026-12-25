package com.johnfvillanueva.coindrop;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

/** Shows the bundled Coin Drop web game full screen. */
public class MainActivity extends Activity {
    private static final int NIGHT = Color.rgb(11, 8, 32);

    /** Steps back one screen by pressing the game's own button. False on the title screen. */
    private static final String GO_BACK = "(function(){"
            + "var i=document.getElementById('intro');"
            + "if(i){i.click();return true;}"
            + "var d=document.querySelector('dialog[open]');"
            + "if(d){d.close();return true;}"
            + "var s=document.querySelector('.screen.on');"
            + "if(!s||s.id==='title')return false;"
            + "var b=s.id==='game'?document.getElementById('quitBtn')"
            + ":s.id==='result'?document.getElementById('resultBack')"
            + ":s.querySelector('.top-bar .back-btn');"
            + "if(!b)return false;"
            + "b.click();return true;})()";

    private static int pageCrashes;

    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(NIGHT);
        web = new WebView(this);
        web.setBackgroundColor(NIGHT);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        // Keep the game clear of the status bar, camera cutout, gesture bar and keyboard.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((View view, WindowInsets insets) -> {
                android.graphics.Insets edge = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edge.left, edge.top, edge.right, edge.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true); // passport stamps, high score, sound settings
        settings.setMediaPlaybackRequiresUserGesture(false); // the studio intro plays by itself
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);

        web.setWebViewClient(new GameClient());
        web.loadUrl(GameAssets.START_URL);
    }

    private void goBack() {
        web.evaluateJavascript(GO_BACK, handled -> {
            if (!"true".equals(handled)) {
                moveTaskToBack(true);
            }
        });
    }

    /** Android 12 and older; newer versions use the callback registered in onCreate. */
    @Override
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goBack();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        ((ViewGroup) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }

    private class GameClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return GameAssets.respond(getAssets(), request);
        }

        /** Image credits and other outside links open in the phone's browser. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (GameAssets.HOST.equals(url.getHost())) {
                return false;
            }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, url));
            } catch (ActivityNotFoundException e) {
                // No browser installed, so there is nothing to open.
            }
            return true;
        }

        /** Android may kill the page's process to free memory. Start over instead of crashing. */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (++pageCrashes > 3) {
                finish(); // It keeps failing, so stop instead of restarting forever.
            } else {
                recreate();
            }
            return true;
        }
    }
}
