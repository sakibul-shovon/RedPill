<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class UserController extends Controller
{
    public function profile(Request $request)
    {
        // Get the authenticated user with relationships
        $user = $request->user()->load(['films', 'reviews', 'comments', 'likedReviews']);

        return response()->json([
            'status' => 'success',
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'role' => $user->role,
                    'films_count' => $user->films->count(),
                    'reviews_count' => $user->reviews->count(),
                    'comments_count' => $user->comments->count(),
                    'liked_reviews_count' => $user->likedReviews->count(),
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                ]
            ]
        ], 200);
    }

    public function search(Request $request)
    {
        $query = $request->query('query');
        $userId = $request->user()->id; // currently authenticated user

        if (!$query) {
            return response()->json([], 200); // empty result if no query
        }

        $users = User::where('id', '!=', $userId) // exclude self
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                    ->orWhere('username', 'like', "%{$query}%");
            })
            ->limit(20) // optional: limit results
            ->get(['id', 'name', 'username']); // return only needed fields

        return response()->json($users);
    }
}
