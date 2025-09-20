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

    public function sentRequests()
    {
        return $this->hasMany(Friendship::class, 'requester_id');
    }

    // Friend requests received by this user
    public function receivedRequests()
    {
        return $this->hasMany(Friendship::class, 'receiver_id');
    }

    // Get accepted friends
    public function friends()
    {
        return $this->belongsToMany(User::class, 'friendships', 'requester_id', 'receiver_id')
            ->wherePivot('status', 'accepted')
            ->withTimestamps()
            ->withPivot('status');
    }

    // Verification relation (separate table)
    public function verification()
    {
        return $this->hasOne(UserVerification::class, 'user_id');
    }
}
