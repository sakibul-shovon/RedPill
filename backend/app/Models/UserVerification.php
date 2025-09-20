<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserVerification extends Model
{
    use HasFactory;

    protected $table = 'user_verifications';

    protected $fillable = [
        'user_id',
        'email',
        'verify_token_hash',
        'verify_token_expires_at',
        'last_verification_sent_at',
    ];

    protected $dates = [
        'verify_token_expires_at',
        'last_verification_sent_at',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
