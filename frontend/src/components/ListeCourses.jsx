import { useState } from 'react';
import CarteCourse from './CarteCourse';
import { calculerDistanceKm } from './CarteTrajet';

// Gestionnaire de liste et filtres avec tri par proximité pour le chauffeur
function ListeCourses({ courses, roleActuel, onChangerStatut, onSupprimer, driverLocation = null }) {
  const [recherche, setRecherche] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [page, setPage] = useState(1);
  const parPage = 5;

  const coursesFiltrees = courses
    .filter((c) => {
      const nom = c.nomClient || c.client?.name || '';
      const correspondRecherche =
        c.depart.toLowerCase().includes(recherche.toLowerCase()) ||
        c.arrivee.toLowerCase().includes(recherche.toLowerCase()) ||
        nom.toLowerCase().includes(recherche.toLowerCase());

      const correspondStatut =
        filtreStatut === 'tous' ? true : c.statut === filtreStatut;

      return correspondRecherche && correspondStatut;
    })
    .sort((a, b) => {
      if (roleActuel !== 'chauffeur' || !driverLocation) return 0;
      const distA = calculerDistanceKm(driverLocation.lat, driverLocation.lon, a.depart_lat, a.depart_lon);
      const distB = calculerDistanceKm(driverLocation.lat, driverLocation.lon, b.depart_lat, b.depart_lon);
      if (distA === null && distB === null) return 0;
      if (distA === null) return 1;
      if (distB === null) return -1;
      return distA - distB;
    });

  const exporterExcel = () => {
    const entetes = ['ID', 'Client', 'Départ', 'Arrivée', 'Distance (km)', 'Prix (DH)', 'Statut'];
    const lignes = coursesFiltrees.map((c) => [
      c.id,
      c.nomClient || c.client?.name || 'Client',
      c.depart,
      c.arrivee,
      c.distance,
      c.prix,
      c.statut,
    ]);
    const contenu = [entetes, ...lignes]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob(['\uFEFF' + contenu], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'courses-chauffeur.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalTerminees = courses.filter((c) => c.statut === 'Terminée').length;
  const revenusChauffeur = courses
    .filter((c) => c.statut === 'Terminée')
    .reduce((acc, c) => acc + Number(c.prix || 0), 0);

  return (
    <div>
      {/* Mini statistiques chauffeur */}
      {roleActuel === 'chauffeur' && (
        <div className="row g-2 mb-3">
          <div className="col-6">
            <div className="ui-card p-2.5 px-3">
              <div className="small text-secondary">Courses terminées</div>
              <div className="fw-bold fs-5 text-dark">{totalTerminees}</div>
            </div>
          </div>
          <div className="col-6">
            <div className="ui-card p-2.5 px-3">
              <div className="small text-secondary">Revenus gagnés</div>
              <div className="fw-bold fs-5 text-success">{revenusChauffeur} DH</div>
            </div>
          </div>
        </div>
      )}

      {/* Panneau de recherche & Filtres horizontaux */}
      <div className="ui-card p-3 mb-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="small fw-semibold text-secondary">Filtrer & Exporter</span>
          <div className="d-flex gap-1">
            <button type="button" className="btn btn-sm btn-outline-success" style={{ fontSize: '0.74rem' }} onClick={exporterExcel}>
              <i className="bi bi-file-earmark-excel me-1"></i>Excel
            </button>
            <button type="button" className="btn btn-sm btn-outline-dark" style={{ fontSize: '0.74rem' }} onClick={() => window.print()}>
              <i className="bi bi-file-earmark-pdf me-1"></i>PDF
            </button>
          </div>
        </div>
        <div className="input-group mb-2.5">
          <span className="input-group-text bg-white border-end-0 text-secondary">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control form-control-custom border-start-0"
            placeholder="Filtrer par adresse ou passager..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          {recherche && (
            <button
              className="btn btn-outline-secondary border-start-0 bg-white"
              type="button"
              onClick={() => setRecherche('')}
            >
              <i className="bi bi-x"></i>
            </button>
          )}
        </div>

        {/* Pilules de statut interactives */}
        <div className="d-flex gap-1.5 overflow-auto py-1" style={{ scrollbarWidth: 'none' }}>
          {['tous', 'En attente', 'Acceptée', 'En cours', 'Terminée'].map((statut) => {
            const actif = filtreStatut === statut;
            return (
              <button
                key={statut}
                type="button"
                className={`btn btn-sm text-nowrap rounded-pill px-3 fw-medium ${
                  actif
                    ? 'btn-dark'
                    : 'btn-light border text-secondary'
                }`}
                style={{ fontSize: '0.785rem' }}
                onClick={() => setFiltreStatut(statut)}
              >
                {statut === 'tous' ? 'Toutes les courses' : statut}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rendu des éléments ou état vide soigné */}
      {coursesFiltrees.length === 0 ? (
        <div className="ui-card p-5 text-center text-secondary">
          <div className="d-inline-flex p-3 rounded-circle bg-light mb-3">
            <i className="bi bi-inbox fs-3 text-muted"></i>
          </div>
          <h4 className="fs-6 fw-bold text-dark mb-1">Aucune course trouvée</h4>
          <p className="small text-muted mb-0">
            {recherche ? 'Essayez de modifier votre mot-clé de recherche.' : 'Aucun trajet n\'est actuellement disponible dans cette catégorie.'}
          </p>
        </div>
      ) : (
        <>
          {coursesFiltrees.slice((page - 1) * parPage, page * parPage).map((course) => (
            <CarteCourse
              key={course.id}
              course={course}
              roleActuel={roleActuel}
              onChangerStatut={onChangerStatut}
              onSupprimer={onSupprimer}
              driverLocation={driverLocation}
            />
          ))}

          {coursesFiltrees.length > parPage && (
            <div className="d-flex align-items-center justify-content-between pt-2">
              <span className="small text-secondary">
                Page {page} / {Math.ceil(coursesFiltrees.length / parPage)}
              </span>
              <div className="btn-group btn-group-sm">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Précédent
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={page >= Math.ceil(coursesFiltrees.length / parPage)}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ListeCourses;
