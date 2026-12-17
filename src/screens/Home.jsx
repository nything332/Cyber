import { ScoreRing } from '../components/ui.jsx'
import { useStats, globalScore, scoreLabel, scoreColor } from '../lib/stats.js'
import { TIPS, dailyTipIndex } from '../data.js'

export default function Home({ go }) {
  const s = useStats()
  const score = globalScore(s)
  const tip = TIPS[dailyTipIndex()]

  const stats = [
    { k: 'Analyses', v: s.pwChecks + s.pwGens, icon: '🔑' },
    { k: 'URL scannées', v: s.urlScans, icon: '📡' },
    { k: 'Photos auditées', v: s.photoScans, icon: '🖼️' },
    { k: 'Quiz', v: `${s.quizBest}/8`, icon: '🎓' },
  ]

  const actions = [
    { id: 'tools', icon: '🔐', title: 'Générer un mot de passe', sub: 'Aléatoire et robuste' },
    { id: 'scanner', icon: '🎣', title: 'Analyser un lien', sub: 'Détecter un phishing' },
    { id: 'bruce', icon: '🖥️', title: 'Boîte à outils Bruce', sub: 'Wi-Fi, ports, TLS, BLE — réels' },
    { id: 'learn', section: 'defis', icon: '🎯', title: 'Défi anti-phishing', sub: '8 scénarios réalistes' },
    { id: 'learn', section: 'modules', icon: '📚', title: 'Modules éducatifs', sub: 'Apprendre en 6 leçons' },
    { id: 'vault', icon: '🗄️', title: 'Ouvrir le coffre-fort', sub: 'Vos accès chiffrés' },
    { id: 'tools', icon: '⏱️', title: 'Codes 2FA', sub: 'Double authentification' },
  ]

  return (
    <div className="screen">
      <section className="card hero">
        <ScoreRing value={score} />
        <div className="hero-meta">
          <div className="hero-label">Score de sécurité</div>
          <div className="hero-level" style={{ color: scoreColor(score) }}>{scoreLabel(score)}</div>
          <p className="hero-hint">
            {score < 40
              ? 'Complétez la checklist et activez le coffre-fort pour renforcer votre sécurité.'
              : score < 85
                ? 'Bon début ! Poursuivez le quiz et vérifiez vos mots de passe.'
                : 'Votre hygiène de sécurité est exemplaire. Entretenez-la !'}
          </p>
        </div>
      </section>

      <section className="stat-grid">
        {stats.map((st) => (
          <div className="stat" key={st.k}>
            <span className="stat-icon">{st.icon}</span>
            <span className="stat-v">{st.v}</span>
            <span className="stat-k">{st.k}</span>
          </div>
        ))}
      </section>

      <h2 className="section-title">Actions rapides</h2>
      <section className="actions">
        {actions.map((a, i) => (
          <button className="action" key={i} onClick={() => go(a.id, a.section)} type="button">
            <span className="action-icon">{a.icon}</span>
            <span className="action-txt">
              <strong>{a.title}</strong>
              <small>{a.sub}</small>
            </span>
            <span className="action-arrow">›</span>
          </button>
        ))}
      </section>

      <h2 className="section-title">Conseil du jour</h2>
      <section className="card tip">
        <div className="tip-head">
          <span className="tip-icon">{tip.icon}</span>
          <strong>{tip.title}</strong>
        </div>
        <p>{tip.text}</p>
        <button className="btn btn-ghost" onClick={() => go('learn')} type="button">
          Voir tous les conseils →
        </button>
      </section>

      <footer className="home-foot">
        🔒 Aucune donnée ne quitte votre téléphone : toutes les analyses sont locales.
        <br />
        📱 APK Android téléchargeable sur les{' '}
        <a href="https://github.com/nything332/Cyber/releases" target="_blank" rel="noreferrer">
          Releases GitHub
        </a>
      </footer>
    </div>
  )
}
