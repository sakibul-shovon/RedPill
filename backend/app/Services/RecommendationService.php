<?php

namespace App\Services;

use App\Models\User;
use App\Models\Film;

class RecommendationService
{
    /**
     * Get movie recommendations for a user.
     */
    public static function getRecommendations(User $user, int $limit = 50)
    {
        // 1️⃣ Fetch watched movies
        $watched = $user->films()
            ->wherePivot('watched', true)
            ->withPivot('rating')
            ->get();

        // 2️⃣ Fetch watchlist
        $watchlist = $user->films()
            ->wherePivot('watchlist', true)
            ->get();

        // 3️⃣ Candidate movies: all except poorly rated watched movies
        $poorlyRatedIds = $watched->where('pivot.rating', '<', 5)->pluck('id')->toArray();
        $watchedIds = $watched->pluck('id')->toArray();

        $candidates = Film::whereNotIn('id', $watchedIds) // exclude all watched
            ->get();


        // 4️⃣ Score each candidate
        $scored = $candidates->map(function ($movie) use ($watched, $watchlist) {
            $score = 0;

            // Check similarity with watched movies
            foreach ($watched as $w) {
                // +3 points per shared genre
                $sharedGenres = $movie->genres->pluck('id')->intersect($w->genres->pluck('id'))->count();
                $score += $sharedGenres * 3;

                // +2 points per shared person (cast or crew)
                $sharedPeople = $movie->people->pluck('id')->intersect($w->people->pluck('id'))->count();
                $score += $sharedPeople * 2;

                // Bonus for highly rated watched movies
                if ($w->pivot->rating >= 8) {
                    $score += 1;
                }

                // Penalty for mediocre watched movies
                if ($w->pivot->rating <= 4) {
                    $score -= 2;
                }
            }

            // Extra points if the movie is in user's watchlist
            if ($watchlist->contains($movie)) {
                $score += 2;
            }

            return [
                'movie' => $movie,
                'score' => $score
            ];
        });

        // 5️⃣ Sort by score descending
        $sorted = $scored->sortByDesc('score')->take($limit);

        // Return only movies
        return $sorted->pluck('movie')->values();
    }
}
