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
        'username',   // added
        'email',
        'password',
        'role',
        'is_banned',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_banned' => 'boolean',
        'role' => 'integer',
        'email_verified_at' => 'datetime',
    ];

    // 🔹 Relationship: user ↔ films
    public function films()
    {
        return $this->belongsToMany(Film::class, 'film_user')
            ->withPivot('watched', 'watchlist') // removed 'rating'
            ->withTimestamps();
    }


    // 🔹 Relationship: user ↔ reviews
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    // 🔹 Relationship: user ↔ comments
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }

    // 🔹 Relationship: user ↔ liked reviews
    public function likedReviews()
    {
        return $this->belongsToMany(Review::class, 'review_likes')->withTimestamps();
    }
}
