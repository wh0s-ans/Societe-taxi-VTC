<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Evaluation;
use App\Models\Tarif;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    /* Vérifie que l'utilisateur connecté possède le rôle admin */
    private function verifierAdmin(Request $request)
    {
        if ($request->user()?->role !== 'admin') {
            abort(403, 'Accès réservé aux administrateurs.');
        }
    }

    /**
     * Liste tous les chauffeurs pour validation / supervision avec leur note moyenne
     */
    public function chauffeurs(Request $request)
    {
        $this->verifierAdmin($request);

        $notes = Evaluation::selectRaw('evalue_id, ROUND(AVG(note), 1) as note_moyenne, COUNT(*) as nb_evaluations')
            ->groupBy('evalue_id')
            ->get()
            ->keyBy('evalue_id');

        $chauffeurs = User::where('role', 'chauffeur')
            ->select('id', 'name', 'username', 'email', 'telephone', 'permis', 'vehicule', 'statut_validation', 'disponible', 'created_at')
            ->latest()
            ->get()
            ->map(function ($u) use ($notes) {
                $eval = $notes->get($u->id);
                $u->note_moyenne = $eval ? (float) $eval->note_moyenne : null;
                $u->nb_evaluations = $eval ? (int) $eval->nb_evaluations : 0;
                return $u;
            });

        return response()->json($chauffeurs);
    }

    /**
     * Liste tous les clients / passagers avec leur note moyenne
     */
    public function clients(Request $request)
    {
        $this->verifierAdmin($request);

        $notes = Evaluation::selectRaw('evalue_id, ROUND(AVG(note), 1) as note_moyenne, COUNT(*) as nb_evaluations')
            ->groupBy('evalue_id')
            ->get()
            ->keyBy('evalue_id');

        $clients = User::whereIn('role', ['client', 'passager'])
            ->select('id', 'name', 'username', 'email', 'telephone', 'created_at')
            ->latest()
            ->get()
            ->map(function ($u) use ($notes) {
                $eval = $notes->get($u->id);
                $u->note_moyenne = $eval ? (float) $eval->note_moyenne : null;
                $u->nb_evaluations = $eval ? (int) $eval->nb_evaluations : 0;
                return $u;
            });

        return response()->json($clients);
    }

    /**
     * Valide ou rejette un chauffeur
     */
    public function validerChauffeur(Request $request, User $user)
    {
        $this->verifierAdmin($request);

        if ($user->role !== 'chauffeur') {
            return response()->json(['message' => 'Cet utilisateur n’est pas un chauffeur.'], 422);
        }

        $validated = $request->validate([
            'statut_validation' => 'required|in:en_attente,valide,rejete',
        ]);

        $user->update(['statut_validation' => $validated['statut_validation']]);

        return response()->json($user);
    }

    /**
     * Liste toutes les grilles tarifaires
     */
    public function tarifs(Request $request)
    {
        $this->verifierAdmin($request);
        return response()->json(Tarif::orderBy('id')->get());
    }

    /**
     * Met à jour une grille tarifaire
     */
    public function updateTarif(Request $request, Tarif $tarif)
    {
        $this->verifierAdmin($request);

        $validated = $request->validate([
            'prix_base'       => 'required|numeric|min:0',
            'prix_par_km'     => 'required|numeric|min:0',
            'supplement_nuit' => 'required|numeric|min:0',
        ]);

        $tarif->update($validated);

        return response()->json($tarif);
    }

    /**
     * Statistiques globales complètes pour le tableau de bord admin
     */
    public function statistiques(Request $request)
    {
        $this->verifierAdmin($request);

        $totalCourses = Course::count();
        $terminees    = Course::where('statut', 'Terminée')->count();
        $caTotal      = (float) Course::where('statut', 'Terminée')->sum('prix');

        $parVehicule = Course::selectRaw('type_vehicule, COUNT(*) as total, COALESCE(SUM(prix), 0) as revenus')
            ->groupBy('type_vehicule')
            ->get();

        return response()->json([
            'courses' => [
                'total'            => $totalCourses,
                'en_attente'       => Course::where('statut', 'En attente')->count(),
                'acceptees'        => Course::where('statut', 'Acceptée')->count(),
                'en_cours'         => Course::where('statut', 'En cours')->count(),
                'terminees'        => $terminees,
                'annulees'         => Course::where('statut', 'Annulée')->count(),
                'ca_total'         => round($caTotal, 2),
                'prix_moyen'       => $terminees > 0 ? round($caTotal / $terminees, 2) : 0,
                'distance_totale'  => round((float) Course::sum('distance'), 1),
                'par_vehicule'     => $parVehicule,
            ],
            'utilisateurs' => [
                'clients'              => User::where('role', 'client')->count(),
                'chauffeurs_total'     => User::where('role', 'chauffeur')->count(),
                'chauffeurs_valides'   => User::where('role', 'chauffeur')->where('statut_validation', 'valide')->count(),
                'chauffeurs_attente'   => User::where('role', 'chauffeur')->where('statut_validation', 'en_attente')->count(),
                'chauffeurs_rejetes'   => User::where('role', 'chauffeur')->where('statut_validation', 'rejete')->count(),
                'chauffeurs_en_ligne'  => User::where('role', 'chauffeur')->where('disponible', true)->count(),
            ],
        ]);
    }
}
