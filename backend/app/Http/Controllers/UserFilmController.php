<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Film;

class UserFilmController extends Controller
{
    /**
     * Mark a movie as watched.
     */
    public function markWatched(Film $film, Request $request)
    {
        $user = $request->user();

        $pivot = $user->films()->where('film_id', $film->id)->first();

        if ($pivot && $pivot->pivot->watchlist) {
            // Remove from watchlist automatically when marking as watched
            $user->films()->updateExistingPivot($film->id, [
                'watched' => true,
                'watchlist' => false
            ]);
        } else {
            $user->films()->syncWithoutDetaching([
                $film->id => ['watched' => true]
            ]);
        }

        return response()->json(['message' => 'Marked as watched.']);
    }

    /**
     * Get user's watched movies
     */
    public function getWatched(Request $request)
    {
        $user = $request->user();
        $watched = $user->films()
            ->wherePivot('watched', true)
            ->orderBy('title')
            ->get();

        return response()->json([
            'data' => $watched
        ]);
    }

    /**
     * Unmark a movie as watched.
     */
    public function unmarkWatched(Film $film, Request $request)
    {
        $user = $request->user();
        $pivot = $user->films()->where('film_id', $film->id)->first();

        if (!$pivot || !$pivot->pivot->watched) {
            return response()->json([
                'message' => 'Movie is not marked as watched.'
            ], 400);
        }

        $user->films()->updateExistingPivot($film->id, ['watched' => false]);

        return response()->json(['message' => 'Marked as not watched.']);
    }

    /**
     * Add a movie to watchlist.
     */
    public function addToWatchlist(Film $film, Request $request)
    {
        $user = $request->user();
        $pivot = $user->films()->where('film_id', $film->id)->first();

        if ($pivot && $pivot->pivot->watched) {
            return response()->json([
                'message' => 'Cannot add a watched movie to watchlist.'
            ], 400);
        }

        $user->films()->syncWithoutDetaching([
            $film->id => ['watchlist' => true]
        ]);

        return response()->json(['message' => 'Added to watchlist.']);
    }

    /**
     * Remove a movie from watchlist.
     */
    public function removeFromWatchlist(Film $film, Request $request)
    {
        $user = $request->user();
        $user->films()->updateExistingPivot($film->id, ['watchlist' => false]);

        return response()->json(['message' => 'Removed from watchlist.']);
    }

    public function trending()
    {
        $films = Film::orderBy('popularity', 'desc')->limit(10)->get();
        return response()->json($films);
    }

    // app/Http/Controllers/UserFilmController.php

    public function topRated()
    {
        // Fetch films with average rating from reviews
        $films = \App\Models\Film::with('genres', 'people')
            ->withAvg('reviews', 'rating') // calculates average rating
            ->orderByDesc('reviews_avg_rating')
            ->take(20) // limit to top 20
            ->get();

        return response()->json($films);
    }

    public function show($id)
    {
        $film = Film::with(['genres', 'reviews.user']) // eager load if you want
            ->findOrFail($id);

        return response()->json($film);
    }

    /**
     * Get user's watchlist
     */
    public function getWatchlist(Request $request)
    {
        $user = $request->user();
        $watchlist = $user->films()
            ->wherePivot('watchlist', true)
            ->orderBy('title')
            ->get();

        return response()->json([
            'data' => $watchlist
        ]);
    }

    public function search(Request $request)
    {
        $query = $request->input('q');        // search term
        $genreId = $request->input('genre');  // optional genre filter
        $sortBy = $request->input('sort_by', 'popularity'); // default sort
        $sortOrder = $request->input('order', 'desc');      // default order

        if (!$query && !$genreId) {
            return response()->json([
                'message' => 'Please provide a search query or genre filter.',
                'data' => []
            ]);
        }

        $films = Film::query()
            ->when($query, function ($q) use ($query) {
                $q->where('title', 'like', "%{$query}%")
                    ->orWhere('original_title', 'like', "%{$query}%")
                    ->orWhereHas('people', function ($p) use ($query) {
                        $p->where('name', 'like', "%{$query}%");
                    });
            })
            ->when($genreId, function ($q) use ($genreId) {
                $q->whereHas('genres', function ($g) use ($genreId) {
                    $g->where('id', $genreId);
                });
            })
            ->with(['genres', 'people']);

        // Sorting
        if (in_array($sortBy, ['popularity', 'release_date', 'vote_average'])) {
            $films->orderBy($sortBy, $sortOrder);
        }

        $films = $films->limit(50)->get();

        return response()->json([
            'query' => $query,
            'genre_id' => $genreId,
            'sort_by' => $sortBy,
            'order' => $sortOrder,
            'results' => $films
        ]);
    }
}
