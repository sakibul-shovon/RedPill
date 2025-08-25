<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use Laravel\Passport\Passport;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\UserFilmController;
use App\Http\Controllers\AdminMovieImportController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Passport::personalAccessTokensExpireIn(now()->addMonths(6));
Passport::tokensExpireIn(now()->addDays(30));
Passport::refreshTokensExpireIn(now()->addDays(30));

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::get('/hello', function () {
    return response()->json(['message' => 'Hello from Laravel!']);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::middleware(['auth:api', 'admin'])->group(function () {
    Route::post('/change-role', [AdminController::class, 'changeRole']);
});

Route::middleware(['auth:api', 'admin'])->post('/ban-user', [AdminController::class, 'banUser']);

Route::middleware('auth:api')->get('/recommended', [RecommendationController::class, 'recommended']);

Route::middleware('auth:api')->group(function () {

    // Mark/unmark movies as watched
    Route::post('/films/{film}/watched', [UserFilmController::class, 'markWatched']);
    Route::delete('/films/{film}/watched', [UserFilmController::class, 'unmarkWatched']);

    // Add/remove movies to/from watchlist
    Route::post('/films/{film}/watchlist', [UserFilmController::class, 'addToWatchlist']);
    Route::delete('/films/{film}/watchlist', [UserFilmController::class, 'removeFromWatchlist']);

    // Rate a movie
    Route::post('/films/{film}/rate', [UserFilmController::class, 'rate']);

    // Search movies
    Route::get('/films/search', [UserFilmController::class, 'search']);
});

