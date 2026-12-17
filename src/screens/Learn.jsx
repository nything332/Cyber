import { useState } from 'react'
import { SubTabs } from '../components/ui.jsx'
import { QUIZ, CHECKLIST, TIPS } from '../data.js'
import { useStats, setFlag, bump } from '../lib/stats.js'

export default function Learn() {
  const [tab, setTab] = useState('quiz')
  return (
    <div className="screen">
      <SubTabs
        tabs={[
          { id: 'quiz', icon: '🧠', label: 'Quiz' },
          { id: 'checklist', icon: '✅', label: 'Checklist' },
          { id: 'tips', icon: '💡', label: 'Conseils' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'quiz' && <Quiz />}
      {tab === 'checklist' && <Checklist />}
      {tab === 'tips' && <Tips />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Quiz phishing / cybersécurité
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
    bump('quizDone')
  }
  const next = () => {
    if (idx + 1 >= QUIZ.length) {
      const final = score
      if (final > (stats.quizBest || 0)) setFlag('quizBest', final)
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
                  : 'À retravailler : relisez les conseils puis retentez le quiz.'}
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
// Checklist de bonnes pratiques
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
// Conseils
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
