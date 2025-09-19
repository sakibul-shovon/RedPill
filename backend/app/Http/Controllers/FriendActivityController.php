<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Friendship;
use App\Models\Review;
use App\Models\ForumPost;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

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
            ->map(function ($f) use ($userId) {
                return $f->requester_id === $userId ? $f->receiver_id : $f->requester_id;
            })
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

        // Fetch friends' reviews safely
        $reviews = Review::with(['user', 'film'])
            ->whereIn('user_id', $friendIds)
            ->get()
            ->filter(fn($r) => $r->user && $r->film)
            ->map(function ($r) {
                return [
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
                ];
            });

        // Fetch friends' forum posts safely
        $posts = ForumPost::with('user')
            ->whereIn('user_id', $friendIds)
            ->get()
            ->filter(fn($p) => $p->user)
            ->map(function ($p) {
                return [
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
                ];
            });

        // Merge and sort descending
        $activities = collect($reviews)->merge($posts)->sortByDesc('created_at')->values();

        // Paginate manually
        $paginated = new LengthAwarePaginator(
            $activities->slice(($page - 1) * $perPage, $perPage), // use slice instead of forPage
            $activities->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return response()->json($paginated);
    }
}
