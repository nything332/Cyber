// Coffre-fort de mots de passe chiffré : PBKDF2-SHA256 (200k) + AES-256-GCM
// La clé dérivée ne quitte jamais la mémoire de l'onglet ; rien n'est stocké en clair.

const KEY = 'cg_vault'
const ITERATIONS = 200000

const te = new TextEncoder()
const td = new TextDecoder()

function b64(bytes) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}
function unb64(str) {
  const bin = atob(str)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export function vaultExists() {
  try {
    return !!localStorage.getItem(KEY)
  } catch {
    return false
  }
}

export function readEnvelope() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

async function deriveKey(passphrase, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function createVault(passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveKey(passphrase, salt)
  const envelope = await encryptInto(key, { entries: [], createdAt: Date.now() }, salt)
  localStorage.setItem(KEY, JSON.stringify(envelope))
  return key
}

export async function unlockVault(passphrase) {
  const env = readEnvelope()
  if (!env) throw new Error('Aucun coffre-fort trouvé')
  const key = await deriveKey(passphrase, unb64(env.salt))
  const data = await decryptWith(key, env)
  return { key, data }
}

async function encryptInto(key, obj, salt) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)))
  return { v: 1, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) }
}

async function decryptWith(key, env) {
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: unb64(env.iv) },
      key,
      unb64(env.data)
    )
    return JSON.parse(td.decode(plain))
  } catch {
    throw new Error('Mot de passe incorrect ou données corrompues')
  }
}

export async function saveVault(key, data) {
  const env = readEnvelope()
  if (!env) throw new Error('Aucun coffre-fort')
  const next = await encryptInto(key, data, unb64(env.salt))
  // conserve le même sel
  next.salt = env.salt
  localStorage.setItem(KEY, JSON.stringify(next))
}

export function deleteVault() {
  localStorage.removeItem(KEY)
}

export function estimateCrackSpeed(hint) {
  return hint
}
