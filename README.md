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
| 🧠 **Apprendre** | Quiz de sensibilisation (8 questions expliquées), checklist de bonnes pratiques, conseils et conduite à tenir en cas d'incident |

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
- PWA : manifest + icône, installable sur l'écran d'accueil du téléphone
