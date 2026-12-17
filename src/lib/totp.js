// Authentification à double facteur (TOTP, RFC 6238) — 100 % local

export function base32Decode(input) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const clean = (input || '').toUpperCase().replace(/[\s-]/g, '').replace(/=+$/, '')
  let bits = 0
  let value = 0
  const out = []
  for (const c of clean) {
    const idx = chars.indexOf(c)
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return new Uint8Array(out)
}

function base32Encode(bytes) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0
  let value = 0
  let out = ''
  for (const b of bytes) {
    value = (value << 8) | b
    bits += 8
    while (bits >= 5) {
      out += chars[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) out += chars[(value << (5 - bits)) & 31]
  return out
}

export function randomSecret() {
  const bytes = new Uint8Array(20)
  crypto.getRandomValues(bytes)
  return base32Encode(bytes)
}

export function formatSecret(s) {
  return (s || '').toUpperCase().replace(/[\s-]/g, '').replace(/(.{4})/g, '$1 ').trim()
}

const PERIOD = 30

export async function totp(secret, at = Date.now()) {
  const keyBytes = base32Decode(secret)
  if (keyBytes.length < 10) throw new Error('Secret TOTP invalide (base32 attendu)')

  const counter = Math.floor(Math.floor(at / 1000) / PERIOD)
  const msg = new ArrayBuffer(8)
  const view = new DataView(msg)
  view.setUint32(0, Math.floor(counter / 0x100000000))
  view.setUint32(4, counter >>> 0)

  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg))

  const offset = sig[sig.length - 1] & 0x0f
  const bin =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff)

  const code = bin % 1_000_000
  const elapsed = Math.floor(at / 1000) % PERIOD
  return { code: String(code).padStart(6, '0'), remaining: PERIOD - elapsed, period: PERIOD }
}

export async function verifyTotp(secret, token, window = 1) {
  const now = Date.now()
  for (let w = -window; w <= window; w++) {
    const { code } = await totp(secret, now + w * PERIOD * 1000)
    if (code === String(token).trim()) return true
  }
  return false
}
