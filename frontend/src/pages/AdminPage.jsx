import { useState, useEffect, useCallback } from 'react';
import AdminService from '../services/AdminService';
import GestionCoursesService from '../services/GestionCoursesService';
import AppSidebar from '../components/AppSidebar';
import ProfilPage from './ProfilPage';

/* ─── Barre supérieure Admin (Light, hairline border) ───────────────── */
function AdminNavbar({ utilisateur, onDeconnexion, onRefresh, chargement }) {
  return (
    <header className="passager-nav">
      <div
        className="container-fluid px-3 px-lg-4 d-flex align-items-center justify-content-between"
        style={{ maxWidth: '1200px', height: '58px' }}
      >
        <div className="d-flex align-items-center gap-2">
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
            <i className="bi bi-shield-lock-fill"></i>
          </span>
          <span className="font-display fw-bold" style={{ fontSize: '1.05rem', color: '#0a0f1a' }}>
            VTC<span style={{ color: '#059669' }}>Express</span>
          </span>
          <span
            className="font-mono-label ms-1 px-2 py-0"
            style={{
              fontSize: '0.7rem',
              color: '#047857',
              background: 'rgba(0, 200, 100, 0.12)',
              border: '1px solid rgba(5, 150, 105, 0.2)',
              borderRadius: '6px',
              lineHeight: '20px',
            }}
          >
            Admin
          </span>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-1"
            style={{
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              color: '#0a0f1a',
              borderRadius: '8px',
              fontSize: '0.8rem',
              padding: '5px 11px',
            }}
            onClick={onRefresh}
            disabled={chargement}
          >
            <i className={`bi bi-arrow-clockwise ${chargement ? 'spin' : ''}`}></i>
            <span className="d-none d-sm-inline">Actualiser</span>
          </button>

          <span className="d-none d-md-inline small fw-medium mx-1" style={{ color: '#475569' }}>
            {utilisateur?.nom || utilisateur?.username}
          </span>

          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-1"
            style={{
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              color: '#475569',
              borderRadius: '8px',
              fontSize: '0.8rem',
              padding: '5px 11px',
            }}
            onClick={onDeconnexion}
          >
            <i className="bi bi-box-arrow-right"></i>
            <span className="d-none d-sm-inline">Déconnexion</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/* ─── Espace Administrateur complet ────────────────────────────────── */
function AdminPage({ utilisateur, onDeconnexion }) {
  const [onglet, setOnglet] = useState('stats'); // stats | chauffeurs | clients | courses | tarifs | profil
  const [stats, setStats] = useState(null);
  const [chauffeurs, setChauffeurs] = useState([]);
  const [clients, setClients] = useState([]);
  const [courses, setCourses] = useState([]);
  const [tarifs, setTarifs] = useState([]);
  const [filtreChauffeur, setFiltreChauffeur] = useState('tous');
  const [rechercheChauffeur, setRechercheChauffeur] = useState('');
  const [triChauffeur, setTriChauffeur] = useState('recent');
  const [pageChauffeur, setPageChauffeur] = useState(1);

  const [rechercheClient, setRechercheClient] = useState('');
  const [triClient, setTriClient] = useState('recent');
  const [pageClient, setPageClient] = useState(1);

  const [filtreCourse, setFiltreCourse] = useState('tous');
  const [rechercheCourse, setRechercheCourse] = useState('');
  const [triCourse, setTriCourse] = useState('recent');
  const [pageCourse, setPageCourse] = useState(1);

  const parPage = 6;
  const [chargement, setChargement] = useState(true);
  const [notification, setNotification] = useState(null);

  /* Export Excel (CSV avec BOM UTF-8 pour accents) */
  const exporterExcel = (nomFichier, entetes, lignes) => {
    const contenu = [entetes, ...lignes]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob(['\uFEFF' + contenu], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nomFichier}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notifier(`Export Excel (${nomFichier}.csv) téléchargé.`);
  };

  /* Export PDF (impression propre de la page courante) */
  const exporterPDF = () => {
    window.print();
  };

  const notifier = (texte, type = 'success') => {
    setNotification({ texte, type });
    setTimeout(() => setNotification(null), 3000);
  };

  /* Chargement global des données admin */
  const chargerTout = useCallback(async () => {
    setChargement(true);
    try {
      const [s, ch, cl, co, ta] = await Promise.all([
        AdminService.getStatistiques(),
        AdminService.getChauffeurs(),
        AdminService.getClients(),
        GestionCoursesService.getToutesCourses(),
        AdminService.getTarifs(),
      ]);
      setStats(s);
      setChauffeurs(Array.isArray(ch) ? ch : []);
      setClients(Array.isArray(cl) ? cl : []);
      setCourses(Array.isArray(co) ? co : []);
      setTarifs(Array.isArray(ta) ? ta : []);
    } catch (err) {
      notifier(err.message || 'Impossible de charger les données admin.', 'danger');
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    chargerTout();
  }, [chargerTout]);

  /* Validation / Rejet d'un chauffeur */
  const handleValidationChauffeur = async (id, statutValidation) => {
    try {
      await AdminService.validerChauffeur(id, statutValidation);
      notifier(`Chauffeur ${statutValidation === 'valide' ? 'validé' : 'rejeté'}.`);
      chargerTout();
    } catch (err) {
      notifier(err.message, 'danger');
    }
  };

  /* Mise à jour d'un tarif */
  const handleSaveTarif = async (tarif) => {
    try {
      await AdminService.updateTarif(tarif.id, {
        prix_base: Number(tarif.prix_base),
        prix_par_km: Number(tarif.prix_par_km),
        supplement_nuit: Number(tarif.supplement_nuit),
      });
      notifier(`Tarif ${tarif.type_vehicule} mis à jour.`);
      chargerTout();
    } catch (err) {
      notifier(err.message, 'danger');
    }
  };

  /* Suppression d'une course */
  const handleSupprimerCourse = async (id) => {
    if (!window.confirm('Supprimer définitivement cette course ?')) return;
    try {
      await GestionCoursesService.supprimerCourse(id);
      notifier('Course supprimée.', 'warning');
      chargerTout();
    } catch (err) {
      notifier(err.message, 'danger');
    }
  };

  const cStats = stats?.courses || {};
  const uStats = stats?.utilisateurs || {};
  const totalCourses = cStats.total || 0;

  const trierListe = (liste, critere) => {
    const copie = [...liste];
    switch (critere) {
      case 'nom_asc':   return copie.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      case 'nom_desc':  return copie.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
      case 'note_desc': return copie.sort((a, b) => (b.note_moyenne ?? -1) - (a.note_moyenne ?? -1));
      case 'note_asc':  return copie.sort((a, b) => (a.note_moyenne ?? 99) - (b.note_moyenne ?? 99));
      case 'prix_desc': return copie.sort((a, b) => Number(b.prix || 0) - Number(a.prix || 0));
      case 'prix_asc':  return copie.sort((a, b) => Number(a.prix || 0) - Number(b.prix || 0));
      case 'ancien':    return copie.sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));
      default:          return copie.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }
  };

  const chauffeursFiltres = trierListe(
    chauffeurs.filter((ch) => {
      const okStatut = filtreChauffeur === 'tous' ? true : ch.statut_validation === filtreChauffeur;
      const q = rechercheChauffeur.toLowerCase();
      const okSearch =
        !q ||
        (ch.name || '').toLowerCase().includes(q) ||
        (ch.permis || '').toLowerCase().includes(q) ||
        (ch.vehicule || '').toLowerCase().includes(q);
      return okStatut && okSearch;
    }),
    triChauffeur
  );

  const clientsFiltres = trierListe(
    clients.filter((cl) => {
      const q = rechercheClient.toLowerCase();
      return (
        !q ||
        (cl.name || '').toLowerCase().includes(q) ||
        (cl.username || '').toLowerCase().includes(q) ||
        (cl.email || '').toLowerCase().includes(q) ||
        (cl.telephone || '').toLowerCase().includes(q)
      );
    }),
    triClient
  );

  const coursesFiltrees = trierListe(
    courses.filter((c) => {
      const okStatut = filtreCourse === 'tous' ? true : c.statut === filtreCourse;
      const q = rechercheCourse.toLowerCase();
      const okSearch =
        !q ||
        (c.depart || '').toLowerCase().includes(q) ||
        (c.arrivee || '').toLowerCase().includes(q) ||
        (c.client?.name || c.nomClient || '').toLowerCase().includes(q);
      return okStatut && okSearch;
    }),
    triCourse
  );

  const statutsRepartition = [
    { label: 'En attente', count: cStats.en_attente || 0, color: '#d97706' },
    { label: 'Acceptée',   count: cStats.acceptees || 0,  color: '#0284c7' },
    { label: 'En cours',   count: cStats.en_cours || 0,   color: '#00c864' },
    { label: 'Terminée',   count: cStats.terminees || 0,  color: '#0a0f1a' },
    { label: 'Annulée',    count: cStats.annulees || 0,   color: '#dc2626' },
  ];

  const navItems = [
    { id: 'stats',      label: 'Statistiques', icone: 'bi-bar-chart' },
    { id: 'chauffeurs', label: 'Chauffeurs',   icone: 'bi-person-badge', badge: chauffeurs.length },
    { id: 'clients',    label: 'Clients',      icone: 'bi-people',       badge: clients.length },
    { id: 'courses',    label: 'Courses',      icone: 'bi-signpost-2',   badge: courses.length },
    { id: 'tarifs',     label: 'Tarifs',       icone: 'bi-tags' },
    { id: 'profil',     label: 'Mon profil',   icone: 'bi-person-circle' },
  ];

  return (
    <AppSidebar
      utilisateur={utilisateur}
      roleLabel="Admin"
      items={navItems}
      actif={onglet}
      onSelect={setOnglet}
      onDeconnexion={onDeconnexion}
    >
      {onglet === 'profil' ? (
        <ProfilPage utilisateur={utilisateur} />
      ) : (
      <main className="container-fluid px-3 px-lg-4 py-4 passager-animate-in" style={{ maxWidth: '1120px' }}>
        {notification && (
          <div className={`alert alert-${notification.type} py-2 px-3 small mb-3`} style={{ borderRadius: '10px' }}>
            {notification.texte}
          </div>
        )}

        {/* En-tête */}
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <h1 className="font-display fw-bold mb-1" style={{ fontSize: '1.55rem', color: '#0a0f1a' }}>
              Administration & Supervision
            </h1>
            <p className="mb-0 small" style={{ color: '#525e70' }}>
              Vue globale des revenus, validation des chauffeurs et configuration tarifaire.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-1"
            style={{
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              color: '#0a0f1a',
              borderRadius: '8px',
              fontSize: '0.8rem',
              padding: '6px 12px',
            }}
            onClick={chargerTout}
            disabled={chargement}
          >
            <i className="bi bi-arrow-clockwise"></i>
            <span>Actualiser</span>
          </button>
        </div>

        {/* Bandeau KPIs */}
        <div className="row g-3 mb-4">
          {[
            { label: 'Chiffre d’affaires',    val: `${cStats.ca_total ?? 0} DH`,  sub: `Moyenne ${cStats.prix_moyen ?? 0} DH / course`, accent: '#059669' },
            { label: 'Courses totales',       val: cStats.total ?? 0,              sub: `${cStats.distance_totale ?? 0} km cumulés`,     accent: '#0a0f1a' },
            { label: 'Courses actives',       val: (cStats.en_attente ?? 0) + (cStats.acceptees ?? 0) + (cStats.en_cours ?? 0), sub: `${cStats.en_cours ?? 0} en cours`, accent: '#0284c7' },
            { label: 'Chauffeurs à valider',  val: uStats.chauffeurs_attente ?? 0, sub: `${uStats.chauffeurs_valides ?? 0} validés · ${uStats.clients ?? 0} clients`, accent: '#d97706' },
          ].map((kpi) => (
            <div key={kpi.label} className="col-6 col-lg-3">
              <div className="passager-panel p-3 h-100">
                <div className="small mb-1" style={{ color: '#64748b', fontSize: '0.78rem' }}>{kpi.label}</div>
                <div className="font-display fw-bold tabular-nums" style={{ fontSize: '1.6rem', color: kpi.accent, lineHeight: 1.15 }}>
                  {kpi.val}
                </div>
                <div className="font-mono-label mt-2" style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  {kpi.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── ONGLET 1 : STATISTIQUES DÉTAILLÉES ── */}
        {onglet === 'stats' && (
          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <div className="passager-panel p-4 h-100">
                <h2 className="font-display fw-semibold mb-3" style={{ fontSize: '1rem', color: '#0a0f1a' }}>
                  Répartition par statut
                </h2>
                <div className="d-flex flex-column gap-3">
                  {statutsRepartition.map((item) => {
                    const pct = totalCourses > 0 ? Math.round((item.count / totalCourses) * 100) : 0;
                    return (
                      <div key={item.label}>
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="fw-medium" style={{ color: '#0a0f1a' }}>{item.label}</span>
                          <span className="font-mono-label" style={{ color: '#475569' }}>
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '99px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: item.color, transition: 'width 0.3s ease' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="passager-panel p-4 h-100">
                <h2 className="font-display fw-semibold mb-3" style={{ fontSize: '1rem', color: '#0a0f1a' }}>
                  Activité par catégorie de véhicule
                </h2>
                {(cStats.par_vehicule || []).length === 0 ? (
                  <div className="small text-secondary">Aucune course enregistrée pour le moment.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0">
                      <thead>
                        <tr className="small text-secondary">
                          <th>Catégorie</th>
                          <th className="text-end">Courses</th>
                          <th className="text-end">Volume</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(cStats.par_vehicule || []).map((v) => (
                          <tr key={v.type_vehicule}>
                            <td className="fw-semibold small">{v.type_vehicule}</td>
                            <td className="text-end font-mono-label small">{v.total}</td>
                            <td className="text-end font-mono-label small fw-semibold" style={{ color: '#059669' }}>
                              {Math.round(Number(v.revenus))} DH
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <hr className="my-3" style={{ borderColor: '#e5e7eb' }} />
                <div className="d-flex flex-wrap gap-3 small">
                  <span><strong>{uStats.clients ?? 0}</strong> Clients</span>
                  <span><strong>{uStats.chauffeurs_total ?? 0}</strong> Chauffeurs</span>
                  <span className="text-success"><strong>{uStats.chauffeurs_en_ligne ?? 0}</strong> En ligne</span>
                  <span className="text-danger"><strong>{uStats.chauffeurs_rejetes ?? 0}</strong> Rejetés</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ONGLET 2 : VALIDATION DES CHAUFFEURS ── */}
        {onglet === 'chauffeurs' && (
          <div className="passager-panel overflow-hidden">
            <div className="px-3 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  style={{ width: '210px', borderRadius: '7px' }}
                  placeholder="Rechercher chauffeur, permis..."
                  value={rechercheChauffeur}
                  onChange={(e) => { setRechercheChauffeur(e.target.value); setPageChauffeur(1); }}
                />
                <div className="d-flex gap-1">
                  {[
                    { id: 'tous', label: 'Tous' },
                    { id: 'en_attente', label: 'En attente' },
                    { id: 'valide', label: 'Validés' },
                    { id: 'rejete', label: 'Rejetés' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => { setFiltreChauffeur(f.id); setPageChauffeur(1); }}
                      className="btn btn-sm"
                      style={{
                        fontSize: '0.75rem',
                        borderRadius: '7px',
                        background: filtreChauffeur === f.id ? '#0a0f1a' : '#f8fafc',
                        color: filtreChauffeur === f.id ? '#ffffff' : '#475569',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-1">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto', fontSize: '0.75rem', borderRadius: '7px' }}
                  value={triChauffeur}
                  onChange={(e) => { setTriChauffeur(e.target.value); setPageChauffeur(1); }}
                  aria-label="Trier les chauffeurs"
                >
                  <option value="recent">Trier : Plus récents</option>
                  <option value="ancien">Trier : Plus anciens</option>
                  <option value="nom_asc">Trier : Nom (A → Z)</option>
                  <option value="nom_desc">Trier : Nom (Z → A)</option>
                  <option value="note_desc">Trier : Meilleure note</option>
                  <option value="note_asc">Trier : Note croissante</option>
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success"
                  style={{ fontSize: '0.75rem', borderRadius: '7px' }}
                  onClick={() =>
                    exporterExcel(
                      'chauffeurs-vtc',
                      ['Nom', 'Téléphone', 'Permis', 'Véhicule', 'Note', 'Statut'],
                      chauffeursFiltres.map((c) => [
                        c.name,
                        c.telephone,
                        c.permis,
                        c.vehicule,
                        c.note_moyenne != null ? `${c.note_moyenne}/5 (${c.nb_evaluations})` : '—',
                        c.statut_validation,
                      ])
                    )
                  }
                >
                  <i className="bi bi-file-earmark-excel me-1"></i>Excel
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark"
                  style={{ fontSize: '0.75rem', borderRadius: '7px' }}
                  onClick={exporterPDF}
                >
                  <i className="bi bi-file-earmark-pdf me-1"></i>PDF
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>Chauffeur</th>
                    <th>Permis</th>
                    <th>Véhicule</th>
                    <th>Note</th>
                    <th>Statut</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {chauffeursFiltres.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-secondary">Aucun chauffeur dans cette catégorie.</td>
                    </tr>
                  ) : (
                    chauffeursFiltres.slice((pageChauffeur - 1) * parPage, pageChauffeur * parPage).map((ch) => (
                      <tr key={ch.id}>
                        <td>
                          <div className="fw-semibold">{ch.name}</div>
                          <div className="text-secondary" style={{ fontSize: '0.74rem' }}>{ch.telephone || ch.email}</div>
                        </td>
                        <td className="font-mono-label">{ch.permis || '—'}</td>
                        <td>{ch.vehicule || '—'}</td>
                        <td className="font-mono-label" style={{ whiteSpace: 'nowrap' }}>
                          {ch.note_moyenne != null ? (
                            <span>
                              <i className="bi bi-star-fill text-warning me-1"></i>
                              {ch.note_moyenne} <span className="text-secondary">({ch.nb_evaluations})</span>
                            </span>
                          ) : (
                            <span className="text-secondary">—</span>
                          )}
                        </td>
                        <td>
                          <span
                            className={`badge-status ${
                              ch.statut_validation === 'valide'
                                ? 'badge-status-cours'
                                : ch.statut_validation === 'rejete'
                                  ? 'badge-status-annulee'
                                  : 'badge-status-attente'
                            }`}
                          >
                            {ch.statut_validation}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-1">
                            {ch.statut_validation !== 'valide' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                style={{ fontSize: '0.74rem' }}
                                onClick={() => handleValidationChauffeur(ch.id, 'valide')}
                              >
                                Valider
                              </button>
                            )}
                            {ch.statut_validation !== 'rejete' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                style={{ fontSize: '0.74rem' }}
                                onClick={() => handleValidationChauffeur(ch.id, 'rejete')}
                              >
                                Rejeter
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {chauffeursFiltres.length > parPage && (
              <div className="px-3 py-2 d-flex align-items-center justify-content-between border-top small">
                <span className="text-secondary">
                  Page {pageChauffeur} / {Math.ceil(chauffeursFiltres.length / parPage)}
                </span>
                <div className="btn-group btn-group-sm">
                  <button type="button" className="btn btn-outline-secondary" disabled={pageChauffeur === 1} onClick={() => setPageChauffeur((p) => p - 1)}>Précédent</button>
                  <button type="button" className="btn btn-outline-secondary" disabled={pageChauffeur >= Math.ceil(chauffeursFiltres.length / parPage)} onClick={() => setPageChauffeur((p) => p + 1)}>Suivant</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ONGLET 2B : LISTE DES CLIENTS ── */}
        {onglet === 'clients' && (
          <div className="passager-panel overflow-hidden">
            <div className="px-3 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
              <input
                type="text"
                className="form-control form-control-sm"
                style={{ width: '240px', borderRadius: '7px' }}
                placeholder="Rechercher client, email, tél..."
                value={rechercheClient}
                onChange={(e) => { setRechercheClient(e.target.value); setPageClient(1); }}
              />
              <div className="d-flex flex-wrap align-items-center gap-1">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto', fontSize: '0.75rem', borderRadius: '7px' }}
                  value={triClient}
                  onChange={(e) => { setTriClient(e.target.value); setPageClient(1); }}
                  aria-label="Trier les clients"
                >
                  <option value="recent">Trier : Plus récents</option>
                  <option value="ancien">Trier : Plus anciens</option>
                  <option value="nom_asc">Trier : Nom (A → Z)</option>
                  <option value="nom_desc">Trier : Nom (Z → A)</option>
                  <option value="note_desc">Trier : Meilleure note</option>
                  <option value="note_asc">Trier : Note croissante</option>
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success"
                  style={{ fontSize: '0.75rem', borderRadius: '7px' }}
                  onClick={() =>
                    exporterExcel(
                      'clients-vtc',
                      ['Nom', 'Username', 'Email', 'Téléphone', 'Note'],
                      clientsFiltres.map((c) => [
                        c.name,
                        c.username,
                        c.email,
                        c.telephone,
                        c.note_moyenne != null ? `${c.note_moyenne}/5 (${c.nb_evaluations})` : '—',
                      ])
                    )
                  }
                >
                  <i className="bi bi-file-earmark-excel me-1"></i>Excel
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark"
                  style={{ fontSize: '0.75rem', borderRadius: '7px' }}
                  onClick={exporterPDF}
                >
                  <i className="bi bi-file-earmark-pdf me-1"></i>PDF
                </button>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>Client</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {clientsFiltres.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-secondary">Aucun client trouvé.</td>
                    </tr>
                  ) : (
                    clientsFiltres.slice((pageClient - 1) * parPage, pageClient * parPage).map((cl) => (
                      <tr key={cl.id}>
                        <td>
                          <div className="fw-semibold">{cl.name}</div>
                          <div className="text-secondary font-mono-label" style={{ fontSize: '0.72rem' }}>@{cl.username}</div>
                        </td>
                        <td>{cl.email || '—'}</td>
                        <td className="font-mono-label">{cl.telephone || '—'}</td>
                        <td className="font-mono-label" style={{ whiteSpace: 'nowrap' }}>
                          {cl.note_moyenne != null ? (
                            <span>
                              <i className="bi bi-star-fill text-warning me-1"></i>
                              {cl.note_moyenne} <span className="text-secondary">({cl.nb_evaluations})</span>
                            </span>
                          ) : (
                            <span className="text-secondary">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {clientsFiltres.length > parPage && (
              <div className="px-3 py-2 d-flex align-items-center justify-content-between border-top small">
                <span className="text-secondary">
                  Page {pageClient} / {Math.ceil(clientsFiltres.length / parPage)}
                </span>
                <div className="btn-group btn-group-sm">
                  <button type="button" className="btn btn-outline-secondary" disabled={pageClient === 1} onClick={() => setPageClient((p) => p - 1)}>Précédent</button>
                  <button type="button" className="btn btn-outline-secondary" disabled={pageClient >= Math.ceil(clientsFiltres.length / parPage)} onClick={() => setPageClient((p) => p + 1)}>Suivant</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ONGLET 3 : SUPERVISION DES COURSES ── */}
        {onglet === 'courses' && (
          <div className="passager-panel overflow-hidden">
            <div className="px-3 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2" style={{ borderBottom: '1px solid #e5e7eb' }}>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  style={{ width: '210px', borderRadius: '7px' }}
                  placeholder="Rechercher trajet, client..."
                  value={rechercheCourse}
                  onChange={(e) => { setRechercheCourse(e.target.value); setPageCourse(1); }}
                />
                <div className="d-flex gap-1 overflow-auto">
                  {['tous', 'En attente', 'Acceptée', 'En cours', 'Terminée', 'Annulée'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => { setFiltreCourse(st); setPageCourse(1); }}
                      className="btn btn-sm text-nowrap"
                      style={{
                        fontSize: '0.75rem',
                        borderRadius: '7px',
                        background: filtreCourse === st ? '#0a0f1a' : '#f8fafc',
                        color: filtreCourse === st ? '#ffffff' : '#475569',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      {st === 'tous' ? 'Toutes' : st}
                    </button>
                  ))}
                </div>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-1">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto', fontSize: '0.75rem', borderRadius: '7px' }}
                  value={triCourse}
                  onChange={(e) => { setTriCourse(e.target.value); setPageCourse(1); }}
                  aria-label="Trier les courses"
                >
                  <option value="recent">Trier : Plus récentes</option>
                  <option value="ancien">Trier : Plus anciennes</option>
                  <option value="prix_desc">Trier : Prix décroissant</option>
                  <option value="prix_asc">Trier : Prix croissant</option>
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success"
                  style={{ fontSize: '0.75rem', borderRadius: '7px' }}
                  onClick={() =>
                    exporterExcel(
                      'courses-vtc',
                      ['ID', 'Client', 'Départ', 'Arrivée', 'Distance (km)', 'Prix (DH)', 'Statut'],
                      coursesFiltrees.map((c) => [c.id, c.client?.name || c.nomClient, c.depart, c.arrivee, c.distance, c.prix, c.statut])
                    )
                  }
                >
                  <i className="bi bi-file-earmark-excel me-1"></i>Excel
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark"
                  style={{ fontSize: '0.75rem', borderRadius: '7px' }}
                  onClick={exporterPDF}
                >
                  <i className="bi bi-file-earmark-pdf me-1"></i>PDF
                </button>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Client</th>
                    <th>Trajet</th>
                    <th>Chauffeur</th>
                    <th>Prix</th>
                    <th>Statut</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {coursesFiltrees.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-secondary">Aucune course trouvée.</td>
                    </tr>
                  ) : (
                    coursesFiltrees.slice((pageCourse - 1) * parPage, pageCourse * parPage).map((c) => (
                      <tr key={c.id}>
                        <td className="font-mono-label">#{c.id}</td>
                        <td>{c.client?.name || c.nomClient || 'Client'}</td>
                        <td>
                          <div className="fw-medium">{c.depart}</div>
                          <div className="text-secondary" style={{ fontSize: '0.74rem' }}>→ {c.arrivee} ({c.distance} km)</div>
                        </td>
                        <td>{c.chauffeur?.name || '—'}</td>
                        <td className="font-mono-label fw-semibold">{c.prix} DH</td>
                        <td><span className="badge bg-light text-dark border">{c.statut}</span></td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            style={{ fontSize: '0.74rem' }}
                            onClick={() => handleSupprimerCourse(c.id)}
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {chauffeursFiltres.length > parPage && (
              <div className="px-3 py-2 d-flex align-items-center justify-content-between border-top small">
                <span className="text-secondary">
                  Page {pageChauffeur} / {Math.ceil(chauffeursFiltres.length / parPage)}
                </span>
                <div className="btn-group btn-group-sm">
                  <button type="button" className="btn btn-outline-secondary" disabled={pageChauffeur === 1} onClick={() => setPageChauffeur((p) => p - 1)}>Précédent</button>
                  <button type="button" className="btn btn-outline-secondary" disabled={pageChauffeur >= Math.ceil(chauffeursFiltres.length / parPage)} onClick={() => setPageChauffeur((p) => p + 1)}>Suivant</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ONGLET 4 : GESTION DES TARIFS ── */}
        {onglet === 'tarifs' && (
          <div className="row g-3">
            {tarifs.map((t) => (
              <div key={t.id} className="col-12 col-md-6">
                <div className="passager-panel p-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="font-display fw-bold" style={{ color: '#0a0f1a' }}>{t.type_vehicule}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-dark"
                      style={{ fontSize: '0.76rem', borderRadius: '7px' }}
                      onClick={() => handleSaveTarif(t)}
                    >
                      Enregistrer
                    </button>
                  </div>
                  <div className="row g-2">
                    <div className="col-4">
                      <label className="form-label small text-secondary mb-1">Base (DH)</label>
                      <input
                        type="number"
                        step="0.5"
                        className="form-control form-control-sm font-mono-label"
                        value={t.prix_base}
                        onChange={(e) =>
                          setTarifs((prev) => prev.map((x) => (x.id === t.id ? { ...x, prix_base: e.target.value } : x)))
                        }
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small text-secondary mb-1">Par km (DH)</label>
                      <input
                        type="number"
                        step="0.5"
                        className="form-control form-control-sm font-mono-label"
                        value={t.prix_par_km}
                        onChange={(e) =>
                          setTarifs((prev) => prev.map((x) => (x.id === t.id ? { ...x, prix_par_km: e.target.value } : x)))
                        }
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small text-secondary mb-1">Nuit (DH)</label>
                      <input
                        type="number"
                        step="0.5"
                        className="form-control form-control-sm font-mono-label"
                        value={t.supplement_nuit}
                        onChange={(e) =>
                          setTarifs((prev) => prev.map((x) => (x.id === t.id ? { ...x, supplement_nuit: e.target.value } : x)))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      )}
    </AppSidebar>
  );
}

export default AdminPage;
