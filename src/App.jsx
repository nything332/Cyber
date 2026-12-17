import { useEffect, useState } from 'react'
import Home from './screens/Home.jsx'
import Tools from './screens/Tools.jsx'
import Scanner from './screens/Scanner.jsx'
import Bruce from './screens/Bruce.jsx'
import Vault from './screens/Vault.jsx'
import Learn from './screens/Learn.jsx'

const TABS = [
  { id: 'home', label: 'Accueil', icon: HomeIcon },
  { id: 'tools', label: 'Outils', icon: ToolsIcon },
  { id: 'scanner', label: 'Scanner', icon: RadarIcon },
  { id: 'bruce', label: 'Bruce', icon: TermIcon },
  { id: 'vault', label: 'Coffre', icon: LockIcon },
  { id: 'learn', label: 'Apprendre', icon: BookIcon },
]

export default function App() {
  const [tab, setTab] = useState('home')
  const [learnSection, setLearnSection] = useState(null)
  const [simple, setSimple] = useState(() => {
    try {
      return localStorage.getItem('cg_simple') === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.body.classList.toggle('simple', simple)
    try {
      localStorage.setItem('cg_simple', simple ? '1' : '0')
    } catch { /* ignore */ }
  }, [simple])

  const go = (t, section) => {
    if (t === 'learn' && section) setLearnSection(section)
    setTab(t)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">🛡️</span>
          <div>
            <div className="brand-name">CyberGuard</div>
            <div className="brand-sub">Cybersécurité mobile</div>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            className="simple-toggle"
            onClick={() => setSimple(!simple)}
            title="Interface simple : moins de textes, boutons plus gros"
            type="button"
          >
            {simple ? 'Aa−' : 'Aa+'}
          </button>
          <span className="live-dot" title="Analyse 100 % locale" />
        </div>
      </header>

      <main className="content" key={tab}>
        {tab === 'home' && <Home go={setTab} />}
        {tab === 'tools' && <Tools />}
        {tab === 'scanner' && <Scanner />}
        {tab === 'bruce' && <Bruce />}
        {tab === 'vault' && <Vault />}
        {tab === 'learn' && <Learn section={learnSection} setSection={setLearnSection} />}
      </main>

      <nav className="tabbar" aria-label="Navigation principale">
        {TABS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              type="button"
            >
              <Icon />
              <span>{t.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  )
}
function ToolsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a4 4 0 0 0 5 5L15 16l-3.5 3.5a2.1 2.1 0 0 1-3-3L12 13 6.3 7.3a4 4 0 0 0-5-5" transform="translate(3 1)" />
      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}
function RadarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 12 18.5 5.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}
function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
}
function TermIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3" />
      <path d="M13 15h4" />
    </svg>
  )
}
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5A2.5 2.5 0 0 0 20 18.5z" />
    </svg>
  )
}
