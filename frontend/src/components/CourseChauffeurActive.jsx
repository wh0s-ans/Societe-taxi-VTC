// src/components/CourseChauffeurActive.jsx
// Vue dédiée au chauffeur lorsqu'il a accepté une course :
// affiche l'itinéraire en direct depuis sa position vers le client (Acceptée)
// puis vers la destination (En cours), avec annulation avant arrivée.
import CarteTrajet from './CarteTrajet';

export default function CourseChauffeurActive({
  course,
  driverLocation,
  onChangerStatut,
  onAnnuler,
}) {
  if (!course) return null;

  const estAcceptee = course.statut === 'Acceptée';
  const estEnCours = course.statut === 'En cours';

  // Itinéraire affiché :
  // - Si Acceptée : position actuelle du chauffeur -> point de départ du client
  // - Si En cours : point de départ -> destination finale
  const departLat = estAcceptee && driverLocation ? driverLocation.lat : course.depart_lat;
  const departLon = estAcceptee && driverLocation ? driverLocation.lon : course.depart_lon;
  const arriveeLat = estAcceptee ? course.depart_lat : course.arrivee_lat;
  const arriveeLon = estAcceptee ? course.depart_lon : course.arrivee_lon;

  return (
    <main className="container py-4 flex-grow-1 passager-animate-in" style={{ maxWidth: '860px' }}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <span
            className={`badge-status ${estAcceptee ? 'badge-status-acceptee' : 'badge-status-cours'} mb-1`}
          >
            {estAcceptee ? 'En route vers le client' : 'Course en cours'}
          </span>
          <h4 className="font-display fw-bold mb-0" style={{ color: '#0a0f1a' }}>
            {estAcceptee ? `Rejoindre ${course.nomClient || 'le passager'}` : `${course.depart} → ${course.arrivee}`}
          </h4>
        </div>
        <div className="text-end">
          <div className="font-display fw-bold" style={{ fontSize: '1.25rem', color: '#059669' }}>
            {Number(course.prix || 0).toFixed(2)} DH
          </div>
          <div className="font-mono-label text-secondary" style={{ fontSize: '0.75rem' }}>
            {course.distance} km · {course.typeVehicule}
          </div>
        </div>
      </div>

      {/* Carte itinéraire (1er: vers client, 2ème: vers arrivée) */}
      <div className="passager-panel p-2 mb-3">
        <CarteTrajet
          key={course.statut}
          modeLectureSeule
          departInitial={
            departLat && departLon
              ? { lat: Number(departLat), lon: Number(departLon), label: estAcceptee ? 'Ma position' : course.depart }
              : null
          }
          arriveeInitiale={
            arriveeLat && arriveeLon
              ? { lat: Number(arriveeLat), lon: Number(arriveeLon), label: estAcceptee ? course.depart : course.arrivee }
              : null
          }
          driverLocation={driverLocation}
        />
      </div>

      {/* Détails client & trajet */}
      <div className="passager-panel p-3 mb-3">
        <div className="row g-3 small">
          <div className="col-12 col-md-6">
            <div className="text-secondary mb-1">Passager</div>
            <div className="fw-semibold" style={{ color: '#0a0f1a' }}>
              <i className="bi bi-person-fill me-1 text-success"></i>
              {course.nomClient || 'Client'}
            </div>
            {course.telephoneClient && (
              <div className="font-mono-label text-secondary mt-1">
                <i className="bi bi-telephone me-1"></i>
                {course.telephoneClient}
              </div>
            )}
          </div>
          <div className="col-12 col-md-6">
            <div className="text-secondary mb-1">Itinéraire</div>
            <div className="fw-medium" style={{ color: '#0a0f1a' }}>
              <span className="text-success">●</span> {course.depart}
            </div>
            <div className="fw-medium mt-1" style={{ color: '#0a0f1a' }}>
              <span className="text-danger">■</span> {course.arrivee}
            </div>
          </div>
        </div>
      </div>

      {/* Actions chauffeur */}
      <div className="d-flex flex-wrap gap-2">
        {estAcceptee && (
          <>
            <button
              type="button"
              className="btn flex-grow-1 py-2 fw-semibold"
              style={{ background: '#0a0f1a', color: '#00d26a', borderRadius: '10px' }}
              onClick={() => onChangerStatut(course.id, 'En cours')}
            >
              <i className="bi bi-play-fill me-1"></i>
              Client à bord · Démarrer la course
            </button>
            <button
              type="button"
              className="btn py-2 px-3 fw-semibold"
              style={{ background: '#ffffff', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '10px' }}
              onClick={() => onAnnuler(course.id)}
            >
              <i className="bi bi-x-circle me-1"></i>
              Annuler la course
            </button>
          </>
        )}

        {estEnCours && (
          <button
            type="button"
            className="btn w-100 py-2 fw-semibold"
            style={{ background: '#059669', color: '#ffffff', borderRadius: '10px' }}
            onClick={() => onChangerStatut(course.id, 'Terminée')}
          >
            <i className="bi bi-check-circle-fill me-1"></i>
            Terminer la course
          </button>
        )}
      </div>
    </main>
  );
}
