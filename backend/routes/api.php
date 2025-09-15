<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use Laravel\Passport\Passport;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\UserFilmController;
use App\Http\Controllers\AdminMovieImportController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ReviewLikeController;
use App\Http\Controllers\GenreController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Passport::personalAccessTokensExpireIn(now()->addMonths(6));
Passport::tokensExpireIn(now()->addDays(30));
Passport::refreshTokensExpireIn(now()->addDays(30));

// Auth routes
Route::post('/register', [AuthController::class, 'register'])->name('auth.register');
Route::post('/login', [AuthController::class, 'login'])->name('auth.login');

Route::middleware('auth:api')->get('/user', function (Request $request) {
    return $request->user();
});

// User Profile route
Route::middleware('auth:api')->group(function () {
    Route::get('/profile', [\App\Http\Controllers\UserController::class, 'profile'])->name('user.profile');
});

// Test route
Route::get('/hello', fn() => response()->json(['message' => 'Hello from Laravel!']));

// Admin routes
Route::middleware(['auth:api', 'admin'])->group(function () {
    Route::post('/change-role', [AdminController::class, 'changeRole'])->name('admin.changeRole');
    Route::post('/ban-user', [AdminController::class, 'banUser'])->name('admin.banUser');
});

// Film routes
Route::get('/films/trending', [UserFilmController::class, 'trending']);
Route::get('/films/top-rated', [UserFilmController::class, 'topRated'])->name('films.topRated');
Route::get('/films/{film}', [UserFilmController::class, 'show'])->name('films.show');

// Search must be before /films/{film} if using GET params
Route::get('/films/search', [UserFilmController::class, 'search'])->name('films.search');

// Recommended films (auth)
Route::middleware('auth:api')->get('/recommended', [RecommendationController::class, 'recommended'])->name('films.recommended');

// Film interactions (auth)
Route::middleware('auth:api')->group(function () {
    Route::post('/films/{film}/watched', [UserFilmController::class, 'markWatched'])->name('films.watched');
    Route::delete('/films/{film}/watched', [UserFilmController::class, 'unmarkWatched'])->name('films.unwatched');

    Route::get('/watchlist', [UserFilmController::class, 'getWatchlist'])->name('films.watchlist');
    Route::post('/films/{film}/watchlist', [UserFilmController::class, 'addToWatchlist'])->name('films.watchlist.add');
    Route::delete('/films/{film}/watchlist', [UserFilmController::class, 'removeFromWatchlist'])->name('films.watchlist.remove');
});

// Reviews + Comments routes
// Auth-protected
Route::middleware(['auth:api', 'throttle:10,1'])->group(function () {
    // Create, update, delete reviews
    Route::post('/films/{film}/reviews', [ReviewController::class, 'store'])->name('reviews.store');
    Route::put('/reviews/{review}', [ReviewController::class, 'update'])->name('reviews.update');
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy'])->name('reviews.destroy');

    // Review Likes
    Route::post('/reviews/{review}/like', [ReviewLikeController::class, 'store'])->name('reviews.like');
    Route::delete('/reviews/{review}/like', [ReviewLikeController::class, 'destroy'])->name('reviews.unlike');

    // Comments
    Route::post('/reviews/{review}/comments', [CommentController::class, 'store'])->name('comments.store');
    Route::put('/comments/{comment}', [CommentController::class, 'update'])->name('comments.update');
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy'])->name('comments.destroy');
});

// Publicly accessible reviews + comments
Route::get('/reviews/{review}/comments', [CommentController::class, 'index'])->name('comments.index'); // Specific first
Route::get('/reviews/{review}', [ReviewController::class, 'show'])->name('reviews.show'); // Generic after

Route::get('/films/{film}/reviews', [ReviewController::class, 'index'])->name('reviews.index');
Route::get('/users/{user}/reviews', [ReviewController::class, 'userReviews'])->name('reviews.user');
Route::get('/reviews/recent', [ReviewController::class, 'recent'])->name('reviews.recent');

Route::get('/genres', [GenreController::class, 'index']);

// Search routes
Route::get('/search', [\App\Http\Controllers\SearchController::class, 'search'])->name('search');
Route::get('/search/history', [\App\Http\Controllers\SearchController::class, 'history'])->name('search.history');

