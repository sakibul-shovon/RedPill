<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Film;
use App\Models\SearchHistory;

class SearchController extends Controller
{
    public function search(Request $request)
    {
        $query = $request->input('query');
        $userId = $request->user()?->id;

        // Save search history
        SearchHistory::create([
            'user_id' => $userId,
            'query' => $query,
        ]);

        // Search films by title
        $films = Film::where('title', 'like', "%$query%")
            ->orWhere('original_title', 'like', "%$query%")
            ->get();

        return response()->json($films);
    }

    public function history(Request $request)
    {
        $userId = $request->user()?->id;
        $history = SearchHistory::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
        return response()->json($history);
    }
}
