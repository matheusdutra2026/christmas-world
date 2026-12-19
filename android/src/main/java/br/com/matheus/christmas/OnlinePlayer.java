package br.com.matheus.christmas;

import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Separate WebView: third-party frames have no access to the image bridge or game data. */
final class OnlinePlayer {
    private static final Pattern YOUTUBE = Pattern.compile(
        "https://www\\.youtube\\.com/(?:watch\\?v=([a-zA-Z0-9_-]{11})|playlist\\?list=([a-zA-Z0-9_-]{10,100}))");
    private static final Pattern SPOTIFY = Pattern.compile(
        "https://open\\.spotify\\.com/((?:track|playlist)/[a-zA-Z0-9]{22})");

    static boolean online(Context context) {
        ConnectivityManager cm = context.getSystemService(ConnectivityManager.class);
        NetworkCapabilities network = cm.getNetworkCapabilities(cm.getActiveNetwork());
        return network != null && network.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
    }

    private static void external(Activity activity, String href) {
        try {
            activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(href)));
        } catch (android.content.ActivityNotFoundException e) {
            Toast.makeText(activity, "Instale um navegador para abrir o link.", Toast.LENGTH_LONG).show();
        }
    }

    static void open(Activity activity, String href, boolean outside) {
        if (activity.isFinishing() || activity.isDestroyed() || href == null) return;
        Matcher yt = YOUTUBE.matcher(href);
        Matcher sp = SPOTIFY.matcher(href);
        String brand, embed;
        if (yt.matches()) {
            brand = "YouTube";
            embed = "https://www.youtube.com/embed" + (yt.group(1) == null
                ? "?listType=playlist&amp;list=" + yt.group(2)
                : "/" + yt.group(1) + "?playsinline=1");
        } else if (sp.matches()) {
            brand = "Spotify";
            embed = "https://open.spotify.com/embed/" + sp.group(1);
        } else return;
        if (!online(activity)) {
            Toast.makeText(activity, "Sem internet. Ouça a rádio local.", Toast.LENGTH_LONG).show();
            return;
        }
        if (outside) { external(activity, href); return; }

        Dialog dialog = new Dialog(activity, android.R.style.Theme_Material_NoActionBar);
        LinearLayout layout = new LinearLayout(activity);
        layout.setFitsSystemWindows(true);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setBackgroundColor(0xff091932);
        Button back = new Button(activity);
        back.setText("Voltar à rádio");
        back.setOnClickListener(v -> dialog.dismiss());
        Button fallback = new Button(activity);
        fallback.setText("Abrir no " + brand);
        fallback.setOnClickListener(v -> { dialog.dismiss(); external(activity, href); });
        WebView player = new WebView(activity);
        player.getSettings().setJavaScriptEnabled(true);
        player.getSettings().setDomStorageEnabled(true);
        player.getSettings().setAllowContentAccess(false);
        player.getSettings().setAllowFileAccess(false);
        player.setWebChromeClient(new WebChromeClient());
        player.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return request.isForMainFrame() || !"https".equals(request.getUrl().getScheme());
            }
        });
        layout.addView(back);
        layout.addView(player, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        layout.addView(fallback);
        dialog.setContentView(layout);
        dialog.setOnDismissListener(d -> { layout.removeView(player); player.destroy(); });
        dialog.show();
        String html = "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            + "<style>body{margin:0;background:#091932}iframe{border:0;width:100%;height:100%;min-height:200px}</style>"
            + "<iframe title='" + brand + "' src='" + embed + "' allow='autoplay; encrypted-media; picture-in-picture' "
            + "referrerpolicy='strict-origin-when-cross-origin'></iframe>";
        player.loadDataWithBaseURL("https://" + activity.getPackageName() + "/", html, "text/html", "UTF-8", null);
    }
}
