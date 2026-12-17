package com.cyberguard.app;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.net.wifi.ScanResult;
import android.net.wifi.WifiManager;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URL;
import java.security.PublicKey;
import java.security.cert.Certificate;
import java.security.cert.X509Certificate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLSession;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * Outils réseau RÉELS de CyberGuard (usage éducatif / défensif).
 * - wifiScan  : scan Wi-Fi natif (WifiManager)
 * - portScan  : connexion TCP réelle sur une liste de ports
 * - certInfo  : poignée de main TLS réelle + chaîne de certificats
 * - httpAudit : requête HTTP réelle + analyse des en-têtes de sécurité
 */
@CapacitorPlugin(
    name = "BruceTools",
    permissions = {
        @Permission(
            strings = {
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION
            },
            alias = "location"
        )
    }
)
public class BruceToolsPlugin extends Plugin {

    private final ExecutorService executor = Executors.newFixedThreadPool(2);

    // ------------------------------------------------------------------ Wi-Fi
    @PluginMethod
    public void wifiScan(PluginCall call) {
        if (getPermissionState("location") != PermissionState.GRANTED) {
            requestPermissionForAlias("location", call, "locationCallback");
            return;
        }
        executor.execute(() -> {
            try {
                if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACCESS_FINE_LOCATION)
                        != PackageManager.PERMISSION_GRANTED) {
                    call.reject("Permission de localisation requise pour scanner le Wi-Fi.");
                    return;
                }

                WifiManager wm = (WifiManager) getContext()
                        .getApplicationContext()
                        .getSystemService(Context.WIFI_SERVICE);

                boolean locOn = true;
                try {
                    android.location.LocationManager lm = (android.location.LocationManager)
                            getContext().getSystemService(Context.LOCATION_SERVICE);
                    locOn = lm.isProviderEnabled(android.location.LocationManager.GPS_PROVIDER)
                            || lm.isProviderEnabled(android.location.LocationManager.NETWORK_PROVIDER);
                } catch (Exception ignored) {
                }

                boolean wifiOn = wm.isWifiEnabled();
                boolean started = false;
                try {
                    started = wm.startScan();
                } catch (SecurityException se) {
                    call.reject("Permission de localisation manquante.");
                    return;
                }
                Thread.sleep(2500);

                List<ScanResult> results = wm.getScanResults();
                JSArray nets = new JSArray();
                for (ScanResult sr : results) {
                    JSObject o = new JSObject();
                    String ssid = (sr.SSID == null || sr.SSID.isEmpty()) ? "« réseau caché »" : sr.SSID;
                    o.put("ssid", ssid);
                    o.put("bssid", sr.BSSID == null ? "" : sr.BSSID);
                    o.put("rssi", sr.level);
                    o.put("freq", sr.frequency);
                    o.put("channel", freqToChannel(sr.frequency));
                    o.put("security", securityOf(sr.capabilities));
                    nets.put(o);
                }

                JSObject ret = new JSObject();
                ret.put("networks", nets);
                ret.put("count", nets.length());
                ret.put("throttled", !started);
                ret.put("wifiOn", wifiOn);
                ret.put("locationOn", locOn);
                call.resolve(ret);
            } catch (InterruptedException e) {
                call.reject("Scan interrompu.");
            } catch (Exception e) {
                call.reject("Scan impossible : " + e.getMessage());
            }
        });
    }

    @PermissionCallback
    private void locationCallback(PluginCall call) {
        if (getPermissionState("location") == PermissionState.GRANTED) {
            wifiScan(call);
        } else {
            call.reject("Permission de localisation refusée : Android l'exige pour lister les réseaux Wi-Fi.");
        }
    }

    private String securityOf(String caps) {
        if (caps == null) return "OUVERT";
        String c = caps.toUpperCase();
        if (c.contains("WPA3") || c.contains("SAE")) return "WPA3";
        if (c.contains("WPA2") || c.contains("RSN")) return "WPA2";
        if (c.contains("WPA")) return "WPA";
        if (c.contains("WEP")) return "WEP";
        if (c.contains("EAP") || c.contains("IEEE8021X")) return "ENTREPRISE";
        return "OUVERT";
    }

    private int freqToChannel(int f) {
        if (f >= 2412 && f <= 2472) return (f - 2407) / 5;
        if (f == 2484) return 14;
        if (f >= 5000 && f <= 5895) return (f - 5000) / 5;
        if (f >= 5955 && f <= 7115) return (f - 5950) / 5;
        return 0;
    }

    // ------------------------------------------------------------- Port scan
    @PluginMethod
    public void portScan(PluginCall call) {
        String host = call.getString("host", "").trim();
        JSArray portsArr = call.getArray("ports");
        if (host.isEmpty() || portsArr == null || portsArr.length() == 0) {
            call.reject("Hôte et ports requis.");
            return;
        }
        if (portsArr.length() > 40) {
            call.reject("40 ports maximum par scan.");
            return;
        }
        List<Integer> ports = new ArrayList<>();
        try {
            for (int i = 0; i < portsArr.length(); i++) ports.add(portsArr.getInt(i));
        } catch (Exception e) {
            call.reject("Liste de ports invalide.");
            return;
        }

        executor.execute(() -> {
            JSArray open = new JSArray();
            JSArray closed = new JSArray();
            long t0 = System.currentTimeMillis();
            for (int p : ports) {
                try (Socket s = new Socket()) {
                    s.connect(new InetSocketAddress(host, p), 400);
                    open.put(p);
                } catch (Exception e) {
                    closed.put(p);
                }
            }
            JSObject ret = new JSObject();
            ret.put("host", host);
            ret.put("open", open);
            ret.put("closed", closed);
            ret.put("elapsed", System.currentTimeMillis() - t0);
            call.resolve(ret);
        });
    }

    // ------------------------------------------------------------ Certificat
    @PluginMethod
    public void certInfo(PluginCall call) {
        String host = call.getString("host", "").trim();
        int port = call.getInt("port", 443);
        if (host.isEmpty()) {
            call.reject("Domaine requis.");
            return;
        }
        executor.execute(() -> {
            try {
                SSLSocketFactory factory = (SSLSocketFactory) SSLSocketFactory.getDefault();
                try (SSLSocket socket = (SSLSocket) factory.createSocket()) {
                    socket.connect(new InetSocketAddress(host, port), 7000);
                    socket.startHandshake();
                    SSLSession session = socket.getSession();
                    Certificate[] chain = session.getPeerCertificates();
                    X509Certificate leaf = (X509Certificate) chain[0];

                    JSObject ret = new JSObject();
                    ret.put("host", host);
                    ret.put("protocol", session.getProtocol());
                    ret.put("cipher", session.getCipherSuite());
                    ret.put("chainLength", chain.length);
                    ret.put("subject", leaf.getSubjectX500Principal().getName());
                    ret.put("issuer", leaf.getIssuerX500Principal().getName());
                    ret.put("notBefore", leaf.getNotBefore().toString());
                    ret.put("notAfter", leaf.getNotAfter().toString());
                    ret.put("serial", leaf.getSerialNumber().toString(16));
                    ret.put("sigAlg", leaf.getSigAlgName());
                    ret.put("keyAlg", leaf.getPublicKey().getAlgorithm());
                    ret.put("keySize", keySize(leaf));
                    ret.put("expired", leaf.getNotAfter().getTime() < System.currentTimeMillis());

                    JSArray sans = new JSArray();
                    try {
                        Collection<List<?>> alt = leaf.getSubjectAlternativeNames();
                        if (alt != null) {
                            for (List<?> item : alt) {
                                if (item.size() >= 2) sans.put(String.valueOf(item.get(1)));
                            }
                        }
                    } catch (Exception ignored) {
                    }
                    ret.put("sans", sans);

                    JSArray chainArr = new JSArray();
                    for (Certificate c : chain) {
                        if (c instanceof X509Certificate) {
                            chainArr.put(((X509Certificate) c).getSubjectX500Principal().getName());
                        }
                    }
                    ret.put("chain", chainArr);
                    call.resolve(ret);
                }
            } catch (Exception e) {
                call.reject("Connexion TLS impossible : " + e.getMessage());
            }
        });
    }

    private int keySize(X509Certificate cert) {
        try {
            PublicKey pk = cert.getPublicKey();
            if ("RSA".equalsIgnoreCase(pk.getAlgorithm())) {
                return ((java.security.interfaces.RSAPublicKey) pk).getModulus().bitLength();
            }
            if ("EC".equalsIgnoreCase(pk.getAlgorithm())) {
                return ((java.security.interfaces.ECPublicKey) pk).getParams().getField().getFieldSize();
            }
        } catch (Exception ignored) {
        }
        return 0;
    }

    // ------------------------------------------------------------ Audit HTTP
    @PluginMethod
    public void httpAudit(PluginCall call) {
        String url = call.getString("url", "").trim();
        if (url.isEmpty()) {
            call.reject("URL requise.");
            return;
        }
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            url = "https://" + url;
        }
        final String target = url;

        executor.execute(() -> {
            try {
                java.net.HttpURLConnection conn =
                        (java.net.HttpURLConnection) new URL(target).openConnection();
                conn.setInstanceFollowRedirects(true);
                conn.setConnectTimeout(7000);
                conn.setReadTimeout(7000);
                conn.setRequestMethod("GET");
                conn.setRequestProperty("User-Agent", "CyberGuard-Edu/1.0");

                int code = conn.getResponseCode();
                Map<String, List<String>> headers = conn.getHeaderFields();

                String[] watch = {
                    "Strict-Transport-Security", "Content-Security-Policy", "X-Frame-Options",
                    "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy",
                    "Cross-Origin-Opener-Policy", "Server", "X-XSS-Protection"
                };
                JSObject h = new JSObject();
                List<String> present = new ArrayList<>();
                List<String> missing = new ArrayList<>();
                for (String key : watch) {
                    String val = findHeader(headers, key);
                    if (val != null) {
                        h.put(key, val.length() > 260 ? val.substring(0, 260) + "…" : val);
                        present.add(key);
                    } else {
                        missing.add(key);
                    }
                }

                String[] essential = {
                    "Strict-Transport-Security", "Content-Security-Policy", "X-Frame-Options",
                    "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy"
                };
                int score = 0;
                for (String k : essential) if (present.contains(k)) score++;

                String setCookie = findHeader(headers, "Set-Cookie");

                JSObject ret = new JSObject();
                ret.put("url", target);
                ret.put("finalUrl", conn.getURL().toString());
                ret.put("redirected", !conn.getURL().toString().equals(target));
                ret.put("code", code);
                ret.put("headers", h);
                JSArray p = new JSArray();
                for (String s : present) p.put(s);
                JSArray m = new JSArray();
                for (String s : missing) m.put(s);
                ret.put("present", p);
                ret.put("missing", m);
                ret.put("score", score);
                ret.put("maxScore", essential.length);
                if (setCookie != null) {
                    boolean secure = setCookie.toUpperCase().contains("SECURE");
                    boolean httpOnly = setCookie.toUpperCase().contains("HTTPONLY");
                    boolean sameSite = setCookie.toUpperCase().contains("SAMESITE");
                    ret.put("cookieSecure", secure);
                    ret.put("cookieHttpOnly", httpOnly);
                    ret.put("cookieSameSite", sameSite);
                }
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Requête impossible : " + e.getMessage());
            }
        });
    }

    private String findHeader(Map<String, List<String>> headers, String name) {
        if (headers == null) return null;
        for (Map.Entry<String, List<String>> e : headers.entrySet()) {
            if (e.getKey() != null && e.getKey().equalsIgnoreCase(name)
                    && e.getValue() != null && !e.getValue().isEmpty()) {
                StringBuilder sb = new StringBuilder();
                for (String v : e.getValue()) {
                    if (sb.length() > 0) sb.append(" | ");
                    sb.append(v);
                }
                return sb.toString();
            }
        }
        return null;
    }
}
