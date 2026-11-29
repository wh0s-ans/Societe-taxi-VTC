import { useState } from 'react';
import CarteCourse from './CarteCourse';
import { calculerDistanceKm } from './CarteTrajet';

// Liste des courses avec tri par proximité, prix ou distance
function ListeCourses({ courses, roleActuel, onChangerStatut, onSupprimer, driverLocation = null }) {
  const [tri, setTri] = useState('proximite');
  const [page, setPage] = useState(1);
  const parPage = 5;

  const coursesTriees = [...courses].sort((a, b) => {
    switch (tri) {
      case 'prix_desc':
        return Number(b.prix || 0) - Number(a.prix || 0);
      case 'prix_asc':
        return Number(a.prix || 0) - Number(b.prix || 0);
      case 'distance_asc':
        return Number(a.distance || 0) - Number(b.distance || 0);
      case 'distance_desc':
        return Number(b.distance || 0) - Number(a.distance || 0);
      case 'proximite':
      default: {
        if (!driverLocation) return 0;
        const distA = calculerDistanceKm(driverLocation.lat, driverLocation.lon, a.depart_lat, a.depart_lon);
        const distB = calculerDistanceKm(driverLocation.lat, driverLocation.lon, b.depart_lat, b.depart_lon);
        if (distA === null && distB === null) return 0;
        if (distA === null) return 1;
        if (distB === null) return -1;
        return distA - distB;
      }
    }
  });

  return (
    <div>
      {/* Barre de tri */}
      <div className="ui-card p-2.5 px-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <span className="small fw-semibold text-secondary">
          <i className="bi bi-sort-down me-1"></i>
          Trier par
        </span>
        <select
          className="form-select form-select-sm"
          style={{ width: 'auto', fontSize: '0.8rem', borderRadius: '8px' }}
          value={tri}
          onChange={(e) => {
            setTri(e.target.value);
            setPage(1);
          }}
          aria-label="Trier les courses"
        >
          <option value="proximite">Proximité (plus proche)</option>
          <option value="prix_desc">Prix (du + élevé au - élevé)</option>
          <option value="prix_asc">Prix (du - élevé au + élevé)</option>
          <option value="distance_asc">Distance (plus courte)</option>
          <option value="distance_desc">Distance (plus longue)</option>
        </select>
      </div>

      {/* Rendu des éléments ou état vide */}
      {coursesTriees.length === 0 ? (
        <div className="ui-card p-5 text-center text-secondary">
          <div className="d-inline-flex p-3 rounded-circle bg-light mb-3">
            <i className="bi bi-inbox fs-3 text-muted"></i>
          </div>
          <h4 className="fs-6 fw-bold text-dark mb-1">Aucune course trouvée</h4>
          <p className="small text-muted mb-0">
            Aucun trajet n&apos;est actuellement disponible dans cette catégorie.
          </p>
        </div>
      ) : (
        <>
          {coursesTriees.slice((page - 1) * parPage, page * parPage).map((course) => (
            <CarteCourse
              key={course.id}
              course={course}
              roleActuel={roleActuel}
              onChangerStatut={onChangerStatut}
              onSupprimer={onSupprimer}
              driverLocation={driverLocation}
            />
          ))}

          {coursesTriees.length > parPage && (
            <div className="d-flex align-items-center justify-content-between pt-2">
              <span className="small text-secondary">
                Page {page} / {Math.ceil(coursesTriees.length / parPage)}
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
                  disabled={page >= Math.ceil(coursesTriees.length / parPage)}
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
