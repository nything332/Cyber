// ============================================================
// Bruce Édu — accès aux vrais outils (natif Android + Web)
// ============================================================

// ---------- Natif (APK Android) ----------
export function nativeAvailable() {
  try {
    return !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BruceTools)
  } catch {
    return false
  }
}

function native() {
  const p = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BruceTools
  if (!p) throw new Error('NATIVE_ONLY')
  return p
}

export async function wifiScan() {
  return native().wifiScan()
}

export async function wifiInfo() {
  return native().wifiInfo({ op: 'info' })
}

export async function bleSpam(type, durationMs) {
  return native().bleSpam({ type, durationMs })
}

export async function portScan(host, ports) {
  return native().portScan({ host, ports })
}

export async function certInfo(host, port = 443) {
  return native().certInfo({ host, port })
}

export async function httpAudit(url) {
  return native().httpAudit({ url })
}

export async function nfcRead() {
  return native().nfcRead()
}

export async function httpLoad(url, durationMs, concurrency) {
  return native().httpLoad({ url, durationMs, concurrency })
}

// ---------- Web réel ----------
export async function networkInfo() {
  const r = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error('Service IP indisponible')
  const j = await r.json()
  if (j.success === false) throw new Error(j.message || 'IP introuvable')
  return {
    ip: j.ip,
    city: j.city,
    region: j.region,
    country: j.country,
    isp: j.connection && j.connection.isp,
    org: j.connection && j.connection.org,
    asn: j.connection && j.connection.asn,
    timezone: j.timezone && j.timezone.id,
  }
}

const DNS_TYPES = { A: 1, AAAA: 28, MX: 15, TXT: 16, CNAME: 5, NS: 2 }

export async function dnsLookup(name, type = 'A') {
  const q = `name=${encodeURIComponent(name)}&type=${type}`
  try {
    const r = await fetch(`https://dns.google/resolve?${q}`, { signal: AbortSignal.timeout(8000) })
    if (r.ok) {
      const j = await r.json()
      if (j.Status !== undefined) return normalizeDns(j, type)
    }
  } catch { /* bascule sur Cloudflare */ }
  const r2 = await fetch(`https://cloudflare-dns.com/dns-query?${q}`, {
    headers: { Accept: 'application/dns-json' },
    signal: AbortSignal.timeout(8000),
  })
  if (!r2.ok) throw new Error('Résolveur DNS injoignable')
  const j2 = await r2.json()
  return normalizeDns(j2, type)
}

function normalizeDns(j, type) {
  const answers = (j.Answer || []).map((a) => ({
    name: a.name,
    type: typeName(a.type || DNS_TYPES[type]),
    ttl: a.TTL,
    data: a.data,
  }))
  return { status: j.Status, answers }
}

function typeName(t) {
  return { 1: 'A', 28: 'AAAA', 15: 'MX', 16: 'TXT', 5: 'CNAME', 2: 'NS', 6: 'SOA' }[t] || String(t)
}

export function webrtcLeak() {
  return new Promise((resolve) => {
    if (typeof RTCPeerConnection === 'undefined') {
      resolve({ supported: false, ips: [] })
      return
    }
    const found = new Set()
    let done = false
    const finish = () => {
      if (done) return
      done = true
      try {
        pc.close()
      } catch { /* déjà fermé */ }
      resolve({ supported: true, ips: [...found] })
    }
    let pc
    try {
      pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
      pc.createDataChannel('cyberguard')
      pc.createOffer()
        .then((o) => pc.setLocalDescription(o))
        .catch(() => finish())
      pc.onicecandidate = (e) => {
        if (!e.candidate) {
          finish()
          return
        }
        const addr = e.candidate.address
        if (addr) found.add(addr)
      }
    } catch {
      finish()
      return
    }
    setTimeout(finish, 3500)
  })
}

// ---------- Bluetooth LE réel (Web Bluetooth) ----------
export function bleSupported() {
  return typeof navigator !== 'undefined' && !!navigator.bluetooth
}

export async function bleChooseDevice() {
  if (!bleSupported()) throw new Error('UNSUPPORTED')
  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: [
      '0000180f-0000-1000-8000-00805f9b34fb', // battery
      '0000180a-0000-1000-8000-00805f9b34fb', // device info
      '00001800-0000-1000-8000-00805f9b34fb', // generic access
    ],
  })
  return device
}

export async function bleReadServices(device) {
  const server = await device.gatt.connect()
  const services = await server.getPrimaryServices()
  const out = []
  for (const s of services) {
    out.push({ uuid: s.uuid, name: serviceName(s.uuid) })
  }
  return out
}

function serviceName(uuid) {
  const short = {
    '0000180f-0000-1000-8000-00805f9b34fb': 'Battery Service',
    '0000180a-0000-1000-8000-00805f9b34fb': 'Device Information',
    '00001800-0000-1000-8000-00805f9b34fb': 'Generic Access',
    '00001812-0000-1000-8000-00805f9b34fb': 'HID (clavier/souris)',
    '0000180d-0000-1000-8000-00805f9b34fb': 'Heart Rate',
  }
  if (short[uuid]) return short[uuid]
  const m = uuid.match(/^0000([0-9a-f]{4})-0000-1000-8000-00805f9b34fb$/i)
  if (m) return `Service 0x${m[1].toUpperCase()}`
  return 'Service personnalisé'
}

// ---------- NFC réel (Web NFC) ----------
export function nfcSupported() {
  return typeof window !== 'undefined' && 'NDEFReader' in window
}

export async function nfcStart(onRecord, onError) {
  if (!nfcSupported()) throw new Error('UNSUPPORTED')
  const reader = new NDEFReader()
  reader.onreading = (event) => {
    for (const rec of event.message.records) {
      onRecord(decodeRecord(rec))
    }
  }
  reader.onreadingerror = () => {
    onError && onError('Étiquette illisible (format non NDEF ?)')
  }
  await reader.scan()
  return reader
}

function decodeRecord(rec) {
  const out = { type: rec.recordType || 'unknown', text: '' }
  try {
    if (rec.recordType === 'text') {
      const dec = new TextDecoder('utf-8')
      const bytes = new Uint8Array(rec.data)
      const status = bytes[0]
      const langLen = status & 0x3f
      const lang = dec.decode(bytes.slice(1, 1 + langLen))
      out.text = dec.decode(bytes.slice(1 + langLen))
      out.lang = lang
    } else if (rec.recordType === 'url') {
      out.text = decodeUrl(rec)
    } else if (rec.recordType === 'mime') {
      out.text = new TextDecoder('utf-8').decode(new Uint8Array(rec.data)).slice(0, 300)
    } else {
      out.text = `[données binaires ${new Uint8Array(rec.data).length} octets]`
    }
  } catch {
    out.text = '[décodage impossible]'
  }
  return out
}

const URL_PREFIXES = [
  'http://www.', 'https://www.', 'http://', 'https://', 'tel:', 'mailto:', 'ftp://',
  'https://', 'irc://', 'https://', 'mms://',
]

function decodeUrl(rec) {
  const bytes = new Uint8Array(rec.data)
  const code = bytes[0]
  const prefix =
    code < URL_PREFIXES.length
      ? URL_PREFIXES[code]
      : code === 0xff
        ? ''
        : `x-${code}-`
  const body = new TextDecoder('utf-8').decode(bytes.slice(1))
  return prefix + body
}
