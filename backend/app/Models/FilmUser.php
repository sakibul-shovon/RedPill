<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FilmUser extends Model
{
    use HasFactory;

    protected $table = 'film_user';

    protected $fillable = [
        'user_id',
        'film_id',
        'watched',
        'watchlist',
    ];
}
