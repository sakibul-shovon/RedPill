<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\RecommendationService;

class RecommendationController extends Controller
{
    /**
     * Get recommended movies for the authenticated user
     */
    public function recommended(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $movies = RecommendationService::getRecommendations($user);

        return response()->json($movies);
    }
}
