<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Review;
use Illuminate\Support\Facades\Auth;

class ReviewLikeController extends Controller
{
    // Like a review (auth)
    public function store($reviewId)
    {
        $review = Review::findOrFail($reviewId);

        $review->likes()->syncWithoutDetaching([Auth::id()]); // prevents duplicates

        // optional: update likes_count
        $review->likes_count = $review->likes()->count();
        $review->save();

        return response()->json([
            'message' => 'Review liked',
            'likes_count' => $review->likes_count,
            'user_has_liked' => true,
        ]);
    }

    // Unlike a review (auth)
    public function destroy($reviewId)
    {
        $review = Review::findOrFail($reviewId);

        $review->likes()->detach(Auth::id());

        $review->likes_count = $review->likes()->count();
        $review->save();

        return response()->json([
            'message' => 'Review unliked',
            'likes_count' => $review->likes_count,
            'user_has_liked' => false, // must include this
        ]);
    }
}
