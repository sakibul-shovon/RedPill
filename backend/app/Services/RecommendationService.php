<?php

namespace App\Services;

use App\Models\User;
use App\Models\Film;

class RecommendationService
{
    /**
     * Get movie recommendations for a user.
     *
     * @param User $user
     * @param int $limit
     * @return \Illuminate\Support\Collection
     */
    public static function getRecommendations(User $user, int $limit = 50)
    {
        // 1️⃣ Fetch watched movies with the user's review
        $watched = $user->films()
            ->wherePivot('watched', true)
            ->with([
                'reviews' => function($q) use ($user) {
                    $q->where('user_id', $user->id);
                },
                'genres', 
                'people'
            ])
            ->get();

        // 2️⃣ Fetch watchlist movies
        $watchlist = $user->films()
            ->wherePivot('watchlist', true)
            ->get();

        $watchedIds = $watched->pluck('id')->toArray();

        // 3️⃣ Candidate movies: all except already watched
        $candidates = Film::whereNotIn('id', $watchedIds)
            ->with(['genres', 'people'])
            ->get();

        // 4️⃣ Score each candidate
        $scored = $candidates->map(function ($movie) use ($watched, $watchlist, $user) {
            $score = 0;

            foreach ($watched as $w) {
                $userReview = $w->reviews->first();
                $rating = $userReview ? $userReview->rating : null;

                // Shared genres +3 points each
                $sharedGenres = $movie->genres->pluck('id')->intersect($w->genres->pluck('id'))->count();
                $score += $sharedGenres * 3;

                // Shared people (cast/crew) +2 points each
                $sharedPeople = $movie->people->pluck('id')->intersect($w->people->pluck('id'))->count();
                $score += $sharedPeople * 2;

                // Bonus / penalty based on rating (1-5)
                if ($rating >= 4) $score += 1; // liked
                if ($rating <= 2) $score -= 1; // disliked
            }

            // Extra points if in watchlist
            if ($watchlist->contains($movie)) $score += 2;

            return [
                'movie' => $movie,
                'score' => $score
            ];
        });

        // 5️⃣ Sort by score descending and take top $limit
        $sorted = $scored->sortByDesc('score')->take($limit);

        // 6️⃣ Return only the movie models
        return $sorted->pluck('movie')->values();
    }
}
