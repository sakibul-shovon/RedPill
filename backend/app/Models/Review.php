<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'film_id',
        'rating',
        'content',
        'likes_count',
    ];

    // 🔹 Who wrote the review
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // 🔹 Which film is reviewed
    public function film()
    {
        return $this->belongsTo(Film::class);
    }

    // 🔹 Comments under the review
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }

    // 🔹 Users who liked the review
    public function likes()
    {
        return $this->belongsToMany(User::class, 'review_likes')->withTimestamps();
    }

    // 🔹 Whether the current authenticated user has liked this review
    public function getUserHasLikedAttribute()
    {
        $userId = auth()->id();
        if (!$userId) return false;

        // Make sure likes relationship is loaded
        if (!$this->relationLoaded('likes')) {
            $this->load('likes');
        }

        return $this->likes->contains('id', $userId);
    }
}

