<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Friendship;
use App\Models\ForumPost;
use App\Models\Review;

class UserController extends Controller
{
    /**
     * Get the authenticated user's profile
     */
    public function profile(Request $request)
    {
        $user = $request->user()->loadCount(['films', 'reviews', 'forumPosts', 'likedReviews']);

        $watchlist = $user->films()->wherePivot('watchlist', true)->get();
        $watched = $user->films()->wherePivot('watched', true)->get();
        $reviews = Review::where('user_id', $user->id)->latest()->take(5)->get();
        $forum_posts = ForumPost::where('user_id', $user->id)->latest()->take(5)->get();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'is_banned' => $user->is_banned,
                'films_count' => $user->films_count,
                'reviews_count' => $user->reviews_count,
                'forum_posts_count' => $user->forum_posts_count,
                'liked_reviews_count' => $user->liked_reviews_count,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ],
            'friendship_status' => 'self',
            'watchlist' => $watchlist,
            'watched' => $watched,
            'reviews' => $reviews,
            'forum_posts' => $forum_posts
        ], 200);
    }

    /**
     * Search users by name or username
     */
    public function search(Request $request)
    {
        $query = $request->query('query');
        $authUserId = $request->user()->id;

        if (!$query) {
            return response()->json([], 200);
        }

        $users = User::where('id', '!=', $authUserId)
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                    ->orWhere('username', 'like', "%{$query}%");
            })
            ->limit(20)
            ->get(['id', 'name', 'username']);

        return response()->json($users);
    }

    /**
     * Visit another user's profile
     */
    public function visitProfile($id)
    {
        $authUser = auth()->user();
        $user = User::findOrFail($id);

        // Check friendship (only accepted friendships count)
        $isFriend = Friendship::where(function ($q) use ($authUser, $id) {
            $q->where('requester_id', $authUser->id)->where('receiver_id', $id);
        })->orWhere(function ($q) use ($authUser, $id) {
            $q->where('requester_id', $id)->where('receiver_id', $authUser->id);
        })->where('status', 'accepted')->exists();

        $friendship_status = $isFriend ? 'friends' : 'none';

        // Only allow access if self or friends
        if (!$isFriend && $authUser->id !== $id) {
            return response()->json(['message' => 'You are not friends with this user.'], 403);
        }

        $user->loadCount(['films', 'reviews', 'forumPosts', 'likedReviews']);

        // Watchlist
        $watchlist = $user->films()->wherePivot('watchlist', true)->get();

        // Watched movies
        $watched = $user->films()->wherePivot('watched', true)->get();

        // Latest 5 reviews
        $reviews = Review::where('user_id', $id)->latest()->take(5)->get();

        // Latest 5 forum posts
        $forum_posts = ForumPost::where('user_id', $id)->latest()->take(5)->get();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'is_banned' => $user->is_banned,
                'films_count' => $user->films_count,
                'reviews_count' => $user->reviews_count,
                'forum_posts_count' => $user->forum_posts_count,
                'liked_reviews_count' => $user->liked_reviews_count,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ],
            'friendship_status' => $friendship_status,
            'watchlist' => $watchlist,
            'watched' => $watched,
            'reviews' => $reviews,
            'forum_posts' => $forum_posts
        ], 200);
    }

    public function profileForumPosts($id)
    {
        try {
            $user = User::findOrFail($id);

            // Paginate forum posts, 10 per page
            $posts = ForumPost::where('user_id', $user->id)
                ->latest()
                ->paginate(10); // <-- pagination

            return response()->json([
                'user_id' => $user->id,
                'forum_posts' => $posts
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch forum posts',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}
