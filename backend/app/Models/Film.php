<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Film extends Model
{
    use HasFactory;

    protected $fillable = [
        'tmdb_id',
        'imdb_id',
        'title',
        'original_title',
        'overview',
        'release_date',
        'runtime',
        'vote_average',
        'vote_count',
        'popularity',
        'poster_path',
        'backdrop_path',
    ];

    // Relationships
    public function genres()
    {
        return $this->belongsToMany(Genre::class, 'film_genre');
    }

    public function people()
    {
        return $this->belongsToMany(Person::class, 'film_person')
            ->withPivot('department', 'job', 'character');
    }

    public function videos()
    {
        return $this->hasMany(Video::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'film_user')
            ->withPivot('watched', 'watchlist', 'rating')
            ->withTimestamps();
    }
}
