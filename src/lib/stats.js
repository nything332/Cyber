// Statistiques & score de sécurité global (localStorage)
import { useState, useEffect } from 'react'

const KEY = 'cg_stats'

const DEFAULT = {
  vault: false, // coffre-fort créé
  quizBest: 0, // meilleur score au quiz
  challengeBest: 0, // meilleur score aux défis anti-phishing
  challengeDone: 0, // parties de défis terminées
  modulesRead: 0, // modules validés
  checklist: 0, // items cochés
  pwChecks: 0, // mots de passe analysés
  pwGens: 0, // mots de passe générés
  urlScans: 0, // URLs scannées
  photoScans: 0, // photos auditées
  totpAdded: 0, // comptes 2FA ajoutés
}

export function getStats() {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { ...DEFAULT }
  }
}

function save(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch { /* quota */ }
  window.dispatchEvent(new Event('cg:stats'))
}

export function bump(key, n = 1) {
  const s = getStats()
  s[key] = (s[key] || 0) + n
  save(s)
}

export function setFlag(key, value) {
  const s = getStats()
  s[key] = value
  save(s)
}

export function useStats() {
  const [stats, setStats] = useState(getStats)
  useEffect(() => {
    const h = () => setStats(getStats())
    window.addEventListener('cg:stats', h)
    return () => window.removeEventListener('cg:stats', h)
  }, [])
  return stats
}

// Score global 0-100
export function globalScore(s) {
  let score = 0
  if (s.vault) score += 20 // coffre-fort
  score += Math.round(((s.quizBest || 0) / 8) * 15) // quiz
  score += Math.round(((s.challengeBest || 0) / 8) * 15) // défis
  score += Math.round(Math.min(6, s.modulesRead || 0) * (10 / 6)) // modules
  score += Math.round(((s.checklist || 0) / 8) * 10) // checklist
  const activity =
    (s.pwChecks || 0) + (s.pwGens || 0) + (s.urlScans || 0) + (s.photoScans || 0) +
    (s.totpAdded || 0) + (s.challengeDone || 0)
  score += Math.min(30, activity) // activité
  return Math.max(0, Math.min(100, score))
}

export function scoreLabel(v) {
  if (v >= 85) return 'Excellent'
  if (v >= 65) return 'Solide'
  if (v >= 40) return 'À renforcer'
  if (v >= 15) return 'Fragile'
  return 'Critique'
}

export function scoreColor(v) {
  if (v >= 65) return 'var(--ok)'
  if (v >= 40) return 'var(--warn)'
  return 'var(--bad)'
}
