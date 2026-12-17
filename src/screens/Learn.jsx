import { useEffect, useMemo, useState } from 'react'
import { SubTabs, Meter, StatusIcon } from '../components/ui.jsx'
import { QUIZ, CHECKLIST, TIPS } from '../data.js'
import {
  CHALLENGES, MODULES, GLOSSARY, GLOSS_CATS, BADGES, activityCount,
} from '../education.js'
import { useStats, setFlag, bump } from '../lib/stats.js'

const MENU = [
  { id: 'quiz', icon: '🧠', title: 'Quiz', sub: '8 questions expliquées' },
  { id: 'defis', icon: '🎯', title: 'Défis', sub: 'Repérer le vrai piège' },
  { id: 'modules', icon: '📚', title: 'Modules', sub: '6 leçons courtes' },
  { id: 'glossaire', icon: '📖', title: 'Glossaire', sub: '34 termes décryptés' },
  { id: 'labo', icon: '🧪', title: 'Labo crypto', sub: 'Chiffre & hash en direct' },
  { id: 'checklist', icon: '✅', title: 'Checklist', sub: '8 bonnes habitudes' },
  { id: 'conseils', icon: '💡', title: 'Conseils', sub: 'Bons réflexes du quotidien' },
]

export default function Learn({ section, setSection }) {
  return (
    <div className="screen">
      {!section && <LearnMenu go={setSection} />}
      {section && (
        <>
          <button className="back-btn" onClick={() => setSection(null)} type="button">
            ← Retour au menu
          </button>
          {section === 'quiz' && <Quiz />}
          {section === 'defis' && <Challenges />}
          {section === 'modules' && <Modules />}
          {section === 'glossaire' && <Glossary />}
          {section === 'labo' && <Lab />}
          {section === 'checklist' && <Checklist />}
          {section === 'conseils' && <Tips />}
        </>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Menu + badges
// ---------------------------------------------------------------------------
function LearnMenu({ go }) {
  const s = useStats()
  const earned = BADGES.filter((b) => b.test(s)).length

  return (
    <>
      <div className="panel">
        <div className="edu-hero card">
          <div className="edu-hero-icon">🎓</div>
          <div>
            <strong>Centre de formation</strong>
            <p className="hint">
              Apprenez la cybersécurité en jouant : quiz, défis réalistes, leçons courtes et expériences
              interactives.
            </p>
          </div>
        </div>

        <div className="edu-grid">
          {MENU.map((m) => (
            <button className="edu-card" key={m.id} onClick={() => go(m.id)} type="button">
              <span className="edu-icon">{m.icon}</span>
              <strong>{m.title}</strong>
              <small>{m.sub}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="panel">
        <h2 className="section-title">Badges · {earned} / {BADGES.length}</h2>
        <div className="badges-grid">
          {BADGES.map((b) => {
            const on = b.test(s)
            return (
              <div className={`badge ${on ? 'on' : ''}`} key={b.name} title={b.desc}>
                <span className="badge-icon">{on ? b.icon : '🔒'}</span>
                <strong>{b.name}</strong>
                <small>{b.desc}</small>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Quiz (inchangé)
// ---------------------------------------------------------------------------
function Quiz() {
  const stats = useStats()
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const q = QUIZ[idx]
  const answer = (i) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }
  const next = () => {
    if (idx + 1 >= QUIZ.length) {
      if (score > (stats.quizBest || 0)) setFlag('quizBest', score)
      setFinished(true)
    } else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }
  const restart = () => {
    setIdx(0)
    setPicked(null)
    setScore(0)
    setFinished(false)
  }

  if (finished) {
    const pct = Math.round((score / QUIZ.length) * 100)
    return (
      <div className="panel">
        <div className="card result-card">
          <div className="result-emoji">{pct === 100 ? '🏆' : pct >= 75 ? '🎉' : pct >= 50 ? '👍' : '📚'}</div>
          <h2>{score} / {QUIZ.length}</h2>
          <p>
            {pct === 100
              ? 'Impressionnant ! Vous détectez les pièges au premier coup d’œil.'
              : pct >= 75
                ? 'Très bon score ! Relisez les explications pour atteindre le 8/8.'
                : pct >= 50
                  ? 'Pas mal — rejouez pour ancrer les bons réflexes.'
                  : 'À retravailler : essayez les Modules puis retentez le quiz.'}
          </p>
          <div className="row-btns">
            <button className="btn btn-primary" onClick={restart} type="button">↻ Rejouer</button>
          </div>
          <p className="hint">Meilleur score : <strong>{Math.max(stats.quizBest || 0, score)} / {QUIZ.length}</strong></p>
        </div>
      </div>
    )
  }

  return (
    <div className="panel">
      <div className="quiz-progress">
        <div className="quiz-progress-bar" style={{ width: `${((idx + (picked !== null ? 1 : 0)) / QUIZ.length) * 100}%` }} />
      </div>
      <div className="quiz-count">Question {idx + 1} / {QUIZ.length} · Score {score}</div>

      <div className="card quiz-card">
        <h3>{q.q}</h3>
        <div className="quiz-options">
          {q.options.map((o, i) => {
            let cls = 'quiz-opt'
            if (picked !== null) {
              if (i === q.answer) cls += ' correct'
              else if (i === picked) cls += ' wrong'
              else cls += ' dim'
            }
            return (
              <button key={i} className={cls} onClick={() => answer(i)} type="button" disabled={picked !== null}>
                <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
                {o}
              </button>
            )
          })}
        </div>

        {picked !== null && (
          <div className={`quiz-explain ${picked === q.answer ? 'ok' : 'bad'}`}>
            <strong>{picked === q.answer ? '✅ Bonne réponse !' : '❌ Mauvaise réponse.'}</strong>
            <p>{q.why}</p>
            <button className="btn btn-primary" onClick={next} type="button">
              {idx + 1 >= QUIZ.length ? 'Voir mon score →' : 'Question suivante →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 🎯 Défis anti-phishing : scénarios réalistes
// ---------------------------------------------------------------------------
function Challenges() {
  const stats = useStats()
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const sc = CHALLENGES[idx]

  const answer = (i) => {
    if (picked !== null) return
    setPicked(i)
    if (sc.choices[i].ok) setScore((s) => s + 1)
  }

  const next = () => {
    if (idx + 1 >= CHALLENGES.length) {
      if (score > (stats.challengeBest || 0)) setFlag('challengeBest', score)
      bump('challengeDone')
      setFinished(true)
    } else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }

  const restart = () => {
    setIdx(0)
    setPicked(null)
    setScore(0)
    setFinished(false)
  }

  if (finished) {
    const pct = Math.round((score / CHALLENGES.length) * 100)
    return (
      <div className="panel">
        <div className="card result-card">
          <div className="result-emoji">{pct === 100 ? '🦅' : pct >= 75 ? '🕵️' : pct >= 50 ? '👀' : '🎣'}</div>
          <h2>{score} / {CHALLENGES.length}</h2>
          <p>
            {pct === 100
              ? 'Aucun piège ne vous a pris : vous pensez comme un défenseur.'
              : pct >= 75
                ? 'Très bon œil ! Relisez les explications des erreurs.'
                : pct >= 50
                  ? 'Vous voyez la moitié des pièges — les Modules vous aideront.'
                  : 'Reprenez les Modules « Reconnaître un phishing » puis réessayez.'}
          </p>
          <div className="row-btns">
            <button className="btn btn-primary" onClick={restart} type="button">↻ Rejouer</button>
          </div>
          <p className="hint">Record : <strong>{Math.max(stats.challengeBest || 0, score)} / {CHALLENGES.length}</strong></p>
        </div>
      </div>
    )
  }

  return (
    <div className="panel">
      <div className="quiz-progress">
        <div className="quiz-progress-bar" style={{ width: `${((idx + (picked !== null ? 1 : 0)) / CHALLENGES.length) * 100}%` }} />
      </div>
      <div className="quiz-count">Scénario {idx + 1} / {CHALLENGES.length} · Score {score}</div>

      <div className="card scenario">
        <div className="scenario-via">
          <span className="scenario-icon">{sc.icon}</span>
          <span>{sc.via}</span>
        </div>
        <div className="scenario-bubble">{sc.text}</div>
        <p className="hint">Que faites-vous ?</p>

        <div className="quiz-options">
          {sc.choices.map((c, i) => {
            let cls = 'quiz-opt'
            if (picked !== null) {
              if (c.ok) cls += ' correct'
              else if (i === picked) cls += ' wrong'
              else cls += ' dim'
            }
            return (
              <button key={i} className={cls} onClick={() => answer(i)} type="button" disabled={picked !== null}>
                <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
                {c.label}
              </button>
            )
          })}
        </div>

        {picked !== null && (
          <div className={`quiz-explain ${sc.choices[picked].ok ? 'ok' : 'bad'}`}>
            <strong>{sc.choices[picked].ok ? '✅ Bon réflexe !' : '❌ Piège !'}</strong>
            <p>{sc.choices[picked].why}</p>
            <button className="btn btn-primary" onClick={next} type="button">
              {idx + 1 >= CHALLENGES.length ? 'Voir mon résultat →' : 'Scénario suivant →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 📚 Modules de leçons
// ---------------------------------------------------------------------------
const MOD_KEY = 'cg_modules'

function loadRead() {
  try {
    return JSON.parse(localStorage.getItem(MOD_KEY) || '[]')
  } catch {
    return []
  }
}

function Modules() {
  const [read, setRead] = useState(loadRead)
  const [open, setOpen] = useState(null)

  const validate = (id) => {
    if (read.includes(id)) return
    const next = [...read, id]
    setRead(next)
    localStorage.setItem(MOD_KEY, JSON.stringify(next))
    setFlag('modulesRead', next.length)
  }

  if (open) {
    const m = MODULES.find((x) => x.id === open)
    return <ModuleView m={m} read={read.includes(m.id)} onValidate={() => validate(m.id)} onBack={() => setOpen(null)} />
  }

  return (
    <div className="panel">
      <div className="card progress-card">
        <div className="progress-meta">
          <strong>{read.length} / {MODULES.length}</strong>
          <span>modules validés</span>
        </div>
        <div className="meter">
          <div className="meter-fill" style={{ width: `${(read.length / MODULES.length) * 100}%`, background: 'var(--acc)' }} />
        </div>
      </div>

      <div className="actions">
        {MODULES.map((m) => (
          <button className="action" key={m.id} onClick={() => setOpen(m.id)} type="button">
            <span className="action-icon">{m.icon}</span>
            <span className="action-txt">
              <strong>{m.title} {read.includes(m.id) && '✅'}</strong>
              <small>{m.summary}</small>
            </span>
            <span className="action-arrow">›</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function ModuleView({ m, read, onValidate, onBack }) {
  const [qPicked, setQPicked] = useState(read ? m.quiz.answer : null)

  const pick = (i) => {
    if (qPicked !== null) return
    setQPicked(i)
    if (i === m.quiz.answer) onValidate()
  }

  return (
    <div className="panel">
      <button className="back-btn" onClick={onBack} type="button">← Tous les modules</button>

      <div className="card module-head">
        <span className="module-icon">{m.icon}</span>
        <div>
          <h2>{m.title}</h2>
          <p className="hint">{m.summary}</p>
        </div>
      </div>

      {m.lessons.map((l, i) => (
        <div className="card lesson" key={i}>
          <h3>{l.h}</h3>
          <p>{l.p}</p>
        </div>
      ))}

      <div className="card takeaway">
        <strong>💡 À retenir</strong>
        <p>{m.takeaway}</p>
      </div>

      <div className="card quiz-card">
        <h3>✅ Vérification : {m.quiz.q}</h3>
        <div className="quiz-options">
          {m.quiz.options.map((o, i) => {
            let cls = 'quiz-opt'
            if (qPicked !== null) {
              if (i === m.quiz.answer) cls += ' correct'
              else if (i === qPicked) cls += ' wrong'
              else cls += ' dim'
            }
            return (
              <button key={i} className={cls} onClick={() => pick(i)} type="button" disabled={qPicked !== null}>
                <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
                {o}
              </button>
            )
          })}
        </div>
        {qPicked !== null && (
          <div className={`quiz-explain ${qPicked === m.quiz.answer ? 'ok' : 'bad'}`}>
            <strong>{qPicked === m.quiz.answer ? '🎉 Module validé !' : '❌ Pas tout à fait.'}</strong>
            <p>{m.quiz.why}</p>
            {qPicked !== m.quiz.answer && (
              <button className="btn" onClick={() => setQPicked(null)} type="button">↻ Réessayer</button>
            )}
            {qPicked === m.quiz.answer && (
              <span className="badge-saved">🏅 Badge et score mis à jour</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 📖 Glossaire
// ---------------------------------------------------------------------------
function Glossary() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Tous')
  const [openTerm, setOpenTerm] = useState(null)

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return GLOSSARY.filter(
      (g) =>
        (cat === 'Tous' || g.cat === cat) &&
        (!needle || g.t.toLowerCase().includes(needle) || g.d.toLowerCase().includes(needle))
    )
  }, [q, cat])

  return (
    <div className="panel">
      <input
        className="input"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="🔎 Rechercher un terme…"
        type="search"
      />

      <div className="chips">
        {GLOSS_CATS.map((c) => (
          <button
            key={c}
            className={`chip ${cat === c ? 'chip-active' : ''}`}
            onClick={() => setCat(c)}
            type="button"
          >
            {c}
          </button>
        ))}
      </div>

      <div className="gloss-list">
        {list.map((g) => (
          <button
            className={`gloss-item ${openTerm === g.t ? 'open' : ''}`}
            key={g.t}
            onClick={() => setOpenTerm(openTerm === g.t ? null : g.t)}
            type="button"
          >
            <div className="gloss-row">
              <strong>{g.t}</strong>
              <span className="gloss-cat">{g.cat}</span>
            </div>
            {openTerm === g.t && <p>{g.d}</p>}
          </button>
        ))}
        {list.length === 0 && <div className="empty"><div className="empty-text">Aucun terme ne correspond.</div></div>}
      </div>

      <p className="hint">{list.length} terme{list.length > 1 ? 's' : ''} affiché{list.length > 1 ? 's' : ''} — touchez pour voir la définition.</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 🧪 Laboratoire de cryptographie
// ---------------------------------------------------------------------------
function Lab() {
  return (
    <div className="panel">
      <div className="edu-hero card">
        <div className="edu-hero-icon">🧪</div>
        <div>
          <strong>Expériences interactives</strong>
          <p className="hint">Manipulez les vrais concepts : chiffrement historique, empreintes de hachage.</p>
        </div>
      </div>
      <CaesarLab />
      <HashLab />
    </div>
  )
}

function CaesarLab() {
  const [text, setText] = useState('attaque reconnue')
  const [shift, setShift] = useState(7)
  const [encode, setEncode] = useState(true)

  const transform = (s, k) =>
    s.replace(/[a-z]/gi, (ch) => {
      const b = ch === ch.toUpperCase() ? 65 : 97
      const off = encode ? k : -k
      return String.fromCharCode(((ch.charCodeAt(0) - b + off + 26) % 26) + b)
    })

  const out = transform(text, shift)

  return (
    <div className="card lab">
      <div className="lab-head">
        <strong>🔐 Chiffre de César</strong>
        <div className="seg-mini">
          <button className={`subtab ${encode ? 'active' : ''}`} onClick={() => setEncode(true)} type="button">Chiffrer</button>
          <button className={`subtab ${!encode ? 'active' : ''}`} onClick={() => setEncode(false)} type="button">Déchiffrer</button>
        </div>
      </div>

      <p className="hint">
        Le premier chiffrement de l’histoire : chaque lettre avance de <strong>N</strong> rangs dans l’alphabet.
        Jules César utilisait N = 3. Testez… puis essayez de casser le code à la main !
      </p>

      <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Votre message…" />
      <div className="len-row">
        <span>Décalage</span>
        <strong className="mono">+{shift}</strong>
      </div>
      <input
        type="range"
        min="1"
        max="25"
        value={shift}
        onChange={(e) => setShift(+e.target.value)}
        className="slider"
        aria-label="Décalage"
      />
      <div className="pw-display"><code>{out || '…'}</code></div>

      <p className="hint">
        Avec 25 possibilités seulement, ce code se casse en une seconde : d’où les chiffres modernes (AES)
        qui utilisent des clés de 128 à 256 <em>bits</em> — des milliards de milliards de combinaisons, et des
        étages de transformations qui brouillent tout.
      </p>
    </div>
  )
}

function HashLab() {
  const [input, setInput] = useState('motdepasse123')
  const [hash, setHash] = useState('')
  const [hash2, setHash2] = useState('')

  useEffect(() => {
    let alive = true
    const enc = new TextEncoder()
    const h = async (s) => {
      const buf = await crypto.subtle.digest('SHA-256', enc.encode(s))
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
    }
    h(input).then((a) => alive && setHash(a))
    h(input + ' ').then((a) => alive && setHash2(a))
    return () => {
      alive = false
    }
  }, [input])

  return (
    <div className="card lab">
      <div className="lab-head">
        <strong>🍞 Empreinte SHA-256</strong>
      </div>
      <p className="hint">
        Un hash transforme un message en une empreinte unique et <strong>irréversible</strong>. Les serveurs
        stockent vos mots de passe sous cette forme : même contenu → même empreinte.
      </p>

      <input className="input mono" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tapez quelque chose…" />
      <div className="hash-box">
        <small>Empreinte</small>
        <code className="mono">{hash || '…'}</code>
      </div>
      <div className="hash-box diff">
        <small>+1 espace en plus → tout change :</small>
        <code className="mono">{hash2 || '…'}</code>
      </div>

      <p className="hint">
        🔎 C’est pour ça que les fuites de mots de passe circulent sous forme d’empreintes : un pirate teste
        des milliards de candidats et compare. Un mot de passe court et courant tombe en quelques secondes —
        la leçon est dans l’onglet Analyseur, et le <strong>salage</strong> (un grain aléatoire par compte)
        rend même les empreintes inutilisables entre sites.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ✅ Checklist
// ---------------------------------------------------------------------------
const CL_KEY = 'cg_checklist'

function loadChecked() {
  try {
    return JSON.parse(localStorage.getItem(CL_KEY) || '[]')
  } catch {
    return []
  }
}

function Checklist() {
  const [checked, setChecked] = useState(loadChecked)

  const toggle = (i) => {
    const next = checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i]
    setChecked(next)
    localStorage.setItem(CL_KEY, JSON.stringify(next))
    setFlag('checklist', next.length)
  }

  const pct = Math.round((checked.length / CHECKLIST.length) * 100)

  return (
    <div className="panel">
      <div className="card progress-card">
        <div className="progress-meta">
          <strong>{checked.length} / {CHECKLIST.length}</strong>
          <span>habitudes sécurisées</span>
        </div>
        <div className="meter">
          <div className="meter-fill" style={{ width: `${pct}%`, background: 'var(--acc)' }} />
        </div>
      </div>

      <div className="checklist">
        {CHECKLIST.map((item, i) => (
          <label key={i} className={`cl-item ${checked.includes(i) ? 'done' : ''}`}>
            <input type="checkbox" checked={checked.includes(i)} onChange={() => toggle(i)} />
            <span className="cl-box">{checked.includes(i) ? '✓' : ''}</span>
            <span>{item}</span>
          </label>
        ))}
      </div>

      <p className="hint">
        Chaque habitude cochée renforce votre score global sur l’écran d’accueil.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 💡 Conseils
// ---------------------------------------------------------------------------
function Tips() {
  return (
    <div className="panel">
      <div className="tips-grid">
        {TIPS.map((t, i) => (
          <div className="card tip-card" key={i}>
            <div className="tip-head">
              <span className="tip-icon">{t.icon}</span>
              <strong>{t.title}</strong>
            </div>
            <p>{t.text}</p>
          </div>
        ))}
      </div>

      <div className="card emergency">
        <div className="tip-head">
          <span className="tip-icon">🚨</span>
          <strong>En cas d’incident</strong>
        </div>
        <ol>
          <li>Déconnectez l’appareil et changez les mots de passe depuis un autre appareil.</li>
          <li>Activez/verrouillez la 2FA sur la messagerie en priorité.</li>
          <li>Signalez l’arnaque : <span className="mono">signalconso.gouv.fr</span>.</li>
          <li>Portez plainte sur <span className="mono">internet-signalement.gouv.fr</span> (PHAROS).</li>
          <li>Prévenez vos proches : l’arnaque se propage par votre carnet d’adresses.</li>
        </ol>
      </div>
    </div>
  )
}
