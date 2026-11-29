<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\EvaluationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes API — VTC Express
|--------------------------------------------------------------------------
*/

/* ── Auth publique (pas de token requis) ── */
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

/* ── Estimation de prix publique ── */
Route::get('/tarifs/estimer', [CourseController::class, 'estimerPrix']);

/* ── Routes protégées par Sanctum ── */
Route::middleware('auth:sanctum')->group(function () {

    /* Profil & déconnexion */
    Route::get('/me',     [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    /* CRUD Courses */
    Route::get('/courses',                        [CourseController::class, 'index']);
    Route::post('/courses',                       [CourseController::class, 'store']);
    Route::get('/courses/{course}',               [CourseController::class, 'show']);
    Route::patch('/courses/{course}',             [CourseController::class, 'update']);
    Route::patch('/courses/{course}/statut',      [CourseController::class, 'changerStatut']);
    Route::delete('/courses/{course}',            [CourseController::class, 'destroy']);

    /* Position GPS en direct du chauffeur */
    Route::patch('/chauffeur/position',           [CourseController::class, 'updatePosition']);

    /* Statistiques & Espace Admin */
    Route::get('/statistiques',                        [AdminController::class, 'statistiques']);
    Route::get('/admin/chauffeurs',                    [AdminController::class, 'chauffeurs']);
    Route::get('/admin/clients',                       [AdminController::class, 'clients']);
    Route::patch('/admin/chauffeurs/{user}/validation',[AdminController::class, 'validerChauffeur']);
    Route::get('/admin/tarifs',                        [AdminController::class, 'tarifs']);
    Route::put('/admin/tarifs/{tarif}',                [AdminController::class, 'updateTarif']);

    /* Évaluations */
    Route::post('/evaluations',                        [EvaluationController::class, 'store']);
    Route::get('/profil/evaluations',                  [EvaluationController::class, 'mesEvaluations']);
    Route::get('/evaluations/course/{courseId}',       [EvaluationController::class, 'statusPourCourse']);
});
