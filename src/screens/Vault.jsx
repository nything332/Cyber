import { useState } from 'react'
import { Empty, CopyBtn, Meter } from '../components/ui.jsx'
import {
  vaultExists,
  createVault,
  unlockVault,
  saveVault,
  deleteVault,
} from '../lib/vault.js'
import { setFlag } from '../lib/stats.js'
import { analyzePassword } from '../lib/password.js'

export default function Vault() {
  const [phase, setPhase] = useState(() => (vaultExists() ? 'locked' : 'create')) // create | locked | open
  const [pass1, setPass1] = useState('')
  const [pass2, setPass2] = useState('')
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [key, setKey] = useState(null)
  const [data, setData] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const strength = analyzePassword(pass1)

  const create = async () => {
    setError('')
    if (pass1.length < 8) return setError('La phrase maîtresse doit faire au moins 8 caractères.')
    if (pass1 !== pass2) return setError('Les deux saisies ne correspondent pas.')
    try {
      const k = await createVault(pass1)
      setKey(k)
      setData({ entries: [], createdAt: Date.now() })
      setPhase('open')
      setPass1('')
      setPass2('')
      setFlag('vault', true)
    } catch {
      setError('Impossible de créer le coffre (navigateur non sécurisé ?).')
    }
  }

  const unlock = async () => {
    setError('')
    try {
      const { key: k, data: d } = await unlockVault(input)
      setKey(k)
      setData(d)
      setPhase('open')
      setInput('')
    } catch (e) {
      setError(e.message || 'Mot de passe incorrect.')
    }
  }

  const persist = async (next) => {
    setData(next)
    try {
      await saveVault(key, next)
    } catch (e) {
      setError(e.message)
    }
  }

  const lock = () => {
    setKey(null)
    setData(null)
    setPhase('locked')
    setShowAdd(false)
    setConfirmDelete(false)
  }

  // ---------- Écran : création ----------
  if (phase === 'create') {
    return (
      <div className="screen">
        <div className="panel">
          <div className="vault-hero">
            <div className="vault-big">🔐</div>
            <h2>Créez votre coffre-fort</h2>
            <p className="hint">
              Vos mots de passe seront chiffrés en <strong>AES-256-GCM</strong> avec une clé dérivée de votre
              phrase maîtresse (PBKDF2 · 200 000 itérations). <strong>Nous ne pouvons pas les récupérer</strong> :
              oubliez-la = coffre verrouillé à jamais.
            </p>
          </div>

          <div className="card form-card">
            <label className="field">
              <span>Phrase maîtresse</span>
              <input
                className="input"
                type="password"
                value={pass1}
                onChange={(e) => setPass1(e.target.value)}
                placeholder="4 mots au minimum…"
                autoComplete="new-password"
              />
            </label>
            {pass1 && <Meter value={strength.score} label={strength.level} />}
            <label className="field">
              <span>Confirmez</span>
              <input
                className="input"
                type="password"
                value={pass2}
                onChange={(e) => setPass2(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && create()}
                placeholder="Ressaisissez la phrase"
                autoComplete="new-password"
              />
            </label>
            {error && <div className="form-error">{error}</div>}
            <button className="btn btn-primary btn-block" onClick={create} type="button">
              🛡️ Créer le coffre-fort
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ---------- Écran : déverrouillage ----------
  if (phase === 'locked') {
    return (
      <div className="screen">
        <div className="panel">
          <div className="vault-hero">
            <div className="vault-big">🔒</div>
            <h2>Coffre-fort verrouillé</h2>
            <p className="hint">Saisissez votre phrase maîtresse pour déchiffrer vos données.</p>
          </div>

          <div className="card form-card">
            <label className="field">
              <span>Phrase maîtresse</span>
              <input
                className="input"
                type="password"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && unlock()}
                placeholder="••••••••"
                autoFocus
                autoComplete="current-password"
              />
            </label>
            {error && <div className="form-error">{error}</div>}
            <button className="btn btn-primary btn-block" onClick={unlock} disabled={!input} type="button">
              Déverrouiller
            </button>
          </div>

          <button className="btn btn-danger-ghost" onClick={() => setConfirmDelete(true)} type="button">
            Réinitialiser le coffre (efface tout)
          </button>

          {confirmDelete && (
            <div className="card confirm-card">
              <p><strong>Effacer définitivement le coffre-fort et tous ses mots de passe ?</strong> Cette action est irréversible.</p>
              <div className="row-btns">
                <button className="btn" onClick={() => setConfirmDelete(false)} type="button">Annuler</button>
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    deleteVault()
                    setFlag('vault', false)
                    setConfirmDelete(false)
                    setPhase('create')
                  }}
                  type="button"
                >
                  Tout effacer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ---------- Écran : ouvert ----------
  const entries = data?.entries || []

  return (
    <div className="screen">
      <div className="panel">
        <div className="vault-open-head">
          <div>
            <h2>🗄️ Coffre-fort</h2>
            <p className="hint">{entries.length} identifiant{entries.length > 1 ? 's' : ''} · chiffré AES-256</p>
          </div>
          <button className="btn" onClick={lock} type="button">🔒 Verrouiller</button>
        </div>

        <button className="btn btn-primary btn-block" onClick={() => setShowAdd(!showAdd)} type="button">
          {showAdd ? '✕ Annuler' : '＋ Ajouter un identifiant'}
        </button>

        {showAdd && <AddForm onSave={async (e) => { await persist({ ...data, entries: [e, ...entries] }); setShowAdd(false) }} />}

        {entries.length === 0 ? (
          <Empty
            icon="🗝️"
            title="Coffre vide"
            text="Ajoutez vos identifiants : site, login et mot de passe — le tout chiffré sur votre appareil."
          />
        ) : (
          <div className="vault-list">
            {entries.map((e) => (
              <VaultItem
                key={e.id}
                entry={e}
                onDelete={async () => persist({ ...data, entries: entries.filter((x) => x.id !== e.id) })}
                onSave={async (updated) =>
                  persist({ ...data, entries: entries.map((x) => (x.id === e.id ? updated : x)) })
                }
              />
            ))}
          </div>
        )}

        <p className="hint">
          🔒 Chiffrement local : sans votre phrase maîtresse, ces données sont illisibles — même en accès
          direct au stockage du navigateur.
        </p>
      </div>
    </div>
  )
}

function AddForm({ onSave }) {
  const [site, setSite] = useState('')
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [gen, setGen] = useState('')
  const a = analyzePassword(password || gen)

  const save = () => {
    const pw = password || gen
    if (!site.trim() || !pw) return
    onSave({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      site: site.trim(),
      login: login.trim(),
      password: pw,
      createdAt: Date.now(),
    })
    setSite('')
    setLogin('')
    setPassword('')
    setGen('')
  }

  return (
    <div className="card form-card add-form">
      <label className="field">
        <span>Site / service</span>
        <input className="input" value={site} onChange={(e) => setSite(e.target.value)} placeholder="Ex. Netflix" />
      </label>
      <label className="field">
        <span>Identifiant</span>
        <input className="input" value={login} onChange={(e) => setLogin(e.target.value)} placeholder="mail@example.com" autoCapitalize="off" />
      </label>
      <label className="field">
        <span>Mot de passe</span>
        <input
          className="input mono"
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Votre mot de passe"
          autoComplete="off"
          spellCheck={false}
        />
      </label>
      {password && <Meter value={a.score} label={`${a.level} · ${a.crack}`} />}
      {!password && gen && (
        <div className="gen-suggest">
          <code className="mono">{gen}</code>
          <button className="btn" onClick={() => setPassword(gen)} type="button">Utiliser</button>
        </div>
      )}
      <button
        className="btn btn-ghost"
        onClick={() => setGen(generateLocal())}
        type="button"
      >
        🎲 Proposer un mot de passe robuste
      </button>
      <button className="btn btn-primary btn-block" onClick={save} disabled={!site.trim() || !(password || gen)} type="button">
        Enregistrer (chiffré)
      </button>
    </div>
  )
}

function generateLocal() {
  // petite délocalisation pour éviter une boucle d'imports
  const sets = ['abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0123456789', '!@#$%^&*()-_=+']
  const all = sets.join('')
  const bytes = new Uint32Array(20)
  crypto.getRandomValues(bytes)
  const chars = [sets[0][bytes[0] % 26], sets[1][bytes[1] % 26], sets[2][bytes[2] % 10], sets[3][bytes[3] % 12]]
  for (let i = 4; i < 20; i++) chars.push(all[bytes[i] % all.length])
  for (let i = chars.length - 1; i > 0; i--) {
    const b = new Uint32Array(1)
    crypto.getRandomValues(b)
    const j = b[0] % (i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

function VaultItem({ entry, onDelete, onSave }) {
  const [visible, setVisible] = useState(false)
  const [editing, setEditing] = useState(false)
  const [login, setLogin] = useState(entry.login)
  const [password, setPassword] = useState(entry.password)

  if (editing) {
    return (
      <div className="card vault-item editing">
        <label className="field">
          <span>Identifiant</span>
          <input className="input" value={login} onChange={(e) => setLogin(e.target.value)} />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input className="input mono" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <div className="row-btns">
          <button className="btn" onClick={() => setEditing(false)} type="button">Annuler</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              onSave({ ...entry, login, password })
              setEditing(false)
            }}
            type="button"
          >
            Enregistrer
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="card vault-item">
      <div className="vi-head">
        <div>
          <strong>{entry.site}</strong>
          <div className="vi-login">{entry.login || '—'}</div>
        </div>
        <div className="vi-actions">
          <button className="icon-btn" onClick={() => setVisible(!visible)} title={visible ? 'Masquer' : 'Afficher'} type="button">
            {visible ? '🙈' : '👁'}
          </button>
          <button className="icon-btn" onClick={() => setEditing(true)} title="Modifier" type="button">✏️</button>
          <button className="icon-btn" onClick={onDelete} title="Supprimer" type="button">🗑</button>
        </div>
      </div>
      <div className="vi-pw-row">
        <code className="mono">{visible ? entry.password : '•'.repeat(Math.min(16, entry.password.length))}</code>
        <CopyBtn text={entry.password} label="Copier" />
      </div>
    </div>
  )
}
