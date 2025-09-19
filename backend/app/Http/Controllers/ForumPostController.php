<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ForumPost;
use App\Models\ForumLike;

class ForumPostController extends Controller
{
    public function index()
    {
        $userId = auth()->id();

        $posts = ForumPost::with('user')
            ->withCount(['likes', 'comments']) // adds likes_count and comments_count
            ->latest()
            ->get()
            ->map(function ($post) use ($userId) {
                return [
                    'id' => $post->id,
                    'title' => $post->title,
                    'content' => $post->content,
                    'created_at' => $post->created_at,
                    'user' => $post->user,
                    'likes_count' => $post->likes_count,
                    'comments_count' => $post->comments_count,
                    'user_has_liked' => $userId ? $post->likes()->where('user_id', $userId)->exists() : false,
                ];
            });

        return response()->json($posts);
    }

    public function show(ForumPost $post)
    {
        $post->load(['user', 'comments.user', 'comments.likes']);
        $userId = auth()->id();

        return response()->json([
            'id' => $post->id,
            'title' => $post->title,
            'content' => $post->content,
            'created_at' => $post->created_at,
            'user' => $post->user,
            'likes_count' => $post->likes()->count(),
            'user_has_liked' => $userId ? $post->likes()->where('user_id', $userId)->exists() : false,
            'comments' => $post->comments->map(function ($comment) use ($userId) {
                return [
                    'id' => $comment->id,
                    'content' => $comment->content,
                    'user' => $comment->user,
                    'likes_count' => $comment->likes()->count(),
                    'user_has_liked' => $userId ? $comment->likes()->where('user_id', $userId)->exists() : false,
                    'created_at' => $comment->created_at,
                ];
            }),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);

        $post = ForumPost::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'content' => $request->content,
        ]);

        return response()->json($post, 201);
    }

    public function update(Request $request, ForumPost $post)
    {
        if ($post->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);
        $post->update($request->only(['title', 'content']));
        return response()->json($post);
    }

    public function destroy(Request $request, ForumPost $post)
    {
        if ($post->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        $post->delete();
        return response()->json(['message' => 'Post deleted']);
    }


    public function like(Request $request, ForumPost $post)
    {
        $like = ForumLike::firstOrCreate([
            'forum_post_id' => $post->id,
            'user_id' => $request->user()->id
        ]);

        return response()->json($like);
    }

    public function unlike(Request $request, ForumPost $post)
    {
        ForumLike::where('forum_post_id', $post->id)
            ->where('user_id', $request->user()->id)
            ->delete();

        return response()->json(['message' => 'Unliked']);
    }
}
