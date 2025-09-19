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
        $perPage = $request->get('per_page', 10);
        $page = $request->get('page', 1);

        // Get all accepted friends regardless of who sent the request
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

        // Fetch friends' reviews with user info
        $reviews = Review::with('user', 'film')
            ->whereIn('user_id', $friendIds)
            ->get()
            ->map(function ($r) {
                return [
                    'type' => 'review',
                    'id' => $r->id,
                    'user' => [
                        'id' => $r->user->id,
                        'name' => $r->user->name,
                        'username' => $r->user->username,
                    ],
                    'film' => $r->film,
                    'content' => $r->content,
                    'rating' => $r->rating,
                    'created_at' => $r->created_at,
                ];
            });

        // Fetch friends' forum posts with user info
        $posts = ForumPost::with('user')
            ->whereIn('user_id', $friendIds)
            ->get()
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
                    'created_at' => $p->created_at,
                ];
            });

        // Merge and sort descending by created_at
        $activities = $reviews->merge($posts)->sortByDesc('created_at')->values();

        // Manual pagination
        $paginated = new LengthAwarePaginator(
            $activities->forPage($page, $perPage),
            $activities->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return response()->json($paginated);
    }
}
