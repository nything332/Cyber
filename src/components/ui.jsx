// Composants UI réutilisables

import { useState } from 'react'

export function Meter({ value, label }) {
  const color = value >= 65 ? 'var(--ok)' : value >= 40 ? 'var(--warn)' : 'var(--bad)'
  return (
    <div className="meter-wrap">
      <div className="meter">
        <div
          className="meter-fill"
          style={{ width: `${Math.max(2, value)}%`, background: color, boxShadow: `0 0 12px ${color}` }}
        />
      </div>
      {label && <span className="meter-label" style={{ color }}>{label}</span>}
    </div>
  )
}

export function CopyBtn({ text, label = 'Copier', className = '' }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setDone(true)
    setTimeout(() => setDone(false), 1600)
  }
  return (
    <button className={`btn ${done ? 'btn-ok' : ''} ${className}`} onClick={copy} type="button">
      {done ? '✓ Copié' : label}
    </button>
  )
}

export function SubTabs({ tabs, value, onChange }) {
  return (
    <div className="subtabs" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          className={`subtab ${value === t.id ? 'active' : ''}`}
          onClick={() => onChange(t.id)}
          type="button"
        >
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  )
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="switch-row">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`switch ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="knob" />
      </button>
    </label>
  )
}

export function ScoreRing({ value, size = 148 }) {
  const r = 56
  const c = 2 * Math.PI * r
  const color = value >= 65 ? 'var(--ok)' : value >= 40 ? 'var(--warn)' : 'var(--bad)'
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" className="score-ring" aria-label={`Score ${value}/100`}>
      <circle cx="70" cy="70" r={r} stroke="var(--line)" strokeWidth="11" fill="none" />
      <circle
        cx="70"
        cy="70"
        r={r}
        stroke={color}
        strokeWidth="11"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        transform="rotate(-90 70 70)"
        style={{ transition: 'stroke-dashoffset .7s cubic-bezier(.4,0,.2,1)' }}
      />
      <text x="70" y="66" textAnchor="middle" className="ring-num" fill="var(--txt)">{value}</text>
      <text x="70" y="90" textAnchor="middle" className="ring-sub" fill="var(--mut)">/ 100</text>
    </svg>
  )
}

export function StatusIcon({ status }) {
  if (status === 'ok') return <span className="st st-ok">✓</span>
  if (status === 'warn') return <span className="st st-warn">!</span>
  return <span className="st st-bad">✕</span>
}

export function Empty({ icon, title, text }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <div className="empty-title">{title}</div>
      <div className="empty-text">{text}</div>
    </div>
  )
}
