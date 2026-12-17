import { useEffect, useState } from 'react'
import {
  nativeAvailable, wifiScan, wifiInfo, bleSpam, portScan, certInfo, httpAudit,
  networkInfo, dnsLookup, webrtcLeak, nfcRead, httpLoad,
  bleSupported, bleChooseDevice, bleReadServices,
  nfcSupported, nfcStart,
} from '../bruce/api.js'

const TOOLS = [
  { id: 'wifi', icon: '📡', name: 'Scan Wi-Fi', sub: 'Réseaux, canaux, connexion', mode: 'apk' },
  { id: 'blespam', icon: '📢', name: 'Testeur d’appairage', sub: 'Publicité BLE de test (rafale bornée)', mode: 'apk' },
  { id: 'deauth', icon: '💀', name: 'Death · anti-deauth', sub: 'Trame 802.11 ciblée + pcap de test', mode: 'both' },
  { id: 'dos', icon: '🌊', name: 'Test de charge (DoS)', sub: 'Stress de vos sites — borné 30 s', mode: 'both' },
  { id: 'ports', icon: '🔌', name: 'Port scanner', sub: 'Connexions TCP réelles', mode: 'both' },
  { id: 'tls', icon: '🔐', name: 'Certificat TLS', sub: 'Vrai certificat d’un site', mode: 'apk' },
  { id: 'headers', icon: '📝', name: 'Audit HTTP', sub: 'Vrais en-têtes de sécurité', mode: 'apk' },
  { id: 'ble', icon: '🔵', name: 'Scanner BLE', sub: 'Périphériques Bluetooth réels', mode: 'web' },
  { id: 'nfc', icon: '📇', name: 'Lecteur NFC', sub: 'Lire de vraies étiquettes', mode: 'both' },
  { id: 'net', icon: '🌐', name: 'Réseau & DNS', sub: 'IP, DNS, latence réelle', mode: 'web' },
  { id: 'leak', icon: '🕵️', name: 'Fuite WebRTC', sub: 'IPs locales visibles ?', mode: 'web' },
]

export default function Bruce() {
  const [tool, setTool] = useState(null)

  if (tool) {
    const t = TOOLS.find((x) => x.id === tool)
    const Comp = VIEWS[tool]
    return (
      <div className="screen">
        <button className="back-btn" onClick={() => setTool(null)} type="button">← Retour</button>
        <Comp tool={t} />
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="bruce-banner card">
        <div className="bruce-banner-title">⚠️ Usage autorisé uniquement sur vos propres équipements</div>
        <p>Outils réels, exécution locale. Interdiction d’attaquer un réseau sans autorisation (art. 323-1 CP).</p>
      </div>

      <div className="bruce-menu">
        {TOOLS.map((t) => (
          <button className="bruce-item" key={t.id} onClick={() => setTool(t.id)} type="button">
            <span className="bi-icon">{t.icon}</span>
            <span className="bi-text">
              <strong>{t.name}</strong>
              <small>{t.sub}</small>
            </span>
            <span className={`mode-chip ${t.mode === 'apk' ? 'apk' : 'web'}`}>
              {t.mode === 'apk' ? 'APK' : t.mode === 'both' ? 'APK+Web' : 'Web'}
            </span>
            <span className="bi-arrow">›</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Coque
// ---------------------------------------------------------------------------
function ToolView({ tool, children }) {
  return (
    <div className="panel">
      <div className="tool-head card">
        <span className="tool-icon">{tool.icon}</span>
        <div>
          <h2>{tool.name}</h2>
          <p className="hint">{tool.sub}</p>
        </div>
        <span className="real-badge">● RÉEL</span>
      </div>
      {children}
    </div>
  )
}

function ApkOnly({ tool }) {
  return (
    <div className="card apk-only">
      <div className="apk-only-icon">📱</div>
      <strong>Nécessite l’APK Android</strong>
      <p className="hint">{tool.name} utilise les API système du téléphone.</p>
      <a className="btn btn-primary" href="https://github.com/nything332/Cyber/releases" target="_blank" rel="noreferrer">
        ⬇ Télécharger l’APK
      </a>
    </div>
  )
}

function Lessons({ how, defend }) {
  return (
    <>
      <details className="fold">
        <summary>⚙️ Comment ça marche</summary>
        <p>{how}</p>
      </details>
      <details className="fold">
        <summary>🛡️ Comment se défendre</summary>
        <ul className="defend-list">
          {defend.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      </details>
    </>
  )
}

function ErrBox({ msg }) {
  if (!msg) return null
  return <div className="form-error">{msg}</div>
}

// ---------------------------------------------------------------------------
// 📡 Scan Wi-Fi réel
// ---------------------------------------------------------------------------
function WifiTool({ tool }) {
  const [nets, setNets] = useState(null)
  const [meta, setMeta] = useState(null)
  const [conn, setConn] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!nativeAvailable()) return
    let alive = true
    wifiInfo()
      .then((r) => alive && setConn(r))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const scan = async () => {
    if (!nativeAvailable()) return
    setBusy(true)
    setErr('')
    try {
      const r = await wifiScan()
      setNets(r.networks)
      setMeta(r)
      try {
        setConn(await wifiInfo())
      } catch { /* info secondaire */ }
    } catch (e) {
      setErr(e && e.message ? e.message : 'Scan refusé')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolView tool={tool}>
      {!nativeAvailable() ? (
        <ApkOnly tool={tool} />
      ) : (
        <>
          {conn && conn.connected && (
            <div className="card scan-result">
              <div className="findings-title">📶 Connexion actuelle</div>
              <div className="exif-grid">
                <Exif k="Réseau" v={conn.ssid || '—'} />
                <Exif k="Adresse IP" v={conn.ip} />
                <Exif k="Passerelle" v={conn.gateway} />
                <Exif k="DNS" v={[conn.dns1, conn.dns2].filter((d) => d && d !== '0.0.0.0').join(' · ') || '—'} />
                <Exif k="Débit" v={`${conn.linkSpeed} Mb/s`} />
                <Exif k="Signal" v={`${conn.rssi} dBm · ch ${conn.channel} · ${conn.frequency} MHz`} />
                <Exif k="BSSID" v={conn.bssid || '—'} />
              </div>
            </div>
          )}

          <button className="btn btn-primary btn-block" onClick={scan} disabled={busy} type="button">
            {busy ? '⏳ Scan en cours…' : '📡 Scanner les réseaux'}
          </button>
          <ErrBox msg={err} />
          {meta && meta.locationOn === false && (
            <div className="warn-note">📍 Activez la <strong>localisation</strong> Android (obligatoire pour scanner).</div>
          )}
          {meta && meta.wifiOn === false && <div className="warn-note">📶 Wi-Fi désactivé.</div>}
          {meta && meta.throttled && <div className="warn-note">⏳ Limite Android atteinte — derniers résultats affichés.</div>}

          {nets && nets.length > 0 && <ChannelGraph nets={nets} />}

          {nets && (
            <div className="ap-list">
              <div className="result-summary card">
                <strong>{nets.length} réseau(x)</strong>
              </div>
              {nets.map((n, i) => (
                <ApRow key={n.bssid + i} n={n} />
              ))}
            </div>
          )}
        </>
      )}

      <Lessons
        how="Le téléphone écoute les balises (beacons) des box et interroge la table de scan du système : SSID, BSSID, puissance dBm, canal et sécurité annoncée. Android impose la permission de localisation pour empêcher la géolocalisation cachée via les BSSID."
        defend={[
          'Jamais de compte sensible sur un réseau ouvert (rouge).',
          'WPA2 minimum, WPA3 si possible : WEP et WPA1 sont cassés en minutes.',
          'Désactivez la connexion automatique aux réseaux ouverts (faux point d’attaque).',
        ]}
      />
    </ToolView>
  )
}

function ApRow({ n }) {
  const open = n.security === 'OUVERT'
  return (
    <div className={`ap-row ${open ? 'is-open' : ''}`}>
      <div className="ap-main">
        <strong>{n.ssid}</strong>
        <span className={`sec-chip sec-${n.security.toLowerCase()}`}>{n.security}</span>
      </div>
      <div className="ap-meta mono">{n.rssi} dBm · ch {n.channel} · {n.freq} MHz · {n.bssid}</div>
      {open && <div className="ap-warn">⚠️ Non chiffré.</div>}
    </div>
  )
}

function ChannelGraph({ nets }) {
  const byCh = {}
  for (const n of nets) {
    if (n.channel > 0) {
      if (!byCh[n.channel]) byCh[n.channel] = []
      byCh[n.channel].push(n)
    }
  }
  const chans = Object.keys(byCh).map(Number).sort((a, b) => a - b)
  if (chans.length === 0) return null
  const max = Math.max(...chans.map((c) => byCh[c].length))
  return (
    <div className="card">
      <div className="findings-title">📊 Occupation des canaux</div>
      <div className="ch-graph">
        {chans.map((c) => {
          const best = Math.max(...byCh[c].map((n) => n.rssi))
          const congested = byCh[c].length >= max && max > 1
          return (
            <div className="ch-col" key={c} title={`Canal ${c} : ${byCh[c].length} réseau(x), meilleur signal ${best} dBm`}>
              <div
                className={`ch-bar ${congested ? 'busy' : ''}`}
                style={{ height: `${Math.max(12, (byCh[c].length / max) * 100)}%` }}
              />
              <span>{c}</span>
            </div>
          )
        })}
      </div>
      <span className="hint">
        En 2,4 GHz, seuls les canaux <strong>1 / 6 / 11</strong> ne se chevauchent pas — choisissez le moins
        chargé. Les canaux hauts (36…) sont en 5 GHz.
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 📢 Testeur d'appairage BLE (rafale bornée)
// ---------------------------------------------------------------------------
const SPAM_TYPES = [
  { id: 'apple', label: 'Apple — AirPods', detail: 'Popup d’appairage ProximityPair (iOS)' },
  { id: 'apple_nd', label: 'Apple — « Not Your Device »', detail: 'Variante proche appareil (iOS)' },
  { id: 'google', label: 'Google Fast Pair', detail: '« Nouvel appareil à proximité » (Android)' },
  { id: 'samsung', label: 'Samsung Galaxy Watch', detail: 'Popup EasySetup (Android Samsung)' },
  { id: 'microsoft', label: 'Microsoft Swift Pair', detail: 'Popup appairage (Windows)' },
]

function BleSpamTool({ tool }) {
  const [type, setType] = useState('apple')
  const [duration, setDuration] = useState(8000)
  const [agreed, setAgreed] = useState(false)
  const [running, setRunning] = useState(false)
  const [left, setLeft] = useState(0)
  const [result, setResult] = useState('')
  const [err, setErr] = useState('')

  const start = async () => {
    if (!nativeAvailable() || !agreed || running) return
    setErr('')
    setResult('')
    setRunning(true)
    setLeft(Math.round(duration / 1000))
    const tick = setInterval(() => {
      setLeft((x) => {
        if (x <= 1) {
          clearInterval(tick)
          return 0
        }
        return x - 1
      })
    }, 1000)
    try {
      await bleSpam(type, duration)
      setResult(`✓ Rafale terminée — ${duration / 1000} s de publicités envoyées. Observez maintenant vos appareils de test.`)
    } catch (e) {
      setErr(e && e.message ? e.message : 'Échec')
    } finally {
      clearInterval(tick)
      setRunning(false)
      setLeft(0)
    }
  }

  return (
    <ToolView tool={tool}>
      {!nativeAvailable() ? (
        <ApkOnly tool={tool} />
      ) : (
        <>
          <div className="warn-note">
            📢 <strong>Portée : tous les appareils à ~10-30 m réagissent</strong> — une publicité BLE ne se
            cible pas. Utilisez cet outil uniquement dans une <strong>zone où seuls vos appareils de test
            sont présents</strong>. Rafale bornée à 15 s maximum.
          </div>

          <div className="card form-card">
            <div className="findings-title">Type de publicité (payloads réels de recherche)</div>
            <div className="chips">
              {SPAM_TYPES.map((s) => (
                <button
                  key={s.id}
                  className={`chip ${type === s.id ? 'chip-active' : ''}`}
                  onClick={() => setType(s.id)}
                  disabled={running}
                  type="button"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <span className="hint">{SPAM_TYPES.find((s) => s.id === type).detail}</span>

            <div className="findings-title">Durée de la rafale</div>
            <div className="chips">
              {[5000, 10000, 15000].map((d) => (
                <button
                  key={d}
                  className={`chip ${duration === d ? 'chip-active' : ''}`}
                  onClick={() => setDuration(d)}
                  disabled={running}
                  type="button"
                >
                  {d / 1000} s
                </button>
              ))}
            </div>

            <label className="switch-row engage">
              <span>
                Je certifie tester sur <strong>mes propres appareils</strong>, dans une zone sans appareils
                de tiers.
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={agreed}
                className={`switch ${agreed ? 'on' : ''}`}
                onClick={() => setAgreed(!agreed)}
                disabled={running}
              >
                <span className="knob" />
              </button>
            </label>

            <button
              className="btn btn-primary btn-block"
              onClick={start}
              disabled={!agreed || running || !nativeAvailable()}
              type="button"
            >
              {running ? `⏳ Rafale en cours… ${left} s` : `📢 Lancer la rafale (${duration / 1000} s)`}
            </button>
            <ErrBox msg={err} />
            {result && <div className="ok-note card">{result}</div>}
          </div>
        </>
      )}

      <Lessons
        how="Ces payloads sont des publicités BLE réelles issues des travaux de recherche publics (AppleJuice, Flipper Zero ble_spam, Bruce). Chaque type imite le paquet qu’un fabricant envoie normalement : Apple Continuity ProximityPair (0x004C, modèle AirPods…) déclenche la popup d’appairage iOS ; Google Fast Pair (service FE2C) la bannière « appareil à proximité » d’Android ; Samsung (0x0075) et Microsoft (0x0006) font pareil pour leurs écosystèmes. Les OS réagissent car ils font confiance à ces paquets « standard » — et les versions récentes corrigent progressivement les vecteurs connus."
        defend={[
          'Mettez à jour l’OS : les correctifs désactivent les vecteurs de popup connus.',
          'Ne pairez jamais un appareil qui apparaît sans que vous l’ayez demandé.',
          'Ces publicités ne donnent AUCUN accès : elles ne sont qu’une nuisance — ne paniquez pas, refusez.',
          'Sur iPhone : réglages Bluetooth, ignorez la demande ; sur Android : « Annuler » puis vérifiez les appareils appairés.',
          'Côté détecteur : une rafale de publicités 0x004C/FE2C à haute cadence avec MAC changeant est un signal d’anomalie.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🛡️ Kit anti-deauth : anatomie de trame + pcap de test
// ---------------------------------------------------------------------------
const REASONS = [
  { v: 1, t: '1 — Non spécifié' },
  { v: 2, t: '2 — Authentification invalide' },
  { v: 3, t: '3 — Le STA quitte le réseau' },
  { v: 4, t: '4 — Inactivité' },
  { v: 7, t: '7 — Classe 2 (non authentifié)' },
  { v: 8, t: '8 — Classe 3 (non associé)' },
  { v: 15, t: '15 — Handshake 4-way expiré' },
]

function DeauthKit({ tool }) {
  const [da, setDa] = useState('FF:FF:FF:FF:FF:FF')
  const [sa, setSa] = useState('AA:BB:CC:DD:EE:FF')
  const [bssid, setBssid] = useState('AA:BB:CC:DD:EE:FF')
  const [reason, setReason] = useState(7)
  const [pcapMsg, setPcapMsg] = useState('')
  const [scanNets, setScanNets] = useState(null)
  const [scanBusy, setScanBusy] = useState(false)
  const [scanErr, setScanErr] = useState('')

  const pickFromScan = async () => {
    setScanBusy(true)
    setScanErr('')
    try {
      const r = await wifiScan()
      setScanNets(r.networks || [])
    } catch (e) {
      setScanErr(e && e.message ? e.message : 'Scan impossible')
    } finally {
      setScanBusy(false)
    }
  }

  const validMac = (m) => /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/.test(m.trim())
  const ok = validMac(da) && validMac(sa) && validMac(bssid)

  const macBytes = (m) => m.trim().split(':').map((x) => parseInt(x, 16))

  const frameBytes = () => {
    const b = [0xc0, 0x00, 0x00, 0x00] // Frame Control (déauth) + Duration
    b.push(...macBytes(da)) // DA
    b.push(...macBytes(sa)) // SA
    b.push(...macBytes(bssid)) // BSSID
    b.push(0x00, 0x00) // Sequence control
    b.push(reason & 0xff, 0x00) // Reason code (2 octets)
    return b
  }

  const hex = (bytes) => bytes.map((x) => x.toString(16).padStart(2, '0').toUpperCase()).join(' ')

  const FIELDS = () => {
    const b = frameBytes()
    return [
      { off: '00', len: '2', name: 'Frame Control', hex: hex(b.slice(0, 2)), note: '0xC000 = management, sous-type déauth' },
      { off: '02', len: '2', name: 'Duration', hex: hex(b.slice(2, 4)), note: '0x0000' },
      { off: '04', len: '6', name: 'DA (destinataire)', hex: hex(b.slice(4, 10)), note: 'FF:FF:FF:FF:FF:FF = broadcast (tous les STA)' },
      { off: '10', len: '6', name: 'SA (émetteur)', hex: hex(b.slice(10, 16)), note: 'Dans une vraie attaque : le BSSID de la victime (usurpation)' },
      { off: '16', len: '6', name: 'BSSID', hex: hex(b.slice(16, 22)), note: 'Le point d’accès visé' },
      { off: '22', len: '2', name: 'Sequence', hex: hex(b.slice(22, 24)), note: 'Numéro de séquence (0 ici)' },
      { off: '24', len: '2', name: 'Reason code', hex: hex(b.slice(24, 26)), note: `Code ${reason} : raison officielle de la déconnexion` },
    ]
  }

  const downloadPcap = () => {
    if (!ok) return
    const frame = frameBytes()
    const now = Math.floor(Date.now() / 1000)
    const packets = []
    for (let i = 0; i < 10; i++) {
      const radiotap = [0x00, 0x00, 0x08, 0x00, 0x00, 0x00, 0x00, 0x00]
      packets.push({ ts: now, us: i * 100000, data: [...radiotap, ...frame] })
    }
    const out = []
    // En-tête global pcap (magic LE, v2.4, snaplen 65535, linktype 127 = radiotap)
    out.push(0xd4, 0xc3, 0xb2, 0xa1, 0x02, 0x00, 0x04, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0xff, 0xff, 0x00, 0x00, 0x7f, 0x00, 0x00, 0x00)
    const u32 = (n) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >>> 24) & 0xff]
    for (const p of packets) {
      out.push(...u32(p.ts), ...u32(p.us), ...u32(p.data.length), ...u32(p.data.length))
      out.push(...p.data)
    }
    const blob = new Blob([new Uint8Array(out)], { type: 'application/vnd.tcpdump.pcap' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'deauth-test-10frames.pcap'
    a.click()
    URL.revokeObjectURL(a.href)
    setPcapMsg('✅ Fichier généré — 10 trames de déauth à importer dans votre compteur (Wireshark, ou replay sous votre contrôle).')
  }

  return (
    <ToolView tool={tool}>
      <div className="warn-note">
        🎯 <strong>Pourquoi pas un émetteur ?</strong> Un téléphone ne peut ni émettre ni voir de trames
        802.11 brutes (monitor mode requis) — c’est matériellement impossible, quelle que soit la cible.
        Pour <strong>tester votre compteur</strong>, voici ce qui est vraiment utile : le format exact de la
        trame et un fichier de test à injecter depuis <strong>votre</strong> matériel de détection.
      </div>

      <div className="card form-card">
        <div className="findings-title">🔧 Construction de la trame (en direct)</div>
        <div className="mac-grid">
          <label className="field">
            <span>DA — destinataire</span>
            <input className="input mono" value={da} onChange={(e) => setDa(e.target.value.toUpperCase())} />
          </label>
          <label className="field">
            <span>SA — émetteur</span>
            <input className="input mono" value={sa} onChange={(e) => setSa(e.target.value.toUpperCase())} />
          </label>
          <label className="field">
            <span>BSSID — AP ciblé</span>
            <input className="input mono" value={bssid} onChange={(e) => setBssid(e.target.value.toUpperCase())} />
          </label>
        </div>
        {nativeAvailable() && (
          <div className="scan-target">
            <button className="btn" onClick={pickFromScan} disabled={scanBusy} type="button">
              {scanBusy ? '⏳ Scan en cours…' : '📡 Choisir la cible dans le scan Wi-Fi'}
            </button>
            {scanErr && <div className="form-error">{scanErr}</div>}
            {scanNets && scanNets.length === 0 && <span className="hint">Aucun réseau trouvé.</span>}
            {scanNets && scanNets.length > 0 && (
              <div className="chips">
                {scanNets.slice(0, 24).map((n) => (
                  <button
                    key={n.bssid}
                    className={`chip ${bssid === n.bssid ? 'chip-active' : ''}`}
                    onClick={() => {
                      setBssid(n.bssid)
                      setSa(n.bssid)
                    }}
                    type="button"
                    title={n.bssid}
                  >
                    {n.ssid || '(hors champ)'} · ch {n.channel}
                  </button>
                ))}
              </div>
            )}
            <span className="hint">
              La cible choisie remplit BSSID + SA (le SA d’une vraie trame déauth provient de l’AP
              usurpé). Cochez la case de broadcast si vous visez tous les clients.
            </span>
          </div>
        )}
        <label className="field">
          <span>Reason code</span>
          <select className="input" value={reason} onChange={(e) => setReason(+e.target.value)}>
            {REASONS.map((r) => (
              <option key={r.v} value={r.v}>{r.t}</option>
            ))}
          </select>
        </label>
        {!ok && <div className="form-error">Format MAC attendu : AA:BB:CC:DD:EE:FF</div>}
      </div>

      <div className="card">
        <div className="findings-title">🧬 Anatomie — trame de déauthentification</div>
        <div className="frame-fields">
          {FIELDS().map((f) => (
            <div className="frame-field" key={f.name}>
              <div className="ff-head">
                <strong>{f.name}</strong>
                <span className="mono ff-hex">{f.hex}</span>
              </div>
              <small>offset {f.off} · {f.len} octets — {f.note}</small>
            </div>
          ))}
        </div>
        <div className="pw-display">
          <code>{ok ? hex(frameBytes()) : '—'}</code>
        </div>
        <span className="hint">26 octets au total : en-tête 802.11 (24) + reason code (2).</span>
      </div>

      <div className="card form-card">
        <div className="findings-title">💾 Générer un pcap de test</div>
        <p className="hint">
          10 trames identiques à celles ci-dessus, au format radiotap — pour charger dans Wireshark ou
          alimenter votre compteur en labo. <strong>Ce fichier ne transmet rien</strong> : il faut votre
          matériel en monitor mode pour l’utiliser.
        </p>
        <button className="btn btn-primary" onClick={downloadPcap} disabled={!ok} type="button">
          ⬇ Télécharger deauth-test.pcap
        </button>
        {pcapMsg && <div className="ok-note card">{pcapMsg}</div>}
      </div>

      <div className="card takeaway">
        <strong>🧪 Protocole de test de votre compteur</strong>
        <ul className="defend-list">
          <li><strong>Source d’émission :</strong> le même type de matériel que votre détecteur (ESP32 en monitor mode, carte ALFA, Raspberry Pi) — c’est le banc d’essai standard.</li>
          <li><strong>Variations à tester :</strong> broadcast vs unicast, reason codes variés, cadence lente/rapide, émission depuis un autre canal.</li>
          <li><strong>Faux positifs :</strong> envoyez aussi des déauth légitimes (éteindre son AP) pour vérifier que votre compteur distingue l’anomalie de la normale.</li>
          <li><strong>Détection :</strong> SA ≠ BSSID, trames broadcast non attendues, pic soudain de management frames, STA déconnecté sans demande.</li>
          <li><strong>Protection :</strong> activez WPA3 ou PMF (802.11w) — les déauth « forgés » sont alors ignorés par les stations.</li>
        </ul>
      </div>

      <Lessons
        how="La déauthentification est une trame de type management (Frame Control 0xC000) de seulement 26 octets : en-tête classique 802.11 (DA, SA, BSSID, séquence) suivi d’un reason code sur 2 octets. Elle n’est pas chiffrée — c’est précisément pour ça qu’elle peut être forgée : n’importe qui peut émettre une trame prétendant venir de l’AP. Votre compteur doit donc comparer l’adresse émetteur réelle (radiotap) au BSSID connu et repérer les pics de trames management non sollicitées."
        defend={[
          'PMF / 802.11w (« management frame protection ») : les stations ignorent les déauth non signées — la défense efficace.',
          'WPA3 impose le PMF : passez en WPA3-personal si tous vos appareils le supportent.',
          'Un compteur doit alerter sur SA ≠ BSSID et sur les déauth broadcast en rafale.',
          'Isoler le réseau invité : une déauth ne touche pas les autres segmentations.',
          'Gardez un AP de repli chiffré : la déauth ne casse pas le chiffrement, elle force juste une reconnexion.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🔌 Port scanner (natif + fallback navigateur réel)
// ---------------------------------------------------------------------------
const PRESETS_APK = {
  Web: [80, 443, 8080, 8443, 8000, 8888, 3000, 5000],
  Système: [22, 21, 23, 25, 110, 139, 445, 3389],
  Services: [53, 110, 143, 993, 995, 3306, 5432, 6379],
}
const PRESETS_WEB = { HTTPS: [443, 8443, 9443, 4443, 10443] }

function PortsTool({ tool }) {
  const isNative = nativeAvailable()
  const [host, setHost] = useState('')
  const [sel, setSel] = useState(isNative ? 'Web' : 'HTTPS')
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const presets = isNative ? PRESETS_APK : PRESETS_WEB
  const ports = presets[sel] || Object.values(presets)[0]

  const run = async () => {
    const h = host.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '')
    if (!h) return
    setBusy(true)
    setErr('')
    setRes(null)
    try {
      if (isNative) {
        const r = await portScan(h, ports)
        setRes({ mode: 'native', host: r.host, open: r.open, closed: r.closed, elapsed: r.elapsed })
      } else {
        const open = []
        const closed = []
        const timeout = []
        const t0 = performance.now()
        for (const p of ports) {
          const url = `https://${h}:${p}/`
          const tp = performance.now()
          try {
            await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(3000) })
            open.push(p)
          } catch (e) {
            const ms = performance.now() - tp
            if (e && (e.name === 'TimeoutError' || ms >= 2900)) timeout.push(p)
            else closed.push(p)
          }
        }
        setRes({ mode: 'web', host: h, open, closed, timeout, elapsed: Math.round(performance.now() - t0) })
      }
    } catch (e) {
      setErr(e && e.message ? e.message : 'Scan impossible')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolView tool={tool}>
      <div className="card form-card">
        <label className="field">
          <span>Cible (votre machine, votre box, un serveur que vous administrez…)</span>
          <input
            className="input mono"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && run()}
            placeholder="192.168.1.1 ou example.com"
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>
        <div className="chips">
          {Object.keys(presets).map((p) => (
            <button key={p} className={`chip ${sel === p ? 'chip-active' : ''}`} onClick={() => setSel(p)} type="button">
              {p} ({presets[p].length})
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={run} disabled={busy || !host.trim()} type="button">
          {busy ? '⏳ Connexions en cours…' : `🔌 Scanner ${ports.length} ports`}
        </button>
        {!isNative && (
          <span className="hint">
            Mode navigateur : seuls les ports <strong>HTTPS</strong> sont testables (requêtes réelles,
            limitées par le navigateur — un certificat auto-signé peut paraître « fermé »).
          </span>
        )}
      </div>
      <ErrBox msg={err} />

      {res && (
        <div className="card scan-result">
          <div className="result-summary">
            <strong>{res.open.length} port ouvert(s)</strong>
            <span className="hint">
              sur {res.open.length + res.closed.length + (res.timeout ? res.timeout.length : 0)} testés · {res.elapsed} ms
            </span>
          </div>
          <div className="port-chips">
            {res.open.map((p) => (
              <span className="port-chip open" key={p}>{p} · {portName(p)}</span>
            ))}
            {res.open.length === 0 && <span className="hint">Aucun port ouvert détecté.</span>}
          </div>
          {res.timeout && res.timeout.length > 0 && (
            <div className="port-chips">
              {res.timeout.map((p) => (
                <span className="port-chip warn" key={p}>{p} · timeout (filtré ?)</span>
              ))}
            </div>
          )}
          <details>
            <summary className="hint">Fermés ({res.closed.length})</summary>
            <div className="port-chips">
              {res.closed.map((p) => (
                <span className="port-chip" key={p}>{p}</span>
              ))}
            </div>
          </details>
        </div>
      )}

      <Lessons
        how="Chaque port est testé par une vraie connexion TCP : si la cible accepte le handshake en moins de 400 ms, il est ouvert. En mode navigateur, seule l’issue HTTPS est observable (le navigateur ne fait pas de TCP brut) : le test reste réel mais partiel."
        defend={[
          'Fermez tout port inutile : chaque service ouvert est une porte d’entrée.',
          'Mettez à jour les services exposés (SSH, bases de données).',
          'Ne publiez jamais RDP/SSH/Postgres sur Internet : passez par un VPN.',
          'Vérifiez les redirections de ports oubliées dans l’admin de la box.',
        ]}
      />
    </ToolView>
  )
}

function portName(p) {
  return (
    { 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 80: 'HTTP', 110: 'POP3',
      139: 'NetBIOS', 143: 'IMAP', 443: 'HTTPS', 445: 'SMB', 993: 'IMAPS', 995: 'POP3S',
      3306: 'MySQL', 3389: 'RDP', 5432: 'PostgreSQL', 6379: 'Redis', 8000: 'HTTP-8000',
      8080: 'HTTP-proxy', 8443: 'HTTPS-alt', 8888: 'HTTP-8888', 3000: 'Dev-3000',
      5000: 'Dev-5000', 9443: 'HTTPS-9443', 4443: 'HTTPS-4443', 10443: 'HTTPS-10443' }[p] || 'service'
  )
}

// ---------------------------------------------------------------------------
// 🔐 Certificat TLS
// ---------------------------------------------------------------------------
function TlsTool({ tool }) {
  const [host, setHost] = useState('github.com')
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    if (!nativeAvailable() || !host.trim()) return
    setBusy(true)
    setErr('')
    setRes(null)
    try {
      setRes(await certInfo(host.trim()))
    } catch (e) {
      setErr(e && e.message ? e.message : 'Connexion impossible')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolView tool={tool}>
      {!nativeAvailable() ? (
        <ApkOnly tool={tool} />
      ) : (
        <>
          <div className="card form-card">
            <label className="field">
              <span>Domaine</span>
              <input
                className="input mono"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && run()}
                autoCapitalize="off"
                spellCheck={false}
              />
            </label>
            <button className="btn btn-primary" onClick={run} disabled={busy || !host.trim()} type="button">
              {busy ? '⏳ Handshake…' : '🔐 Lire le certificat'}
            </button>
          </div>
          <ErrBox msg={err} />

          {res && (
            <div className="card scan-result">
              <div className="scan-head">
                <div>
                  <div className="scan-host mono">{res.host}</div>
                  <div className={`scan-verdict ${res.expired ? 'tone-bad' : 'tone-ok'}`}>
                    {res.expired ? '⚠️ EXPIRÉ' : '✅ Valide'}
                  </div>
                </div>
                <div className="scan-score">{res.keySize}<small> bits</small></div>
              </div>
              <div className="exif-grid">
                <Exif k="Sujet" v={res.subject} />
                <Exif k="Émetteur" v={res.issuer} />
                <Exif k="Expire le" v={res.notAfter} tone={res.expired ? 'bad' : 'ok'} />
                <Exif k="Clé" v={`${res.keyAlg} ${res.keySize} bits`} />
                <Exif k="Protocole" v={`${res.protocol} · ${res.cipher}`} />
                <Exif k="Chaîne" v={`${res.chainLength} certificat(s)`} />
              </div>
              {res.sans.length > 0 && (
                <div className="port-chips">
                  {res.sans.slice(0, 10).map((s) => (
                    <span className="port-chip" key={s}>{s}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Lessons
        how="Vraie connexion TLS : le serveur livre son certificat X.509 signé par une autorité de confiance déjà acceptée par l’appareil. C’est cette chaîne qui empêche l’usurpation de site et l’écoute."
        defend={[
          'Nom différent ou certificat expiré : sortez immédiatement.',
          'Vérifiez l’émetteur (Let’s Encrypt, DigiCert…) avant de saisir un mot de passe.',
          'Ne validez jamais un avertissement de certificat sur un site de connexion.',
        ]}
      />
    </ToolView>
  )
}

function Exif({ k, v, tone }) {
  return (
    <div className="exif-row">
      <span>{k}</span>
      <strong className={tone ? `tone-${tone}` : ''} style={{ textAlign: 'right' }}>{v}</strong>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 📝 Audit HTTP
// ---------------------------------------------------------------------------
const HEADERS_DESC = {
  'Strict-Transport-Security': 'Force HTTPS (anti downgrade)',
  'Content-Security-Policy': 'Anti XSS',
  'X-Frame-Options': 'Anti clickjacking',
  'X-Content-Type-Options': 'Anti MIME-sniffing',
  'Referrer-Policy': 'Contrôle des fuites de liens',
  'Permissions-Policy': 'Caméra/micro/géo désactivés',
}

function HeadersTool({ tool }) {
  const [url, setUrl] = useState('')
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    if (!nativeAvailable() || !url.trim()) return
    setBusy(true)
    setErr('')
    setRes(null)
    try {
      setRes(await httpAudit(url.trim()))
    } catch (e) {
      setErr(e && e.message ? e.message : 'Requête impossible')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolView tool={tool}>
      {!nativeAvailable() ? (
        <ApkOnly tool={tool} />
      ) : (
        <>
          <div className="card form-card">
            <label className="field">
              <span>URL à auditer</span>
              <input
                className="input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && run()}
                placeholder="https://exemple.fr"
                autoCapitalize="off"
                spellCheck={false}
              />
            </label>
            <button className="btn btn-primary" onClick={run} disabled={busy || !url.trim()} type="button">
              {busy ? '⏳ Requête…' : '📝 Analyser'}
            </button>
          </div>
          <ErrBox msg={err} />

          {res && (
            <div className="card scan-result">
              <div className="scan-head">
                <div>
                  <div className="scan-host mono">{res.finalUrl}</div>
                  <div className={`scan-verdict ${res.code < 400 ? 'tone-ok' : 'tone-bad'}`}>HTTP {res.code}</div>
                </div>
                <div className="scan-score">{res.score}<small>/{res.maxScore}</small></div>
              </div>
              <div className="check-list">
                {Object.keys(HEADERS_DESC).map((hname) => {
                  const present = res.present.includes(hname)
                  return (
                    <div className={`check-item ${present ? 'st-ok' : 'st-warn'}`} key={hname}>
                      <span className={`st ${present ? 'st-ok' : 'st-warn'}`}>{present ? '✓' : '!'}</span>
                      <div>
                        <strong>{hname}</strong>
                        <p>{HEADERS_DESC[hname]} — {present ? res.headers[hname] : 'absent'}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}

      <Lessons
        how="Vraie requête HTTP : les en-têtes de réponse disent au navigateur quoi protéger. Chaque en-tête absent est une protection désactivée côté site."
        defend={[
          'Activez HSTS + redirection HTTP→HTTPS.',
          'Déployez une CSP stricte contre les XSS.',
          'X-Frame-Options: SAMEORIGIN contre le clickjaging.',
          'Cookies : Secure; HttpOnly; SameSite=Lax.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🔵 BLE réel
// ---------------------------------------------------------------------------
function BleTool({ tool }) {
  const [device, setDevice] = useState(null)
  const [services, setServices] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const choose = async () => {
    setErr('')
    setServices(null)
    setDevice(null)
    setBusy(true)
    try {
      setDevice(await bleChooseDevice())
    } catch (e) {
      if (e && e.name === 'NotFoundError') setErr('Aucun appareil sélectionné.')
      else if (e && e.message === 'UNSUPPORTED') setErr('Web Bluetooth nécessite Chrome/Edge.')
      else setErr('Scan impossible : ' + (e && e.message ? e.message : ''))
    } finally {
      setBusy(false)
    }
  }

  const connect = async () => {
    setBusy(true)
    setErr('')
    try {
      setServices(await bleReadServices(device))
    } catch (e) {
      setErr('Connexion impossible : ' + (e && e.message ? e.message : ''))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolView tool={tool}>
      <div className="card form-card">
        <button className="btn btn-primary" onClick={choose} disabled={busy || !bleSupported()} type="button">
          {busy ? '⏳ Recherche…' : '🔵 Scanner les périphériques'}
        </button>
        {!bleSupported() && <div className="warn-note">Chrome/Edge requis (Safari/iOS non supporté).</div>}
        <ErrBox msg={err} />
      </div>

      {device && (
        <div className="card scan-result">
          <div className="scan-verdict tone-ok">✅ {device.name || '(sans nom)'}</div>
          <div className="exif-grid">
            <Exif k="ID" v={device.id} />
          </div>
          <button className="btn" onClick={connect} disabled={busy} type="button">
            {busy ? '⏳…' : 'Lister les services GATT'}
          </button>
          {services && (
            <div className="port-chips">
              {services.map((s) => (
                <span className="port-chip" key={s.uuid} title={s.uuid}>{s.name}</span>
              ))}
            </div>
          )}
        </div>
      )}

      <Lessons
        how="Le BLE fonctionne par publicités radio continues (nom, type, services). Le scanner système les agrège ; la connexion GATT ouvre les services lisibles."
        defend={[
          'Refusez les appairages inattendus (clavier espion possible).',
          'Bluetooth hors en déplacement : la portée dépasse 30 m.',
          'Mettez à jour le système (failles d’empairage).',
          'Acceptez les alertes « objet inconnu qui vous suit ».',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 📇 NFC réel
// ---------------------------------------------------------------------------
function NfcTool({ tool }) {
  const [listening, setListening] = useState(false)
  const [records, setRecords] = useState([])
  const [uid, setUid] = useState('')
  const [err, setErr] = useState('')

  const pushRecords = (recs, tagUid, raw) => {
    const at = new Date().toLocaleTimeString('fr-FR')
    const list = (recs || []).map((r) => ({ ...r, at }))
    if (!list.length && raw) list.push({ type: 'info', text: raw, at })
    setRecords((rs) => [...list, ...rs].slice(0, 20))
    if (tagUid) setUid(tagUid)
  }

  const start = async () => {
    setErr('')

    // 1) Natif (APK) : lecteur système, aucune permission Web NFC
    if (nativeAvailable()) {
      setListening(true)
      try {
        const r = await nfcRead()
        pushRecords(r.records, r.uid, r.raw)
        setListening(false)
      } catch (e) {
        setListening(false)
        setErr('Lecture impossible : ' + (e && e.message ? e.message : ''))
      }
      return
    }

    // 2) Web : Chrome uniquement, déclenché par un geste utilisateur
    if (!nfcSupported()) {
      setErr('Web NFC indisponible dans ce navigateur — utilisez l’APK Android.')
      return
    }
    try {
      await nfcStart(
        (rec) => pushRecords([rec]),
        (m) => setErr(m)
      )
      setListening(true)
    } catch (e) {
      const msg = e && e.message ? e.message : ''
      if (msg === 'UNSUPPORTED') setErr('Web NFC : Chrome sur Android uniquement.')
      else if (/permission/i.test(msg)) {
        setErr('Permission NFC refusée : autorisez la NFC pour ce site, puis relancez (Chrome Android uniquement).')
      } else {
        setErr('Lecture impossible : ' + msg)
      }
    }
  }

  return (
    <ToolView tool={tool}>
      <div className="card form-card">
        <button className="btn btn-primary" onClick={start} disabled={listening} type="button">
          {listening ? '📡 Approchez une étiquette…' : '📇 Lire une étiquette'}
        </button>
        {uid && <div className="hint">UID : <code className="mono">{uid}</code></div>}
        <ErrBox msg={err} />
      </div>

      {records.length > 0 && (
        <div className="card scan-result">
          {records.map((r, i) => (
            <div className="nfc-record" key={i}>
              <span className="sec-chip sec-wpa2">{r.type}</span>
              <code className="mono">{r.text}</code>
              <span className="hint">{r.at}</span>
            </div>
          ))}
        </div>
      )}

      <Lessons
        how="NFC lit la mémoire d’une étiquette (texte, URL, contact…) en couplage inductif à 13,56 MHz sur quelques centimètres."
        defend={[
          'Les badges d’accès à UID statique se clonent : exigez des cartes chiffrées.',
          'Un sticker NFC piégé peut lancer une URL : vérifiez avant d’appuyer.',
          'Le paiement sans contact utilise un code à usage unique : la copie est inutile.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🌐 Réseau & DNS
// ---------------------------------------------------------------------------
const DNS_TYPES_LIST = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT']

function NetTool({ tool }) {
  const [info, setInfo] = useState(null)
  const [errInfo, setErrInfo] = useState('')
  const [name, setName] = useState('example.com')
  const [rtype, setRtype] = useState('A')
  const [dns, setDns] = useState(null)
  const [dnsErr, setDnsErr] = useState('')
  const [busyDns, setBusyDns] = useState(false)
  const [lat, setLat] = useState(null)
  const [busyLat, setBusyLat] = useState(false)

  const testLatency = async () => {
    setBusyLat(true)
    setLat(null)
    const times = []
    for (let i = 0; i < 4; i++) {
      const t0 = performance.now()
      try {
        await fetch('https://cloudflare.com/cdn-cgi/trace?nocache=' + i, {
          mode: 'no-cors',
          cache: 'no-store',
          signal: AbortSignal.timeout(6000),
        })
      } catch { /* timeout compte comme perte */ }
      times.push(Math.round(performance.now() - t0))
    }
    const ok = times.filter((t) => t < 5900)
    if (ok.length === 0) {
      setLat({ error: 'Aucune réponse en 6 s — réseau ou cible injoignable.' })
    } else {
      const avg = Math.round(ok.reduce((a, b) => a + b, 0) / ok.length)
      const min = Math.min(...ok)
      const max = Math.max(...ok)
      setLat({ min, avg, max, loss: times.length - ok.length })
    }
    setBusyLat(false)
  }

  useEffect(() => {
    let alive = true
    networkInfo()
      .then((r) => alive && setInfo(r))
      .catch((e) => alive && setErrInfo('IP injoignable : ' + e.message))
    return () => {
      alive = false
    }
  }, [])

  const lookup = async () => {
    setBusyDns(true)
    setDnsErr('')
    setDns(null)
    try {
      setDns(await dnsLookup(name.trim(), rtype))
    } catch (e) {
      setDnsErr('Résolution impossible : ' + e.message)
    } finally {
      setBusyDns(false)
    }
  }

  return (
    <ToolView tool={tool}>
      <div className="card scan-result">
        <div className="findings-title">🌐 Votre IP publique</div>
        {errInfo && <ErrBox msg={errInfo} />}
        {info ? (
          <div className="exif-grid">
            <Exif k="IP" v={info.ip} />
            <Exif k="FAI" v={info.isp || info.org || '—'} />
            <Exif k="Lieu" v={[info.city, info.country].filter(Boolean).join(', ') || '—'} />
          </div>
        ) : (
          !errInfo && <span className="hint">Interrogation…</span>
        )}
      </div>

      <div className="card form-card">
        <div className="findings-title">🔎 Résolution DNS réelle</div>
        <label className="field">
          <span>Domaine</span>
          <input
            className="input mono"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && lookup()}
            autoCapitalize="off"
            spellCheck={false}
          />
        </label>
        <div className="chips">
          {DNS_TYPES_LIST.map((t) => (
            <button key={t} className={`chip ${rtype === t ? 'chip-active' : ''}`} onClick={() => setRtype(t)} type="button">
              {t}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={lookup} disabled={busyDns || !name.trim()} type="button">
          {busyDns ? '⏳…' : 'Résoudre'}
        </button>
        <ErrBox msg={dnsErr} />
        {dns && (
          dns.answers.length === 0 ? (
            <span className="hint">Aucun enregistrement {rtype}.</span>
          ) : (
            <div className="check-list">
              {dns.answers.map((a, i) => (
                <div className="check-item st-ok" key={i}>
                  <span className="st st-ok">✓</span>
                  <div>
                    <strong>{a.type}</strong>
                    <p className="mono" style={{ wordBreak: 'break-all' }}>{a.data} · TTL {a.TTL || a.ttl}s</p>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <div className="card form-card">
        <div className="findings-title">⏱️ Latence réseau (RTT réel)</div>
        <p className="hint">4 requêtes réelles vers Cloudflare chronométrées — c’est le temps de va-et-vient de votre connexion.</p>
        <button className="btn btn-primary" onClick={testLatency} disabled={busyLat} type="button">
          {busyLat ? '⏳ Mesure en cours…' : 'Mesurer la latence'}
        </button>
        {lat && (
          lat.error ? (
            <div className="form-error">{lat.error}</div>
          ) : (
            <div className="exif-grid">
              <Exif k="Minimum" v={`${lat.min} ms`} tone="ok" />
              <Exif k="Moyenne" v={`${lat.avg} ms`} tone={lat.avg < 80 ? 'ok' : lat.avg < 200 ? 'warn' : 'bad'} />
              <Exif k="Maximum" v={`${lat.max} ms`} />
              <Exif k="Variation (jitter)" v={`${lat.max - lat.min} ms`} />
              <Exif k="Échecs" v={String(lat.loss)} tone={lat.loss ? 'bad' : 'ok'} />
            </div>
          )
        )}
        <span className="hint">
          Interprétation : &lt;80 ms = très réactif · &lt;200 ms = correct · &gt;200 ms ou jitter élevé = connexion
          dégradée (débit faible, distance à la box, congestion).
        </span>
      </div>

      <Lessons
        how="Deux requêtes réelles : votre IP publique via un service de géolocalisation, et le DNS-over-HTTPS vers Google/Cloudflare (l’annuaire d’Internet, en clair chiffré)."
        defend={[
          'Votre IP révèle FAI et ville : derrière un VPN, c’est celle du serveur.',
          'DoH/DoT masque vos consultations à votre FAI.',
          'Un DNS falsifié détourne le trafic — HTTPS reste votre filet.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🕵️ Fuite WebRTC
// ---------------------------------------------------------------------------
function LeakTool({ tool }) {
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    setRes(null)
    const r = await webrtcLeak()
    setRes(r)
    setBusy(false)
  }

  return (
    <ToolView tool={tool}>
      <div className="card form-card">
        <button className="btn btn-primary" onClick={run} disabled={busy} type="button">
          {busy ? '⏳ Collecte (3,5 s)…' : '🕵️ Lancer le test'}
        </button>

        {res && (
          res.supported === false ? (
            <div className="warn-note">WebRTC non supporté ici.</div>
          ) : res.ips.length === 0 ? (
            <div className="ok-note card">✅ Aucune IP révélée (masquage mDNS actif).</div>
          ) : (
            <div className="check-list">
              {res.ips.map((ip) => {
                const priv = isPrivate(ip)
                return (
                  <div className={`check-item ${priv ? 'st-warn' : 'st-ok'}`} key={ip}>
                    <span className={`st ${priv ? 'st-warn' : 'st-ok'}`}>{priv ? '!' : '✓'}</span>
                    <div>
                      <strong className="mono">{ip}</strong>
                      <p>{priv ? 'IP locale visible malgré un VPN.' : 'IP publique révélée.'}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        )}
      </div>

      <Lessons
        how="WebRTC (visio) découvre vos adresses réelles via STUN pour la communication directe — y compris votre IP locale, invisible en HTTP classique."
        defend={[
          'Testez votre VPN avec ce module : une fuite le rend inutile.',
          'Désactivez WebRTC dans le navigateur si vous utilisez un VPN.',
          'Firefox : media.peerconnection.enabled = false.',
        ]}
      />
    </ToolView>
  )
}

function isPrivate(ip) {
  return (
    /^10\./.test(ip) ||
    /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    /^169\.254\./.test(ip) ||
    /^f[cde]/i.test(ip) ||
    ip === '::1'
  )
}

// ---------------------------------------------------------------------------
// 🌊 Test de charge (DoS éducatif) — vos sites, bornes dures
// ---------------------------------------------------------------------------
const LOAD_DURS = [5000, 10000, 15000, 30000]
const LOAD_CONCS = [2, 5, 10]

function LoadTool({ tool }) {
  const [url, setUrl] = useState('')
  const [dur, setDur] = useState(10000)
  const [conc, setConc] = useState(5)
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [left, setLeft] = useState(0)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')

  const validUrl = /^https?:\/\/.+/i.test(url.trim())

  const runWeb = async () => {
    const u = url.trim()
    const deadline = performance.now() + dur
    const st = { total: 0, ok: 0, netErr: 0, sum: 0, min: Infinity, max: 0 }
    const worker = async () => {
      while (performance.now() < deadline) {
        const t0 = performance.now()
        try {
          await fetch(u + (u.includes('?') ? '&' : '?') + '_cg=' + Math.random(), {
            mode: 'no-cors',
            cache: 'no-store',
            signal: AbortSignal.timeout(5000),
          })
          const rtt = performance.now() - t0
          st.total += 1
          st.ok += 1
          st.sum += rtt
          st.min = Math.min(st.min, rtt)
          st.max = Math.max(st.max, rtt)
        } catch {
          st.total += 1
          st.netErr += 1
        }
      }
    }
    await Promise.all(Array.from({ length: conc }, worker))
    if (st.total === 0) throw new Error('Aucune requête envoyée — URL injoignable.')
    return {
      url: u,
      durationMs: dur,
      concurrency: conc,
      total: st.total,
      ok: st.ok,
      netErrors: st.netErr,
      httpErrors: 0,
      minMs: Math.round(st.min),
      avgMs: Math.round(st.sum / st.total),
      maxMs: Math.round(st.max),
      rps: Math.round((st.total * 1000) / dur),
      codes: null,
      webNote: true,
    }
  }

  const start = async () => {
    if (!validUrl || !agreed || busy) return
    setErr('')
    setRes(null)
    setBusy(true)
    setLeft(Math.round(dur / 1000))
    const tick = setInterval(() => {
      setLeft((x) => {
        if (x <= 1) {
          clearInterval(tick)
          return 0
        }
        return x - 1
      })
    }, 1000)
    try {
      const r = nativeAvailable()
        ? await httpLoad(url.trim(), dur, conc)
        : await runWeb()
      setRes(r)
    } catch (e) {
      setErr(e && e.message ? e.message : 'Test impossible')
    } finally {
      clearInterval(tick)
      setBusy(false)
      setLeft(0)
    }
  }

  return (
    <ToolView tool={tool}>
      <div className="warn-note">
        ⚠️ <strong>Réservé à vos propres ressources</strong> — sites que vous hébergez ou testez avec
        l’accord écrit de leur propriétaire. Objectif : valider capacité, rate-limit, WAF. Bornes
        dures intégrées : <strong>30 s max, 10 connexions max</strong> — au-delà, ce n’est plus un
        test, c’est une attaque (et elle reste traçable).
      </div>

      <div className="card form-card">
        <div className="findings-title">URL de la cible (votre site)</div>
        <input
          className="input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://mon-site.exemple/"
          inputMode="url"
          disabled={busy}
        />

        <div className="findings-title">Durée</div>
        <div className="chips">
          {LOAD_DURS.map((d) => (
            <button
              key={d}
              className={`chip ${dur === d ? 'chip-active' : ''}`}
              onClick={() => setDur(d)}
              disabled={busy}
              type="button"
            >
              {d / 1000} s
            </button>
          ))}
        </div>

        <div className="findings-title">Connexions parallèles</div>
        <div className="chips">
          {LOAD_CONCS.map((c) => (
            <button
              key={c}
              className={`chip ${conc === c ? 'chip-active' : ''}`}
              onClick={() => setConc(c)}
              disabled={busy}
              type="button"
            >
              {c}
            </button>
          ))}
        </div>

        <label className="switch-row engage">
          <span>
            Je certifie tester <strong>mes propres ressources</strong> (ou avec autorisation écrite).
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={agreed}
            className={`switch ${agreed ? 'on' : ''}`}
            onClick={() => setAgreed(!agreed)}
            disabled={busy}
          >
            <span className="knob" />
          </button>
        </label>

        <button
          className="btn btn-primary btn-block"
          onClick={start}
          disabled={!validUrl || !agreed || busy}
          type="button"
        >
          {busy ? `⏳ Test en cours… ${left} s` : `🌊 Lancer le test (${dur / 1000} s × ${conc})`}
        </button>
        {!validUrl && url.length > 0 && <div className="form-error">URL attendue : http:// ou https://</div>}
        <ErrBox msg={err} />
      </div>

      {res && (
        <div className="card scan-result">
          <div className="findings-title">📊 Résultats — {res.url}</div>
          <div className="exif-grid">
            <Exif k="Requêtes totales" v={res.total} />
            <Exif k="Réponses reçues" v={res.ok} tone="ok" />
            <Exif k="Erreurs réseau" v={res.netErrors} tone={res.netErrors ? 'bad' : 'ok'} />
            <Exif k="Erreurs HTTP (4xx/5xx)" v={res.httpErrors} tone={res.httpErrors ? 'warn' : 'ok'} />
            <Exif k="Débit mesuré" v={`${res.rps} req/s`} tone="ok" />
            <Exif k="Latence min / avg / max" v={`${res.minMs} / ${res.avgMs} / ${res.maxMs} ms`} />
          </div>
          {res.codes && (
            <div className="chips">
              {Object.entries(res.codes).map(([c, n]) => (
                <span className="chip" key={c}>
                  {c} × {n}
                </span>
              ))}
            </div>
          )}
          {res.webNote && (
            <span className="hint">
              Mode navigateur : les codes HTTP sont masqués par CORS — seuls les temps de réponse sont
              mesurés. L’APK mesure tout (codes compris).
            </span>
          )}
          <span className="hint">
            <strong>Lecture :</strong> comparez avec la latence nominale de votre site (outil Réseau &amp;
            DNS). Réponses qui chutent + latence qui grimpe = votre box/WAF commence à limiter → le
            protection fonctionne. Réponses stables à haut débit = à renforcer (rate-limit, CDN).
          </span>
        </div>
      )}

      <Lessons
        how="Le test de charge envoie N requêtes HTTP parallèles pendant T secondes et mesure combien de réponses reviennent, à quelle vitesse, avec quelle latence, et quels codes HTTP. C’est le même principe que les outils pro (k6, locust, ab) : on valide la capacité réelle d’un site et l’efficacité de ses protections. Un DoS « vrai » (SYN flood, amplification DNS, botnet) joue sur des vecteurs et des volumes inatteignables depuis un téléphone — et c’est exactement ce que vos rate-limit/WAF doivent absorber."
        defend={[
          'Rate-limit : 1 requête toutes les X secondes par IP (nginx, Cloudflare…).',
          'WAF/CDN en amont : absorbe la volumétrie et challenge les bots (JavaScript, CAPTCHA).',
          'Fail2ban / bannissement automatique des IP abusives.',
          'Alertes sur taux d’erreur et latence (souvent le premier signe).',
          'Si vous êtes la cible : activez la protection d’origine, montez les seuils, contactez votre hébergeur — et gardez les logs (preuve pour signalement).',
        ]}
      />
    </ToolView>
  )
}

const VIEWS = {
  wifi: WifiTool,
  blespam: BleSpamTool,
  deauth: DeauthKit,
  dos: LoadTool,
  ports: PortsTool,
  tls: TlsTool,
  headers: HeadersTool,
  ble: BleTool,
  nfc: NfcTool,
  net: NetTool,
  leak: LeakTool,
}
