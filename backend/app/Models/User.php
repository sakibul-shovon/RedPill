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
        'username',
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

    // 🔹 All films (pivot includes watched & watchlist)
    public function films()
    {
        return $this->belongsToMany(Film::class, 'film_user')
            ->withPivot('watched', 'watchlist')
            ->withTimestamps();
    }

    // 🔹 Watchlist only
    public function watchlist()
    {
        return $this->films()->wherePivot('watchlist', true);
    }

    // 🔹 Watched only
    public function watched()
    {
        return $this->films()->wherePivot('watched', true);
    }

    // 🔹 Reviews
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    // 🔹 Forum posts
    public function forumPosts()
    {
        return $this->hasMany(ForumPost::class);
    }

    // 🔹 Liked reviews
    public function likedReviews()
    {
        return $this->belongsToMany(Review::class, 'review_likes')->withTimestamps();
    }

    // 🔹 Friendships
    public function sentRequests()
    {
        return $this->hasMany(Friendship::class, 'requester_id');
    }

    public function receivedRequests()
    {
        return $this->hasMany(Friendship::class, 'receiver_id');
    }

    public function friends()
    {
        $userId = $this->id;

        return User::whereIn('id', function ($query) use ($userId) {
            $query->selectRaw("CASE 
                WHEN requester_id = ? THEN receiver_id
                ELSE requester_id
            END as friend_id", [$userId])
                ->from('friendships')
                ->where('status', 'accepted')
                ->where(function ($q) use ($userId) {
                    $q->where('requester_id', $userId)
                        ->orWhere('receiver_id', $userId);
                });
        });
    }

    // Verification relation (separate table)
    public function verification()
    {
        return $this->hasOne(UserVerification::class, 'user_id');
    }
}
