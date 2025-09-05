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

        return response()->json(['message' => 'Review liked']);
    }

    // Unlike a review (auth)
    public function destroy($reviewId)
    {
        $review = Review::findOrFail($reviewId);

        $review->likes()->detach(Auth::id());

        // optional: update likes_count
        $review->likes_count = $review->likes()->count();
        $review->save();

        return response()->json(['message' => 'Review unliked']);
    }
}
