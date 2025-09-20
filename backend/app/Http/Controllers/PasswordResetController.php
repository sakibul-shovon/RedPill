<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class PasswordResetController extends Controller
{
    public function resetWithEmail(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email|exists:users,email',
            'password' => 'required|string|min:6|confirmed',
            'otp' => 'required|string',
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            return response()->json(['ok' => false, 'message' => 'User not found'], 404);
        }

        // Verify OTP using user_verifications table
        $verification = \App\Models\UserVerification::where('user_id', $user->id)->first();
        if (!$verification || empty($verification->verify_token_hash) || empty($verification->verify_token_expires_at) || now()->greaterThan($verification->verify_token_expires_at)) {
            return response()->json(['ok' => false, 'message' => 'OTP expired or not found'], 422);
        }

        // Compare hashes
        $providedHash = hash('sha256', (string)$data['otp']);
        if (!hash_equals($verification->verify_token_hash, $providedHash)) {
            return response()->json(['ok' => false, 'message' => 'Invalid OTP'], 422);
        }

        // All good — reset password and remove verification record
        $user->password = Hash::make($data['password']);
        $user->updated_at = now();
        $user->save();

        // Delete verification record to prevent reuse
        $verification->delete();

        // Optionally create a personal access token so frontend can log in the user immediately
        try {
            $tokenResult = $user->createToken('password-reset-token');
            $token = $tokenResult->accessToken ?? ($tokenResult->plainTextToken ?? null);
        } catch (\Exception $e) {
            $token = null;
        }

        return response()->json(['ok' => true, 'message' => 'Password updated successfully', 'token' => $token, 'userId' => $user->id]);
    }
}
