// src/components/EvaluationModal.jsx
// Modal pour évaluer l'autre partie après une course terminée.
import { useState } from 'react';
import EvaluationService from '../services/EvaluationService';

/* ── Sélecteur d'étoiles interactif ───────────────────────────────── */
function SelecteurEtoiles({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const affiche = hovered || value;

  return (
    <div
      style={{ display: 'flex', gap: '6px', justifyContent: 'center', margin: '16px 0' }}
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            transition: 'transform 0.15s cubic-bezier(0.22,1,0.36,1)',
            transform: i <= affiche ? 'scale(1.15)' : 'scale(1)',
          }}
          onMouseEnter={() => setHovered(i)}
          onClick={() => onChange(i)}
          aria-label={`${i} étoile${i > 1 ? 's' : ''}`}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 20 20"
            fill={i <= affiche ? '#f59e0b' : 'none'}
            stroke={i <= affiche ? '#f59e0b' : '#d1d5db'}
            strokeWidth="1.5"
            style={{ display: 'block' }}
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

const LABELS_ETOILES = ['', 'Mauvais', 'Passable', 'Correct', 'Bien', 'Excellent'];

/**
 * EvaluationModal
 * @param {object}   course      – la course terminée { id, depart, arrivee, ... }
 * @param {object}   evalue      – { id, nom, username, role } – la personne à évaluer
 * @param {function} onClose     – ferme le modal (sans évaluer)
 * @param {function} onSuccess   – appelée après envoi réussi
 */
export default function EvaluationModal({ course, evalue, onClose, onSuccess }) {
  const [note, setNote]           = useState(0);
  const [commentaire, setComment] = useState('');
  const [envoi, setEnvoi]         = useState(false);
  const [erreur, setErreur]       = useState('');

  const handleEnvoyer = async () => {
    if (note === 0) { setErreur('Choisissez une note (1 à 5 étoiles).'); return; }
    setEnvoi(true);
    setErreur('');
    try {
      await EvaluationService.soumettre(course.id, evalue.id, note, commentaire);
      if (onSuccess) onSuccess();
    } catch (e) {
      setErreur(e.message || 'Erreur lors de l\'envoi.');
    } finally {
      setEnvoi(false);
    }
  };

  const nomEvalue = evalue?.nom || evalue?.username || 'l\'autre partie';
  const roleLabel = evalue?.role === 'chauffeur' ? 'le chauffeur' : 'le passager';

  return (
    /* Overlay */
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(10,15,26,.55)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        padding: '16px',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      {/* Carte du modal */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '18px',
          width: '100%',
          maxWidth: '380px',
          boxShadow: '0 24px 64px rgba(0,0,0,.18)',
          overflow: 'hidden',
          animation: 'slideUp 0.25s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        {/* En-tête vert */}
        <div
          style={{
            background: '#0a0f1a',
            padding: '20px 20px 18px',
            borderBottom: '1px solid rgba(0,210,106,.15)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'rgba(0,210,106,.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <i className="bi bi-star-fill" style={{ color: '#00d26a', fontSize: '0.95rem' }} />
              </span>
              <div>
                <div
                  style={{
                    fontFamily: 'Outfit, sans-serif',
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: '#f8fafc',
                    lineHeight: 1.2,
                  }}
                >
                  Évaluer {roleLabel}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '1px' }}>
                  Course terminée · {course?.depart} → {course?.arrivee}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                fontSize: '1.1rem',
                padding: '4px',
                lineHeight: 1,
              }}
              aria-label="Fermer"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>

        {/* Corps */}
        <div style={{ padding: '20px' }}>
          {/* Nom de l'évalué */}
          <p
            style={{
              textAlign: 'center',
              fontSize: '0.88rem',
              color: '#475569',
              margin: '0 0 4px',
            }}
          >
            Comment était votre expérience avec
          </p>
          <p
            style={{
              textAlign: 'center',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 700,
              fontSize: '1.05rem',
              color: '#0a0f1a',
              margin: 0,
            }}
          >
            {nomEvalue}
          </p>

          {/* Sélecteur étoiles */}
          <SelecteurEtoiles value={note} onChange={setNote} />

          {/* Label étoile sélectionnée */}
          <div
            style={{
              textAlign: 'center',
              minHeight: '20px',
              marginTop: '-8px',
              marginBottom: '16px',
            }}
          >
            {note > 0 && (
              <span
                style={{
                  fontSize: '0.78rem',
                  fontFamily: 'JetBrains Mono, monospace',
                  color: '#059669',
                  fontWeight: 600,
                }}
              >
                {LABELS_ETOILES[note]}
              </span>
            )}
          </div>

          {/* Commentaire */}
          <label
            style={{ fontSize: '0.78rem', color: '#64748b', display: 'block', marginBottom: '6px' }}
          >
            Commentaire <span style={{ color: '#94a3b8' }}>(optionnel)</span>
          </label>
          <textarea
            rows={3}
            maxLength={500}
            placeholder="Dites-nous ce que vous avez apprécié ou ce qui pourrait être amélioré…"
            value={commentaire}
            onChange={(e) => setComment(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #e5e7eb',
              borderRadius: '10px',
              fontSize: '0.84rem',
              color: '#0a0f1a',
              resize: 'none',
              outline: 'none',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              transition: 'border-color 0.15s',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => { e.target.style.borderColor = '#00d26a'; }}
            onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; }}
          />
          <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#94a3b8', marginTop: '3px' }}>
            {commentaire.length}/500
          </div>

          {/* Erreur */}
          {erreur && (
            <div
              style={{
                marginTop: '10px',
                padding: '8px 12px',
                background: 'rgba(220,38,38,.08)',
                border: '1px solid rgba(220,38,38,.2)',
                borderRadius: '8px',
                fontSize: '0.8rem',
                color: '#dc2626',
              }}
            >
              {erreur}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '10px',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                background: '#ffffff',
                color: '#475569',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; }}
            >
              Passer
            </button>
            <button
              type="button"
              onClick={handleEnvoyer}
              disabled={envoi || note === 0}
              style={{
                flex: 2,
                padding: '10px',
                border: 'none',
                borderRadius: '10px',
                background: note === 0 ? '#e5e7eb' : '#0a0f1a',
                color: note === 0 ? '#94a3b8' : '#00d26a',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: note === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'background 0.15s, opacity 0.15s',
                opacity: envoi ? 0.7 : 1,
              }}
            >
              {envoi ? (
                <span className="spinner-border spinner-border-sm" role="status" />
              ) : (
                <>
                  <i className="bi bi-send-fill" />
                  Envoyer
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(16px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
      `}</style>
    </div>
  );
}
