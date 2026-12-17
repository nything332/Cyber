import { useEffect, useState } from 'react'
import {
  nativeAvailable, wifiScan, portScan, certInfo, httpAudit,
  networkInfo, dnsLookup, webrtcLeak,
  bleSupported, bleChooseDevice, bleReadServices,
  nfcSupported, nfcStart,
} from '../bruce/api.js'

const TOOLS = [
  { id: 'wifi', icon: '📡', name: 'Scan Wi-Fi', sub: 'Vrais réseaux autour de vous', mode: 'apk' },
  { id: 'ports', icon: '🔌', name: 'Port scanner', sub: 'Vraies connexions TCP', mode: 'apk' },
  { id: 'tls', icon: '🔐', name: 'Certificat TLS', sub: 'Vrai certificat d’un site', mode: 'apk' },
  { id: 'headers', icon: '📝', name: 'Audit HTTP', sub: 'Vrais en-têtes de sécurité', mode: 'apk' },
  { id: 'ble', icon: '🔵', name: 'Scanner BLE', sub: 'Vrais périphériques Bluetooth', mode: 'web' },
  { id: 'nfc', icon: '📇', name: 'Lecteur NFC', sub: 'Lire de vraies étiquettes', mode: 'web' },
  { id: 'net', icon: '🌐', name: 'Réseau & DNS', sub: 'IP publique + résolution réelle', mode: 'web' },
  { id: 'leak', icon: '🕵️', name: 'Fuite WebRTC', sub: 'Vos IPs locales visibles ?', mode: 'web' },
]

export default function Bruce() {
  const [tool, setTool] = useState(null)

  if (tool) {
    const t = TOOLS.find((x) => x.id === tool)
    const Comp = VIEWS[tool]
    return (
      <div className="screen">
        <button className="back-btn" onClick={() => setTool(null)} type="button">
          ← Tous les outils
        </button>
        <Comp tool={t} />
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="bruce-banner card">
        <div className="bruce-banner-title">⚠️ Boîte à outils de sécurité — usage défensif</div>
        <p>
          Toutes les fonctions sont <strong>réelles</strong> (aucune simulation) et s’exécutent sur vos
          appareils et vos cibles légitimes. Scanner un système ou un réseau sans autorisation est un
          délit (art. 323-1 du code pénal). Les outils actifs de type Bruce (deauth, Evil Portal,
          Sub-GHz) exigent du matériel que le téléphone n’a pas : ils sont volontairement absents.
        </p>
      </div>

      <div className="edu-grid">
        {TOOLS.map((t) => (
          <button className="edu-card" key={t.id} onClick={() => setTool(t.id)} type="button">
            <span className="edu-icon">{t.icon}</span>
            <strong>{t.name}</strong>
            <small>{t.sub}</small>
            <span className={`mode-chip ${t.mode}`}>{t.mode === 'apk' ? '📱 APK' : '🌐 Web'}</span>
          </button>
        ))}
      </div>

      <p className="hint">
        📱 = disponible dans l’APK Android · 🌡️ disponible ici même dans le navigateur. Chaque outil
        affiche sa source : <strong>réelle</strong>, mesurée sur l’appareil ou sur le réseau.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Coque d’outil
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
      <strong>Fonction disponible dans l’APK Android</strong>
      <p className="hint">
        {tool.name} utilise les API système du téléphone, que le navigateur web n’expose pas.
        Installez l’application (Releases GitHub) puis réessayez.
      </p>
      <a className="btn btn-primary" href="https://github.com/nything332/Cyber/releases" target="_blank" rel="noreferrer">
        ⬇ Télécharger l’APK
      </a>
    </div>
  )
}

function Lessons({ how, defend }) {
  return (
    <>
      <div className="card lesson">
        <h3>⚙️ Comment ça marche</h3>
        <p>{how}</p>
      </div>
      <div className="card takeaway">
        <strong>🛡️ Comment se défendre</strong>
        <ul className="defend-list">
          {defend.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      </div>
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
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const scan = async () => {
    if (!nativeAvailable()) return
    setBusy(true)
    setErr('')
    try {
      const r = await wifiScan()
      setNets(r.networks)
      setMeta(r)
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
          <div className="row-btns">
            <button className="btn btn-primary" onClick={scan} disabled={busy} type="button">
              {busy ? '⏳ Scan en cours (2,5 s)…' : '📡 Lancer le scan réel'}
            </button>
          </div>
          <ErrBox msg={err} />
          {meta && meta.locationOn === false && (
            <div className="warn-note">📍 Activez la <strong>localisation</strong> dans les réglages Android : elle est obligatoire pour un scan Wi-Fi.</div>
          )}
          {meta && meta.wifiOn === false && <div className="warn-note">📶 Le Wi-Fi est désactivé.</div>}
          {meta && meta.throttled && (
            <div className="warn-note">⏳ Android limite les scans (4 / 2 min) — les résultats ci-dessous sont les derniers connus.</div>
          )}

          {nets && (
            <>
              <div className="card result-summary">
                <strong>{nets.length} réseau(x) détecté(s)</strong>
                <span className="hint">SSID · sécurité · puissance (RSSI) · canal</span>
              </div>
              <div className="ap-list">
                {nets.map((n, i) => (
                  <ApRow key={n.bssid + i} n={n} />
                ))}
                {nets.length === 0 && <div className="hint">Aucun réseau — Wi-Fi désactivé ou zone sans signal.</div>}
              </div>
            </>
          )}
        </>
      )}

      <Lessons
        how="Android maintient une table des réseaux à proximité grâce à des sondages passifs (le téléphone écoute les beacons des box) et actifs (sondes envoyées à l’initiative de l’app). Chaque ligne révèle le nom (SSID), l’adresse physique de la box (BSSID), la puissance du signal, la bande (2,4 / 5 / 6 GHz → canal) et la sécurité annoncée dans les balises : WPA2, WPA3, WEP ou réseau ouvert. Le chiffrement indiqué est celui déclaré par la box — il ne prouve pas qu’il est correctement configuré."
        defend={[
          'Jamais de connexion à un réseau « ouvert » (rouge) pour un compte sensible : passez en 4G/5G ou activez un VPN.',
          'WPA2 minimum, WPA3 si vos appareils le supportent : le WEP et le WPA1 sont cassés en quelques minutes.',
          'Le scanner exige la localisation : c’est pour empêcher la géolocalisation cachée des appareils à partir des BSSID connus.',
          'Désactivez la connexion automatique aux réseaux ouverts : un faux point d’attaque portant votre SSID préféré vous tend la main.',
          'Les réseaux invités « intelligents » (box + hotspot) segmentent les clients : préférez-les au Wi-Fi d’hôtel en clair.',
        ]}
      />
    </ToolView>
  )
}

function ApRow({ n }) {
  const open = n.security === 'OUVERT'
  const lvl = n.rssi > -55 ? 'fort' : n.rssi > -75 ? 'moyen' : 'faible'
  return (
    <div className={`ap-row ${open ? 'is-open' : ''}`}>
      <div className="ap-main">
        <strong>{n.ssid}</strong>
        <span className={`sec-chip sec-${n.security.toLowerCase()}`}>{n.security}</span>
      </div>
      <div className="ap-meta mono">
        {n.rssi} dBm ({lvl}) · ch {n.channel} · {n.freq} MHz
      </div>
      <div className="ap-meta mono">{n.bssid}</div>
      {open && <div className="ap-warn">⚠️ Réseau non chiffré : tout le trafic circule en clair.</div>}
    </div>
  )
}

// ---------------------------------------------------------------------------
// 🔌 Port scanner réel
// ---------------------------------------------------------------------------
const PRESETS = {
  'Web (8)': [80, 443, 8080, 8443, 8000, 8888, 3000, 5000],
  'Système (8)': [22, 21, 23, 25, 110, 139, 445, 3389],
  'Bases & services (8)': [53, 110, 143, 993, 995, 3306, 5432, 6379],
}

function PortsTool({ tool }) {
  const [host, setHost] = useState('')
  const [sel, setSel] = useState('Web (8)')
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    if (!nativeAvailable() || !host.trim()) return
    setBusy(true)
    setErr('')
    setRes(null)
    try {
      const r = await portScan(host.trim(), PRESETS[sel])
      setRes(r)
    } catch (e) {
      setErr(e && e.message ? e.message : 'Scan impossible')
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
              <span>Cible (votre machine, votre box, un serveur que vous administrez…)</span>
              <input
                className="input mono"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="192.168.1.1 ou example.com"
                autoCapitalize="off"
                spellCheck={false}
              />
            </label>
            <div className="chips">
              {Object.keys(PRESETS).map((p) => (
                <button key={p} className={`chip ${sel === p ? 'chip-active' : ''}`} onClick={() => setSel(p)} type="button">
                  {p}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={run} disabled={busy || !host.trim()} type="button">
              {busy ? '⏳ Connexions en cours…' : `🔌 Scanner ${PRESETS[sel].length} ports`}
            </button>
          </div>
          <ErrBox msg={err} />

          {res && (
            <div className="card scan-result">
              <div className="result-summary">
                <strong>
                  {res.open.length} port{res.open.length > 1 ? 's' : ''} ouvert{res.open.length > 1 ? 's' : ''}
                </strong>
                <span className="hint">
                  sur {res.open.length + res.closed.length} testés · {res.elapsed} ms
                </span>
              </div>
              <div className="port-chips">
                {res.open.map((p) => (
                  <span className="port-chip open" key={p}>{p} · {portName(p)}</span>
                ))}
                {res.open.length === 0 && <span className="hint">Aucun port de la liste ne répond — bonne posture de sécurité.</span>}
              </div>
              <details>
                <summary className="hint">Voir les ports fermés ({res.closed.length})</summary>
                <div className="port-chips">
                  {res.closed.map((p) => (
                    <span className="port-chip" key={p}>{p}</span>
                  ))}
                </div>
              </details>
            </div>
          )}
        </>
      )}

      <Lessons
        how="Un port est un « numéro de porte » dans une machine : 80/443 pour le web, 22 pour SSH, 3306 pour MySQL… Le scanner tente une vraie connexion TCP (poignée de main SYN) sur chaque numéro avec un délai de 400 ms : si la cible répond « bienvenue », le port est ouvert ; si elle répond « refus » ou reste silencieux, le port est fermé ou filtré. C’est exactement ce que font les moteurs de scan (Shodan, Nmap) pour cartographier Internet — et ce que font les attaquants avant d’exploiter un service."
        defend={[
          'Fermez ou filtrez tout port inutile : chaque service ouvert est une porte d’entrée supplémentaire.',
          'Mettez à jour les services exposés (SSH, bases de données) : les ports ouverts vulnérables sont scannés en continu sur Internet.',
          'Ne publiez jamais un service de gestion (3389 RDP, 5432 Postgres) sur Internet — passez par un VPN ou un tunnel.',
          'Un pare-feu qui répond « timeout » plutôt que « refus » réduit la visibilité des attaquants (stealth, à ne pas confondre avec une protection).',
          'Sur votre réseau domestique : la box fait déjà filtrer l’extérieur, mais vérifiez les ports « redirections » oublés dans son admin.',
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
      5000: 'Dev-5000' }[p] || 'service'
  )
}

// ---------------------------------------------------------------------------
// 🔐 Certificat TLS réel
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
              <span>Domaine à interroger</span>
              <input
                className="input mono"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && run()}
                placeholder="example.com"
                autoCapitalize="off"
                spellCheck={false}
              />
            </label>
            <button className="btn btn-primary" onClick={run} disabled={busy || !host.trim()} type="button">
              {busy ? '⏳ Poignée de main TLS…' : '🔐 Interroger le certificat'}
            </button>
          </div>
          <ErrBox msg={err} />

          {res && (
            <div className="card scan-result">
              <div className="scan-head">
                <div>
                  <div className="scan-host mono">{res.host}</div>
                  <div className={`scan-verdict ${res.expired ? 'tone-bad' : 'tone-ok'}`}>
                    {res.expired ? '⚠️ Certificat EXPIRÉ' : '✅ Certificat valide'}
                  </div>
                </div>
                <div className="scan-score">
                  {res.keySize}
                  <small> bits</small>
                </div>
              </div>

              <div className="exif-grid">
                <Exif k="Sujet" v={res.subject} />
                <Exif k="Émetteur (CA)" v={res.issuer} />
                <Exif k="Valide du" v={res.notBefore} />
                <Exif k="Valide jusqu’au" v={res.notAfter} tone={res.expired ? 'bad' : 'ok'} />
                <Exif k="Algorithme de clé" v={`${res.keyAlg} ${res.keySize} bits`} />
                <Exif k="Signature" v={res.sigAlg} />
                <Exif k="Protocole / suite" v={`${res.protocol} · ${res.cipher}`} />
                <Exif k="Chaîne" v={`${res.chainLength} certificat(s)`} />
              </div>

              {res.sans.length > 0 && (
                <div>
                  <div className="findings-title">Noms couverts (SAN)</div>
                  <div className="port-chips">
                    {res.sans.slice(0, 12).map((s) => (
                      <span className="port-chip" key={s}>{s}</span>
                    ))}
                    {res.sans.length > 12 && <span className="hint">+{res.sans.length - 12}…</span>}
                  </div>
                </div>
              )}

              <div>
                <div className="findings-title">Chaîne de confiance</div>
                <ol className="chain-list">
                  {res.chain.map((c, i) => (
                    <li key={i}><code className="mono">{c}</code></li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </>
      )}

      <Lessons
        how="Ici, le téléphone effectue une vraie connexion TLS au domaine : négociation de version (TLS 1.2/1.3), choix de la suite de chiffrement, puis réception du certificat présenté par le serveur. Ce certificat X.509 contient le nom du site (SAN), la clé publique, la durée de validité, et surtout la signature d’une autorité de certification (CA) déjà acceptée par votre appareil : c’est la chaîne de confiance qui empêche un pirate d’écouter ou d’usurper le site en interceptant la connexion."
        defend={[
          'Un certificat expiré ou au nom différent = sortez immédiatement : c’est le signe d’un faux site ou d’une interception.',
          'Vérifiez l’émetteur : Let’s Encrypt, DigiCert, Sectigo… sont légitimes ; un nom inconnu doit alerter.',
          'La connexion à un site en HTTP (sans certificat) laisse tout voir : identifiants compris.',
          'Ne cliquez jamais sur « continuer malgré l’avertissement » sur un site où vous vous connectez.',
          'La taille de clé et le protocole comptent : refusez TLS 1.0/1.1 obsolètes, exigez au moins RSA 2048 ou ECDSA.',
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
// 📝 Audit HTTP réel
// ---------------------------------------------------------------------------
const HEADERS_DESC = {
  'Strict-Transport-Security': 'Force HTTPS à l’avenir (anti downgrade)',
  'Content-Security-Policy': 'Limite les sources de contenu (anti XSS)',
  'X-Frame-Options': 'Interdit le clickjacking (iframe)',
  'X-Content-Type-Options': 'Empêche le MIME-sniffing',
  'Referrer-Policy': 'Contrôle ce qui fuit dans les liens sortants',
  'Permissions-Policy': 'Désactive caméra/micro/géo inutiles',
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
              <span>URL à auditer (votre site, un site que vous administrez…)</span>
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
              {busy ? '⏳ Requête en cours…' : '📝 Analyser les en-têtes'}
            </button>
          </div>
          <ErrBox msg={err} />

          {res && (
            <div className="card scan-result">
              <div className="scan-head">
                <div>
                  <div className="scan-host mono">{res.finalUrl}</div>
                  <div className={`scan-verdict ${res.code < 400 ? 'tone-ok' : 'tone-bad'}`}>
                    HTTP {res.code} {res.redirected ? '· redirection suivie' : ''}
                  </div>
                </div>
                <div className="scan-score">
                  {res.score}
                  <small>/{res.maxScore}</small>
                </div>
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

              {res.cookieSecure !== undefined && (
                <div className={`advice ${res.cookieSecure && res.cookieHttpOnly ? 'tone-ok' : 'tone-warn'}`}>
                  🍪 Cookie détecté : Secure={res.cookieSecure ? '✓' : '✗'} · HttpOnly={res.cookieHttpOnly ? '✓' : '✗'} ·
                  SameSite={res.cookieSameSite ? '✓' : '✗'}
                </div>
              )}

              <div className={`advice ${res.score >= 5 ? 'tone-ok' : res.score >= 3 ? 'tone-warn' : 'tone-bad'}`}>
                💡 Score {res.score}/{res.maxScore} —{' '}
                {res.score >= 5
                  ? 'excellente hygiène d’en-têtes.'
                  : res.score >= 3
                    ? 'correct, mais des protections manquent.'
                    : 'le site est exposé : manque de protections côté navigateur.'}
              </div>
            </div>
          )}
        </>
      )}

      <Lessons
        how="L’app émet une vraie requête HTTP vers l’URL et lit la première ligne de réponse ainsi que ses en-têtes : ce sont les instructions que le serveur donne au navigateur avant même d’envoyer la page. Chaque en-tête manquant correspond à une protection désactivée : sans HSTS, une connexion HTTP en clair reste possible ; sans CSP, une faille XSS peut charger un script externe ; sans X-Frame-Options, votre page peut être recouverte d’une iframe invisible."
        defend={[
          'Activez HSTS + redirection HTTP→HTTPS sur tous vos domaines.',
          'Déployez une Content-Security-Policy stricte : elle bloque scripts et ressources non autorisées.',
          'Ajoutez X-Frame-Options: SAMEORIGIN (ou frame-ancestors CSP) contre le clickjaging.',
          'Marquez les cookies Secure; HttpOnly; SameSite=Lax — surtout pour les sessions.',
          'Masquez la version des serveurs (Server: nginx/1.2.3) : elle aide les attaquants à trouver des failles connues.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🔵 Scanner BLE réel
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
      const d = await bleChooseDevice()
      setDevice(d)
    } catch (e) {
      if (e && e.name === 'NotFoundError') setErr('Aucun périphérique sélectionné.')
      else if (e && e.message === 'UNSUPPORTED') setErr('Web Bluetooth non pris en charge sur ce navigateur (Chrome/Edge requis).')
      else setErr('Scan impossible : ' + (e && e.message ? e.message : 'erreur'))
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
      setErr('Connexion GATT impossible : ' + (e && e.message ? e.message : ''))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolView tool={tool}>
      <>
        <div className="card form-card">
          <p className="hint">
            Ouvre le <strong>scanner Bluetooth système</strong> du téléphone : les périphériques
            affichés sont de vrais appareils à proximité, découverts par radio BLE (2,4 GHz).
          </p>
          <button className="btn btn-primary" onClick={choose} disabled={busy || !bleSupported()} type="button">
            {busy ? '⏳ Recherche…' : '🔵 Scanner les périphériques réels'}
          </button>
          {!bleSupported() && (
            <div className="warn-note">Web Bluetooth nécessite Chrome/Edge (Android, Windows, macOS). Safari/iOS non supporté.</div>
          )}
          <ErrBox msg={err} />
        </div>

        {device && (
          <div className="card scan-result">
            <div className="scan-verdict tone-ok">✅ Périphérique détecté</div>
            <div className="exif-grid">
              <Exif k="Nom" v={device.name || '(sans nom — advertising anonyme)'} />
              <Exif k="Identifiant" v={device.id} />
            </div>
            <button className="btn" onClick={connect} disabled={busy} type="button">
              {busy ? '⏳ Connexion…' : 'Se connecter et lister les services GATT'}
            </button>
            {services && (
              <div>
                <div className="findings-title">Services exposés ({services.length})</div>
                <div className="port-chips">
                  {services.map((s) => (
                    <span className="port-chip" key={s.uuid} title={s.uuid}>{s.name}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </>

      <Lessons
        how="Le Bluetooth Low Energy fonctionne par « publicités » : les périphériques diffusent en boucle de petites trames (nom, type, services) sur le canal 37/38/39. Le téléphone les écoute et les agrège — c’est ce que vous voyez dans la fenêtre système. Ensuite, la connexion GATT ouvre des « services » (batterie, informations matériel, HID…) que l’app peut lire. Ces mêmes publicités sont ce que les traceurs du type AirTag utilisent, et ce que les attaquants « spamment » pour faire apparaître des popups d’appairage."
        defend={[
          'Refusez toute demande d’appairage inattendue : elle peut appairer un clavier qui enregistre vos frappes.',
          'Bluetooth : hors = hors, surtout en déplacement — la portée d’un BLE dépasse souvent 30 m.',
          'Mettez à jour le système : les correctifs colmatent les failles d’empairage (KNOB, BLUR, BIAS).',
          'Coupez le Bluetooth en lieu public : les publicités de localisation révèlent votre présence à qui écoute.',
          'Les traceurs détectables (AirTag, SmartTag) sont une bonne chose : acceptez les alertes « objet inconnu qui vous suit ».',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 📇 Lecteur NFC réel
// ---------------------------------------------------------------------------
function NfcTool({ tool }) {
  const [listening, setListening] = useState(false)
  const [records, setRecords] = useState([])
  const [err, setErr] = useState('')

  const start = async () => {
    setErr('')
    try {
      await nfcStart(
        (rec) => setRecords((rs) => [{ ...rec, at: new Date().toLocaleTimeString('fr-FR') }, ...rs].slice(0, 20)),
        (m) => setErr(m)
      )
      setListening(true)
    } catch (e) {
      if (e && e.message === 'UNSUPPORTED') setErr('Web NFC non supporté : utilisez Chrome sur Android (APK inclus).')
      else setErr('Lecture impossible : ' + (e && e.message ? e.message : ''))
    }
  }

  return (
    <ToolView tool={tool}>
      <>
        <div className="card form-card">
          <p className="hint">
            Active la <strong>vraie antenne NFC</strong> du téléphone (13,56 MHz). Approchez une
            étiquette, carte de transport, badge ou tag — les données NDEF lues s’affichent en direct.
          </p>
          <button className="btn btn-primary" onClick={start} disabled={listening} type="button">
            {listening ? '📡 En attente d’une étiquette…' : '📇 Lancer la lecture NFC'}
          </button>
          <ErrBox msg={err} />
        </div>

        {records.length > 0 && (
          <div className="card scan-result">
            <div className="findings-title">Étiquettes lues</div>
            {records.map((r, i) => (
              <div className="nfc-record" key={i}>
                <span className="sec-chip sec-wpa2">{r.type}</span>
                <code className="mono">{r.text}</code>
                <span className="hint">{r.at}</span>
              </div>
            ))}
          </div>
        )}
      </>

      <Lessons
        how="NFC (Near Field Communication) échange des données par couplage inductif à 13,56 MHz sur quelques centimètres. Les étiquettes contiennent une petite mémoire avec un ou plusieurs enregistrements NDEF : texte, URL, contact (vCard), configuration Wi-Fi… Le téléphone émet une sonde d’activation, sélectionne le protocole et lit la mémoire. Les badges d’accès à 125 kHz (MIFARE Classic, EM4100) utilisent un autre protocole : leur UID de 4 à 7 octets est lisible et copiable — c’est pourquoi certains sont répliqués en deux minutes."
        defend={[
          'Ne déposez pas votre badge d’accès près d’un téléphone inconnu : les données sont lisibles sans votre accord.',
          'Les étiquettes NFC sont programmables : un sticker malveillant peut lancer une URL ou un Wi-Fi piégé — vérifiez avant d’appairer.',
          'Le paiement sans contact utilise une cryptographie à usage unique : contrairement à un badge statique, la copie est inutile.',
          'Désactivez le NFC sur les cartes de fidélité/accès que vous n’utilisez pas (mode portefeuille).',
          'Si votre badge ouvre une porte : demandez au service physique de passer sur des cartes chiffrées (DESFire) dont l’UID ne suffit pas à cloner.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🌐 Réseau & DNS réel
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

  useEffect(() => {
    let alive = true
    networkInfo()
      .then((r) => alive && setInfo(r))
      .catch((e) => alive && setErrInfo('IP publique injoignable : ' + e.message))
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
        <div className="findings-title">🌐 Votre vue sur Internet (requis réel)</div>
        {errInfo && <ErrBox msg={errInfo} />}
        {info ? (
          <div className="exif-grid">
            <Exif k="IP publique" v={info.ip} />
            <Exif k="FAI / réseau" v={info.isp || info.org || '—'} />
            <Exif k="ASN" v={info.asn || '—'} />
            <Exif k="Localisation" v={[info.city, info.region, info.country].filter(Boolean).join(', ') || '—'} />
            <Exif k="Fuseau horaire" v={info.timezone || '—'} />
          </div>
        ) : (
          !errInfo && <span className="hint">Interrogation de ipwho.is…</span>
        )}
      </div>

      <div className="card form-card">
        <div className="findings-title">🔎 Résolution DNS réelle (Google / Cloudflare DoH)</div>
        <label className="field">
          <span>Nom de domaine</span>
          <input
            className="input mono"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && lookup()}
            placeholder="exemple.fr"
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
          {busyDns ? '⏳ Interrogation…' : 'Lancer la résolution'}
        </button>
        <ErrBox msg={dnsErr} />
        {dns && (
          dns.answers.length === 0 ? (
            <div className="hint">Aucun enregistrement {rtype} (statut {dns.status}).</div>
          ) : (
            <div className="check-list">
              {dns.answers.map((a, i) => (
                <div className="check-item st-ok" key={i}>
                  <span className="st st-ok">✓</span>
                  <div>
                    <strong>{a.type} · {a.name}</strong>
                    <p className="mono" style={{ wordBreak: 'break-all' }}>{a.data} (TTL {a.ttl} s)</p>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <Lessons
        how="Deux vraies requêtes partent d’ici : votre adresse IP publique est interrogeée auprès d’un service de géolocalisation (ce que voit un site quand vous le visitez), puis le domaine est résolu via DNS-over-HTTPS : la question « example.com donne quelle adresse ? » part en clair chiffré vers un résolveur Google ou Cloudflare, qui répond avec les enregistrements A (IPv4), AAAA (IPv6), MX (courrier), NS (serveurs de noms) et TXT. Le DNS est l’annuaire d’Internet : le maquiller, c’est détourner tout le trafic d’un domaine."
        defend={[
          'Votre IP publique révèle votre FAI et souvent votre ville : derrière un VPN, elle montre celle du serveur VPN.',
          'Utilisez DNS-over-HTTPS ou DNS-over-TLS : sans cela, votre FAI voit tous les domaines que vous consultez.',
          'Un DNS empoisonné renvoie vers un faux site — d’où l’importance de HTTPS (le certificat doit quand même correspondre).',
          'Les enregistrements MX mal configurés peuvent laisser le courrier d’une entreprise partir ailleurs : vérifiez-les.',
          'Sur un réseau d’entreprise ou un Wi-Fi public, un faux résolveur (DHCP piégé) peut tout détourner : préférez un resolveur connu en DoH.',
        ]}
      />
    </ToolView>
  )
}

// ---------------------------------------------------------------------------
// 🕵️ Fuite WebRTC réel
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

  const local = res ? res.ips.filter((i) => !/^\d+\.\d+\.\d+\.\d+$/.test(i) || !isPrivate(i)) : []

  return (
    <ToolView tool={tool}>
      <div className="card form-card">
        <p className="hint">
          Test <strong>réel</strong> : le navigateur établit une session ICE/STUN pour découvrir ses
          adresses réseau — lesquelles fuient potentiellement même derrière un VPN.
        </p>
        <button className="btn btn-primary" onClick={run} disabled={busy} type="button">
          {busy ? '⏳ Collecte des candidats ICE (3,5 s)…' : '🕵️ Lancer le test de fuite'}
        </button>

        {res && (
          res.supported === false ? (
            <div className="warn-note">WebRTC non supporté sur ce navigateur — rien à fuiter ici.</div>
          ) : res.ips.length === 0 ? (
            <div className="ok-note card">✅ Aucune adresse IP collectée : les candidats sont masqués (mDNS) — bonne configuration.</div>
          ) : (
            <div className="check-list">
              {res.ips.map((ip) => {
                const priv = isPrivate(ip)
                return (
                  <div className={`check-item ${priv ? 'st-warn' : 'st-ok'}`} key={ip}>
                    <span className={`st ${priv ? 'st-warn' : 'st-ok'}`}>{priv ? '!' : '✓'}</span>
                    <div>
                      <strong className="mono">{ip}</strong>
                      <p>{priv ? 'IP locale : visible par les sites WebRTC (fuite potentielle derrière un VPN).' : 'IP publique ou candidate révélée.'}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        )}
      </div>

      <Lessons
        how="WebRTC (utilisé par les visioconférences) a besoin des adresses IP réelles de votre machine pour fonctionner directement entre pairs. Pour cela, le navigateur interroge des serveurs STUN et liste ses candidats réseau — y compris votre IP locale 192.168.x.x, qui n’apparaît jamais dans une simple requête HTTP. Résultat : un site peut apprendre votre adresse interne (révélation de votre position derrière un NAT) et contourner partiellement un VPN qui ne capture pas ce trafic."
        defend={[
          'Les fuites WebRTC révèlent votre IP réelle même avec un VPN : vérifiez-le et désactivez WebRTC si nécessaire.',
          'Sur Firefox : media.peerconnection.enabled = false ; sur Chrome, un réglage « non proxy only » limite les candidats.',
          'Les extensions « WebRTC leak prevent » font exactement ce blocage.',
          'Un bon VPN bloque le trafic STUN à travers son tunnel : testez-le avec ce module.',
          'Votre IP locale sur le WebRTC indique aussi que le site connaît votre topologie — un argument de plus pour le cloisonnement réseau.',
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
