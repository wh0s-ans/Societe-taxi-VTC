// src/services/EvaluationService.js
const BASE_URL = 'http://localhost:8000/api';

function getHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

const EvaluationService = {
  /**
   * Soumettre une évaluation après une course terminée.
   * @param {number} courseId
   * @param {number} evalueId   – l'ID de l'utilisateur évalué
   * @param {number} note       – 1 à 5
   * @param {string} commentaire – optionnel
   */
  async soumettre(courseId, evalueId, note, commentaire = '') {
    const res = await fetch(`${BASE_URL}/evaluations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ course_id: courseId, evalue_id: evalueId, note, commentaire }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Erreur lors de la soumission de l\'évaluation');
    }
    return res.json();
  },

  /**
   * Récupérer toutes les évaluations reçues par l'utilisateur connecté.
   * @returns {{ moyenne: number|null, total: number, evaluations: Array }}
   */
  async mesEvaluations() {
    const res = await fetch(`${BASE_URL}/profil/evaluations`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Erreur chargement évaluations');
    return res.json();
  },

  /**
   * Vérifie si l'utilisateur a déjà évalué une course.
   * @param {number} courseId
   * @returns {{ deja_evalue: boolean }}
   */
  async statusPourCourse(courseId) {
    const res = await fetch(`${BASE_URL}/evaluations/course/${courseId}`, { headers: getHeaders() });
    if (!res.ok) return { deja_evalue: false };
    return res.json();
  },
};

export default EvaluationService;
