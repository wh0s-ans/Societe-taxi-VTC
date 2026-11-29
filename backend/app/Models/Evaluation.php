<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Evaluation extends Model
{
    protected $fillable = [
        'course_id',
        'evaluateur_id',
        'evalue_id',
        'note',
        'commentaire',
    ];

    protected $casts = [
        'note' => 'integer',
        'date' => 'datetime',
    ];

    /** Qui a donné cette évaluation */
    public function evaluateur()
    {
        return $this->belongsTo(User::class, 'evaluateur_id');
    }

    /** Qui a reçu cette évaluation */
    public function evalue()
    {
        return $this->belongsTo(User::class, 'evalue_id');
    }

    /** Course associée */
    public function course()
    {
        return $this->belongsTo(Course::class);
    }
}
