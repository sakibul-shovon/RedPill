<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Comment extends Model
{
    use HasFactory;

    protected $fillable = [
        'review_id',
        'user_id',
        'content',
    ];

    // 🔹 Which review this comment belongs to
    public function review()
    {
        return $this->belongsTo(Review::class);
    }

    // 🔹 Who wrote the comment
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
