package com.johnfvillanueva.coindrop;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Answers the page's requests from the files packed in the app. */
final class GameAssets {
    /** Reserved by Google for in-app content, so it can never reach a real site. */
    static final String HOST = "appassets.androidplatform.net";
    static final String START_URL = "https://" + HOST + "/game/index.html";

    private static final Pattern RANGE = Pattern.compile("bytes=(\\d+)-(\\d*)");

    private GameAssets() {}

    static WebResourceResponse respond(AssetManager assets, WebResourceRequest request) {
        String path = request.getUrl().getPath();
        if (!HOST.equals(request.getUrl().getHost())) {
            return null; // A photo hosted by a central bank. Let it load from the web.
        }
        if (path == null || !path.startsWith("/game/")) {
            return notFound();
        }
        String file = path.substring(1);
        try {
            return file.endsWith(".mp3") || file.endsWith(".mp4")
                    ? media(assets, file, request.getRequestHeaders())
                    : new WebResourceResponse(mimeType(file), encoding(file), assets.open(file));
        } catch (IOException e) {
            return notFound();
        }
    }

    /** The media player asks for byte ranges, which it needs to loop and restart a track. */
    private static WebResourceResponse media(AssetManager assets, String file,
            Map<String, String> requestHeaders) throws IOException {
        long size;
        try (AssetFileDescriptor info = assets.openFd(file)) {
            size = info.getLength();
        }
        long start = 0;
        long end = size - 1;
        String range = null;
        for (Map.Entry<String, String> header : requestHeaders.entrySet()) {
            if ("range".equalsIgnoreCase(header.getKey())) {
                range = header.getValue();
            }
        }
        Matcher match = range == null ? null : RANGE.matcher(range);
        boolean partial = match != null && match.matches();
        if (partial) {
            start = Long.parseLong(match.group(1));
            if (!match.group(2).isEmpty()) {
                end = Math.min(end, Long.parseLong(match.group(2)));
            }
        }

        Map<String, String> headers = new HashMap<>();
        headers.put("Accept-Ranges", "bytes");
        if (start > end) {
            headers.put("Content-Range", "bytes */" + size);
            return new WebResourceResponse(mimeType(file), null, 416, "Range Not Satisfiable",
                    headers, new ByteArrayInputStream(new byte[0]));
        }
        headers.put("Content-Length", String.valueOf(end - start + 1));
        if (partial) {
            headers.put("Content-Range", "bytes " + start + "-" + end + "/" + size);
        }
        InputStream body = assets.open(file, AssetManager.ACCESS_RANDOM);
        for (long left = start; left > 0; ) {
            long skipped = body.skip(left);
            if (skipped <= 0) {
                body.close();
                throw new IOException("Could not seek in " + file);
            }
            left -= skipped;
        }
        return new WebResourceResponse(mimeType(file), null, partial ? 206 : 200,
                partial ? "Partial Content" : "OK", headers, new Limited(body, end - start + 1));
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }

    private static String encoding(String file) {
        return file.matches(".*\\.(html|css|js|txt)") ? "utf-8" : null;
    }

    private static String mimeType(String file) {
        switch (file.substring(file.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "css": return "text/css";
            case "js": return "text/javascript";
            case "txt": return "text/plain";
            case "png": return "image/png";
            case "jpg":
            case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "gif": return "image/gif";
            case "svg": return "image/svg+xml";
            case "mp3": return "audio/mpeg";
            case "mp4": return "video/mp4";
            case "ttf": return "font/ttf";
            default: return "application/octet-stream";
        }
    }

    /** Stops after a fixed number of bytes. */
    private static final class Limited extends FilterInputStream {
        private long left;

        Limited(InputStream in, long left) {
            super(in);
            this.left = left;
        }

        @Override
        public int read() throws IOException {
            if (left <= 0) return -1;
            int value = super.read();
            if (value >= 0) left--;
            return value;
        }

        @Override
        public int read(byte[] buffer, int offset, int count) throws IOException {
            if (count == 0) return 0;
            if (left <= 0) return -1;
            int read = super.read(buffer, offset, (int) Math.min(count, left));
            if (read > 0) left -= read;
            return read;
        }

        @Override
        public int available() throws IOException {
            return (int) Math.min(super.available(), left);
        }
    }
}
