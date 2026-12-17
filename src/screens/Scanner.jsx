import { useState } from 'react'
import { SubTabs, Meter, StatusIcon, Empty } from '../components/ui.jsx'
import { scanUrl } from '../lib/urlscan.js'
import { bump } from '../lib/stats.js'
import exifr from 'exifr'

export default function Scanner() {
  const [tab, setTab] = useState('url')
  return (
    <div className="screen">
      <SubTabs
        tabs={[
          { id: 'url', icon: '🎣', label: 'Anti-phishing' },
          { id: 'photo', icon: '🖼️', label: 'Photos' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'url' && <UrlScanner />}
      {tab === 'photo' && <PhotoAudit />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Scanner d'URL / phishing
// ---------------------------------------------------------------------------
function UrlScanner() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)

  const run = () => {
    const r = scanUrl(input)
    setResult(r)
    if (!r.error) bump('urlScans')
  }

  const examples = [
    'https://compte-secure-paypa1.xyz/login',
    'https://www.google.com/search',
    'http://192.168.1.1/admin',
  ]

  return (
    <div className="panel">
      <p className="hint">
        Collez un lien reçu par SMS, e-mail ou messagerie : <strong>16 vérifications locales</strong> détectent
        les faux sites, usurpations de marque et domaines piégés.
      </p>

      <div className="url-bar">
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && run()}
          placeholder="https://exemple.fr/…"
          inputMode="url"
          autoCapitalize="off"
          spellCheck={false}
          type="text"
        />
        <button className="btn btn-primary" onClick={run} disabled={!input.trim()} type="button">
          Scanner
        </button>
      </div>

      <div className="chips">
        {examples.map((ex) => (
          <button key={ex} className="chip" onClick={() => { setInput(ex); setResult(null) }} type="button">
            {ex.replace('https://', '').slice(0, 26)}…
          </button>
        ))}
      </div>

      {result?.error && <div className="form-error">{result.error}</div>}

      {result && !result.error && (
        <div className="card scan-result">
          <div className="scan-head">
            <div>
              <div className="scan-host mono">{result.host}</div>
              <div className={`scan-verdict tone-${result.tone}`}>{result.verdict}</div>
            </div>
            <div className="scan-score" style={{ color: `var(--${result.tone === 'ok' ? 'ok' : result.tone === 'warn' ? 'warn' : 'bad'})` }}>
              {result.score}
              <small>/100</small>
            </div>
          </div>

          <Meter value={result.score} label="Indice de confiance" />

          <div className="check-list">
            {result.checks.map((c, i) => (
              <div className={`check-item st-${c.status}`} key={i}>
                <StatusIcon status={c.status} />
                <div>
                  <strong>{c.label}</strong>
                  <p>{c.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className={`advice tone-${result.tone}`}>💡 {result.advice}</div>
        </div>
      )}

      {!result && (
        <Empty
          icon="📡"
          title="En attente d’une URL"
          text="Exemple : un SMS «Votre colis est bloqué, payez 0,99 € ici» avec un lien douteux."
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Audit de confidentialité des photos (EXIF / GPS)
// ---------------------------------------------------------------------------
function PhotoAudit() {
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onFile = async (file) => {
    if (!file) return
    setError('')
    setInfo(null)
    setLoading(true)
    try {
      const data = await exifr.parse(file, {
        gps: true,
        tiff: true,
        exif: true,
        ifd0: true,
        translateValues: true,
      })
      if (!data) {
        setInfo({ empty: true, name: file.name })
      } else {
        const lat = data.latitude ?? data.GPSLatitude
        const lon = data.longitude ?? data.GPSLongitude
        setInfo({
          name: file.name,
          size: file.size,
          date: data.DateTimeOriginal || data.CreateDate || data.ModifyDate || null,
          make: data.Make || null,
          model: data.Model || null,
          software: data.Software || null,
          lens: data.LensModel || null,
          width: data.ExifImageWidth || data.ImageWidth || null,
          height: data.ExifImageHeight || data.ImageHeight || null,
          lat: typeof lat === 'number' ? lat : null,
          lon: typeof lon === 'number' ? lon : null,
        })
        bump('photoScans')
      }
    } catch (e) {
      setError('Impossible de lire les métadonnées de cette image.')
    } finally {
      setLoading(false)
    }
  }

  const hasGps = info && info.lat != null && info.lon != null

  return (
    <div className="panel">
      <p className="hint">
        Vos photos embarquent des <strong>métadonnées invisibles</strong> : date, appareil, parfois votre
        position exacte. Choisissez une image pour l’auditer (elle reste sur votre téléphone).
      </p>

      <label className="file-drop">
        <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
        <span className="file-icon">🖼️</span>
        <span>{loading ? 'Lecture des métadonnées…' : 'Choisir une photo à auditer'}</span>
      </label>

      {error && <div className="form-error">{error}</div>}

      {info?.empty && (
        <div className="card ok-note">
          ✅ Aucune métadonnée détectée dans <span className="mono">{info.name}</span>. Cette image semble propre.
        </div>
      )}

      {info && !info.empty && (
        <div className="card scan-result">
          <div className="scan-host mono">{info.name}</div>

          {hasGps && (
            <div className="gps-alert">
              <div className="gps-title">🚨 Votre position est dans cette photo</div>
              <p>
                Latitude <strong className="mono">{info.lat.toFixed(5)}</strong> · Longitude{' '}
                <strong className="mono">{info.lon.toFixed(5)}</strong>
              </p>
              <p className="hint">
                Un tiers peut retracer vos déplacements (domicile, travail, école). Retirez ces données avant
                de publier.
              </p>
              <a
                className="btn"
                href={`https://www.openstreetmap.org/?mlat=${info.lat}&mlon=${info.lon}#map=16/${info.lat}/${info.lon}`}
                target="_blank"
                rel="noreferrer"
              >
                🗺️ Voir sur la carte
              </a>
            </div>
          )}

          <div className="exif-grid">
            {info.date && <ExifRow k="Prise de vue" v={new Date(info.date).toLocaleString('fr-FR')} />}
            {info.make && <ExifRow k="Marque" v={info.make} />}
            {info.model && <ExifRow k="Appareil" v={info.model} />}
            {info.lens && <ExifRow k="Objectif" v={info.lens} />}
            {info.software && <ExifRow k="Logiciel" v={info.software} />}
            {info.width && <ExifRow k="Résolution" v={`${info.width} × ${info.height}`} />}
            <ExifRow k="Taille du fichier" v={`${((info.size || 0) / 1024).toFixed(0)} Ko`} />
            <ExifRow k="Position GPS" v={hasGps ? '⚠️ Présente' : 'Aucune'} tone={hasGps ? 'bad' : 'ok'} />
          </div>

          <div className={`advice ${hasGps ? 'tone-bad' : 'tone-ok'}`}>
            {hasGps
              ? '💡 Avant de publier : désactivez la géolocalisation de l’appareil photo ou supprimez les métadonnées (iOS : Options > Localisation ; Android : Photoshop/Signal).'
              : '💡 Rien de sensible détecté. Pensez tout de même à désactiver la géolocalisation de l’appareil photo pour les futures prises.'}
          </div>
        </div>
      )}

      {!info && !error && (
        <Empty icon="🔍" title="Audit de confidentialité" text="Détecte la position GPS, la date et l’appareil cachés dans vos images." />
      )}
    </div>
  )
}

function ExifRow({ k, v, tone }) {
  return (
    <div className="exif-row">
      <span>{k}</span>
      <strong className={tone ? `tone-${tone}` : ''}>{v}</strong>
    </div>
  )
}
