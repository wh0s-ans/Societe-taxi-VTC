import { useState } from 'react';

/* ─── Sidebar responsive réutilisable pour tous les rôles ─────────── */
function AppSidebar({ utilisateur, roleLabel, items, actif, onSelect, onDeconnexion, children }) {
  const [ouvertMobile, setOuvertMobile] = useState(false);

  const initiales = (utilisateur?.nom || utilisateur?.username || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const ContenuSidebar = () => (
    <div className="d-flex flex-column h-100 p-3">
      {/* Logo */}
      <div className="d-flex align-items-center gap-2 px-2 py-2 mb-4">
        <span
          className="d-inline-flex align-items-center justify-content-center"
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '8px',
            background: '#0a0f1a',
            color: '#00d26a',
            fontSize: '0.9rem',
          }}
        >
          <i className="bi bi-geo-alt-fill"></i>
        </span>
        <span className="font-display fw-bold" style={{ fontSize: '1.05rem', color: '#0a0f1a' }}>
          VTC<span style={{ color: '#059669' }}>Express</span>
        </span>
        <span
          className="font-mono-label ms-auto px-2 py-0"
          style={{
            fontSize: '0.68rem',
            color: '#047857',
            background: 'rgba(0, 200, 100, 0.12)',
            borderRadius: '6px',
            lineHeight: '20px',
          }}
        >
          {roleLabel}
        </span>
      </div>

      {/* Navigation */}
      <nav className="d-flex flex-column gap-1 flex-grow-1">
        {items.map((item) => {
          const estActif = actif === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                setOuvertMobile(false);
              }}
              className="btn w-100 text-start d-flex align-items-center gap-2 px-3 py-2 fw-medium"
              style={{
                borderRadius: '9px',
                fontSize: '0.86rem',
                background: estActif ? '#0a0f1a' : 'transparent',
                color: estActif ? '#ffffff' : '#475569',
                border: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <i
                className={`bi ${item.icone}`}
                style={{ color: estActif ? '#00d26a' : '#64748b', fontSize: '0.95rem' }}
              ></i>
              <span className="flex-grow-1">{item.label}</span>
              {item.badge !== undefined && item.badge !== null && (
                <span
                  className="font-mono-label px-2 py-0"
                  style={{
                    fontSize: '0.7rem',
                    borderRadius: '6px',
                    background: estActif ? 'rgba(255,255,255,0.14)' : '#f1f5f9',
                    color: estActif ? '#ffffff' : '#475569',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Profil & Déconnexion */}
      <div className="pt-3 mt-3" style={{ borderTop: '1px solid #e5e7eb' }}>
        <div className="d-flex align-items-center gap-2 px-2 mb-3">
          <span
            className="d-inline-flex align-items-center justify-content-center fw-semibold flex-shrink-0"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              color: '#0a0f1a',
              fontSize: '0.75rem',
            }}
          >
            {initiales}
          </span>
          <div className="min-w-0 flex-grow-1">
            <div className="small fw-semibold text-truncate" style={{ color: '#0a0f1a' }}>
              {utilisateur?.nom || utilisateur?.username}
            </div>
            <div className="text-secondary text-truncate" style={{ fontSize: '0.72rem' }}>
              {utilisateur?.email || roleLabel}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
          style={{
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            color: '#475569',
            borderRadius: '8px',
            fontSize: '0.8rem',
            padding: '7px 12px',
          }}
          onClick={onDeconnexion}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f8fafc' }}>
      {/* Sidebar Desktop fixe */}
      <aside
        className="d-none d-lg-block flex-shrink-0 bg-white"
        style={{
          width: '250px',
          borderRight: '1px solid #e5e7eb',
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        <ContenuSidebar />
      </aside>

      {/* Drawer Mobile */}
      {ouvertMobile && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
          style={{ zIndex: 1050, background: 'rgba(10, 15, 26, 0.45)' }}
          onClick={() => setOuvertMobile(false)}
        >
          <div
            className="bg-white h-100"
            style={{ width: '260px', borderRight: '1px solid #e5e7eb' }}
            onClick={(e) => e.stopPropagation()}
          >
            <ContenuSidebar />
          </div>
        </div>
      )}

      {/* Zone de contenu principale */}
      <div className="flex-grow-1 d-flex flex-column min-w-0">
        {/* Barre mobile uniquement */}
        <header
          className="d-lg-none d-flex align-items-center justify-content-between px-3 bg-white"
          style={{ height: '54px', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 30 }}
        >
          <button
            type="button"
            className="btn btn-sm border"
            style={{ borderRadius: '8px' }}
            onClick={() => setOuvertMobile(true)}
            aria-label="Ouvrir le menu"
          >
            <i className="bi bi-list fs-5"></i>
          </button>
          <span className="font-display fw-bold" style={{ fontSize: '1rem', color: '#0a0f1a' }}>
            VTC<span style={{ color: '#059669' }}>Express</span>
          </span>
          <span className="font-mono-label small text-secondary">{roleLabel}</span>
        </header>

        <div className="flex-grow-1">{children}</div>
      </div>
    </div>
  );
}

export default AppSidebar;
