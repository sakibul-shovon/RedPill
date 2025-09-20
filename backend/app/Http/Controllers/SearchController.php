<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Film;
use App\Models\SearchHistory;
use Illuminate\Support\Facades\Schema;

class SearchController extends Controller
{
    /**
     * Perform film search with optional filters, sorting, and pagination.
     */
    public function search(Request $request)
    {
        $query = $request->input('query');
        $userId = $request->user()?->id;

        // Save search history only for logged-in users
        if ($query && $userId) {
            SearchHistory::create([
                'user_id' => $userId,
                'query' => $query,
            ]);
        }

        $films = Film::query();

        // --- Keyword search ---
        if ($query) {
            $films->where(function ($q) use ($query) {
                $q->where('title', 'like', "%$query%")
                    ->orWhere('original_title', 'like', "%$query%");
            });
        }

        // --- Genre filter ---
        if ($request->filled('genre') && is_numeric($request->input('genre'))) {
            $genreId = (int) $request->input('genre');
            $films->whereHas('genres', fn($q) => $q->where('id', $genreId));
        }

        // --- Release year filter ---
        if (is_numeric($request->input('year_from'))) {
            $films->whereYear('release_date', '>=', (int) $request->input('year_from'));
        }
        if (is_numeric($request->input('year_to'))) {
            $films->whereYear('release_date', '<=', (int) $request->input('year_to'));
        }

        // --- Rating filter ---
        if (is_numeric($request->input('rating_from'))) {
            $films->where('vote_average', '>=', (float) $request->input('rating_from'));
        }
        if (is_numeric($request->input('rating_to'))) {
            $films->where('vote_average', '<=', (float) $request->input('rating_to'));
        }

        // --- Sorting ---
        $sortBy = $request->input('sort_by', 'vote_average'); // default to vote_average
        $allowedSorts = ['vote_average', 'release_date', 'popularity']; // keep popularity if it exists
        if (!in_array($sortBy, $allowedSorts)) $sortBy = 'vote_average';

        // Check if column exists in DB, otherwise default
        if (!\Schema::hasColumn('films', $sortBy)) {
            $sortBy = 'vote_average';
        }

        $films->orderBy($sortBy, 'desc');

        // --- Pagination ---
        $perPage = is_numeric($request->input('per_page')) ? (int)$request->input('per_page') : 20;
        $results = $films->paginate($perPage);

        return response()->json($results);
    }


    /**
     * Return the last 10 search queries of the logged-in user.
     */
    public function history(Request $request)
    {
        $user = $request->user();
        if (!$user) return response()->json([]);

        $history = SearchHistory::where('user_id', $user->id)
            ->latest()
            ->take(10)
            ->get();

        return response()->json($history);
    }
}
