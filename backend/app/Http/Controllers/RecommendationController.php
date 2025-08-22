<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\RecommendationService;

class RecommendationController extends Controller
{
    public function recommended()
    {
        $user = auth()->user(); // currently logged-in user
        $movies = RecommendationService::getRecommendations($user);

        return response()->json($movies);
    }
}
