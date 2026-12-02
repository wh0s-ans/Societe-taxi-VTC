<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Evaluation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EvaluationController extends Controller
{
    /**
     * POST /api/evaluations
     * Soumettre une évaluation après une course terminée.
     */
    public function store(Request $request)
    {
        $request->validate([
            'course_id'   => 'required|exists:courses,id',
            'evalue_id'   => 'required|exists:users,id',
            'note'        => 'required|integer|min:1|max:5',
            'commentaire' => 'nullable|string|max:500',
        ]);

        $user   = Auth::user();
        $course = Course::findOrFail($request->course_id);

        // La course doit être Terminée
        if ($course->statut !== 'Terminée') {
            return response()->json(['message' => 'La course n\'est pas encore terminée.'], 422);
        }

        // L'évaluateur doit être client ou chauffeur de cette course
        $estClient    = $course->client_id    === $user->id;
        $estChauffeur = $course->chauffeur_id === $user->id;
        if (!$estClient && !$estChauffeur) {
            return response()->json(['message' => 'Vous n\'êtes pas autorisé à évaluer cette course.'], 403);
        }

        // Pas d'évaluation en double (un user, une course)
        $dejaEvalue = Evaluation::where('course_id', $request->course_id)
                                ->where('evaluateur_id', $user->id)
                                ->exists();
        if ($dejaEvalue) {
            return response()->json(['message' => 'Vous avez déjà évalué cette course.'], 409);
        }

        $evaluation = Evaluation::create([
            'course_id'    => $request->course_id,
            'evaluateur_id'=> $user->id,
            'evalue_id'    => $request->evalue_id,
            'note'         => $request->note,
            'commentaire'  => $request->commentaire,
            'date'         => now(),
        ]);

        return response()->json($evaluation->load('evaluateur'), 201);
    }

    /**
     * GET /api/profil/evaluations
     * Toutes les évaluations reçues par l'utilisateur connecté.
     */
    public function mesEvaluations(Request $request)
    {
        $user = Auth::user();

        $evaluations = Evaluation::with(['evaluateur:id,name,username', 'course:id,depart,arrivee'])
            ->where('evalue_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        $moyenne = $evaluations->avg('note');

        return response()->json([
            'moyenne'      => $moyenne ? round($moyenne, 1) : null,
            'total'        => $evaluations->count(),
            'evaluations'  => $evaluations,
        ]);
    }

    /**
     * GET /api/evaluations/course/{courseId}
     * Vérifie si l'utilisateur connecté a déjà évalué une course.
     */
    public function statusPourCourse($courseId)
    {
        $user = Auth::user();
        $dejaEvalue = Evaluation::where('course_id', $courseId)
                                ->where('evaluateur_id', $user->id)
                                ->exists();
        return response()->json(['deja_evalue' => $dejaEvalue]);
    }
}
