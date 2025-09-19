<?php

namespace App\Services;

use App\Models\User;
use App\Models\Film;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class AIRecommendationService
{
    /**
     * Get AI-powered movie recommendations for a user
     */
    public static function getAIRecommendations(User $user, array $preferences = [])
    {
        try {
            // 1. Generate user profile from watching history
            $userProfile = self::generateUserProfile($user);
            
            // 2. Get base recommendations from existing system
            $baseRecommendations = RecommendationService::getRecommendations($user, 50);
            
            // 3. Build AI prompt with user data
            $aiPrompt = self::buildAIPrompt($userProfile, $preferences, $baseRecommendations);
            
            // 4. Call OpenRouter API
            $aiResponse = self::callOpenRouter($aiPrompt);
            
            // 5. Parse AI response and enhance recommendations
            $enhancedRecommendations = self::enhanceWithAI($baseRecommendations, $aiResponse);
            
            return [
                'recommendations' => $enhancedRecommendations->take(10),
                'user_insights' => self::generateUserInsights($userProfile),
                'confidence_score' => self::calculateConfidenceScore($userProfile)
            ];
            
        } catch (\Exception $e) {
            Log::error('AI Recommendation failed: ' . $e->getMessage());
            
            // Fallback to existing recommendation system
            $fallbackRecommendations = RecommendationService::getRecommendations($user, 10);
            
            return [
                'recommendations' => $fallbackRecommendations,
                'user_insights' => ['note' => 'Using traditional recommendations'],
                'confidence_score' => 75
            ];
        }
    }

    /**
     * Analyze user mood from text input
     */
    public static function analyzeMood(string $moodText, User $user = null)
    {
        try {
            $prompt = self::buildMoodAnalysisPrompt($moodText);
            $aiResponse = self::callOpenRouter($prompt);
            
            return self::parseMoodAnalysis($aiResponse);
            
        } catch (\Exception $e) {
            Log::error('Mood analysis failed: ' . $e->getMessage());
            
            // Fallback mood analysis
            return self::fallbackMoodAnalysis($moodText);
        }
    }

    /**
     * Generate user profile from watching history and preferences
     */
    private static function generateUserProfile(User $user)
    {
        // Get user's watched films with reviews
        $watchedFilms = $user->films()
            ->wherePivot('watched', true)
            ->with(['genres', 'reviews' => function($q) use ($user) {
                $q->where('user_id', $user->id);
            }])
            ->get();

        // Get user's watchlist
        $watchlistFilms = $user->films()
            ->wherePivot('watchlist', true)
            ->with(['genres'])
            ->get();

        // Analyze preferences
        $favoriteGenres = self::extractFavoriteGenres($watchedFilms);
        $averageRating = self::calculateAverageRating($watchedFilms);
        $recentActivity = self::getRecentActivity($user);

        return [
            'total_watched' => $watchedFilms->count(),
            'total_watchlist' => $watchlistFilms->count(),
            'favorite_genres' => $favoriteGenres,
            'average_rating' => $averageRating,
            'recent_activity' => $recentActivity,
            'user_id' => $user->id,
            'join_date' => $user->created_at->format('Y-m-d')
        ];
    }

    /**
     * Build AI prompt for movie recommendations
     */
    private static function buildAIPrompt(array $userProfile, array $preferences, $baseRecommendations)
    {
        $moviesData = $baseRecommendations->map(function($film) {
            return [
                'id' => $film->id,
                'title' => $film->title,
                'year' => $film->release_date ? date('Y', strtotime($film->release_date)) : 'Unknown',
                'rating' => $film->vote_average,
                'genres' => $film->genres->pluck('name')->toArray(),
                'overview' => substr($film->overview, 0, 200) . '...'
            ];
        })->toArray();

        $currentMood = $preferences['mood'] ?? '';
        $selectedGenres = $preferences['genres'] ?? [];
        
        $prompt = "You are a movie recommendation AI for RedPill, a movie platform. 

USER PROFILE:
- Watched {$userProfile['total_watched']} movies
- Average rating given: {$userProfile['average_rating']}/5
- Favorite genres: " . implode(', ', $userProfile['favorite_genres']) . "
- Recent activity: {$userProfile['recent_activity']}

CURRENT REQUEST:
- Current mood: \"{$currentMood}\"
- Preferred genres: " . implode(', ', $selectedGenres) . "

AVAILABLE MOVIES (already filtered by user's taste):
" . json_encode($moviesData, JSON_PRETTY_PRINT) . "

TASK:
1. Select the TOP 10 most suitable movies from the available list
2. Rank them by relevance to the user's current mood and preferences
3. Provide a personalized explanation (2-3 sentences) for each recommendation
4. Include a match confidence percentage (1-100)

RESPONSE FORMAT (JSON):
{
  \"recommendations\": [
    {
      \"film_id\": 123,
      \"explanation\": \"Perfect for your current mood because...\",
      \"match_percentage\": 95,
      \"key_reasons\": [\"reason1\", \"reason2\"]
    }
  ],
  \"overall_mood_match\": \"This selection perfectly captures your current emotional state\"
}

Please respond in JSON format only.";

        return $prompt;
    }

    /**
     * Build mood analysis prompt
     */
    private static function buildMoodAnalysisPrompt(string $moodText)
    {
        return "Analyze this mood description and extract movie preferences. Support both Bengali and English:

MOOD TEXT: \"{$moodText}\"

Extract:
1. Emotional state (happy, sad, stressed, excited, etc.)
2. Preferred movie genres based on this mood
3. Preferred movie characteristics (runtime, intensity, themes)
4. Energy level (high energy action vs calm drama)

RESPONSE FORMAT (JSON):
{
  \"emotional_state\": \"stressed\",
  \"recommended_genres\": [\"Comedy\", \"Romance\"],
  \"avoid_genres\": [\"Horror\", \"Thriller\"],
  \"characteristics\": {
    \"runtime\": \"90-120 minutes\",
    \"intensity\": \"light\",
    \"themes\": \"uplifting\"
  },
  \"confidence\": 85
}

Respond in JSON format only.";
    }

    /**
     * Call OpenRouter API
     */
    private static function callOpenRouter(string $prompt)
    {
        $apiKey = env('OPENROUTER_API_KEY');
        
        if (!$apiKey) {
            throw new \Exception('OpenRouter API key not configured');
        }

        $client = new Client([
            'timeout' => 30,
            'headers' => [
                'Authorization' => 'Bearer ' . $apiKey,
                'Content-Type' => 'application/json',
                'HTTP-Referer' => env('APP_URL', 'http://localhost'),
                'X-Title' => 'RedPill Movie Recommendations'
            ]
        ]);

        $response = $client->post('https://openrouter.ai/api/v1/chat/completions', [
            'json' => [
                'model' => env('AI_MODEL', 'anthropic/claude-3-haiku'),
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'max_tokens' => 2000,
                'temperature' => 0.7
            ]
        ]);

        $responseData = json_decode($response->getBody(), true);
        
        if (!isset($responseData['choices'][0]['message']['content'])) {
            throw new \Exception('Invalid AI response format');
        }

        return $responseData['choices'][0]['message']['content'];
    }

    /**
     * Enhance recommendations with AI insights
     */
    private static function enhanceWithAI($baseRecommendations, string $aiResponse)
    {
        try {
            $aiData = json_decode($aiResponse, true);
            
            if (!isset($aiData['recommendations'])) {
                return $baseRecommendations; // Return original if parsing fails
            }

            // Create a map of AI recommendations by film_id
            $aiRecommendationsMap = collect($aiData['recommendations'])
                ->keyBy('film_id');

            // Enhance base recommendations with AI insights
            return $baseRecommendations->map(function($film) use ($aiRecommendationsMap) {
                if ($aiRecommendationsMap->has($film->id)) {
                    $aiData = $aiRecommendationsMap[$film->id];
                    $film->ai_explanation = $aiData['explanation'] ?? '';
                    $film->ai_match_percentage = $aiData['match_percentage'] ?? 80;
                    $film->ai_key_reasons = $aiData['key_reasons'] ?? [];
                } else {
                    $film->ai_explanation = 'Selected based on your viewing history and preferences';
                    $film->ai_match_percentage = 75;
                    $film->ai_key_reasons = ['Matches your taste'];
                }
                
                return $film;
            })->sortByDesc('ai_match_percentage');

        } catch (\Exception $e) {
            Log::error('AI enhancement failed: ' . $e->getMessage());
            return $baseRecommendations;
        }
    }

    /**
     * Helper methods
     */
    private static function extractFavoriteGenres($watchedFilms)
    {
        return $watchedFilms->flatMap->genres
            ->groupBy('name')
            ->sortByDesc(function($genres) { return $genres->count(); })
            ->take(5)
            ->keys()
            ->toArray();
    }

    private static function calculateAverageRating($watchedFilms)
    {
        $ratings = $watchedFilms->flatMap->reviews->pluck('rating')->filter();
        return $ratings->count() > 0 ? round($ratings->average(), 1) : 0;
    }

    private static function getRecentActivity($user)
    {
        $recentWatched = $user->films()
            ->wherePivot('watched', true)
            ->wherePivot('updated_at', '>=', now()->subDays(30))
            ->count();
            
        return "Watched {$recentWatched} movies in the last 30 days";
    }

    private static function generateUserInsights($userProfile)
    {
        $insights = [];
        
        if ($userProfile['total_watched'] > 100) {
            $insights[] = 'You are a dedicated movie enthusiast';
        }
        
        if (count($userProfile['favorite_genres']) > 0) {
            $topGenre = $userProfile['favorite_genres'][0];
            $insights[] = "You have a strong preference for {$topGenre} films";
        }
        
        if ($userProfile['average_rating'] > 4) {
            $insights[] = 'You tend to watch high-quality films';
        }

        return $insights;
    }

    private static function calculateConfidenceScore($userProfile)
    {
        $score = 60; // Base score
        
        if ($userProfile['total_watched'] > 50) $score += 20;
        if ($userProfile['total_watched'] > 100) $score += 10;
        if (count($userProfile['favorite_genres']) >= 3) $score += 10;
        
        return min(100, $score);
    }

    private static function parseMoodAnalysis($aiResponse)
    {
        try {
            return json_decode($aiResponse, true);
        } catch (\Exception $e) {
            return self::fallbackMoodAnalysis('');
        }
    }

    private static function fallbackMoodAnalysis($moodText)
    {
        return [
            'emotional_state' => 'neutral',
            'recommended_genres' => ['Drama', 'Comedy'],
            'avoid_genres' => [],
            'characteristics' => [
                'runtime' => '90-120 minutes',
                'intensity' => 'medium',
                'themes' => 'balanced'
            ],
            'confidence' => 50
        ];
    }
}