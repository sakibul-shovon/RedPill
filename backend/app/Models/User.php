<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Passport\HasApiTokens;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_banned',
    ];

    // Hide password and remember_token
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Cast is_banned to boolean
    protected $casts = [
        'is_banned' => 'boolean',
        'role' => 'integer',
        'email_verified_at' => 'datetime',
    ];

    public function films()
    {
        return $this->belongsToMany(Film::class, 'film_user')
            ->withPivot('watched', 'watchlist', 'rating')
            ->withTimestamps();
    }
}
