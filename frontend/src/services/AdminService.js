// Service API Admin — Statistiques, Chauffeurs et Tarifs
const API_URL = 'http://localhost:8000/api';

class AdminService {
  static getHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  static async getStatistiques() {
    const res = await fetch(`${API_URL}/statistiques`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Erreur lors du chargement des statistiques');
    return await res.json();
  }

  static async getChauffeurs() {
    const res = await fetch(`${API_URL}/admin/chauffeurs`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Erreur lors du chargement des chauffeurs');
    return await res.json();
  }

  static async getClients() {
    const res = await fetch(`${API_URL}/admin/clients`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Erreur lors du chargement des clients');
    return await res.json();
  }

  static async validerChauffeur(id, statutValidation) {
    const res = await fetch(`${API_URL}/admin/chauffeurs/${id}/validation`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ statut_validation: statutValidation }),
    });
    if (!res.ok) throw new Error('Erreur lors de la mise à jour du chauffeur');
    return await res.json();
  }

  static async getTarifs() {
    const res = await fetch(`${API_URL}/admin/tarifs`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Erreur lors du chargement des tarifs');
    return await res.json();
  }

  static async updateTarif(id, donnees) {
    const res = await fetch(`${API_URL}/admin/tarifs/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(donnees),
    });
    if (!res.ok) throw new Error('Erreur lors de la mise à jour du tarif');
    return await res.json();
  }
}

export default AdminService;
