# 🛡️ CyberGuard — Cybersécurité mobile

Application complète de cybersécurité pour téléphone (PWA React, 100 % côté client — aucune donnée ne quitte l'appareil).

## Fonctionnalités

| Module | Ce qu'il fait |
|---|---|
| 🏠 **Accueil** | Score de sécurité global /100, statistiques, actions rapides, conseil du jour |
| 🎲 **Générateur** | Mots de passe aléatoires cryptographiques (`crypto.getRandomValues`), options (longueur, classes, exclusion des caractères ambiguïs), jauge de force |
| 🔎 **Analyseur** | Entropie, motifs faibles (séquences, répétitions, années, dictionnaire), temps de craquage, vérification de fuite via l'API Have I Been Pwned en **k-anonymité** (seul un préfixe SHA-1 part) |
| ⏱️ **2FA** | Codes à usage unique TOTP (RFC 6238) générés localement, comptes multiples, compte à rebours |
| 🎣 **Anti-phishing** | 16 heuristiques locales sur une URL : usurpation de marque, TLD piégé, IP brute, punycode, raccourcisseurs, mots-clés d'usurpation… |
| 🖼️ **Photos** | Audit EXIF : détecte la position GPS, la date et l'appareil cachés dans vos images |
| 🗄️ **Coffre-fort** | Mots de passe chiffrés **AES-256-GCM**, clé dérivée **PBKDF2-SHA256 (200 000 itérations)** — jamais en clair |
| 🖥️ **Bruce** | Boîte à outils réseau **réelle** (usage défensif) : scan Wi-Fi natif, port scanner TCP, certificat TLS, audit d'en-têtes HTTP, scan BLE, lecteur NFC, DNS/IP, fuite WebRTC |
| 🧠 **Apprendre** | Centre de formation : quiz, **défis anti-phishing**, 6 modules de leçons, glossaire de 34 termes, labo crypto (César + SHA-256), checklist, conseils, 12 badges |

## Lancer l'application

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production (dist/)
```

## Technologie

- React 18 + Vite 6, aucun backend
- Web Crypto API (AES-GCM, PBKDF2, HMAC, SHA-1)
- `exifr` pour les métadonnées photos
- Plugin Capacitor natif (`BruceTools`) : WifiManager, sockets TCP, SSLSocket, HttpURLConnection
- Web Bluetooth, Web NFC, DNS-over-HTTPS, WebRTC pour les outils navigateur
- PWA : manifest + icône, installable sur l'écran d'accueil du téléphone
- **APK** : build/signature automatiques via GitHub Actions → release `apk-latest`
