import { useState, useEffect } from 'react';
import ListeCourses from './components/ListeCourses';
import CourseChauffeurActive from './components/CourseChauffeurActive';
import AuthPage from './pages/AuthPage';
import PassagerPage from './pages/PassagerPage';
import AdminPage from './pages/AdminPage';
import ProfilPage from './pages/ProfilPage';
import EvaluationModal from './components/EvaluationModal';
import AppSidebar from './components/AppSidebar';
import GestionCoursesService from './services/GestionCoursesService';
import { calculerDistanceKm } from './components/CarteTrajet';
import Course from './models/Course';
import './index.css';

// Composant racine : Gère le cycle de vie de la session et la navigation
function App() {
  // État de l'utilisateur connecté (null = affiche la Landing/Login Page)
  const [utilisateur, setUtilisateur] = useState(() => {
    const sauvegarde = localStorage.getItem('vtc_user');
    return sauvegarde ? JSON.parse(sauvegarde) : null;
  });

  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [pageChauffeur, setPageChauffeur] = useState('disponibles'); // disponibles | mes-courses | profil
  const [evalModal, setEvalModal] = useState(null); // { course, evalue } | null

  // Charger les courses si l'utilisateur est authentifié
  useEffect(() => {
    if (utilisateur) {
      chargerCourses();
    }
  }, [utilisateur]);

  // Suivi GPS en direct du chauffeur + envoi périodique vers Laravel
  useEffect(() => {
    if (utilisateur?.role !== 'chauffeur' || !navigator.geolocation) return undefined;

    const envoyerPosition = (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords;
      setDriverLocation({ lat, lon });
      GestionCoursesService.updatePosition(lat, lon).catch(() => {});
    };

    navigator.geolocation.getCurrentPosition(envoyerPosition, () => {}, { enableHighAccuracy: true });
    const watchId = navigator.geolocation.watchPosition(envoyerPosition, () => {}, {
      enableHighAccuracy: true,
      maximumAge: 4000,
    });

    return () => navigator.geolocation.clearWatch(watchId);
  }, [utilisateur?.role]);

  // Récupération des courses depuis Laravel
  const chargerCourses = async () => {
    try {
      const data = await GestionCoursesService.getToutesCourses();
      setCourses(data);
    } catch {
      setCourses([]);
      afficherNotification('Impossible de charger les courses depuis le serveur.', 'danger');
    }
  };

  // Gestion de la connexion réussie
  const handleLoginSuccess = (donneesUtilisateur) => {
    setUtilisateur(donneesUtilisateur);
    localStorage.setItem('vtc_user', JSON.stringify(donneesUtilisateur));
  };

  // Gestion de la déconnexion
  const handleDeconnexion = () => {
    setUtilisateur(null);
    localStorage.removeItem('vtc_user');
    localStorage.removeItem('token');
  };

  const afficherNotification = (texte, type = 'success') => {
    setMessage({ texte, type });
    setTimeout(() => setMessage(null), 3500);
  };

  // Demande de course (rôle Passager)
  const handleDemanderCourse = async (donneesCourse) => {
    const courseAvecClient = {
      ...donneesCourse,
      nomClient: utilisateur?.nom || donneesCourse.nomClient,
      telephoneClient: utilisateur?.telephone || donneesCourse.telephoneClient,
    };

    try {
      await GestionCoursesService.ajouterCourse(courseAvecClient);
      chargerCourses();
    } catch {
      const nouvelle = new Course(
        Date.now(),
        courseAvecClient.depart,
        courseAvecClient.arrivee,
        courseAvecClient.distance,
        courseAvecClient.prix,
        courseAvecClient.typeVehicule,
        courseAvecClient.nomClient,
        courseAvecClient.telephoneClient,
        'En attente'
      );
      setCourses((anciennes) => [nouvelle, ...anciennes]);
    }
    afficherNotification('Demande de course envoyée avec succès !');
  };

  // Changement de statut (rôle Chauffeur)
  const handleChangerStatut = async (id, nouveauStatut, donneesChauffeur = null) => {
    const chauffeurInfos = donneesChauffeur || {
      nom: utilisateur?.nom || 'Chauffeur Partenaire',
      vehicule: utilisateur?.vehicule || 'Véhicule VTC Partenaire',
    };

    try {
      await GestionCoursesService.changerStatutCourse(id, nouveauStatut, chauffeurInfos);
      chargerCourses();
    } catch {
      setCourses((anciennes) =>
        anciennes.map((c) => (c.id === id ? { ...c, statut: nouveauStatut, chauffeur: chauffeurInfos } : c))
      );
    }
    afficherNotification(`Course mise à jour : Statut "${nouveauStatut}"`);

    if (nouveauStatut === 'Terminée') {
      const c = courses.find((item) => item.id === id);
      const clientId = c?.client_id || c?.client?.id;
      if (clientId) {
        setEvalModal({
          course: c,
          evalue: { id: clientId, nom: c.nomClient || c.client?.name || 'Client', role: 'passager' },
        });
      }
    }
  };

  const handleSupprimer = async (id) => {
    if (!window.confirm('Voulez-vous vraiment annuler cette course ?')) return;

    try {
      await GestionCoursesService.supprimerCourse(id);
      chargerCourses();
    } catch {
      setCourses((anciennes) => anciennes.filter((c) => c.id !== id));
    }
    afficherNotification('Course annulée.', 'warning');
  };

  // Fin de course automatique côté chauffeur : zone d'arrivée (<= 150m) ou temps estimé écoulé
  useEffect(() => {
    if (utilisateur?.role !== 'chauffeur') return undefined;
    const courseEnCours = courses.find((c) => c.statut === 'En cours');
    if (!courseEnCours) return undefined;

    // 1. Vérification par zone d'arrivée (rayon de 150m autour de B)
    if (driverLocation && courseEnCours.arrivee_lat && courseEnCours.arrivee_lon) {
      const distRestante = calculerDistanceKm(
        driverLocation.lat,
        driverLocation.lon,
        courseEnCours.arrivee_lat,
        courseEnCours.arrivee_lon
      );
      if (distRestante !== null && distRestante <= 0.15) {
        handleChangerStatut(courseEnCours.id, 'Terminée');
        // Proposer l'évaluation du passager
        if (courseEnCours.client_id) {
          setEvalModal({
            course: courseEnCours,
            evalue: { id: courseEnCours.client_id, nom: courseEnCours.nomClient, role: 'passager' },
          });
        }
        return undefined;
      }
    }

    // 2. Fallback par temps estimé (~2 min par km, minimum 1 min)
    const dureeMs = Math.max(1, Math.round((Number(courseEnCours.distance) || 5) * 2)) * 60 * 1000;
    const timer = setTimeout(() => {
      handleChangerStatut(courseEnCours.id, 'Terminée');
      if (courseEnCours.client_id) {
        setEvalModal({
          course: courseEnCours,
          evalue: { id: courseEnCours.client_id, nom: courseEnCours.nomClient, role: 'passager' },
        });
      }
    }, dureeMs);

    return () => clearTimeout(timer);
  }, [courses, driverLocation, utilisateur?.role]);

  // SI NON AUTHENTIFIÉ : Afficher le Split-Layout immersif Welcome / Login / Register
  if (!utilisateur) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  // SI AUTHENTIFIÉ : Afficher l'application VTC adaptée au rôle
  if (utilisateur.role === 'admin') {
    return <AdminPage utilisateur={utilisateur} onDeconnexion={handleDeconnexion} />;
  }

  const estChauffeur = utilisateur.role === 'chauffeur';

  // Vue Passager : flux inDrive complet (formulaire → attente → course)
  if (!estChauffeur) {
    return <PassagerPage utilisateur={utilisateur} onDeconnexion={handleDeconnexion} />;
  }

  const coursesDisponibles = courses.filter((c) => c.statut === 'En attente');
  const courseActiveChauffeur = courses.find((c) => c.statut === 'Acceptée' || c.statut === 'En cours');
  const mesCoursesChauffeur = courses.filter((c) => c.statut === 'Terminée' || c.statut === 'Annulée');
  const coursesAffichees = pageChauffeur === 'disponibles' ? coursesDisponibles : mesCoursesChauffeur;

  const handleAnnulerChauffeur = async (id) => {
    if (!window.confirm('Voulez-vous vraiment annuler cette course ?')) return;
    await handleChangerStatut(id, 'Annulée');
    setPageChauffeur('disponibles');
  };

  // Vue Chauffeur : sidebar + liste des courses disponibles / assignées
  return (
    <AppSidebar
      utilisateur={utilisateur}
      roleLabel="Chauffeur"
      items={[
        { id: 'disponibles', label: 'Courses disponibles', icone: 'bi-broadcast', badge: coursesDisponibles.length },
        { id: 'mes-courses', label: 'Mes courses',         icone: 'bi-car-front', badge: mesCoursesChauffeur.length },
        { id: 'profil',      label: 'Mon profil',          icone: 'bi-person-circle' },
      ]}
      actif={pageChauffeur}
      onSelect={setPageChauffeur}
      onDeconnexion={handleDeconnexion}
    >
      {/* Modal évaluation post-course */}
      {evalModal && (
        <EvaluationModal
          course={evalModal.course}
          evalue={evalModal.evalue}
          onClose={() => setEvalModal(null)}
          onSuccess={() => setEvalModal(null)}
        />
      )}

      {pageChauffeur === 'profil' ? (
        <ProfilPage utilisateur={utilisateur} />
      ) : courseActiveChauffeur ? (
        <CourseChauffeurActive
          course={courseActiveChauffeur}
          driverLocation={driverLocation}
          onChangerStatut={handleChangerStatut}
          onAnnuler={handleAnnulerChauffeur}
        />
      ) : (
        <main className="container py-4 flex-grow-1" style={{ maxWidth: '860px' }}>
          {message && (
            <div className={`alert alert-${message.type} alert-dismissible fade show rounded-4 shadow-sm mb-4`} role="alert">
              <i className="bi bi-info-circle-fill me-2"></i>
              {message.texte}
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              {pageChauffeur === 'disponibles' ? 'Courses disponibles à proximité' : 'Mes courses assignées & terminées'}
            </h5>
            <span className="badge bg-secondary rounded-pill">{coursesAffichees.length}</span>
          </div>

          <ListeCourses
            courses={coursesAffichees}
            roleActuel={utilisateur.role}
            onChangerStatut={handleChangerStatut}
            onSupprimer={handleSupprimer}
            driverLocation={driverLocation}
          />
        </main>
      )}
    </AppSidebar>
  );
}

export default App;
