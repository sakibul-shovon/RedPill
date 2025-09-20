<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\SendOtpController;
use App\Http\Controllers\PasswordResetController;
use Laravel\Passport\Passport;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\UserFilmController;
use App\Http\Controllers\AdminMovieImportController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ReviewLikeController;
use App\Http\Controllers\GenreController;
use App\Http\Controllers\FriendshipController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ForumCommentController;
use App\Http\Controllers\ForumPostController;

use App\Http\Controllers\AIRecommendationController;
=======use App\Http\Controllers\FriendActivityController;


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
// OTP send endpoint (used by frontend ForgotPassword)
Route::post('/send-otp', [SendOtpController::class, 'send'])->name('verification.sendOtp');
// Password reset via email (used by frontend ForgotPassword)
Route::post('/password/reset-with-email', [PasswordResetController::class, 'resetWithEmail'])->name('password.resetWithEmail');

Route::middleware('auth:api')->get('/user', function (Request $request) {
    return $request->user();
});

// User Profile route
Route::middleware('auth:api')->prefix('users')->group(function () {
    Route::get('/search', [UserController::class, 'search'])->name('users.search');
    Route::get('/profile', [UserController::class, 'profile'])->name('user.profile');
});

Route::middleware('auth:api')->get('/users/{id}/profile', [UserController::class, 'visitProfile']);

Route::middleware('auth:api')->group(function () {
    Route::get('/users/{id}/forum-posts', [UserController::class, 'profileForumPosts']);
    Route::get('/users/{id}/watchlist', [UserController::class, 'profileWatchlist']);
    Route::get('/users/{id}/watched', [UserController::class, 'profileWatched']);
});

// Test route
Route::get('/hello', fn() => response()->json(['message' => 'Hello from Laravel!']));

// Admin routes
Route::middleware(['auth:api', 'admin'])->group(function () {
    Route::post('/change-role', [AdminController::class, 'changeRole'])->name('admin.changeRole');
    Route::post('/ban-user', [AdminController::class, 'banUser'])->name('admin.banUser');

    // List all users for admin dashboard
    Route::get('/admin/users', [AdminController::class, 'listUsers'])->name('admin.users.list');
});

// Film routes
Route::get('/films/trending', [UserFilmController::class, 'trending']);
Route::get('/films/top-rated', [UserFilmController::class, 'topRated'])->name('films.topRated');

// Search must be before /films/{film} if using GET params
Route::get('/films/search', [UserFilmController::class, 'search'])->name('films.search');

Route::get('/films/{film}', [UserFilmController::class, 'show'])->name('films.show');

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

Route::middleware('auth:api')->group(function () {
    Route::get('/friends', [FriendshipController::class, 'list']);
    Route::get('/friends/pending', [FriendshipController::class, 'pending']);
    Route::get('/friends/outgoing', [FriendshipController::class, 'outgoing']);
    Route::post('/friends/{user}/request', [FriendshipController::class, 'sendRequest']);
    Route::post('/friends/{id}/accept', [FriendshipController::class, 'acceptRequest']);
    Route::post('/friends/{id}/decline', [FriendshipController::class, 'declineRequest']);
    Route::delete('/friends/{id}', [FriendshipController::class, 'remove']);
});

// Forum
Route::middleware('auth:api')->group(function () {
    Route::get('/forum/posts', [ForumPostController::class, 'index']);
    Route::post('/forum/posts', [ForumPostController::class, 'store']);
    Route::get('/forum/posts/{post}', [ForumPostController::class, 'show']);
    Route::put('/forum/posts/{post}', [ForumPostController::class, 'update']);
    Route::delete('/forum/posts/{post}', [ForumPostController::class, 'destroy']);
    Route::post('/forum/posts/{post}/like', [ForumPostController::class, 'like']);
    Route::delete('/forum/posts/{post}/like', [ForumPostController::class, 'unlike']);

    Route::get('/forum/posts/{post}/comments', [ForumCommentController::class, 'index']);
    Route::post('/forum/posts/{post}/comments', [ForumCommentController::class, 'store']);
    Route::put('/forum/comments/{comment}', [ForumCommentController::class, 'update']);
    Route::delete('/forum/comments/{comment}', [ForumCommentController::class, 'destroy']);
    Route::post('/forum/comments/{comment}/like', [ForumCommentController::class, 'like']);
    Route::delete('/forum/comments/{comment}/like', [ForumCommentController::class, 'unlike']);
});

Route::middleware('auth:api')->get('/watched', [App\Http\Controllers\UserFilmController::class, 'getWatched']);

// Publicly accessible reviews + comments
Route::get('/reviews/recent', [ReviewController::class, 'recent'])->name('reviews.recent'); // Specific first
Route::get('/reviews/{review}/comments', [CommentController::class, 'index'])->name('comments.index'); // Specific first
Route::get('/reviews/{review}', [ReviewController::class, 'show'])->name('reviews.show'); // Generic after

Route::get('/films/{film}/reviews', [ReviewController::class, 'index'])->name('reviews.index');
Route::get('/users/{id}/reviews', [ReviewController::class, 'userReviews'])->name('reviews.user');

Route::get('/genres', [GenreController::class, 'index']);

// Search routes
Route::get('/search', [\App\Http\Controllers\SearchController::class, 'search'])->name('search');
Route::get('/search/history', [\App\Http\Controllers\SearchController::class, 'history'])->name('search.history');


// AI Recommendation routes (authenticated users only)
Route::middleware('auth:api')->group(function () {
    Route::post('/ai-recommendations', [AIRecommendationController::class, 'generate'])->name('ai.recommendations');
});


Route::middleware('auth:api')->get('/watched', [App\Http\Controllers\UserFilmController::class, 'getWatched']);

Route::middleware('auth:api')->get('/friends/activities', [FriendActivityController::class, 'index']);

