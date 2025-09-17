<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class AdminController extends Controller
{
    // Change role of a user
    public function changeRole(Request $request)
    {
        // echo "ok";
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'role' => 'required|in:0,1',
        ]);


        $user = User::find($request->user_id);
        $user->role = $request->role;
        $user->save();

        return response()->json([
            'message' => 'User role updated successfully',
            'user' => $user
        ]);
    }

    // Ban or unban a user
    public function banUser(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'is_banned' => 'required|boolean',
        ]);

        $user = User::find($request->user_id);

        if ($user->role === 1) { //Comment this if you want to ban another admin
            return response()->json(['message' => 'Cannot ban another admin'], 403);
        }


        $user->is_banned = $request->is_banned;
        $user->save();

        // Revoke all tokens if user is banned
        if ($user->is_banned) {
            $user->tokens->each(function ($token) {
                $token->revoke();
            });
        }

        $status = $request->is_banned ? 'banned' : 'unbanned';

        return response()->json([
            'message' => "User has been {$status} successfully",
            'user' => $user,
        ]);
    }
    // List all users for admin dashboard
    public function listUsers(Request $request)
    {
        $users = \App\Models\User::select('id', 'name', 'username', 'email', 'role', 'is_banned')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'users' => $users
        ]);
    }
}
