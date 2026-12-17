// Heuristiques de détection de phishing / d'URL malveillantes — 100 % local

const SHORTENERS = [
  'bit.ly', 't.co', 'goo.gl', 'tinyurl.com', 'is.gd', 'ow.ly', 'cutt.ly', 'buff.ly',
  'shorturl.at', 'rb.gy', 'tiny.cc', 'linktr.ee', 'bl.ink', 's.id', 'v.gd',
]

const SUSPECT_TLDS = [
  'zip', 'mov', 'xyz', 'top', 'tk', 'gq', 'cf', 'ml', 'ru', 'cn', 'work', 'click',
  'link', 'live', 'buzz', 'loan', 'date', 'review', 'stream', 'download', 'pw', 'cc', 'icu',
]

const COMMON_TLDS = [
  'com', 'fr', 'org', 'net', 'gov', 'gouv.fr', 'edu', 'io', 'app', 'dev', 'info',
  'biz', 'co', 'eu', 'me', 'shop', 'blog', 'pro', 'assurances', 'banque', 'asso',
]

// Marques fréquemment usurpées + domaines officiels
const BRANDS = [
  { name: 'google', domains: ['google.com', 'gmail.com', 'google.fr'] },
  { name: 'apple', domains: ['apple.com', 'icloud.com', 'apple.fr'] },
  { name: 'microsoft', domains: ['microsoft.com', 'outlook.com', 'live.com', 'office.com'] },
  { name: 'amazon', domains: ['amazon.fr', 'amazon.com', 'amazon.co.uk'] },
  { name: 'paypal', domains: ['paypal.com', 'paypal.fr'] },
  { name: 'netflix', domains: ['netflix.com'] },
  { name: 'facebook', domains: ['facebook.com', 'fb.com'] },
  { name: 'instagram', domains: ['instagram.com'] },
  { name: 'whatsapp', domains: ['whatsapp.com'] },
  { name: 'snapchat', domains: ['snapchat.com'] },
  { name: 'coinbase', domains: ['coinbase.com'] },
  { name: 'binance', domains: ['binance.com'] },
  { name: 'steam', domains: ['steampowered.com', 'steamcommunity.com', 'steam.tv'] },
  { name: 'doctolib', domains: ['doctolib.fr'] },
  { name: 'impots', domains: ['impots.gouv.fr', 'impots.gouv'] },
  { name: 'ameli', domains: ['ameli.fr'] },
  { name: 'caf', domains: ['caf.fr', 'caf.cnav.fr'] },
  { name: 'laposte', domains: ['laposte.fr', 'laposte.net'] },
  { name: 'orange', domains: ['orange.fr'] },
  { name: 'sfr', domains: ['sfr.fr'] },
  { name: 'free', domains: ['free.fr', 'freebox.fr'] },
  { name: 'bouygues', domains: ['bouyguestelecom.fr'] },
  { name: 'bnp', domains: ['mabanque.bnpparibas', 'bnpparibas'] },
  { name: 'societe generale', domains: ['socgen.com', 'particuliers.societegenerale.fr'] },
  { name: 'credit agricole', domains: ['credit-agricole.fr'] },
  { name: 'ubereats', domains: ['ubereats.com'] },
  { name: 'deliveroo', domains: ['deliveroo.fr'] },
  { name: 'dfinition', domains: ['defi-france.fr'] },
  { name: 'anthemis', domains: [] },
]

const PHISH_KEYWORDS = [
  'login', 'log-in', 'signin', 'sign-in', 'secure', 'security', 'verify', 'verification',
  'account', 'update', 'confirm', 'password', 'passwort', 'wallet', 'invoice', 'billing',
  'suspend', 'locked', 'unusual', 'activity', 'reward', 'bonus', 'gift', 'free', 'urgent',
  'verifyidentity', 'authentification', 'identite', 'remise', 'colis', 'douane', 'remboursement',
]

const IP_RE = /^\d{1,3}(\.\d{1,3}){3}$/
const IPV6_RE = /^\[?[0-9a-f:]+\]?$/i

export function scanUrl(input) {
  const checks = []
  let raw = (input || '').trim()
  if (!raw) return { error: 'Saisissez une URL à analyser.' }

  let url
  try {
    url = new URL(raw.includes('://') ? raw : 'https://' + raw)
  } catch {
    return { error: 'Cette adresse n’est pas une URL valide.' }
  }

  const host = url.hostname.toLowerCase()
  const full = url.toString().toLowerCase()
  const parts = host.split('.')
  const sld = parts.length >= 2 ? parts[parts.length - 2] : host
  const tld = parts.length >= 2 ? parts[parts.length - 1] : ''
  const subdomains = parts.slice(0, -2)

  let score = 70
  const add = (status, label, detail, delta) => {
    checks.push({ status, label, detail })
    score += delta
  }

  // 1. HTTPS
  if (url.protocol === 'https:') add('ok', 'Connexion chiffrée (HTTPS)', 'Vos échanges avec ce site sont chiffrés.', +8)
  else add('bad', 'Pas de HTTPS', 'Aucun chiffrement : ce qui transite est lisible en clair.', -18)

  // 2. Adresse IP brute
  if (IP_RE.test(host) || (host.startsWith('[') && IPV6_RE.test(host)))
    add('bad', 'Domaine = adresse IP', 'Les vrais sites utilisent un nom de domaine, pas une suite de chiffres.', -25)

  // 3. '@' dans l'URL (détourne la destination réelle)
  if (full.includes('@')) add('bad', 'Symbole « @ » détecté', 'L’adresse réelle est celle avant le @, pas celle que vous croyez.', -25)

  // 4. Punycode / homoglyphes
  if (parts.some((p) => p.startsWith('xn--')))
    add('bad', 'Domaine international (punycode)', 'Peut imiter visuellement une autre marque (caractères cyrilliques…).', -25)

  // 5. TLD suspect (souvent utilisé par les abuseurs)
  if (SUSPECT_TLDS.includes(tld))
    add('bad', `Extension « .${tld} » à risque`, 'Cette extension est très utilisée par les campagnes de phishing.', -22)

  // 6. Raccourcisseur d'URL
  const isShort = SHORTENERS.some((s) => host === s || host.endsWith('.' + s))
  if (isShort)
    add('warn', 'Raccourcisseur d’URL', 'La destination réelle est cachée : ouvrez-la uniquement si vous faites confiance à l’émetteur.', -18)

  // 7. Marque usurpée
  let brandHit = null
  for (const b of BRANDS) {
    const n = b.name.replace(/\s/g, '')
    const hit =
      parts.some((p) => p === n || p.replace(/[^a-z]/g, '') === n) ||
      subdomains.some((p) => p.includes(n)) ||
      sld.includes(n)
    if (hit) {
      const official = b.domains.some(
        (d) => host === d || host.endsWith('.' + d) || (host.includes(n) && host.endsWith(d.split('.').slice(-2).join('.')))
      )
      if (!official) {
        brandHit = b.name
        add('bad', `Marque « ${b.name} » détectée hors domaine officiel`, `Domaine réel : ${host}. C’est le classique du faux site officiel.`, -30)
      } else {
        add('ok', `Domaine officiel de ${b.name}`, host, +15)
      }
      break
    }
  }

  // 8. Mots-clés d'usurpation dans l'URL
  const kw = PHISH_KEYWORDS.filter((k) => full.includes(k))
  if (kw.length >= 3)
    add('warn', 'Vocabulaire d’usurpation dans l’URL', `Termes détectés : ${kw.slice(0, 5).join(', ')}…`, -15)
  else if (kw.length > 0)
    add('warn', 'Termes suspects dans l’URL', `Détecté : ${kw.join(', ')}`, -8)

  // 9. Sous-domaines excessifs
  if (subdomains.length >= 3)
    add('warn', `${subdomains.length} sous-domaines`, 'On cache souvent la vraie racine derrière une longue chaîne de sous-domaines.', -12)
  else if (subdomains.length === 2) add('warn', 'Sous-domaines multiples', subdomains.join(' . '), -5)

  // 10. Tirets / chiffres dans le domaine
  if ((sld.match(/-/g) || []).length >= 3)
    add('warn', 'Nombreux tirets dans le domaine', 'Signe fréquent des domaines générés en masse.', -8)

  // 11. Chiffres qui remplacent des lettres (paypa1)
  const leet = sld.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/5/g, 's')
  if (leet !== sld && BRANDS.some((b) => leet.includes(b.name.replace(/\s/g, '')) && !b.domains.some((d) => host.endsWith(d))))
    add('bad', 'Caractères qui imitent une marque', `${sld} — on cherche à faire passer ce domaine pour une autre adresse.`, -20)

  // 12. Port non standard
  if (url.port && !['443', '80', ''].includes(url.port))
    add('warn', `Port non standard (${url.port})`, 'Les sites légitimes utilisent les ports standards.', -10)

  // 13. Très longue URL
  if (full.length > 120)
    add('warn', 'URL très longue', 'Souvent utilisée pour noyer le vrai lien dans un texte confus.', -8)

  // 14. Encodage suspect (%xx)
  if (/%[0-9a-f]{2}/i.test(full))
    add('warn', 'Caractères encodés (%20…)', 'Peut masquer la vraie destination d’un lien.', -10)

  // 15. Bon signe : TLD courant
  if (COMMON_TLDS.includes(tld)) add('ok', `Extension courante (.${tld})`, 'Domaine en extension classique.', +6)

  // 16. Court et propre
  if (!brandHit && parts.length <= 3 && (sld.match(/-/g) || []).length <= 1 && !isShort)
    add('ok', 'Structure de domaine simple', 'Rien d’anormal dans la forme de l’adresse.', +6)

  score = Math.max(0, Math.min(100, score))

  let verdict, tone
  if (score >= 75) { verdict = 'Probablement sûr'; tone = 'ok' }
  else if (score >= 50) { verdict = 'Sous réserve de vérification'; tone = 'warn' }
  else { verdict = 'Probablement dangereux'; tone = 'bad' }

  const badCount = checks.filter((c) => c.status === 'bad').length
  if (badCount >= 2 && score >= 50) { verdict = 'Probablement dangereux'; tone = 'bad'; score = Math.min(score, 40) }

  return {
    url: url.toString(),
    host,
    score,
    verdict,
    tone,
    checks,
    advice:
      tone === 'bad'
        ? 'Ne cliquez pas sur ce lien et ne saisissez aucun identifiant. Signalez-le à Phishing Initiative (signalconso.gouv.fr) si vous l’avez reçu par message.'
        : tone === 'warn'
          ? 'Vérifiez l’expéditeur et tapez l’adresse à la main si vous devez vous connecter. En cas de doute, n’ouvrez pas le lien.'
          : 'Rien d’anormal détecté, restez vigilant : un domaine propre peut tout de même héberger une page de phishing temporaire.',
  }
}
