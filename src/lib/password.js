// Génération & analyse de robustesse de mots de passe — 100 % local

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/<>~',
}

const AMBIGUOUS = 'lI1O0o|`\'"'

// Top des mots de passe les plus courants (extrait des fuites publiées)
const COMMON = new Set(
  [
    'password','password1','password123','passwort','passw0rd','p@ssword','p@ssw0rd','letmein',
    '123456','1234567','12345678','123456789','1234567890','123123','12345678910','654321','000000',
    '111111','121212','11111111','696969','666666','888888','999999','1234','12345','12345678910',
    'qwerty','qwerty123','qwertyuiop','asdfgh','asdfghjkl','zxcvbn','zxcvbnm','azerty','azertyuiop',
    'qsdfgh','qsdfghjklm','wxcvbn','azerty123','azerty1','motdepasse','bonjour','soleil','marseille',
    'limoges','cheval','chaton','piscine','france','paris','toulouse','montpellier','bienvenue',
    'admin','administrator','root','toor','guest','user','test','demo','changeme','default',
    'iloveyou','iloveyou1','love','lovely','princess','sunshine','freedom','whatever','shadow',
    'monkey','dragon','baseball','football','soccer','hockey','ranger','hunter','buster','killer',
    'master','secret','trustno1','welcome','welcome1','letmein1','access','login','abc123','abcd1234',
    'michael','jennifer','jordan','thomas','robert','charlie','andrew','george','daniel','jessica',
    'superman','batman','spiderman','pokemon','naruto','starwars','matrix','nintendo','playstation',
    'summer','winter','autumn','spring','chocolat','fromage','baguette','croissant','fraises',
    'internet','informatique','ordinateur','téléphone','portable','samsung','iphone','google','facebook',
    'instagram','netflix','amazon','youtube','snapchat','tiktok','whatsapp','steam','ubisoft',
    'ordinateur1','information','confidentialite','securite','bienvenue1','bonnejour','coucou',
    'football1','liverpool','arsenal','realmadrid','barcelona','dortmund','ligue1',
    'aaaaaa','abcdef','abcdefgh','abcabc','qweasd','qweasdzxc','1q2w3e4r','1qaz2wsx','zaq12wsx',
    'password12','pass1234','secret123','admin123','root123','test123','demo123','bienvenue123',
    '0000','1111','123456a','123456q','azerty1234','motdepasse1','soleil123','chocolat123',
  ].map((s) => s.toLowerCase())
)

const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', $: 's', '!': 'i' }

function deleet(s) {
  return s
    .toLowerCase()
    .split('')
    .map((c) => LEET[c] || c)
    .join('')
}

// ---------------------------------------------------------------------------
// Génération aléatoire cryptographique (sans biais de modulo)
// ---------------------------------------------------------------------------
export function generatePassword(opts = {}) {
  const {
    length = 20,
    lower = true,
    upper = true,
    digits = true,
    symbols = true,
    noAmbiguous = false,
  } = opts

  let pool = ''
  let required = []
  if (lower) { pool += SETS.lower; required.push(SETS.lower) }
  if (upper) { pool += SETS.upper; required.push(SETS.upper) }
  if (digits) { pool += SETS.digits; required.push(SETS.digits) }
  if (symbols) { pool += SETS.symbols; required.push(SETS.symbols) }
  if (!pool) { pool = SETS.lower; required.push(SETS.lower) }

  if (noAmbiguous) {
    const filter = (s) => [...s].filter((c) => !AMBIGUOUS.includes(c)).join('')
    pool = filter(pool)
    required = required.map(filter).filter(Boolean)
    if (!pool) pool = filter(SETS.lower) || SETS.lower
  }

  const pick = (chars) => {
    const limit = Math.floor(0x100000000 / chars.length) * chars.length
    const buf = new Uint32Array(1)
    let v
    do { crypto.getRandomValues(buf); v = buf[0] } while (v >= limit)
    return chars[v % chars.length]
  }

  const chars = []
  for (const set of required) chars.push(pick(set))
  while (chars.length < length) chars.push(pick(pool))

  // Mélange (Fisher-Yates) avec entropie cryptographique
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1)
    let j
    const limit = Math.floor(0x100000000 / (i + 1)) * (i + 1)
    do { crypto.getRandomValues(buf); j = buf[0] % (i + 1) } while (j >= limit)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.slice(0, Math.max(4, length)).join('')
}

// ---------------------------------------------------------------------------
// Analyse de robustesse
// ---------------------------------------------------------------------------
const KEYBOARDS = ['qwertyuiop', 'asdfghjkl', 'zxcvbn', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', '1234567890']

function hasSequence(pw) {
  const s = pw.toLowerCase()
  for (let i = 0; i + 2 < s.length; i++) {
    const a = s.charCodeAt(i), b = s.charCodeAt(i + 1), c = s.charCodeAt(i + 2)
    if (b - a === 1 && c - b === 1) return true // 123, abc…
    if (a - b === 1 && b - c === 1) return true // 321, cba…
  }
  for (const row of KEYBOARDS) {
    if (s.includes(row.slice(0, 5)) || s.includes([...row].reverse().join('').slice(0, 5))) return true
  }
  return false
}

function hasRepeat(pw) {
  return /(.)\1{2,}/.test(pw) || /(..)\1{1,}/.test(pw) && /(.)\1{1,}/.test(pw)
}

export function crackTimeText(bits) {
  // Hypothèse : attaque hors ligne à 10 milliards d'essais/seconde
  const seconds = Math.pow(2, Math.max(0, bits)) / 1e10
  if (seconds < 0.001) return 'instantanément'
  if (seconds < 1) return 'moins d’une seconde'
  if (seconds < 60) return `${Math.round(seconds)} secondes`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86400) return `${Math.round(seconds / 3600)} heures`
  const years = seconds / 31557600
  if (years < 1) return `${Math.round(seconds / 86400)} jours`
  if (years < 1000) return `${Math.round(years)} an${years >= 2 ? 's' : ''}`
  if (years < 1e6) return `${Math.round(years / 1000)} milliers d’années`
  if (years < 1e9) return `${Math.round(years / 1e6)} millions d’années`
  if (years < 1e12) return `${Math.round(years / 1e9)} milliards d’années`
  return 'des milliards d’années'
}

export function analyzePassword(pw) {
  const issues = []
  const good = []
  if (!pw) return { score: 0, bits: 0, level: '—', issues: [], good: [], crack: '—' }

  const len = pw.length
  const classes =
    (/[a-z]/.test(pw) ? 1 : 0) +
    (/[A-Z]/.test(pw) ? 1 : 0) +
    (/[0-9]/.test(pw) ? 1 : 0) +
    (/[^a-zA-Z0-9]/.test(pw) ? 1 : 0)

  let charset = 0
  if (/[a-z]/.test(pw)) charset += 26
  if (/[A-Z]/.test(pw)) charset += 26
  if (/[0-9]/.test(pw)) charset += 10
  if (/[^a-zA-Z0-9]/.test(pw)) charset += 32

  let bits = len * Math.log2(Math.max(2, charset))

  // --- Détections ---
  const lower = pw.toLowerCase()
  const flat = deleet(pw)
  if (COMMON.has(lower)) {
    issues.push({ t: 'Mot de passe présent dans les fuites les plus courantes', d: -100 })
    bits = Math.min(bits, 8)
  } else if (COMMON.has(flat)) {
    issues.push({ t: 'Variante connue d’un mot de passe courant (« p@ssw0rd »…)', d: -60 })
    bits = Math.min(bits, 16)
  }
  if (hasSequence(pw)) {
    issues.push({ t: 'Séquences de clavier ou de lettres (abc, 123, qwerty)', d: -25 })
    bits -= 25
  }
  if (hasRepeat(pw)) {
    issues.push({ t: 'Caractères répétés (aaa, 111)', d: -18 })
    bits -= 18
  }
  if (/(19|20)\d{2}/.test(pw)) {
    issues.push({ t: 'Une année détectée (facile à deviner)', d: -10 })
    bits -= 10
  }
  if (classes === 1) {
    issues.push({ t: 'Une seule catégorie de caractères', d: -20 })
    bits -= 20
  }
  if (len < 8) {
    issues.push({ t: 'Trop court (8 caractères minimum)', d: -30 })
    bits = Math.min(bits, 20)
  } else if (len < 12) {
    issues.push({ t: 'Court : visez 12 caractères ou plus', d: -10 })
    bits -= 8
  }

  // --- Points forts ---
  if (len >= 16) good.push('Longueur excellente (16+ caractères)')
  else if (len >= 12) good.push('Bonne longueur (12+ caractères)')
  if (classes >= 3) good.push('Mélange de majuscules, chiffres et symboles')
  else if (classes === 2) good.push('Deux catégories de caractères')
  if (!COMMON.has(lower) && !issues.some((i) => i.t.includes('courantes'))) good.push('Absent des listes de fuites connues')
  if (!/(19|20)\d{2}/.test(pw)) good.push('Aucune année personnelle détectée')

  bits = Math.max(0, bits)
  const score = Math.max(0, Math.min(100, Math.round((bits / 75) * 100)))

  let level = 'Très faible'
  if (score >= 85) level = 'Excellent'
  else if (score >= 65) level = 'Robuste'
  else if (score >= 40) level = 'Moyen'
  else if (score >= 20) level = 'Faible'

  return { score, bits: Math.round(bits), level, issues, good, crack: crackTimeText(bits) }
}

// Vérification de fuite via l'API Have I Been Pwned (k-anonymité :
// seul le préfixe SHA-1 à 5 caractères quitte votre appareil)
export async function checkBreached(pw) {
  const enc = new TextEncoder().encode(pw)
  const hash = await crypto.subtle.digest('SHA-1', enc)
  const hex = [...new Uint8Array(hash)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join('')
  const prefix = hex.slice(0, 5)
  const suffix = hex.slice(5)

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)
  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { 'Add-Padding': 'true' },
      signal: ctrl.signal,
    })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const body = await res.text()
    const line = body.split('\n').find((l) => l.startsWith(suffix + ':'))
    const count = line ? parseInt(line.split(':')[1], 10) : 0
    return { known: count > 0, count, offline: false }
  } catch {
    return { known: null, count: 0, offline: true }
  } finally {
    clearTimeout(timer)
  }
}
