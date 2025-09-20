<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ForumComment;
use App\Models\ForumCommentLike;

class ForumCommentController extends Controller
{

    public function store(Request $request, $postId)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $comment = ForumComment::create([
            'forum_post_id' => $postId,
            'user_id' => $request->user()->id,
            'content' => $request->content
        ]);

        return response()->json($comment, 201);
    }

    public function index($postId)
{
    $userId = auth()->id();
    $comments = ForumComment::where('forum_post_id', $postId)
        ->with('user')
        ->withCount('likes') // eager load likes count
        ->orderBy('created_at', 'desc')
        ->get()
        ->map(function ($comment) use ($userId) {
            return [
                'id' => $comment->id,
                'content' => $comment->content,
                'user' => $comment->user,
                'likes_count' => $comment->likes_count, // use eager loaded count
                'user_has_liked' => $userId ? $comment->likes()->where('user_id', $userId)->exists() : false,
                'created_at' => $comment->created_at,
            ];
        });

    return response()->json($comments);
}




    public function update(Request $request, ForumComment $comment)
    {
        $request->validate([
            'content' => 'required|string',
        ]);
        if ($comment->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        $comment->update(['content' => $request->content]);
        return response()->json($comment);
    }


    public function destroy(Request $request, ForumComment $comment)
    {
        if ($comment->user_id !== $request->user()->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        $comment->delete();
        return response()->json(['message' => 'Comment deleted']);
    }


    public function like(Request $request, ForumComment $comment)
    {
        $like = ForumCommentLike::firstOrCreate([
            'forum_comment_id' => $comment->id,
            'user_id' => $request->user()->id
        ]);

        return response()->json($like);
    }

    public function unlike(Request $request, ForumComment $comment)
    {
        ForumCommentLike::where('forum_comment_id', $comment->id)
            ->where('user_id', $request->user()->id)
            ->delete();

        return response()->json(['message' => 'Unliked']);
    }
}
