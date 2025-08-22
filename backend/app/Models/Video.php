<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Video extends Model
{
    use HasFactory;

    protected $fillable = [
        'film_id',
        'tmdb_video_id',
        'site',
        'type',
        'name',
        'key',
    ];

    public function film()
    {
        return $this->belongsTo(Film::class);
    }
}
