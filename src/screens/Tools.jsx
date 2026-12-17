import { useEffect, useState } from 'react'
import { SubTabs, Meter, CopyBtn, Switch, Empty } from '../components/ui.jsx'
import { generatePassword, analyzePassword, checkBreached } from '../lib/password.js'
import { totp, randomSecret, formatSecret } from '../lib/totp.js'
import { bump, getStats, setFlag } from '../lib/stats.js'

export default function Tools() {
  const [tab, setTab] = useState('gen')
  return (
    <div className="screen">
      <SubTabs
        tabs={[
          { id: 'gen', icon: '🎲', label: 'Générateur' },
          { id: 'check', icon: '🔎', label: 'Analyseur' },
          { id: '2fa', icon: '⏱️', label: '2FA' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'gen' && <Generator />}
      {tab === 'check' && <Analyzer />}
      {tab === '2fa' && <TwoFactor />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Générateur de mots de passe
// ---------------------------------------------------------------------------
function Generator() {
  const [opts, setOpts] = useState({
    length: 20,
    lower: true,
    upper: true,
    digits: true,
    symbols: true,
    noAmbiguous: false,
  })
  const [pw, setPw] = useState('')

  const gen = (o = opts) => {
    const next = generatePassword(o)
    setPw(next)
    bump('pwGens')
    return next
  }

  useEffect(() => {
    setPw(generatePassword(opts))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Régénérer automatiquement quand les options changent
  useEffect(() => {
    setPw(generatePassword(opts))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.length, opts.lower, opts.upper, opts.digits, opts.symbols, opts.noAmbiguous])

  const a = analyzePassword(pw)

  return (
    <div className="panel">
      <div className="pw-display">
        <code>{pw}</code>
        <button className="icon-btn" onClick={() => setPw(generatePassword(opts))} title="Régénérer" type="button">
          🔄
        </button>
      </div>

      <Meter value={a.score} label={`${a.level} · ${a.bits} bits`} />

      <div className="row-btns">
        <CopyBtn text={pw} className="btn-primary" label="📋 Copier" />
        <button className="btn" onClick={() => gen()} type="button">✨ Nouveau</button>
      </div>

      <div className="card form-card">
        <div className="len-row">
          <span>Longueur</span>
          <strong className="mono">{opts.length}</strong>
        </div>
        <input
          type="range"
          min="8"
          max="48"
          value={opts.length}
          onChange={(e) => setOpts({ ...opts, length: +e.target.value })}
          className="slider"
          aria-label="Longueur du mot de passe"
        />

        <Switch label="Lettres minuscules (a–z)" checked={opts.lower} onChange={(v) => setOpts({ ...opts, lower: v })} />
        <Switch label="Lettres majuscules (A–Z)" checked={opts.upper} onChange={(v) => setOpts({ ...opts, upper: v })} />
        <Switch label="Chiffres (0–9)" checked={opts.digits} onChange={(v) => setOpts({ ...opts, digits: v })} />
        <Switch label="Symboles (! @ # …)" checked={opts.symbols} onChange={(v) => setOpts({ ...opts, symbols: v })} />
        <Switch
          label="Exclure les caractères ambiguïs (l, I, 1, O, 0)"
          checked={opts.noAmbiguous}
          onChange={(v) => setOpts({ ...opts, noAmbiguous: v })}
        />
      </div>

      <p className="hint">
        Généré localement avec <code>crypto.getRandomValues</code> — impossible à deviner, jamais envoyé sur Internet.
        Temps de craquage estimé : <strong>{a.crack}</strong>.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Analyseur de robustesse + vérification de fuite
// ---------------------------------------------------------------------------
function Analyzer() {
  const [pw, setPw] = useState('')
  const [breach, setBreach] = useState(null)
  const [checking, setChecking] = useState(false)
  const a = analyzePassword(pw)

  useEffect(() => {
    setBreach(null)
    if (pw) bump('pwChecks')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pw])

  const check = async () => {
    setChecking(true)
    const r = await checkBreached(pw)
    setBreach(r)
    setChecking(false)
  }

  return (
    <div className="panel">
      <label className="field">
        <span>Mot de passe à analyser</span>
        <div className="input-wrap">
          <input
            type="text"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Saisissez un mot de passe…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="input mono"
          />
          {pw && (
            <button className="icon-btn inside" onClick={() => setPw('')} title="Effacer" type="button">
              ✕
            </button>
          )}
        </div>
      </label>

      {pw ? (
        <>
          <Meter value={a.score} label={`${a.level} · ${a.bits} bits d’entropie`} />

          <div className="card verdict-card">
            <div className="verdict-row">
              <span>Temps de craquage (hors ligne)</span>
              <strong>{a.crack}</strong>
            </div>
          </div>

          {a.issues.length > 0 && (
            <div className="card findings bad-findings">
              <div className="findings-title">⚠️ Points faibles</div>
              {a.issues.map((i, k) => (
                <div className="finding" key={k}>
                  <span className="st st-bad">✕</span> {i.t}
                </div>
              ))}
            </div>
          )}

          {a.good.length > 0 && (
            <div className="card findings ok-findings">
              <div className="findings-title">✅ Points forts</div>
              {a.good.map((g, k) => (
                <div className="finding" key={k}>
                  <span className="st st-ok">✓</span> {g}
                </div>
              ))}
            </div>
          )}

          <div className="card breach-card">
            <div className="findings-title">🕵️ Vérification dans les fuites connues</div>
            <p className="hint">
              Utilise l’API Have&nbsp;I&nbsp;Been&nbsp;Pwned en <strong>k-anonymité</strong> : seul un fragment
              chiffré de votre mot de passe part, jamais le mot de passe lui-même.
            </p>
            <button className="btn btn-primary" onClick={check} disabled={checking || !pw} type="button">
              {checking ? 'Recherche…' : 'Vérifier maintenant'}
            </button>
            {breach && (
              <div className={`breach-result ${breach.known ? 'bad' : breach.known === false ? 'ok' : 'warn'}`}>
                {breach.offline
                  ? '⚠️ Vérification impossible (connexion indisponible). L’analyse locale reste valable.'
                  : breach.known
                    ? `🚨 Ce mot de passe apparaît ${breach.count.toLocaleString('fr-FR')} fois dans les fuites : changez-le immédiatement.`
                    : '🎉 Aucune occurrence trouvée dans les fuites connues. Restez vigilant : cela peut changer demain.'}
              </div>
            )}
          </div>
        </>
      ) : (
        <Empty icon="🔎" title="Analysez un mot de passe" text="Force, entropie, motifs faibles et présence dans les fuites — tout est calculé sur votre appareil." />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Double authentification (TOTP)
// ---------------------------------------------------------------------------
const TOTP_KEY = 'cg_totp'

function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(TOTP_KEY) || '[]')
  } catch {
    return []
  }
}

function TwoFactor() {
  const [accounts, setAccounts] = useState(loadAccounts)
  const [name, setName] = useState('')
  const [secret, setSecret] = useState('')
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const persist = (list) => {
    setAccounts(list)
    localStorage.setItem(TOTP_KEY, JSON.stringify(list))
    if (list.length > (getStats().totpAdded || 0)) setFlag('totpAdded', list.length)
  }

  const add = async () => {
    setError('')
    try {
      await totp(secret) // valide le secret
      const list = [...accounts, { id: Date.now(), name: name.trim() || 'Compte', secret: secret.replace(/\s/g, '').toUpperCase() }]
      persist(list)
      setName('')
      setSecret('')
      bump('totpAdded')
    } catch (e) {
      setError('Secret invalide : saisissez la clé base32 donnée par le service (ex. JBSWY3DPEHPK3PXP).')
    }
  }

  const remove = (id) => persist(accounts.filter((a) => a.id !== id))

  return (
    <div className="panel">
      <p className="hint">
        Codes à usage unique générés <strong>sur votre appareil</strong> (RFC 6238). Ajoutez la clé affichée
        dans les paramètres de sécurité de Google, GitHub, Discord…
      </p>

      <div className="card form-card">
        <label className="field">
          <span>Nom du compte</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. GitHub, Netflix…" />
        </label>
        <label className="field">
          <span>Secret base32</span>
          <input
            className="input mono"
            value={secret}
            onChange={(e) => setSecret(e.target.value.toUpperCase())}
            placeholder="JBSW Y3DP EHPK 3PXP"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </label>
        <div className="row-btns">
          <button className="btn" onClick={() => setSecret(randomSecret())} type="button">🎲 Générer un secret</button>
          <button className="btn btn-primary" onClick={add} disabled={!secret.trim()} type="button">＋ Ajouter</button>
        </div>
        {error && <div className="form-error">{error}</div>}
      </div>

      {accounts.length === 0 ? (
        <Empty icon="⏱️" title="Aucun compte 2FA" text="Ajoutez vos comptes pour afficher leurs codes à usage unique hors ligne." />
      ) : (
        <div className="totp-list">
          {accounts.map((acc) => (
            <TotpRow key={acc.id + tick} acc={acc} tick={tick} onRemove={() => remove(acc.id)} />
          ))}
        </div>
      )}

      <p className="hint warn-hint">
        ⚠️ Les secrets sont conservés dans le stockage local de ce navigateur : ne partagez pas votre appareil
        sans verrouillage.
      </p>
    </div>
  )
}

function TotpRow({ acc, tick, onRemove }) {
  const [state, setState] = useState({ code: '······', remaining: 30 })

  useEffect(() => {
    let alive = true
    totp(acc.secret)
      .then((r) => alive && setState(r))
      .catch(() => alive && setState({ code: 'erreur', remaining: 0 }))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acc.secret, Math.floor(Date.now() / 1000) - (Math.floor(Date.now() / 1000) % 30)])

  const pct = (state.remaining / 30) * 100
  const urgent = state.remaining <= 5

  return (
    <div className="card totp-row">
      <div className="totp-meta">
        <strong>{acc.name}</strong>
        <button className="icon-btn" onClick={onRemove} title="Supprimer" type="button">🗑</button>
      </div>
      <div className="totp-code-row">
        <span className={`totp-code mono ${urgent ? 'urgent' : ''}`}>{state.code}</span>
        <span className={`totp-count ${urgent ? 'urgent' : ''}`}>{state.remaining}s</span>
      </div>
      <div className="totp-bar">
        <div
          className={`totp-bar-fill ${urgent ? 'urgent' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <CopyBtn text={state.code} label="Copier le code" className="btn-ghost" />
    </div>
  )
}
