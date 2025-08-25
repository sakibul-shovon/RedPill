<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Person extends Model
{
    use HasFactory;

    protected $fillable = [
        'tmdb_id',
        'name',
        'profile_path',
    ];

    public function films()
    {
        return $this->belongsToMany(Film::class, 'film_person')
                    ->withPivot('department', 'job', 'character');
    }
}
