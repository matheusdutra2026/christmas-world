package br.com.matheus.christmas;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.chaquo.python.Python;
import com.chaquo.python.PyObject;
import com.chaquo.python.android.AndroidPlatform;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private WebView web;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xff091932);
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.addView(web);
        setContentView(frame);
        ViewCompat.setOnApplyWindowInsetsListener(frame, (view, insets) -> {
            androidx.core.graphics.Insets bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return insets;
        });
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new LocalClient());
        web.addJavascriptInterface(new Images(), "ChristmasAndroid");
        web.loadUrl(ORIGIN + "/index.html");
    }

    private synchronized PyObject backend() {
        if (!Python.isStarted()) Python.start(new AndroidPlatform(getApplicationContext()));
        return Python.getInstance().getModule("mobile_api");
    }

    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri url = req.getUrl();
            String path = url.getPath();
            if (!"https".equals(url.getScheme()) || !"appassets.androidplatform.net".equals(url.getAuthority())
                    || path == null || !"GET".equals(req.getMethod())) return error();
            try {
                if (path.startsWith("/api/")) {
                    List<PyObject> result = backend().callAttr("respond", path).asList();
                    int code = result.get(0).toInt();
                    return new WebResourceResponse("application/json", "UTF-8", code,
                        code == 200 ? "OK" : "Unavailable", Collections.singletonMap("Cache-Control", "no-store"),
                        new ByteArrayInputStream(result.get(1).toString().getBytes(StandardCharsets.UTF_8)));
                }
                if (!path.matches("/[a-z]+\\.(js|html|css|webp)")) return error();
                String type = path.endsWith(".js") ? "application/javascript" :
                        path.endsWith(".css") ? "text/css" :
                        path.endsWith(".webp") ? "image/webp" : "text/html";
                return new WebResourceResponse(type, type.startsWith("image") ? null : "UTF-8",
                        getAssets().open(path.substring(1)));
            } catch (Exception e) {
                android.util.Log.e("ChristmasWorld", "Falha ao abrir recurso local", e);
                return error();
            }
        }

        private WebResourceResponse error() {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
    }

    public final class Images {
        @JavascriptInterface public boolean online() {
            return OnlinePlayer.online(MainActivity.this);
        }

        @JavascriptInterface public void openMedia(String url, boolean outside) {
            runOnUiThread(() -> OnlinePlayer.open(MainActivity.this, url, outside));
        }

        @JavascriptInterface public void exportPng(String name, String data, boolean share) {
            try {
                if (!("arvore".equals(name) || "cartao".equals(name)) ||
                        !data.startsWith("data:image/png;base64,") || data.length() > 12000000) {
                    throw new IOException();
                }
                byte[] bytes = Base64.decode(data.substring(22), Base64.DEFAULT);
                if (share) {
                    File folder = new File(getCacheDir(), "cards");
                    folder.mkdirs();
                    // A destination may still be reading a previous share.
                    File[] old = folder.listFiles();
                    if (old != null) for (File f : old) {
                        if (f.isFile() && f.lastModified() < System.currentTimeMillis() - 86400000L) f.delete();
                    }
                    File file = File.createTempFile(name + "-", ".png", folder);
                    try (OutputStream out = new FileOutputStream(file)) { out.write(bytes); }
                    Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", file);
                    Intent send = new Intent(Intent.ACTION_SEND).setType("image/png")
                        .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    runOnUiThread(() -> startActivity(Intent.createChooser(send, "Compartilhar cartão")));
                } else {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Images.Media.DISPLAY_NAME, name + "-" + System.currentTimeMillis() + ".png");
                    values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                    values.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Christmas World");
                    values.put(MediaStore.Images.Media.IS_PENDING, 1);
                    Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) throw new IOException();
                    try {
                        try (OutputStream out = getContentResolver().openOutputStream(uri)) { out.write(bytes); }
                        values.clear();
                        values.put(MediaStore.Images.Media.IS_PENDING, 0);
                        if (getContentResolver().update(uri, values, null, null) != 1) throw new IOException();
                    } catch (Exception e) {
                        getContentResolver().delete(uri, null, null);
                        throw e;
                    }
                    toast("Imagem salva na galeria em Christmas World.");
                }
            } catch (Exception e) { toast("Não foi possível exportar a imagem."); }
        }
    }

    private void toast(String text) {
        runOnUiThread(() -> Toast.makeText(this, text, Toast.LENGTH_LONG).show());
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(()=>{const d=document.querySelector('dialog');if(d.open){d.close();return true}" +
            "if(!document.getElementById('map').hidden){document.getElementById('home').click();return true}return false})()",
            value -> { if (!"true".equals(value)) finish(); });
    }

    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
