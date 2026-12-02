// src/pages/ProfilPage.jsx
import { useState, useEffect } from 'react';
import EvaluationService from '../services/EvaluationService';

/* ── Rendu étoiles ──────────────────────────────────────────────────── */
function Etoiles({ note, taille = 16 }) {
  return (
    <span style={{ display: 'inline-flex', gap: '2px', lineHeight: 1 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width={taille}
          height={taille}
          viewBox="0 0 20 20"
          fill={i <= note ? '#f59e0b' : 'none'}
          stroke={i <= note ? '#f59e0b' : '#d1d5db'}
          strokeWidth="1.5"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

/* ── Badge rôle ─────────────────────────────────────────────────────── */
function RoleBadge({ role }) {
  const cfg = {
    admin:    { label: 'Admin',    bg: 'rgba(239,68,68,.12)',   color: '#dc2626',  border: 'rgba(239,68,68,.25)'  },
    chauffeur:{ label: 'Chauffeur',bg: 'rgba(0,210,106,.12)',   color: '#059669',  border: 'rgba(5,150,105,.25)'  },
    passager: { label: 'Passager', bg: 'rgba(99,102,241,.12)',  color: '#4f46e5',  border: 'rgba(99,102,241,.25)' },
  };
  const s = cfg[role] || cfg.passager;
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        fontSize: '0.72rem',
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 600,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        borderRadius: '6px',
      }}
    >
      {s.label}
    </span>
  );
}

/* ── Avatar initiales ───────────────────────────────────────────────── */
function AvatarInitiales({ nom, username }) {
  const initiales = (nom || username || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      style={{
        width: '64px',
        height: '64px',
        borderRadius: '16px',
        background: '#0a0f1a',
        color: '#00d26a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.4rem',
        fontFamily: 'Outfit, sans-serif',
        fontWeight: 700,
        flexShrink: 0,
        border: '1px solid rgba(0,210,106,.2)',
      }}
    >
      {initiales}
    </div>
  );
}

/* ── Ligne d'info ───────────────────────────────────────────────────── */
function InfoRow({ icone, label, value }) {
  if (!value) return null;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: '10px',
        padding: '10px 0',
        borderBottom: '1px solid #f1f5f9',
      }}
    >
      <span
        style={{
          width: '20px',
          display: 'flex',
          justifyContent: 'center',
          color: '#94a3b8',
          flexShrink: 0,
          marginTop: '2px',
        }}
      >
        <i className={`bi ${icone}`} style={{ fontSize: '0.9rem' }} />
      </span>
      <span style={{ fontSize: '0.78rem', color: '#94a3b8', minWidth: '90px', flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: '0.88rem', color: '#0a0f1a', fontWeight: 500, wordBreak: 'break-word' }}>{value}</span>
    </div>
  );
}

/* ── Carte d'une évaluation reçue ───────────────────────────────────── */
function CarteEvaluation({ ev }) {
  const auteur = ev.evaluateur?.name || ev.evaluateur?.nom || ev.evaluateur?.username || 'Anonyme';
  const date   = ev.created_at
    ? new Date(ev.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  return (
    <div
      style={{
        padding: '14px 16px',
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        marginBottom: '10px',
        transition: 'box-shadow 0.18s cubic-bezier(0.22,1,0.36,1)',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.07)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Etoiles note={ev.note} taille={14} />
            <span
              style={{
                fontSize: '0.72rem',
                fontFamily: 'JetBrains Mono, monospace',
                color: '#475569',
                background: '#f8fafc',
                border: '1px solid #e5e7eb',
                borderRadius: '5px',
                padding: '1px 7px',
              }}
            >
              {ev.note}/5
            </span>
          </div>
          {ev.commentaire && (
            <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: '#334155', lineHeight: 1.5 }}>
              &ldquo;{ev.commentaire}&rdquo;
            </p>
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#0a0f1a' }}>{auteur}</div>
          <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace' }}>{date}</div>
          {ev.course && (
            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
              {ev.course.depart} → {ev.course.arrivee}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Composant principal ProfilPage ─────────────────────────────────── */
export default function ProfilPage({ utilisateur }) {
  const [data, setData]       = useState({ moyenne: null, total: 0, evaluations: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    EvaluationService.mesEvaluations()
      .then((d) => setData(d))
      .catch(() => setData({ moyenne: null, total: 0, evaluations: [] }))
      .finally(() => setLoading(false));
  }, []);

  /* Score : fill étoiles partiel via clip */
  const moyenne   = data.moyenne ?? 0;
  const nbEtoiles = Math.round(moyenne);

  return (
    <div
      className="passager-animate-in"
      style={{
        maxWidth: '640px',
        margin: '0 auto',
        padding: '28px 16px 48px',
      }}
    >
      {/* ── En-tête ── */}
      <div style={{ marginBottom: '28px' }}>
        <h1
          style={{
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 700,
            fontSize: '1.45rem',
            color: '#0a0f1a',
            marginBottom: '4px',
          }}
        >
          Mon profil
        </h1>
        <p style={{ fontSize: '0.84rem', color: '#64748b', margin: 0 }}>
          Vos informations personnelles et vos évaluations reçues.
        </p>
      </div>

      {/* ── Carte identité ── */}
      <div
        className="passager-panel"
        style={{ padding: '20px', marginBottom: '20px' }}
      >
        {/* Avatar + nom */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <AvatarInitiales nom={utilisateur?.nom} username={utilisateur?.username} />
          <div>
            <div
              style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 700,
                fontSize: '1.1rem',
                color: '#0a0f1a',
                lineHeight: 1.2,
                marginBottom: '4px',
              }}
            >
              {utilisateur?.nom || utilisateur?.username}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '0.8rem',
                  color: '#64748b',
                  fontFamily: 'JetBrains Mono, monospace',
                }}
              >
                @{utilisateur?.username}
              </span>
              <RoleBadge role={utilisateur?.role} />
            </div>
          </div>
        </div>

        {/* Informations */}
        <div>
          <InfoRow icone="bi-envelope"        label="Email"       value={utilisateur?.email} />
          <InfoRow icone="bi-telephone"       label="Téléphone"   value={utilisateur?.telephone} />
          {utilisateur?.role === 'chauffeur' && (
            <>
              <InfoRow icone="bi-card-text"   label="N° Permis"   value={utilisateur?.permis} />
              <InfoRow icone="bi-car-front"   label="Véhicule"    value={utilisateur?.vehicule} />
              <InfoRow
                icone="bi-shield-check"
                label="Validation"
                value={
                  utilisateur?.statut_validation === 'validé'   ? '✓ Validé'
                : utilisateur?.statut_validation === 'rejeté'   ? '✗ Rejeté'
                : 'En attente de validation'
                }
              />
            </>
          )}
        </div>
      </div>

      {/* ── Score moyen ── */}
      <div
        className="passager-panel"
        style={{ padding: '20px', marginBottom: '20px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.72rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#94a3b8',
                fontFamily: 'JetBrains Mono, monospace',
                marginBottom: '6px',
              }}
            >
              Note moyenne reçue
            </div>
            {loading ? (
              <div style={{ height: '32px', display: 'flex', alignItems: 'center' }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: '100px',
                    height: '14px',
                    background: '#f1f5f9',
                    borderRadius: '4px',
                    animation: 'pulse 1.5s ease-in-out infinite',
                  }}
                />
              </div>
            ) : data.total === 0 ? (
              <span style={{ fontSize: '0.88rem', color: '#94a3b8' }}>Aucune évaluation reçue</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <span
                  style={{
                    fontFamily: 'Outfit, sans-serif',
                    fontWeight: 800,
                    fontSize: '2rem',
                    color: '#0a0f1a',
                    lineHeight: 1,
                  }}
                >
                  {data.moyenne?.toFixed(1)}
                </span>
                <Etoiles note={nbEtoiles} taille={18} />
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: '#94a3b8',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                >
                  / 5 · {data.total} avis
                </span>
              </div>
            )}
          </div>

          {/* Jauge visuelle */}
          {!loading && data.total > 0 && (
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  width: '80px',
                  height: '6px',
                  background: '#f1f5f9',
                  borderRadius: '3px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${(moyenne / 5) * 100}%`,
                    background: 'linear-gradient(90deg, #00d26a, #059669)',
                    borderRadius: '3px',
                    transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1)',
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: '0.7rem',
                  color: '#94a3b8',
                  fontFamily: 'JetBrains Mono, monospace',
                  marginTop: '4px',
                }}
              >
                {Math.round((moyenne / 5) * 100)}% satisfaction
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Liste des évaluations ── */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <h2
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 700,
              fontSize: '1rem',
              color: '#0a0f1a',
              margin: 0,
            }}
          >
            Évaluations reçues
          </h2>
          {data.total > 0 && (
            <span
              style={{
                fontSize: '0.72rem',
                fontFamily: 'JetBrains Mono, monospace',
                color: '#475569',
                background: '#f8fafc',
                border: '1px solid #e5e7eb',
                borderRadius: '20px',
                padding: '2px 10px',
              }}
            >
              {data.total}
            </span>
          )}
        </div>

        {loading ? (
          <div style={{ padding: '32px 0', textAlign: 'center' }}>
            <div className="spinner-border spinner-border-sm text-secondary" role="status" />
            <p style={{ marginTop: '10px', fontSize: '0.84rem', color: '#94a3b8' }}>Chargement…</p>
          </div>
        ) : data.evaluations.length === 0 ? (
          <div
            style={{
              padding: '36px 20px',
              textAlign: 'center',
              background: '#f8fafc',
              border: '1px dashed #e5e7eb',
              borderRadius: '12px',
            }}
          >
            <i className="bi bi-star" style={{ fontSize: '1.6rem', color: '#cbd5e1', display: 'block', marginBottom: '8px' }} />
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', margin: 0 }}>
              Aucune évaluation reçue pour l&apos;instant.
            </p>
            <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: '4px 0 0' }}>
              Terminez des courses pour recevoir des avis.
            </p>
          </div>
        ) : (
          data.evaluations.map((ev) => (
            <CarteEvaluation key={ev.id} ev={ev} />
          ))
        )}
      </div>
    </div>
  );
}
