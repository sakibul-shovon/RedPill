<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Friendship;
use App\Models\Review;
use App\Models\ForumPost;
use Illuminate\Pagination\LengthAwarePaginator;

class FriendActivityController extends Controller
{
    public function index(Request $request)
    {
        $userId = Auth::id();
        $perPage = (int) $request->get('per_page', 10);
        $page = (int) $request->get('page', 1);

        // Get all accepted friend IDs
        $friendIds = Friendship::where('status', 'accepted')
            ->where(function ($q) use ($userId) {
                $q->where('requester_id', $userId)
                    ->orWhere('receiver_id', $userId);
            })
            ->get()
            ->map(fn($f) => $f->requester_id === $userId ? $f->receiver_id : $f->requester_id)
            ->toArray();

        if (empty($friendIds)) {
            return response()->json([
                'data' => [],
                'current_page' => $page,
                'last_page' => 1,
                'per_page' => $perPage,
                'total' => 0,
            ]);
        }

        // Fetch friends' reviews
        $reviews = Review::with(['user', 'film'])
            ->whereIn('user_id', $friendIds)
            ->get()
            ->filter(fn($r) => $r->user && $r->film)
            ->map(fn($r) => [
                'type' => 'review',
                'id' => $r->id,
                'user' => [
                    'id' => $r->user->id,
                    'name' => $r->user->name,
                    'username' => $r->user->username,
                ],
                'film' => [
                    'id' => $r->film->id,
                    'title' => $r->film->title,
                    'tmdb_id' => $r->film->tmdb_id,
                    'imdb_id' => $r->film->imdb_id,
                    'poster_path' => $r->film->poster_path,
                    'release_date' => $r->film->release_date,
                ],
                'content' => $r->content,
                'rating' => $r->rating,
                'created_at' => $r->created_at->toDateTimeString(),
            ]);

        // Fetch friends' forum posts
        $posts = ForumPost::with('user')
            ->whereIn('user_id', $friendIds)
            ->get()
            ->filter(fn($p) => $p->user)
            ->map(fn($p) => [
                'type' => 'forum_post',
                'id' => $p->id,
                'user' => [
                    'id' => $p->user->id,
                    'name' => $p->user->name,
                    'username' => $p->user->username,
                ],
                'title' => $p->title,
                'content' => $p->content,
                'created_at' => $p->created_at->toDateTimeString(),
            ]);

        // Merge and sort descending
        $activities = collect($reviews)->merge($posts)->sortByDesc('created_at')->values();

        // Safe pagination
        $paginatedItems = $activities->forPage($page, $perPage)->values();

        $paginated = new LengthAwarePaginator(
            $paginatedItems,
            $activities->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return response()->json([
            'data' => $paginated->items(),
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'per_page' => $paginated->perPage(),
            'total' => $paginated->total(),
        ]);
    }
}
