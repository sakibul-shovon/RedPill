<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Review;
use App\Models\Film;
use Illuminate\Support\Facades\Auth;

class ReviewController extends Controller
{
    // Get all reviews for a film
    public function index($filmId)
    {
        $reviews = Review::with('user', 'comments')
            ->where('film_id', $filmId)
            ->latest()
            ->get();

        return response()->json($reviews);
    }

    // Show single review
    public function show($reviewId, Request $request)
    {
        $userId = optional($request->user())->id; // null if guest

        $review = Review::with(['user', 'film', 'comments.user', 'likes'])
            ->withCount('likes') // adds likes_count
            ->findOrFail($reviewId);

        // This ensures the frontend always knows if current user liked it
        $review->user_has_liked = $userId
            ? $review->likes->contains('id', $userId)
            : false;

        return response()->json($review);
    }


    // Create a review (auth)
    public function store(Request $request, $filmId)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'content' => 'nullable|string',
        ]);

        $film = Film::findOrFail($filmId);

        $review = Review::create([
            'user_id' => Auth::id(),
            'film_id' => $film->id,
            'rating' => $request->rating,
            'content' => trim($request->content) ?: null,
        ]);

        // Load the user relationship before returning
        $review->load('user');

        return response()->json($review, 201);
    }

    // Update own review (auth)
    public function update(Request $request, $reviewId)
    {
        $review = Review::findOrFail($reviewId);

        if ($review->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $review->update([
            'rating' => $request->rating,
            'content' => trim($request->content) ?: null,
        ]);

        // Load the user relationship before returning
        $review->load('user');

        return response()->json($review);
    }

    // Delete own review (auth)
    public function destroy($reviewId)
    {
        $review = Review::findOrFail($reviewId);

        if ($review->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $review->delete();

        return response()->json(['message' => 'Review deleted']);
    }

    // Get all reviews by a user
    // Get all reviews by a user (paginated)
    // ReviewController.php
    public function userReviews($userId)
    {
        $reviews = Review::with('film')
            ->where('user_id', $userId)
            ->latest()
            ->paginate(10); // paginate for frontend

        return response()->json([
            'reviews' => $reviews, // wrap it in `reviews` key
        ]);
    }



    // Recent reviews
    public function recent()
    {
        $reviews = Review::with(['user', 'film'])
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        return response()->json($reviews);
    }
}
