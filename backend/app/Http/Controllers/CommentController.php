<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Comment;
use App\Models\Review;
use Illuminate\Support\Facades\Auth;

class CommentController extends Controller
{
    // List comments for a review (public)
    public function index($reviewId)
    {
        $comments = Comment::with('user')
            ->where('review_id', $reviewId)
            ->latest()
            ->get();

        return response()->json($comments);
    }

    // Add comment to a review (auth)
    public function store(Request $request, $reviewId)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $review = Review::findOrFail($reviewId);

        $comment = Comment::create([
            'review_id' => $review->id,
            'user_id' => Auth::id(),
            'content' => $request->content,
        ]);

        // Load the user relationship before returning
        $comment->load('user');

        return response()->json($comment, 201);
    }

    // Delete own comment (auth)
    // Update comment
    public function update(Request $request, $commentId)
    {
        $request->validate([
            'content' => 'required|string',
        ]);

        $comment = Comment::findOrFail($commentId);

        if ($comment->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $comment->update([
            'content' => trim($request->content),
        ]);

        // Load the user relationship
        $comment->load('user');

        return response()->json($comment);
    }

    public function destroy($commentId)
    {
        $comment = Comment::findOrFail($commentId);

        if ($comment->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $comment->delete();

        return response()->json(['message' => 'Comment deleted']);
    }
}
